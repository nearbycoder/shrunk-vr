import { Kit, S, M, A, K, pi, tau, qx, qy, qz, rot, add, ink, brass, red, steel, light, ivory, identity, zero, choose } from './kit.js';
import { common, control, secret, tunnel, resident, anchor, cache, core } from './props.js';
import { Species as B } from '../schema.js';
import { animal } from './animals.js';
import { indoorSupplies, walls, floor, fan, cable } from './house.js';
import { button, lamp } from './construction.js';

const copper=0xb96634, peat=0x433025, moss=0x679842, turquoise=0x138381, brassDark=0x875023, honey=0xffa82e;
const windowColors=[honey,0xffc052,0xff9236,0xffdd8f];

function lantern(k,p,s=1){
  k.group(p,identity,s,()=>{
    k.ball(zero,[.49,.63,.49],honey,M.glow);
    k.rod([0,.35,0],.4,.143,copper,M.metal);
    k.rod([0,-.32,0],.29,.091,brass,M.metal);
    for(const x of [-.199,.199])k.line([x*.7,.34,0],[x,-.3,0],.029,ink);
    k.halo([0,0,.15],2.39,0xff8a39);
  });
}
// Thimble apartments, button doors and terrariums clamped to water pipes.
export function home(k,p,scale,style=0){
  const h=3.66+style*.49;
  k.group(p,identity,scale,()=>{
    k.rod([0,h*.5,0],3,h,copper,M.metal);
    for(const y of [.25,h-.1,h+.09]){
      k.rod([0,y,0],3.31,.18,brassDark,M.metal);
      k.ring([0,y+.11,0],3.42,brass,M.metal,identity,true);
    }
    if(style===1){
      k.rod([0,h+1.36,0],2.94,2.46,0x8be4e7,M.glass);
      k.rod([0,h+2.61,0],2.85,.38,brass,M.metal);
      k.ring([0,h+2.42,0],3.04,brassDark,M.metal,identity,true);
      k.ball([0,h+.32,0],[2.91,.743,2.93],moss,M.grass);
      for(let i=0;i<7;i++){
        const a=i*tau/7,x=Math.sin(a)*.79,z=Math.cos(a)*.79,t=k.rng(.92,2.07);
        k.rod([x,h+t*.5,z],.054,t,moss);
        k.part(S.leaf,M.leaf,0x93da59,[x,h+t*.64,z],[.41,.78,.39],rot(1.13,a));
        k.ball([x,h+t,z],.257,honey,M.glow);
      }
    }else{
      k.part(S.cap,M.metal,style?0x508375:brassDark,[0,h+.18,0],[3.36,2.08,3.36]);
      k.rod([0,h+1.28,0],.16,.77,brass,M.metal);
      k.ball([0,h+1.73,0],.39,brass,M.metal);
    }
    for(let j=0;j<9;j++){
      const a=j*tau/9;
      k.group([Math.sin(a)*1.425,h-.93,Math.cos(a)*1.425],qy(a),1,()=>{
        k.soft(zero,[.639,1.09,.245],peat,M.timber);
        k.soft([0,0,.132],[.472,.86,.091],choose(k.rng,windowColors),M.glow);
        k.lod(27,()=>{
          k.box([0,0,.189],[.037,.87,.044],peat);
          k.box([0,.15,.194],[.47,.039,.043],peat);
          k.halo([0,0,.24],2.05,0xf48523);
        });
      });
    }
    k.soft([0,.95,1.52],[1.21,1.8,.299],turquoise,M.timber);
    button(k,[0,1.36,1.68],.78,brass,qx(pi/2));
    k.soft([0,.17,1.855],[1.73,.34,.89],brassDark,M.timber);
    k.rod([0,-.064,0],4.36,.235,peat,M.timber);
    k.ring([0,.062,0],4.331,copper,M.metal,identity,true);
    for(const s of [-1,1])lantern(k,[s*1.09,1.49,1.281],.71);
  });
  k.wall(add(p,[0,h*.5*scale,0]),[2.632*scale,h*scale,2.6*scale]);
}
function bridge(k,x,y,z,w){
  const path=(t,s,dy)=>[x+(t-.5)*w,y+dy+.82*(t*2-1)**2,z+s];
  for(let i=0;i<16;i++){
    const t=i/16;
    for(let j=-2;j<=2;j++){
      const at=u=>path(u,.299*j,.042*Math.sin(u*33+j));
      k.line(at(t),at(t+1/16),.343,j%2?0xbe2625:0xe24329,M.lacquer);
    }
    if(i%3===0){
      k.ring(path(t,0,0),1.67,brass,M.metal,qz(pi/2),true);
      for(const s of [-1,1])k.line(path(t,.69*s,0),path(t,.69*s,1.42),.074,brass,M.metal);
      lantern(k,path(t,-.639,1.11),.687);
    }
    for(const s of [-1,1])k.line(path(t,.69*s,1.42),path(t+1/16,.69*s,1.42),.065,brass,M.metal);
    k.wall(path(t+.031,0,.065),[w/16+.042,.267,1.49],{flags:2});
  }
}
function junction(k){
  k.soft([0,.113,9.78],[7.36,.224,2.28],0x1a4d47,M.metal);
  for(let j=0;j<3;j++){
    const x=(j-1)*2.42,d=[2,1,2][j];
    const id=control(k,[x,1.24,10],j,4,d,['Power in','Nursery','Engine'][j]);
    k.line([x,1.5,9.54],[x,3.1,9.54],.22,brass,M.metal);
    k.rod([x,2.91,9.61],1.75,.42,ink,M.rubber,qx(pi/2));
    k.ring([x,2.91,9.81],1.94,copper,M.metal,qx(pi/2),true);
    k.bind(id,()=>{
      for(const a of [0,1]){
        const angle=(a===0?0:pi/2)+d*pi/2;
        const p=[Math.sin(angle)*.358,1.55+Math.cos(angle)*.358,-.056];
        k.part(S.round,M.metal,brass,p,[.29,.857,.139],qz(-angle),A.pipe,-pi/2);
        k.part(S.round,M.glow,0x7fede8,add(p,[0,0,.09]),[.078,.813,.041],qz(-angle),A.pipe,-pi/2);
      }
      k.ball([0,1.55,.04],[.415,.415,.19],light,M.glow);
    });
    const path=[[x,3.61,9.63],[x,4.03,9.63],[x,4.03,6.76],[x*2.04,4.03,4.85],[x*2.04,4.03,1.96]];
    cable(k,path,copper,.119);
    k.bind(-5,()=>k.cord(path,.153,light,M.glow));
  }
  // The fan, its physical gate and its supply are separate. A service
  // aperture on the right admits only microscopic players.
  for(const s of [-1,1])k.block([s*18.7,4.59,1.4],[26.01,9.18,1.8],0x244450,M.metal);
  k.block([0,13.7,1.4],[68,9.23,2],0x152d36,M.metal);
  const door=k.node(K.door,0,[0,4.54,1.46],{half:[5.78,4.54,.813]});
  k.bind(door,()=>{
    for(let i=-5;i<=5;i++)k.soft([i*1.03,0,-.5],[.127,9.1,.13],steel,M.metal);
  });
  k.ring([0,4.72,2.11],11.92,copper,M.metal,qx(pi/2),true);
  fan(k,[0,4.72,1.925],10.67,1.18);
  for(let j=0;j<15;j++){
    const a=tau*j/15;
    const p=[5.64*Math.sin(a),4.72+5.64*Math.cos(a),2.46];
    k.bind(-6,()=>k.pebble(p,.258,0xff4822,M.glow));
    k.bind(-5,()=>k.pebble(p,.258,light,M.glow));
  }
  const slit=[7.18,0,5.31];
  k.node(K.wall,0,[7.18,.86,6.83],{half:[1.69,.86,.218],param:.31});
  k.block([7.18,1.481,6.83],[3.42,1.81,.47],copper,M.metal);
  for(const s of [-1,1]){
    k.block([7.18+s*1.49,1.18,5.08],[.46,2.39,3.68],copper,M.metal);
    k.rod([7.18+s*1.18,.32,7.119],.089,.64,light,M.glow);
  }
  k.node(K.pad,0,slit,{name:'Photocell',half:[1.21,.63,1.12]});
  k.rod([7.18,.041,5.3],1.62,.08,ink,M.metal);
  k.ring([7.18,.083,5.3],1.56,light,M.glow,identity,true);
  for(let i=-3;i<=3;i++)k.box([7.18+i*.18,.094,5.3],[.087,.013,1.28],brass,M.metal);
  k.rod([7.18,2.41,6.83],.71,.16,ink,M.rubber);
  k.ball([7.18,2.66,6.83],.458,0xffbc32,M.glow);
  k.halo([7.18,2.66,6.83],1.29);
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.027,.139,.207],horizon:[.031,.265,.345],ground:[.095,.085,.11],sun:[1.8,1.43,.994],fog:52});
  k.pitch=.075;
  walls(k,0x204654,ink,M.metal);floor(k,M.timber,0x76523c);
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const z=-26+8.41*i,x=s*(14+k.rng(.5,6.68)),h=k.rng(4.8,9.17);
      k.block([x,12,z],[3.32,24,3.72],peat,M.timber);
      const px=x-s*2.53;
      k.rod([px,11.97,z],1.881,24,copper,M.metal);
      for(let j=0;j<6;j++){
        k.rod([px,1.91+j*4.16,z],2.28,.437,brassDark,M.metal);
        k.ring([px,1.68+j*4.16,z],2.36,brass,M.metal,identity,true);
      }
      k.line([px,17,z],[px*.91,2.41+h,z-3.1],.52,copper,M.metal);
      const pos=[s*(8.61+k.rng(.5,2.5)),0,z+1.31];
      home(k,pos,k.rng(.879,1.449),i%3);
      if(i%2){
        k.rod([px-s*1.38,h-.53,z],6.41,.79,peat,M.timber);
        home(k,[px-s*1.38,h-.11,z],1.139,1);
        k.wall([px-s*1.38,h-.53,z],[6.23,.834,6.12]);
      }
      for(let j=0;j<10;j++)k.pebble([s*k.rng(8.73,15.77),.285,z+k.rng(-3,3)],[k.rng(.5,2.71),k.rng(.3,1.37),k.rng(.73,1.95)],choose(k.rng,[moss,0x376642,0x748c2c]),M.grass);
    }
  }
  bridge(k,0,6.88,9.9,20.37);
  bridge(k,0,5.2,-10,21.36);
  junction(k);
  for(const z of [14.14,5.7,-5,-12,-20])for(const s of [-1,1])lamp(k,[s*4.47,0,z],1.227);
  for(const y of [4.12,8.48,15]){
    k.ring([0,6,-31+y*.13],y,0x59c6c9,M.glow,qx(pi/2),true);
    for(const s of [-1,1])k.rod([s*7.8,6+y*.36,-23],1.19,17,copper,M.metal,qx(pi/2));
  }
  k.rod([0,6,-32],15.76,.543,0x198994,M.glow,qx(pi/2));
  anchor(k,[-1.82,8.92,8.45],[-1.83,7.21,9.93]);
  indoorSupplies(k);
  resident(k,-5.71,7.06,'chip',1);
  tunnel(k,[-9,.61,7.1],[-9.2,.61,-6.1],.31);
  secret(k,[-6.85,.66,-7]);cache(k,6.09,-15);
  animal(k,B.moth,[3.46,3.17,14.23],[-2.3,4.12,11.4],1.12);
  animal(k,B.ant,[-5.39,.08,14.1],[-3.91,.08,4.66]);
  animal(k,B.ant,[-4.76,.07,12.16],[-3.4,.08,4.27],.72,3.9);
  animal(k,B.spider,[-8.15,.04,-12.14],[-3.24,.04,-16]);
  animal(k,B.mouse,[5.24,.05,-5.65],[5,.06,-13.39],1.44);
  core(k,-1.61,-13.25);
  common(k,{hatch:[5.27,-17.92,0,.36]});
  return k;
}
