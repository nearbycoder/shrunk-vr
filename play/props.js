import { Kit, S, M, identity, zero } from '../levels/kit.js';
import { Layout as L } from '../schema.js';
import { add, mul, qmul, rotate } from '../engine/view.js';

// One table of frames for everything the player can hold or touch that is not
// part of the room. Poses are given in tracked metres and follow the traveller
// through a change of size. Pip and his trail stand in the world instead.
let next=0;
const run=n=>{const first=next;next+=n;return first};
export const Slot={
  gloves:run(40),ghosts:run(40),held:run(2),camera:run(1),pip:run(1),camp:run(1),stand:run(1),trail:run(6),
  dial:run(2),tray:run(1),lid:run(1),cups:run(1),belt:run(6),pieces:run(6),result:run(1),marks:run(2),bubble:run(1),aid:run(4)
};
if(next>L.propSlots)throw Error('Too many prop frames');

export class Props {
  constructor(sim){
    this.sim=sim;this.models=new Map();
    this.frames=new Float32Array(next*L.propStride);
    this.list=Array.from({length:next},()=>({on:false,world:false,p:zero,q:identity,s:1}));
    this.level=null;this.signatures=new Map();
  }
  // draw(kit, slot=>parent) builds parts in the units of each frame.
  model(first,count,key,draw){
    if(this.signatures.get(first)===key)return;
    this.signatures.set(first,key);
    const k=new Kit();
    draw?.(k,i=>-(100+first+i));
    const parts=[];
    for(let i=0;i<k.parts.length;i+=L.partStride)if(k.parts[i+1]!==M.shadow)parts.push(...k.parts.slice(i,i+L.partStride));
    this.models.set(first,{count,parts});
    if(this.level===this.sim.level)this.sim.equip(first,count,parts);
  }
  set(i,p,q=identity,s=1,world=false){
    const f=this.list[i];
    f.on=true;f.p=p;f.q=q;f.s=s;f.world=world;
  }
  hide(first,count=1){for(let i=first;i<first+count;i++)this.list[i].on=false}
  clear(){for(const f of this.list)f.on=false}
  flush(space){
    const {sim,frames}=this;
    if(this.level!==sim.level){
      // A new room starts with an empty scene graph.
      this.level=sim.level;
      for(const [first,{count,parts}] of this.models)sim.equip(first,count,parts);
    }
    for(let i=0,j=0;i<this.list.length;i++,j+=L.propStride){
      const f=this.list[i];
      if(!f.on){frames[j+7]=0;continue}
      const p=f.world?f.p:space.position(f.p),q=f.world?f.q:qmul(space.q,f.q),u=f.world?1:space.scale;
      frames[j]=p[0];frames[j+1]=p[1];frames[j+2]=p[2];
      frames[j+3]=q[0];frames[j+4]=q[1];frames[j+5]=q[2];frames[j+6]=q[3];
      if(typeof f.s==='number')frames[j+7]=frames[j+8]=frames[j+9]=f.s*u;
      else for(let n=0;n<3;n++)frames[j+7+n]=f.s[n]*u;
    }
    sim.pose(frames);
  }
}
// Rebuild one catalogue model as parts of a frame, at any scale.
export function bound(k,parent,scale,draw,at=zero,q=identity){
  k.bind(parent,()=>k.group(at,q,scale,()=>draw(k)));
}
// Strip the node that a pickup normally brings with it.
export function loose(k,parent,scale,draw,at=zero,q=identity){
  const inner=new Kit();
  draw(inner);
  const b=inner.parts;
  for(let i=0;i<b.length;i+=L.partStride){
    if(b[i+1]===M.shadow||b[i+1]===M.halo)continue;
    const p=add(at,rotate(q,mul([b[i+3],b[i+4],b[i+5]],scale)));
    const r=qmul(q,[b[i+9],b[i+10],b[i+11],b[i+12]]);
    k.parts.push(b[i],b[i+1],b[i+2],...p,b[i+6]*scale,b[i+7]*scale,b[i+8]*scale,...r,parent,b[i+14],b[i+15],b[i+16],0);
  }
}
