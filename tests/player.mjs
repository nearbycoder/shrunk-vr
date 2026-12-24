import { Simulation } from '../dist/site/engine/simulation.js';
import { Control as C, Out as O, Act, Layout as L, Kind as K, Mode, Msg } from '../dist/site/schema.js';
import { aimAt } from '../dist/site/engine/view.js';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const module = await WebAssembly.compile(readFileSync(new URL('../dist/shrunk.wasm',import.meta.url)));
const messages = Object.keys(Msg);
const names = Object.keys(K);

// Ground truth for playthrough tests. Only standard game inputs, no writes
// to game memory, special access to inventory, or warping via save files.
export async function player(mode=Mode.story,zone=0,{seed=1,save=null,fps=60,comfort=false}={}){
  const s=await Simulation.create(module);
  s.controls[C.comfort]=Number(comfort);
  await s.start(mode,seed,save,zone);
  const drive=new Player(s,fps);
  drive.wait(.08);
  return drive;
}
export class Player {
  constructor(s,fps){this.s=s;this.fps=fps;}
  get b(){return this.s.state}
  get c(){return this.s.controls}
  get nodes(){return this.s.level.nodes}
  get here(){const b=this.b;return [b[O.x],b[O.y],b[O.z]]}
  get eye(){const a=this.here;a[1]+=1.6*this.b[O.factor];return a}
  get note(){return messages[this.b[O.notice]]}
  find(kind,sub){
    const n=this.nodes.find(n=>n.kind===kind&&(sub==null||n.sub===sub));
    assert.ok(n,'No '+names[kind]+' '+sub+' in '+this.s.room.name);return n;
  }
  at(n){return Array.from(this.s.target(n.id))}
  visible(n){return !!this.b[L.objects+n.id*L.objectStride+3]}
  wait(t){
    for(let i=0;i<Math.ceil(t*this.fps);i++)this.next();
    return this;
  }
  next(){this.s.tick(1/this.fps);return this}
  look(p){
    [this.s.yaw,this.s.pitch]=aimAt(this.eye,p);
    this.s.tick(0);
    return this;
  }
  walk(x,z,tolerance=.31,time=15){
    const [a,,b]=this.here;
    this.c[C.forward]=1;
    this.s.pitch=-.135;
    for(let i=0;i<this.fps*time;i++){
      const [px,,pz]=this.here;
      const distance=Math.hypot(px-x,pz-z);
      if(distance<tolerance)break;
      this.c[C.forward]=Math.min(1,Math.max(.08,distance*1.85));
      this.s.yaw=Math.atan2(px-x,pz-z);
      this.next();
    }
    this.c[C.forward]=0;this.wait(.18);
    const [px,,pz]=this.here;
    assert.ok(Math.hypot(px-x,pz-z)<tolerance+.38,'Stuck in '+this.s.room.name+' from '+[a,b]+' at '+this.here+' toward '+[x,z]+' ('+this.note+')');
    return this;
  }
  action(act,arg=-1,other=0){
    this.s.command(act,arg,other);this.next();
    return this;
  }
  use(n,times=1,explicit=false){
    this.look(this.at(n));
    for(let i=0;i<times;i++){
      if(!explicit){
        const near=this.nodes[this.b[O.near]];
        assert.equal(near?.id,n.id,'Looking at '+n.name+' from '+this.here+' selected '+near?.name+' in '+this.s.room.name);
      }
      this.action(Act.use,explicit?n.id:-1);
    }
    return this;
  }
  async portal(){
    const zone=this.b[O.zone]+1;
    const n=this.find(K.exit,zone);
    this.walk(n.pos[0],n.pos[2]+2.31).use(n);
    assert.equal(this.b[O.nextZone],zone,'Door failed '+this.note);
    await this.s.load(zone);this.wait(.1);
  }
  solve(){
    const control=(id,t=1)=>this.use(this.find(K.control,id),t);
    const zone=this.b[O.zone];
    switch(zone){
      case 0:
        this.walk(0,11.4);control(0,2);this.wait(1.52);break;
      case 1:
        this.walk(0,11.83);control(0);control(1,2);control(2,3);this.wait(2);break;
      case 2:{
        this.walk(-.81,13.14);control(0);
        this.use(this.find(K.loose));
        assert.ok(this.b[O.held]>=0,'Could not pick up marble');
        const cup=this.find(K.pad);
        assert.equal(this.b[O.target],cup.id);
        this.walk(1.73,10.18).look(cup.pos).wait(.45).action(Act.release).wait(1.57);break;
      }
      case 3:
        this.walk(0,13.69);control(0);control(1,2);control(2);this.wait(4.14);break;
      case 4:
        this.walk(0,12.47);control(0,2);control(1);control(2,2);this.wait(1.13);break;
      case 9:{
        this.walk(0,13.847);control(0);control(2);this.wait(.77);break;
      }
      case 8:{
        this.walk(0,16.41);
        for(const n of this.nodes.filter(n=>n.kind===K.resource&&n.name==='String'))this.use(n);
        this.walk(0,13.409).use(this.nodes.find(n=>n.kind===K.resource&&n.name==='Button'));
        this.walk(0,11.626);control(0);control(1);control(2);this.wait(.82);break;
      }
      case 5:
        this.walk(0,13.29);control(2);control(0,2);control(1);this.wait(2.56);control(2);this.wait(1.48);break;
    }
    const ball=this.nodes.find(n=>n.kind===K.loose);
    assert.ok(this.b[O.cleared]&(1<<zone),'Mechanism failed in '+this.s.room.name+' '+this.note+' '+this.b[O.work]+' '+(ball?this.at(ball):''));
    assert.equal(this.b[O.method],1);
    return this;
  }
  recover(){
    const zone=this.b[O.zone];
    const ride=this.nodes.find(n=>n.kind===K.ride);
    if(ride){
      this.walk(ride.pos[0],ride.pos[2]+2.21).use(ride).wait(ride.amount+.46);
      assert.equal(this.b[O.moving],0);
    }
    const core=this.find(K.core);
    this.walk(core.pos[0],core.pos[2]+2.06).use(core).wait(.13);
    assert.ok(this.b[O.cores] & (1<<zone),'Missing part from '+this.s.room.name+' '+this.note);
    return this;
  }
  close(){this.s.free()}
}
