import {Kit,S,M,A,K,pi,tau,qx,qy,qz,rot,add,mul,ink,brass,red,steel,light,ivory,identity,zero,choose} from './kit.js';
import {common,control,secret,tunnel,resident,anchor,cache,core,pickup} from './props.js';
import {Species as B} from '../schema.js';
import {animal} from './animals.js';
import {windowFrame,porcelain,jade,navy,indoorSupplies,fan,walls,floor,marble,settlement} from './house.js';
import {button,lamp} from './construction.js';

function faucet(k,x,y,z,s=1){
  k.group([x,y,z],identity,s,()=>{
    k.rod([0,4.1,0],2.29,8.2,steel,M.metal);
    k.rod([0,.52,0],3.81,1.17,steel,M.metal);
    k.rod([0,1.5,0],2.87,.62,0x68737d,M.metal);
    const path=[];
    for(let i=0;i<=14;i++){
      const t=pi*i/14;
      path.push([5.3*(1-Math.cos(t)),8.19+5.3*Math.sin(t),0]);
    }
    for(let j=1;j<path.length;j++){
      k.line(path[j-1],path[j],1.49,steel,M.metal,S.rod);
      k.ball(path[j],1.49,steel,M.metal);
    }
    k.rod([10.6,7.25,0],1.66,2.02,steel,M.metal);
    k.rod([10.6,6.33,0],1.93,.48,ink,M.rubber);
    k.rod([10.6,6.09,0],2.04,.41,steel,M.metal);
    for(const side of [-1,1]){
      k.line([0,3.91,0],[0,4.45,side*3.45],.9,steel,M.metal,S.rod);
      k.ball([0,4.45,side*3.45],1.68,side===1?red:0x4484ce,M.lacquer);
    }
  });
}
function wash(k){
  const n=k.node(K.water,0,[0,.05,-.29],{name:'The basin',half:[13,.075,5.69]});
  k.bind(n,()=>{
    k.part(S.plane,M.water,0x0998b7,zero,[26,1,11.38]);
    for(let i=0;i<54;i++){
      const t=i*2.41,r=.5+(i%6)*.15;
      k.part(S.sphere,M.glass,0x8beeff,[4.1+Math.sin(t)*r,8.84,-1.3+Math.cos(t)*r],[.31,2.82,.31],identity,A.drip,1.59,i*.073);
    }
    k.rod([4.1,4.35,-1.3],1.56,8.8,0x64d2ec,M.water);
    for(let i=0;i<7;i++)k.part(S.loop,M.glass,0xbcefea,[4.1,.29,-1.3],[2.5+i*.81,.42,2.5+i*.81],identity,A.bob,1.5,i);
    for(let i=0;i<34;i++){
      const a=i*2.39;
      k.part(S.pebble,M.glass,0xc9fff3,[4.1+Math.cos(a)*1.27,.23+i%4*.18,-1.3+Math.sin(a)*1.27],.84+.4*Math.sin(a),identity,A.bob,3.2,a);
    }
  });
  for(const s of [-1,1]){
    k.soft([s*13.3,.15,-.29],[1.24,1,12.61],porcelain,M.lacquer);
    k.wall([s*13.3,.15,-.29],[1.2,.94,12.6]);
    k.soft([0,.03,s*5.83-.29],[26.89,.25,.62],steel,M.metal);
  }
  k.rod([-4,.022,-1],3.56,.04,steel,M.metal);
  for(let j=0;j<14;j++)k.rod([-4+Math.sin(j*tau/14)*1.2,.063,-1+Math.cos(j*tau/14)*1.2],.35,.056,ink,M.rubber);
  k.rod([-4,.058,-1],.74,.06,ink,M.metal);
  k.node(K.passage,0,[-4,.26,-1],{name:'Drain pipe',param:.4,goal:[-12,.04,-11]});
  faucet(k,-11.27,0,-1.59,1.45);
  const rx=-6.34;
  k.group([rx,.091,1.99],qy(.62),1,()=>{
    const yellow=0xffc529;
    k.globe([0,1.48,.36],[4.02,3.39,4.82],yellow,M.lacquer);
    k.globe([0,3.56,1.79],3.09,yellow,M.lacquer);
    k.globe([0,3.16,3.06],[2.01,.6,1.52],0xf67417,M.lacquer);
    for(const s of [-1,1]){
      k.globe([s*.71,3.84,3.1],.339,ink,M.eye,qy(pi));
      k.globe([s*.34,3.389,3.459],[.113,.052,.142],0x6c3321,M.lacquer);
      k.ball([s*1.83,1.79,.18],[.74,1.82,2.85],0xffac1b,M.lacquer,qx(.3));
    }
    k.ball([0,2,-1.71],[1.57,1.23,1.61],yellow,M.lacquer);
  });
  k.wall([rx,1.54,2.21],[3.8,3.01,3.57]);
  for(let j=0;j<27;j++){
    const r=k.rng;
    k.lod(27,()=>k.ball([r(-11,11),r(.5,8),r(-6,5)],r(.25,1.16),0x8cecfb,M.glass));
  }
}
function pantry(k){
  // A cereal carton with a bold sunburst and a bowl of rings.
  k.group([-14.3,9.1,13.7],qy(.73),1,()=>{
    k.soft(zero,[9.9,18.2,3.3],0xcc4036,M.lacquer);
    k.box([0,4.7,1.72],[9.9,3.67,.08],0xfdb82d);
    k.decal([0,5.931,1.878],8.993,5.39,18);
    k.rod([0,.25,1.79],8.21,.16,0xf5842a,M.clay,qx(pi/2));
    k.rod([0,.21,1.91],6.72,.13,0x249caa,M.clay,qx(pi/2));
    for(let i=0;i<9;i++){
      const t=tau*i/9;
      k.ring([2.66*Math.sin(t),.28+2.66*Math.cos(t),2.13],1.484,0xffe581,M.clay,qx(pi/2));
    }
    k.soft([0,-5.15,1.75],[9.78,3.62,.25],0xf8e9af);
    k.decal([0,-5.288,1.883],8.968,2.953,19);
  });
  k.wall([-14,9,13],[7.4,18,6.6]);
  for(const x of [14,21]){
    k.rod([x,3.2,20],6.3,6.4,x===14?jade:0xffb53d,M.lacquer);
    k.rod([x,6.62,20],6.72,.66,ivory,M.lacquer);
    k.decal([x,3.326,23.164],3.728,1.443,x===14?48:49);
    k.ball([x,7.13,20],1.52,porcelain,M.lacquer);
    k.wall([x,3.31,20],[5.99,6.6,6.01]);
  }
  const r=k.rng;
  for(let j=0;j<35;j++){
    const x=r(-11,12),z=r(7,24);
    if(Math.abs(x)<3.2)continue;
    k.part(S.ring,M.dirt,choose(r,[0xffb53a,0xc45341,0xdd9252,0x8cc364]),[x,.179,z],[1,.72,1],qx(r(-.33,.66)));
  }
  for(let j=0;j<114;j++)k.part(S.gem,M.dirt,0xd8a355,[r(-14,15),.028,r(5,24)],r(.044,.38),rot(j,1,j),A.still,0,0,14);
}
function cooler(k){
  k.box([0,9.79,-29],[39,24,1.56],0x608caa,M.metal);
  k.soft([0,19,-20],[40,2,20],0xcdd6eb,M.lacquer);
  for(const d of [-1,1]){
    k.block([d*18.2,8.73,-20],[2,18.5,20],0xb8e2ed,M.lacquer);
    k.soft([d*15.76,12.7,-14],[.61,8.89,1.32],0x9afffe,M.glow);
    k.soft([d*14.57,5,-21],[6.15,.52,14.06],0xa8dddd,M.glass);
  }
  for(let i=0;i<32;i++){
    const x=k.rng(4.1,14.61)*(i%2?1:-1),z=k.rng(-26,-11),h=k.rng(1.1,5.23);
    if(Math.abs(x+5.9)>4||Math.abs(z+17.61)>3.4)k.part(S.cushion,M.glass,0x92e4f0,[x,h*.3,z],[h*.91,h,h*.85],rot(k.rng(0,.3),k.rng(0,pi),0));
    k.part(S.point,M.glass,0x8edced,[x,18-h*.48,z],[1.07,h,1.07],qz(pi));
  }
  k.part(S.plane,M.tile,0xbfdfed,[0,.004,-19],[36,1,21]);
  fan(k,[7,6.7,-26],8.92);
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.224,.45,.53],horizon:[.92,1.29,1.67],ground:[.18,.32,.39],sun:[3.46,2.49,1.44],fog:80});
  walls(k,0x7ca6a2,ivory,M.tile);floor(k,M.tile,porcelain);
  windowFrame(k,[-10,18,-31],1.37);
  pantry(k);wash(k);cooler(k);
  for(let i=0;i<3;i++){
    const x=(i-1)*2.41;
    const n=control(k,[x,1.24,9.21],i,4,i+1,['Inlet elbow','Trap elbow','Outlet elbow'][i]);
    k.bind(n,()=>{
      for(const q of [0,pi/2])k.part(S.rod,M.metal,0xce8054,[.35*Math.sin(q),1.55+.35*Math.cos(q),0],[.38,.742,.38],qz(-q),A.pipe,-pi/2);
      k.line([0,.56,0],[0,1.55,0],.27,steel,M.metal);
      k.ball([0,1.55,0],.45,brass,M.metal);
    });
  }
  k.line([-4.5,.35,9],[4.5,.35,9],.41,steel,M.metal);
  // The electric whisk sweeps the puddle at the rim.
  const mixer=k.node(K.hazard,1,[8,1.39,6],{goal:[3.75,1.39,6],half:[.84,1.47,.92],amount:1.48});
  k.bind(mixer,()=>{
    k.rod([0,3.4,0],.33,5.56,steel,M.metal);
    for(let i=0;i<4;i++)k.part(S.loop,M.metal,0xd9f3fb,zero,[1.73,1.94,2.84],rot(pi/2,i*pi/4),A.spin,7.45,i*pi/4);
    k.soft([0,6.74,0],[2.58,2.6,5.16],red,M.lacquer);
    k.soft([0,7.95,1],[1.29,.46,1.54],ivory);
  });
  k.line([-13,.41,8],[-1,.29,8],.35,0xd69254,M.metal);
  indoorSupplies(k);resident(k,-9.21,9,'foil',1);
  tunnel(k,[12,.61,9.81],[12,.61,-14.74],.36);secret(k,[9.8,.67,-18.84]);cache(k,-10.21,-14.89);
  anchor(k,[1,7.32,-1.3],[0,0,-7.66]);
  k.line([1,8.81,-1.3],[1,18.28,-1.3],.18,steel,M.metal);
  animal(k,B.mouse,[-10,0,16],[-5.88,0,21],1.22);
  animal(k,B.ant,[4.32,0,15],[2.54,0,12],.85);
  animal(k,B.moth,[-3,4.3,-11],[2,3.4,-17],1.51);
  core(k,0,-14);common(k,{hatch:[-5.9,-18.42]});
  return k;
}
