import { Kind as K, Shape as S, Surface as M, Layout as L, Motion as A, Mode } from '../schema.js';
import { qmul, rot, rotate, alongY, add, mul, sub, pi, tau, qx, qy, qz } from '../engine/view.js';
export { S,M,A,K,pi,tau,qx,qy,qz,rot,mul,add,sub,qmul,rotate };
export const zero=[0,0,0], one=[1,1,1], identity=[0,0,0,1];
export const red=0xe43837, brass=0xf0b149, steel=0x9eb5bd, ink=0x24323d, ivory=0xfff1c8, light=0x68fff1, leaf=0x80ba43;
export const defaultSky={sky:[.069,.36,.925],horizon:[1.27,1.15,.699],ground:[.25,.132,.046],sun:[3.95,3.33,1.78],fog:84};
export function rng(seed=1) {
  let r=seed>>>0;
  return (a=0,b=1)=>{r=(Math.imul(1664525,r)+1013904223)>>>0;return a+(b-a)*r/4294967296;};
}
export const choose=(random,a)=>a[Math.floor(random(0,a.length))];
export function shade(hex,f){
  let v=0;
  for(let i=0;i<24;i+=8)v|=Math.min(255,Math.round(((hex>>i)&255)*f))<<i;
  return v;
}

export class Kit {
  constructor(room={id:0},seed=1,mode=Mode.story,settings={}){
    this.room=room;
    this.nodes=[];this.parts=[];this.crop=0;
    this.rng=rng(seed*319+room.id*607+5);
    this.mode=mode;this.seed=seed;
    this.spawn=[0,0,19];this.yaw=0;this.pitch=-.06;
    this.radius=31;this.puzzle=room.id;this.palette={...defaultSky,...settings};
    this.base=zero;this.q=identity;this.factor=1;this.parent=-1;this.detail=0;
  }
  node(kind,sub,pos,options={}){
    const id=this.nodes.length;
    const node={id,kind,sub,pos,name:'',half:[.46,.56,.46],goal:pos,amount:1,param:0,angle:0,tag:0,flags:0,...options};
    if(kind===K.resource||kind===K.cache) node.tag=this.crop++;
    this.nodes.push(node);
    return id;
  }
  // Compose transforms once, in local coordinates of a Blood actor or the room.
  group(at,rotation,scale,draw){
    const [o,q,s]=[this.base,this.q,this.factor];
    this.base=add(o,rotate(q,mul(at,s)));this.q=qmul(q,rotation);this.factor=s*scale;
    draw(this);this.base=o;this.q=q;this.factor=s;
  }
  bind(id,draw){
    const from=this.parent;this.parent=id;draw(this);this.parent=from;
  }
  lod(distance,draw){
    const old=this.detail;this.detail=distance;draw(this);this.detail=old;
  }
  part(shape,mat,color,at,size=one,q=identity,motion=A.still,rate=0,phase=0,lod=this.detail){
    const p=add(this.base,rotate(this.q,mul(at,this.factor)));
    const r=qmul(this.q,q);
    if(typeof size==='number')size=[size,size,size];
    this.parts.push(shape,mat,color,...p,...mul(size,this.factor),...r,this.parent,motion,rate,phase,lod);
  }
  decal(at,w,h,cell,r=identity){this.part(S.quad,M.label,0xffffff,at,[w,h,1],r,A.still,cell)}
  box(at,size,c,mat=M.clay,r=identity){this.part(S.box,mat,c,at,size,r)}
  soft(at,size,c,mat=M.clay,r=identity){this.part(S.round,mat,c,at,size,r)}
  globe(at,size,c,mat=M.clay,r=identity){this.part(S.globe,mat,c,at,size,r)}
  bezel(at,d,h,c,mat=M.metal,r=identity){this.part(S.reel,mat,c,at,[d,h,d],r)}
  ball(at,size,c,mat=M.clay,r=identity){this.part(S.sphere,mat,c,at,size,r)}
  pebble(at,size,c,mat=M.clay,r=identity){this.part(S.pebble,mat,c,at,size,r)}
  rod(at,d,h,c,mat=M.clay,r=identity){this.part(S.rod,mat,c,at,[d,h,d],r)}
  ring(at,d,c,mat=M.metal,r=identity,thin=false){this.part(thin?S.loop:S.ring,mat,c,at,[d,d,d],r)}
  line(a,b,d,c,mat=M.clay,shape=S.tube){
    const delta=sub(b,a);
    this.part(shape,mat,c,mul(add(a,b),.5),[d,Math.max(.001,Math.hypot(...delta)),d],alongY(delta));
  }
  cord(points,d,c,mat=M.clay){
    for(let i=1;i<points.length;i++){this.line(points[i-1],points[i],d,c,mat);if(i<points.length-1)this.pebble(points[i],d*1.04,c,mat);}
  }
  shadow(at,w,d=w){
    this.part(S.plane,M.shadow,0x142125,[at[0],at[1]+.018,at[2]],[w,1,d]);
  }
  halo(p,w,c=0xffce54,q=identity){this.part(S.quad,M.halo,c,p,[w,w,1],q)}
  wall(at,size,options={}){
    return this.node(K.solid,0,at,{half:mul(size,.5),...options});
  }
  block(at,size,color,mat=M.clay,round=true){
    if(round)this.soft(at,size,color,mat);else this.box(at,size,color,mat);
    this.wall(at,size);
  }
  packet(restore=false){
    const p=this.palette;
    if(this.nodes.length>L.objectSlots||this.crop>L.cropsPerZone||this.parts.length/L.partStride>15000)throw Error('Level exceeds the room budget');
    const b=new Float32Array(L.levelHeader+this.nodes.length*L.nodeStride+this.parts.length);
    b.set([this.nodes.length,this.room.id,+restore,this.puzzle,this.radius,...this.spawn,...p.sky,...p.horizon,...p.ground,...p.sun,p.fog,this.yaw]);
    let k=L.levelHeader;
    for(const n of this.nodes){
      b.set([n.kind,n.sub,...n.pos,...n.half,...n.goal,n.amount,n.param,n.angle,n.tag,n.flags],k);k+=L.nodeStride;
    }
    b.set(this.parts,k);
    if(!b.every(Number.isFinite)) throw Error('Non-finite level data in '+this.room.name+' near word '+b.findIndex(n=>!Number.isFinite(n)));
    return b;
  }
}
