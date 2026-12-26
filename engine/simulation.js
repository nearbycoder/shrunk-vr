import { Experience, compile } from '../bxr/core.js';
import { Control as C, Out as O, Layout as L, Mode, Item, Act, Kind } from '../schema.js';
import { chapters, rooms, gear, structures, dailySeed } from '../content.js';
import { flatView } from './view.js';
import { buildParts, planParts } from '../levels/construction.js';

// The bridge owns no simulation state. The same ABI is used from WebXR,
// flat controls, browser tests, and deterministic playback in Node.
export function campaignConfig(mode,seed,total=chapters.length,recipes=[...gear,...structures]){
  const b=new Float32Array(L.configHeader+recipes.length*L.configStride);
  b.set([total,mode,seed,total===chapters.length?rooms.length:total]);
  recipes.forEach((r,i)=>{
    const start=L.configHeader+i*L.configStride;
    b.set([Number(!!r.build),r.id,r.rank,r.effect],start);
    for(const [material,amount] of Object.entries(r.cost)){
      if(!(material in Item)) throw Error('Unknown material '+material);
      b[start+4+Item[material]]=amount;
    }
  });
  return b;
}
export function controls(){
  const c=new Float32Array(Object.keys(C).length);
  c[C.quality]=1;c[C.reach]=1.35;c[C.arg]=-1;c[C.dirZ]=-1;
  return c;
}
export class Simulation {
  static async create(source=fetch(new URL('../shrunk.wasm',import.meta.url))){
    return new Simulation(Experience.of(source instanceof WebAssembly.Module ? source : await compile(source)));
  }
  constructor(x){
    this.x=x;
    this.controls=controls();
    this.reportPtr=x.e.blood_alloc(L.words*4,16);
    this.commandPtr=x.e.blood_alloc(256,16);
    this.buildCount=-1;
    this.refresh();
  }
  refresh(){
    const buffer=this.x.e.memory.buffer;
    if(this.state?.buffer===buffer)return;
    this.x.refresh();
    this.state=new Float32Array(buffer,this.reportPtr,L.words);
    this.data=new Float32Array(buffer,this.commandPtr,64);
  }
  send(code,array){
    const {x}=this, e=x.e;
    const bytes=array.length*4;
    const long=bytes>256;
    const at=long?e.blood_alloc(bytes,16):this.commandPtr;
    this.refresh();
    if(long)new Float32Array(e.memory.buffer,at,array.length).set(array);
    else this.data.set(array);
    e.shrunk_command(x.h,code,at,array.length,this.reportPtr,L.words);
    if(long)e.blood_free(at,bytes);
    this.refresh();
  }
  async start(mode=Mode.story,seed=1,save=null,first=0){
    if(mode===Mode.daily)seed=dailySeed();
    this.send(1,campaignConfig(mode,seed));
    if(save && validSave(save,mode,seed)) this.send(2,save);
    const resume=!!(save&&validSave(save,mode,seed));
    const zone=resume?this.state[O.zone]:mode===Mode.daily?seed%chapters.length:first;
    await this.load(zone,resume);
  }
  async load(zone,restore=false){
    const room=rooms[zone];
    if(!room)throw Error('This location is missing from the campaign.');
    const {create}=await room.load();
    const next=create(room,this.state[O.seed],this.state[O.mode]);
    const entry=this.state[O.nextDoor]-1;
    if(!restore && entry>=0 && entry<this.state[O.built]){
      const k=L.builds+entry*L.buildStride;
      if(this.state[k]===zone) next.spawn=Array.from(this.state.subarray(k+2,k+5));
    }
    if(!restore&&entry>=L.buildSlots&&!room.side){
      const mouth=next.nodes.find(n=>n.kind===Kind.exit&&(n.flags&8)&&n.sub===entry-L.buildSlots);
      if(mouth){next.spawn=mouth.goal;next.yaw=mouth.angle+Math.PI}
    }
    const packet=next.packet(restore);
    this.send(3,packet);
    this.room=room;this.level=next;
    this.buildCount=-1;
    this.rebuild();
    this.yaw=this.state[O.yaw];this.pitch=restore?-.05:next.pitch;
    this.tick(0);
  }
  rebuild(){
    const b=this.state;
    if(this.buildCount===b[O.built]) return false;
    this.buildCount=b[O.built];
    this.constructed=buildParts(b);
    this.send(4,this.constructed);
    this.buildChanged=true;
    return true;
  }
  preview(id=-1){
    this.controls[C.plan]=id+1;
    this.controls[C.turn]=0;
    this.send(7,id<0?[]:planParts(id));
  }
  // Rigid frames for gloves, carried things and the field tray. They change
  // every frame, so their block of shared memory is reused.
  pose(frames){
    const {x}=this,e=x.e;
    this.framePtr||=e.blood_alloc(L.propSlots*L.propStride*4,16);
    this.refresh();
    new Float32Array(e.memory.buffer,this.framePtr,frames.length).set(frames);
    e.shrunk_command(x.h,8,this.framePtr,frames.length,this.reportPtr,L.words);
    this.refresh();
  }
  equip(first,count,parts){this.send(9,[first,count,...parts])}
  target(i=this.state[O.target]){
    if(i<0||i>=this.level.nodes.length)return null;
    const index=L.objects+L.objectStride*i;
    return this.state.subarray(index,index+3);
  }
  get visibleCount(){return this.level.nodes.length}
  blinkError(dest){return this.x.e.shrunk_blink_error(this.x.h,...dest)}
  command(action,arg=-1,other=0){
    const c=this.controls;
    c[C.action]=action;c[C.arg]=arg;c[C.arg2]=other;
  }
  tick(dt,flat=true){
    const c=this.controls,b=this.state;
    c[C.dt]=dt;
    if(flat){
      const s=b[O.factor];
      c[C.yaw]=this.yaw;c[C.pitch]=this.pitch;
      c[C.eyeX]=c[C.aimX]=b[O.x];
      c[C.eyeY]=c[C.aimY]=b[O.y]+1.6*s;
      c[C.eyeZ]=c[C.aimZ]=b[O.z];
      c[C.dirX]=-Math.sin(this.yaw)*Math.cos(this.pitch);
      c[C.dirY]=Math.sin(this.pitch);
      c[C.dirZ]=-Math.cos(this.yaw)*Math.cos(this.pitch);
    }
    this.send(5,c);
    c[C.action]=Act.none;c[C.arg]=-1;c[C.arg2]=0;
    this.rebuild();
    return this.state;
  }
  flat(aspect,dt,fov=72){
    const b=this.state,s=b[O.factor];
    flatView(this.x.input,b[O.x],b[O.y]+1.6*s,b[O.z],this.yaw,this.pitch,aspect,fov,s);
    this.frame(dt);
  }
  frame(dt){
    const x=this.x;
    x.input[0]=this.state[O.timer];x.input[1]=dt;
    x.frame();
    this.refresh();
  }
  save(){return Array.from(this.state.subarray(0,L.saveWords))}
  free(){
    const e=this.x.e;
    e.blood_free(this.reportPtr,L.words*4);e.blood_free(this.commandPtr,256);
    if(this.framePtr)e.blood_free(this.framePtr,L.propSlots*L.propStride*4);
    this.x.free();
  }
}
export { validSave } from './save.js';
import { validSave } from './save.js';
