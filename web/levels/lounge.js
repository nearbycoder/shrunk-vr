import {Kit,S,M,A,K,pi,tau,qx,qy,qz,rot,add,mul,ink,brass,red,steel,light,ivory,identity,zero,choose,shade} from './kit.js';
import {common,control,secret,tunnel,resident,anchor,cache,core,pickup} from './props.js';
import {Species as B} from '../schema.js';
import {animal} from './animals.js';
import {windowFrame,porcelain,jade,navy,indoorSupplies,fan,walls,floor,marble,settlement,cable,target,pulley} from './house.js';
import {button,lamp,pencil} from './construction.js';

const couch=0x187476;
function cushion(k,p,size,c,solid=true){
  k.part(S.cushion,M.knit,c,p,size);
  const [x,y,z]=p,[w,h,d]=size;
  if(solid)k.wall(p,[w*.976,h,d*.974]);
  for(const s of [-1,1]){
    k.line([x-w*.39,y+h*.35,z+s*d*.475],[x+w*.39,y+h*.35,z+s*d*.475],.117,shade(c,1.54),M.fabric);
    for(let i=0;i<19;i++)k.line([x-w*.39+w*.044*i,y+h*.31,z+s*d*.479],[x-w*.39+w*(.044*i+.016),y+h*.31,z+s*d*.479],.049,ivory,M.fabric);
  }
}
function remote(k,x,z){
  k.group([x,1.1,z],qy(.22),1,()=>{
    k.soft(zero,[5.42,2.02,17.62],0x273040,M.rubber);
    k.soft([0,-.04,0],[5.53,.23,17.74],0x566775,M.metal);
    k.rod([-1.46,1.1,-7.21],1.28,.48,red,M.lacquer);
    k.ring([-1.46,1.353,-7.21],.69,ivory,M.flat,identity,true);
    for(let i=0;i<4;i++)k.soft([-1.74+i*1.145,1.17,-5.67],[.973,.473,.66],[red,0x53bc60,0xffcc40,0x45baff][i],M.lacquer);
    for(let i=0;i<12;i++){
      const a=(i%3-1)*1.42,h=-4.07+Math.floor(i/3)*1.17;
      k.soft([a,1.16,h],[1.18,.43,.88],0x535d70,M.rubber);
      k.decal([a,1.382,h],.74,.708,i+6,qx(-pi/2));
    }
    k.decal([0,1.341,2.37],1.239,.911,47,qx(-pi/2));
    k.ring([0,1.08,2.37],3.83,0x738994,M.metal);
    k.rod([0,1.13,2.37],1.94,.4,0x2557ac,M.lacquer);
    for(const s of [-1,1])k.soft([s*1.42,1.1,5.87],[1.19,.48,2.994],0x414e56,M.rubber);
  });
  k.wall([x,1.13,z],[5,2.21,16.34]);
}
function lever(k){
  const n=control(k,[0,1.23,12.23],0,2,1,'Pencil catch','valve');
  k.bind(n,()=>k.line([0,.43,-.47],[0,.052,-2.66],.11,steel,M.metal));
  const pivot=k.node(K.waymark,2,[.14,1,7.22],{name:'Pencil lever'});
  k.rod([.14,.51,7.22],1.02,2.4,0x7a623f,M.timber,qx(pi/2));
  k.bind(pivot,()=>{
    k.part(S.tube,M.lacquer,0xf5b134,zero,[.56,9.37,.56],qz(pi/2),A.lever,-.43);
    k.part(S.rod,M.rubber,0xfd8e84,[4.85,0,0],[.56,1.03,.56],qz(pi/2),A.lever,-.43);
    k.part(S.rod,M.metal,steel,[4.51,0,0],[.6,.68,.6],qz(pi/2),A.lever,-.43);
    k.part(S.point,M.timber,0xefc187,[-5.16,0,0],[.56,1,.56],qz(pi/2),A.lever,-.43);
    k.part(S.rod,M.metal,ink,[-3.27,.19,0],[1.46,4.63,1.46],qx(pi/2),A.lever,-.43);
    k.part(S.rod,M.metal,brass,[-3.27,.19,1.77],[1.51,.99,1.51],qx(pi/2),A.lever,-.43);
  });
  target(k,[3.71,.22,8.75]);
  marble(k,[-2.12,.58,10.17],[3.71,.22,8.75],.546,0xa6c2d1);
  k.node(K.updraft,0,[-3.4,3.5,3.57],{half:[1.63,3.5,1.45]});
  k.bind(-5,()=>{
    for(let i=0;i<11;i++)k.part(S.loop,M.glass,0xaaffff,[-3.37,.44+i*.47,3.57],[2.72,.48,2.52],identity,A.bob,1.41,i);
  });
  const ride=k.node(K.ride,2,[0,.48,4.35],{goal:[0,5.1,-4.45],half:[1.81,.754,1.81],amount:2.84,name:'Button lift'});
  k.bind(ride,()=>{
    button(k,zero,1.73,0xedbd32);
    for(const s of [-1,1]){
      k.bezel([1.548*s,.287,0],.26,.643,brass,M.metal);
      k.line([1.548*s,.532,-.61],[1.548*s,.532,.61],.094,ink,M.rubber);
      for(const z of [-.61,.61])k.ring([s*1.546,.518,z],.236,brass,M.metal,qx(pi/2));
      k.cord([[s*1.55,.452,-.887],[s*1.55,1.145,-.887],[s*1.55,1.145,.881],[s*1.55,.452,.881]],.071,0x972f27,M.enamel);
    }
  });
  for(const x of [-1.55,1.55]){
    k.line([x,.988,4.35],[x,5.84,.66],.077,ivory,M.linen);
    k.line([x,5.84,.66],[x,5.84,-3.64],.079,ivory,M.linen);
    k.rod([x,3.04,.66],.198,6.04,steel,M.metal);
    for(const [z,y] of [[.66,5.813],[4.35,.976]]){
      k.bezel([x,y,z],.553,.274,red,M.lacquer,qz(pi/2));
      k.bezel([x,y,z],.251,.332,brass,M.metal,qz(pi/2));
    }
    k.rod([x,.484,4.35],.196,.973,steel,M.metal);
  }
}
function carpet(k){
  const r=k.rng;
  for(let j=0;j<385;j++){
    const x=r(-29,29),z=r(1,31);
    if(Math.abs(x)<5.53&&z<24)continue;
    const c=choose(r,[0xa94536,0xcb5939,0xdb713e,0x8e342f,0x894239]);
    const h=r(.31,2.15);
    if(Math.abs(x-17.41)<3.81&&z<17.8&&z>8.75)continue;
    for(let i=0;i<3;i++){
      const f=h*(.78+.24*Math.sin(j+2.733*i));
      k.part(S.tuft,M.knit,i===0?shade(c,.84):c,[x+i*.292,f*.413,z+Math.sin(i)*.223],[f*.615,f,.662],rot(r(-.314,.314),r(0,pi),r(-.328,.328)),A.still,0,0,21);
    }
  }
  for(let i=0;i<230;i++){
    const x=r(-9,9),z=r(3,22);
    k.part(S.tuft,M.knit,choose(r,[0xca6f46,0xac4531,0x8f4232]),[x,.045,z],[.242,r(.09,.354),.263],rot(.9,0,r(0,pi)),A.still,0,0,10);
  }
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.16,.366,.5],horizon:[1.42,.89,.37],ground:[.381,.144,.08],sun:[4.2,2.28,1.15],fog:69});
  k.pitch=.1;
  floor(k,M.fabric,0xae533b);walls(k,0x73a8a4,ivory);
  windowFrame(k,[12,20,-30],1.06);
  k.soft([0,1.4,-13],[48,2.95,25],0x125e61,M.fabric);
  k.wall([0,1.37,-13],[48,2.74,25]);
  for(let i=-1;i<=1;i++)cushion(k,[15.84*i,3.72,-13],[15.86,2.76,25],i===0?couch:0x246a72);
  for(const side of [-1,1]){
    cushion(k,[side*19,7,-12],[5.01,7.3,24],couch);
    cushion(k,[side*11,12.64,-23],[22.1,16.1,5.28],0x1c676c);
    k.part(S.cushion,M.knit,side>0?0xe79f2f:0xca473f,[side*11,9.52,-13.7],[9.4,10,3],rot(.18,side*-.47,side*.22));
    k.wall([side*11,9.51,-13.71],[7.8,9,2.71]);
  }
  carpet(k);lever(k);remote(k,-14.32,11.66);
  // Power cord across the rug. The plug doubles as a second climb.
  cable(k,[[22,6,-21],[20,5.61,-5],[16,6.35,1],[11,2.76,5],[9,.39,11],[12,.36,17],[18,.456,20],[29,.316,18]],ink,.82);
  k.node(K.ladder,0,[9,.51,11],{name:'Braided cable',param:1,goal:[10.15,5.1,-4.39]});
  pulley(k,-6.36,.08,5.53);
  anchor(k,[.12,8.31,-2.04],[0,5.1,-5.72]);
  k.line([.12,9.51,-2.04],[.12,17.13,-22.16],.164,ivory,M.fabric);
  indoorSupplies(k);resident(k,-7.4,18.13,'string',2);
  // A real gap under the end table, just tall enough for a small player.
  k.block([17.45,3.08,13],[7.99,.76,9.5],0x825335,M.timber);
  for(const x of [14.12,20.72])for(const z of [9.34,16.6])k.block([x,1.38,z],[.78,2.78,.81],0x72442a,M.timber);
  tunnel(k,[17,.61,10.03],[8,5.71,-7.33],1.01);
  secret(k,[18,.6,13.82]);cache(k,11,-8,5.1);
  animal(k,B.cat,[10.8,0,3.68],[8.12,0,9.41],2.7,.34);
  animal(k,B.spider,[-8.38,.03,3.63],[-14.29,.03,4.18],1.04);
  animal(k,B.moth,[-3,8.1,-6],[3,8.1,-13],1.34);
  animal(k,B.ant,[-3.02,5.16,-9.16],[4.06,5.16,-13.1],1.07);
  core(k,1.16,-10.49,5.1);common(k,{hatch:[17.26,15.93,0,.36,pi],exit:[-2.04,-18.11,5.1]});
  return k;
}
