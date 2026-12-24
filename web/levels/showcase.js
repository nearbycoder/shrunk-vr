import { Kit, S, M, A, K, qx, qy, qz, rot, ivory, red, brass, ink, light, identity, zero, pi, tau } from './kit.js';
import { Species, Mode, Gear, Kind, Size } from '../schema.js';
import { model } from './animals.js';
import { equipment, toolViews } from './tools.js';
import { parallax } from './engine.js';
import { structure, lamp, button } from './construction.js';
import { pickup, control } from './props.js';
import { chapters } from '../content.js';

const studio={sky:[.29,.674,.982],horizon:[1.65,1.185,.971],ground:[.539,.387,.324],sun:[3.852,3.286,2.27],fog:320};
const animalViews=[
  [.76,5.991],[.611,4.947],[.62,5.814],[.815,6.016],[.316,5.839],[.23,4.57],[.435,4.751],[.648,5.62],
  [.21,6.918],[.757,4.601],[.38,5.916],[1.771,9.521],[1.809,9.073],[1.611,9.112]
];
const structureViews=[
  [0,.382,0,19.25],[0,1.676,0,8.96],[0,3.43,0,13.07],[0,.924,0,5.327],[0,1.53,0,6.437],
  [0,1.85,0,12.86],[0,.491,0,4.126],[0,.28,0,22.61],[0,1.986,0,7.19],[0,1.8,0,6.73],[0,1.53,0,6.437]
];
export function plinth(type,id=0){
  const k=new Kit(chapters[0],1,Mode.creative,studio);
  let theta=.48,phi=.212,xyz=zero,distance=5,fov=40;
  if(type==='animal'){
    const [height,d]=animalViews[id];
    distance=d;xyz=[0,height,0];
    theta=pi-.727;phi=id>=Species.mouse?.136:.357;
    model(k,id);
  }else if(type==='gear'){
    const [x,y,z,d]=toolViews[id];
    equipment(k,id);distance=d;xyz=[x,y,z];
    if(id===Gear.glider||id===Gear.raft)phi=.51;
  }else if(type==='build'){
    const [x,y,z,d]=structureViews[id];
    structure(k,id,zero,0,id===0?12:id===7?15:7,1.46);
    distance=d;xyz=[x,y,z];theta=1.061;phi=.389;
  }else if(type==='item'){
    pickup(k,id,0,0);xyz=[0,.304,0];distance=2.688;phi=.661;
    k.parts=k.parts.slice(0,-36);
  }else if(type==='size'){
    xyz=[0,4.644,.21];distance=21;phi=.214;
    parallax(k);
  }else if(type==='puzzle'){
    theta=-.293;phi=.391;distance=12.218;xyz=[0,1.17,-2.77];
    k.spawn=[0,0,2.85];
    const n=control(k,[0,1.24,0],0,6,2,'Sprinkler','valve');
    k.bind(n,()=>{
      k.bezel([0,1.034,0],.365,1.24,steelBlue);
      k.globe([0,1.81,0],.761,red,M.lacquer);
      for(let i=0;i<25;i++){
        const t=i/24;
        k.part(S.sphere,M.glass,0x37bbe5,[0,1.81+t*1.4-3.03*t*t,-1.12-t*4.745],[.155,.155,.432],qx(.287-.98*t),A.wheel,tau/6,-tau/3);
      }
      k.part(S.reel,M.metal,brass,[0,1.81,-.587],[.37,1.088,.37],qx(pi/2),A.wheel,tau/6,-tau/3);
    });
    k.rod([0,.652,-5.818],.131,1.304,ink,M.metal);
    for(let i=0;i<6;i++){
      const angle=i*tau/6;
      k.soft([Math.sin(angle)*.793,1.446+Math.cos(angle)*.793,-5.818],[.444,.86,.421],0xffbc28,M.lacquer,qz(-angle));
    }
    k.ball([0,1.446,-5.818],.733,red,M.lacquer);
    k.bind(-5,()=>k.ring([0,1.446,-5.818],2.91,light,M.glow,qx(pi/2),true));
  }
  if(type!=='puzzle' && type!=='size'){
    const live=[];
    for(let j=0;j<k.parts.length;j+=18)if(k.parts[j+1]!==M.halo)live.push(...k.parts.slice(j,j+18));
    k.parts=live;
  }
  return {level:k,xyz,theta,phi,distance,fov};
}
const steelBlue=0xaec0c4;
export const roomOrbits=[
  [[-1,2.61,9.01],.081,.027,9.123],
  [[.32,5.414,-.669],.046,.058,15.21],
  [[4.58,3.975,4.41],-.326,.028,13.88],
  [[3.39,3.74,2.787],-.347,.108,15.91],
  [[.87,4.432,3.372],.034,.079,15.81],
  [[0,4.518,-19],.457,.004,13.639]
];
