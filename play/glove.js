import { S, M, A, qx, qy, qz, rot, pi, tau, brass, ivory, ink, red, light, identity } from '../levels/kit.js';
import { add, sub, mul, rotate, qmul, norm, alongY, clamp } from '../engine/view.js';
import { Slot } from './props.js';

// Every hand in the game is the same articulated glove: a tracked hand, a
// controller and the translucent hands that demonstrate a move.
export const PARTS=20;
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
// Right hand, metres. -Z runs to the fingertips and +Y leaves the back.
const knuckles=[[-.028,.005,-.09],[-.0065,.008,-.094],[.0145,.005,-.088],[.0335,-.002,-.078]];
const lengths=[[.041,.026,.021],[.045,.029,.022],[.041,.027,.021],[.032,.021,.019]];
const splay=[.07,.015,-.05,-.13];
const width=[[.0215,.02,.018],[.022,.0205,.0185],[.021,.0195,.0178],[.0188,.0175,.0162]];
const bend=[1.32,1.62,.98];

export const poses={
  rest:[.2,.22,.27,.33,.36],point:[.62,.04,.86,.92,.95],fist:[.86,.94,.97,.98,.98],
  grab:[.52,.56,.58,.6,.62],pinch:[.6,.57,.3,.26,.24],open:[.04,.02,.03,.05,.08],flat:[.12,.06,.06,.07,.09],
  wheel:[.7,.76,.8,.82,.82],hold:[.4,.37,.39,.42,.46]
};
// curls: thumb, index, middle, ring, little. Zero is straight, one a fist.
export function skeleton(curls,side){
  const s=side?1:-1,joints=[[0,0,0]];
  const t=curls[0];
  const root=[-.021,-.01,-.026],mcp=mix([-.052,-.018,-.05],[-.04,-.032,-.056],t);
  const ip=add(mcp,mix([-.021,-.006,-.031],[.012,-.017,-.029],t));
  const tip=add(ip,mix([-.008,-.002,-.029],[.021,-.006,-.017],t));
  joints.push(root,mcp,ip,tip);
  for(let f=0;f<4;f++){
    const c=curls[f+1],base=knuckles[f];
    joints.push(mul(base,.32),base);
    let at=base,angle=.03;
    for(let j=0;j<3;j++){
      angle+=c*bend[j];
      const spread=splay[f]*(1-c);
      const d=[-Math.sin(spread)*Math.cos(angle),-Math.sin(angle),-Math.cos(angle)*Math.cos(spread)];
      at=add(at,mul(d,lengths[f][j]));
      joints.push(at);
    }
  }
  return s>0?joints:joints.map(([x,y,z])=>[-x,y,z]);
}
// A controller grip runs along the handle. Lay the palm around that rod.
export function wristOf(grip,side){
  const s=side?1:-1;
  const basis=side?[-.5,-.5,-.5,.5]:[-.5,.5,.5,.5]; // fingers along -Y, back towards the outside
  const q=qmul(grip.q,qmul(qx(.62),basis));
  const p=add(grip.p,rotate(q,[s*.004,.026,.062]));
  return {p,q};
}
export function drawGlove(k,at,ghost=false){
  const colours=ghost?[0xb4f4ff,0xb4f4ff,0x6fe3ff,0x6fe3ff]:[0xa9602f,0x7f4020,0xe9bd74,0x1f6a63];
  const [hide,back,cap,cuff]=colours;
  const leather=ghost?M.ghost:M.skin,felt=ghost?M.ghost:M.linen,metal=ghost?M.ghost:M.metal;
  for(const s of [-1,1]){
    const side=s>0?1:0,base=side*PARTS;
    k.bind(at(base),()=>{
      k.part(S.palm,leather,hide,[s*.001,0,-.046],[.091,.037,.103]);
      if(ghost)return;
      // Padded knuckle guard, stitching and a brass rivet on each finger.
      k.part(S.palm,leather,back,[s*.0015,.0075,-.047],[.077,.031,.079]);
      for(let f=0;f<4;f++){
        const [x,y,z]=knuckles[f];
        k.part(S.dome,leather,0xa5582b,[s*x,y+.0045,z+.004],[.021,.021,.023],qx(-.2));
        k.bezel([s*x,y+.0148,z+.004],.0066,.003,brass,metal,qx(-.2));
      }
      for(let i=0;i<9;i++){
        const z=-.016-i*.0068;
        for(const x of [-1,1])k.soft([s*.001+x*.0245,.0216-Math.abs(i-4)*.0002,z],[.0011,.0012,.0042],0xf4d9a4,M.linen,qy(x*.05));
      }
      k.globe([s*-.022,-.009,-.031],[.034,.034,.051],hide,leather,rot(0,s*.52));
      // Grip pads on the inside of the palm.
      for(const [x,z] of [[-.018,-.077],[.004,-.08],[.024,-.071],[.021,-.034]])k.globe([s*x,-.0155,z],[.021,.0075,.018],0x5b2c1c,M.rubber);
    });
    k.bind(at(base+1),()=>{
      // A rolled felt gauntlet closes the open end of the glove.
      k.part(S.reel,felt,cuff,[0,0,.031],[.071,.052,.058],qx(pi/2));
      k.part(S.reel,felt,ghost?cuff:0x174f4b,[0,0,.062],[.079,.022,.066],qx(pi/2));
      if(ghost)return;
      k.part(S.loop,M.linen,ivory,[0,0,.0525],[.0795,.03,.0665],qx(pi/2));
      k.part(S.loop,M.linen,ivory,[0,0,.0715],[.0795,.03,.0665],qx(pi/2));
      k.part(S.ring,M.metal,0xb87432,[0,0,.007],[.0665,.03,.054],qx(pi/2));
      k.rod([0,0,.0735],.066,.002,0x123b37,M.felt,qx(pi/2));
    });
    let n=base+2;
    const phalanx=(d,len,color,tip,mat=leather)=>{
      k.bind(at(n++),()=>{
        k.part(S.phalanx,mat,color,[0,0,0],[d,len+d*.94,d]);
        if(ghost||!tip)return;
        k.part(S.phalanx,M.skin,cap,[0,len*.2,0],[d*1.045,len*.62+d*.94,d*1.045]);
        k.part(S.loop,M.linen,0xf8e4b8,[0,-len*.2,0],[d*1.08,d*.9,d*1.08]);
      });
    };
    phalanx(.028,.038,hide,false);phalanx(.0238,.037,back,false);phalanx(.0215,.03,hide,true);
    for(let f=0;f<4;f++)for(let j=0;j<3;j++)phalanx(width[f][j],lengths[f][j],j===1?back:hide,j===2);
  }
}
const bones=[[1,2],[2,3],[3,4],...[0,1,2,3].flatMap(f=>[6,7,8].map(j=>[f*5+j,f*5+j+1]))];
const sizes=[.038,.037,.03,...lengths.flat()];
export class Gloves {
  constructor(props,first=Slot.gloves){
    this.props=props;this.first=first;this.curl=[poses.rest.slice(),poses.rest.slice()];
    props.model(first,PARTS*2,'glove'+first,(k,at)=>drawGlove(k,at,first===Slot.ghosts));
  }
  // Place a glove from a wrist pose and 25 joints in the same space.
  place(side,wrist,joints,world=false,scale=1){
    const {props}=this,base=this.first+side*PARTS;
    props.set(base,wrist.p,wrist.q,scale,world);
    props.set(base+1,wrist.p,wrist.q,scale,world);
    bones.forEach(([a,b],i)=>{
      const from=joints[a],to=joints[b],d=sub(to,from),length=Math.hypot(...d);
      const stretch=clamp(length/(sizes[i]*scale),.62,1.5);
      props.set(base+2+i,mul(add(from,to),.5),alongY(length>1e-5?d:rotate(wrist.q,[0,0,-1])),[scale,scale*stretch,scale],world);
    });
  }
  hide(side){this.props.hide(this.first+side*PARTS,PARTS)}
  pose(side,wrist,target,dt,world=false,scale=1){
    const curl=this.curl[side],t=1-Math.exp(-dt*19);
    for(let i=0;i<5;i++)curl[i]=lerp(curl[i],target[i],t);
    const joints=skeleton(curl,side).map(p=>add(wrist.p,rotate(wrist.q,mul(p,scale))));
    this.place(side,wrist,joints,world,scale);
    return joints;
  }
}
