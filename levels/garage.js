import { Kit, S, M, A, K, pi, tau, qx, qy, qz, rot, add, ink, brass, red, steel, light, ivory, identity, zero, choose } from './kit.js';
import { common, control, secret, tunnel, resident, anchor, cache, core } from './props.js';
import { Species as B } from '../schema.js';
import { animal } from './animals.js';
import { indoorSupplies, walls, floor, marble, target, cable, windowFrame } from './house.js';
import { button, lamp, pencil } from './construction.js';
import { component } from './components.js';
import { parallax } from './engine.js';

const iron=0x586269, copper=0xbd703e, handle=0xc38947, black=0x1b2130;
function screw(k,p,q,s){
  k.group(p,q,s,()=>{
    k.part(S.tube,M.metal,steel,zero,[.58,1.86,.58]);
    for(let j=0;j<8;j++)k.ring([0,-.76+j*.226,0],.817,iron,M.metal,qz(.124),true);
    k.part(S.point,M.metal,steel,[0,-1.185,0],[.58,.69,.58],qx(pi));
    k.rod([0,.94,0],1.128,.385,steel,M.metal);
    for(const a of [0,pi/2])k.soft([0,1.137,0],[.718,.016,.117],ink,M.metal,qy(a));
  });
}
function pegboard(k){
  k.soft([-9,15,-31.93],[39,31,1.4],0x9b6139,M.timber);
  for(let j=-12;j<=12;j++)for(let i=0;i<17;i++){
    k.lod(46,()=>k.part(S.tube,M.rubber,0x472d23,[-9+j*1.51,i*1.821+1.032,-31.212],[.343,.045,.342],qx(pi/2)));
  }
  for(const x of [-26,-15,-3,6]){
    k.rod([x,21.53,-29.36],.739,4.281,steel,M.metal,qx(pi/2));
    k.ball([x,21.53,-27.23],.997,iron,M.metal);
  }
  k.group([-26,14.293,-28.46],qz(-.146),1.05,()=>{
    k.soft(zero,[2.972,15,1.12],steel,M.metal);
    k.soft([0,0,.538],[1.998,11.753,.167],iron,M.metal);
    k.ring([0,7.72,0],6.429,steel,M.metal,qx(pi/2));
    for(const s of [-1,1]){
      k.soft([s*2.094,-9.38,0],[1.781,5.01,1.65],steel,M.metal,qz(s*.279));
    }
    k.ball([0,-7.741,0],[6.697,3.83,1.721],steel,M.metal);
  });
  k.group([-15,15.07,-28.86],qz(.185),1.087,()=>{
    k.part(S.cushion,M.timber,handle,zero,[2.6,17.423,2.089]);
    k.soft([0,-4,.361],[2.677,8.9,1.86],red,M.rubber);
    for(let j=0;j<7;j++)k.soft([0,-8+j*1.06,.376],[2.738,.283,1.932],wine,M.rubber);
    k.soft([0,7.89,0],[6.945,3.986,3.612],iron,M.metal);
    k.rod([-3.831,7.89,0],3.26,3.02,steel,M.metal,qz(pi/2));
    k.rod([-5.2,7.89,0],3.73,.899,iron,M.metal,qz(pi/2));
    k.soft([3.71,7.338,0],[4.398,2.42,3.271],iron,M.metal,qz(-.281));
  });
  for(const x of [-3,6]){
    k.rod([x,18.597,-28.986],3.82,8.255,x<0?red:0x1b8a8e,M.lacquer);
    k.rod([x,14.53,-28.986],3.941,.729,black,M.rubber);
    k.rod([x,8.717,-28.986],1.126,11.572,steel,M.metal);
    k.soft([x,2.63,-28.986],[1.471,1.629,.41],iron,M.metal);
  }
}
const wine=0x751920;
function wheel(k){
  k.group([21.624,11.716,-8.53],qy(-.67),1,()=>{
    k.ring(zero,25.02,black,M.rubber,qx(pi/2));
    k.rod(zero,18.121,5.321,black,M.rubber,qx(pi/2));
    k.ring([0,0,2.31],15.246,iron,M.metal,qx(pi/2));
    k.rod([0,0,2.92],4.203,1.631,steel,M.metal,qx(pi/2));
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      k.soft([Math.sin(a)*3.59,Math.cos(a)*3.59,3.086],[1.673,5.93,.815],steel,M.metal,qz(-a));
      k.part(S.tube,M.metal,iron,[1.363*Math.sin(a),1.363*Math.cos(a),3.819],[.827,.79,.827],qx(pi/2));
    }
    for(let i=0;i<44;i++){
      const a=i*tau/44;
      k.soft([11.732*Math.sin(a),11.732*Math.cos(a),0],[1.199,1.375,4.256],0x282936,M.rubber,rot(.12,0,-a));
    }
  });
  k.wall([21,10,-8.6],[17,20,12]);
}
function rig(k){
  const cup=[2.51,.12,5.32],at=[-2.49,.46,2.82];
  target(k,cup);marble(k,at,cup,.46,steel,1.95);
  for(let i=0;i<3;i++)control(k,[-2.53+i*2.53,1.24,10.86],[0,2,1][i],i===1?2:3,[2,1,1][i],['Horizontal carriage','Magnet power','Depth carriage'][i],i===1?'button':'dial');
  for(const x of [-4.62,4.62]){
    for(const z of [1.37,9.324]){
      k.rod([x,3.723,z],.463,7.444,steel,M.metal);
      k.rod([x,.339,z],1.042,.678,wine,M.lacquer);
      for(const y of [1.167,1.39,6.36,6.59])k.rod([x,y,z],.505,.146,brass,M.metal);
      k.rod([x,7.294,z],.875,.688,red,M.lacquer);
      k.soft([0,6.841,z],[9.23,.215,.34],iron,M.metal);
      k.wall([x,3.7,z],[.481,7.4,.486]);
    }
    k.soft([x,7.455,5.329],[.241,.163,8.23],brass,M.metal);
  }
  for(let j=0;j<3;j++){
    const x=j*2.5-2.49;
    k.rod([x,7.67,5.32],.147,8.33,steel,M.metal,qx(pi/2));
    k.rod([0,7.5,2.82+j*2.5],.184,9.323,iron,M.metal,qz(pi/2));
    for(let i=0;i<3;i++){
      const z=2.82+i*2.5;
      if(i===1&&j===2)continue;
      k.ring([x,.025,z],1.381,0xd6995b,M.lacquer,identity,true);
      for(let q=0;q<j+1;q++)k.pebble([x-.213+j*.065+q*.187,.04,z],.124,brass,M.metal);
    }
  }
  const hoist=k.node(K.waymark,5,[at[0],0,at[2]],{goal:cup,name:'Overhead magnet'});
  k.bind(hoist,()=>{
    k.soft([0,7.87,0],[1.416,.38,1.371],red,M.lacquer);
    k.rod([0,7.41,0],1.047,.416,black,M.metal);
    k.rod([0,5.17,0],.098,4.681,ink,M.metal);
    for(let i=0;i<8;i++)k.ring([0,3.37+i*.43,0],.242,brass,M.metal,identity,true);
    k.rod([0,3.01,0],.821,.651,black,M.metal);
    for(let j=0;j<7;j++)k.ring([0,2.69+j*.093,0],1.038,copper,M.metal,identity,true);
    k.rod([0,2.411,0],1.483,.462,red,M.lacquer);
    k.rod([0,2.16,0],1.438,.129,steel,M.metal);
    k.ring([0,2.403,0],1.561,0xffc444,M.glow,identity,true);
  });
  k.bind(-13,()=>{for(let i=0;i<3;i++)k.ring([0,.49+i*.58,0],1.9-i*.298,light,M.glow,identity,true)});
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.58,.428,.316],horizon:[1.19,.703,.299],ground:[.21,.129,.096],sun:[3.18,2.54,1.519],fog:72});
  walls(k,0x8a6149);floor(k,M.timber,0xbc7c4b);k.pitch=.042;
  pegboard(k);wheel(k);windowFrame(k,[19,21,-31],1.04);
  k.block([-17.83,2.432,3.329],[13.708,4.864,27.142],wine,M.metal);
  k.soft([-17.83,5.16,3.329],[14.161,.7,27.547],0xba7944,M.timber);
  k.wall([-17.83,5.16,3.329],[14.161,.7,27.547]);
  for(const y of [1.127,2.691,4.024]){
    k.soft([-17.83,y,16.959],[12.516,1.258,.341],red,M.lacquer);
    k.soft([-17.83,y,17.181],[6.72,.518,.284],steel,M.metal);
  }
  for(let j=0;j<5;j++)k.rod([-16.117,5.852+j*.707,9.124],7.726,.693,j%2?ink:steel,M.metal);
  k.node(K.ladder,0,[-10.179,.917,11.962],{name:'Cabinet runner',goal:[-12.14,5.51,11.962]});
  for(let j=0;j<9;j++)k.soft([-10.92,.318+j*.564,11.962],[.567,.23,2.295],steel,M.metal);
  anchor(k,[-9.7,7.18,10.48],[-12.284,5.51,11.23]);
  k.line([-9.7,8.51,10.48],[-16,8.551,10.48],.223,iron,M.metal);
  for(const s of [-1,1]){
    cable(k,[[s*4.44,1.17,-18],[s*6,.37,-15],[s*9,.31,-11],[s*5.4,.26,-4],[s*4.62,.37,1.34]],s<0?ink:0x8f2420,.419);
    for(let i=0;i<8;i++)screw(k,[s*k.rng(5.9,9.11),.47,k.rng(-21,1.2)],rot(pi/2,k.rng(-pi,pi)),k.rng(.61,1.075));
  }
  pencil(k,[11,.632,14],20,1.096,rot(pi/2,-.491));
  k.group([0,0,-20],identity,1,()=>parallax(k));
  k.wall([0,2.11,-20.31],[9.591,4.218,7.596]);
  collector(k);
  k.node(K.finish,0,[0,2.19,-15.961],{name:'Parallax Engine',half:[3.19,1.49,1.3]});
  rig(k);indoorSupplies(k);
  resident(k,5.32,-13.24,'clip',1);
  tunnel(k,[-11,.61,5.12],[-15,6.12,-2.51],.31);
  secret(k,[-17,6.2,-5.28]);cache(k,15,9.3);
  animal(k,B.dog,[13.46,0,6.53],[20,.07,20.69],3.89);
  animal(k,B.ant,[-6.321,.01,-4],[-3.673,.01,-9.235],.779);
  animal(k,B.beetle,[4.167,.04,16.53],[7.53,.03,10.594],1.21);
  core(k,-.77,-9.58);common(k,{hatch:[-19.18,-4.66,5.51,.36]});
  return k;
}
function collector(k){
  for(const s of [-1,1]){
    const x=3.957*s;
    k.soft([x,2.341,-16.189],[1.433,4.152,.619],0x6f2718,M.enamel);
    for(const j of [-1,1])k.bezel([x+j*.68,2.354,-15.897],.098,4.151,brass,M.metal);
    for(let i=0;i<3;i++){
      const y=3.618-i*1.29,sub=i+(s===-1?0:3);
      k.bezel([x,y,-15.829],1.224,.192,brass,M.metal,qx(pi/2));
      k.bezel([x,y,-15.729],1.135,.106,0x132124,M.rubber,qx(pi/2));
      k.decal([x,y,-15.658],.555,.424,52+sub);
      const socket=k.node(K.waymark,sub,[x,y,-15.52],{flags:32});
      k.bind(socket,()=>{
        k.ring([0,0,-.146],1.13,light,M.glow,qx(pi/2),true);
        k.bezel([0,0,-.128],1.092,.091,0x202831,M.metal,qx(pi/2));
        k.group(zero,identity,.514,()=>component(k,sub));
      });
    }
  }
}
