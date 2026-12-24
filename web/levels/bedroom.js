import {Kit,S,M,A,K,pi,tau,qx,qy,qz,rot,add,mul,ink,brass,red,steel,light,ivory,identity,zero,choose,shade} from './kit.js';
import {common,control,secret,tunnel,resident,anchor,cache,core,pickup} from './props.js';
import {Species as B} from '../schema.js';
import {animal} from './animals.js';
import {windowFrame,porcelain,jade,navy,indoorSupplies,walls,floor,marble,settlement,cable,pulley} from './house.js';
import {button,lamp,pencil} from './construction.js';

import { railway } from './railway.js';

const storybook=[0xbd3940,0x215479,0xf1b041,0x34928b,0x79477c,0xea6741];
function book(k,p,w,h,d,angle,c){
  k.group(p,qy(angle),1,()=>{
    k.soft(zero,[w*.969,h*.854,d*.96],0xf3dda9,M.pages);
    for(const s of [-1,1]) k.soft([0,s*h*.445,0],[w,h*.121,d],c,M.lacquer);
    k.soft([0,0,d*.452],[w,h,d*.132],c,M.fabric);
    for(const x of [-.425,-.37,.37,.425])k.soft([w*x,0,d*.518],[h*.073,.93*h,.095],brass,M.metal);
    k.soft([0,0,d*.521],[w*.525,h*.55,.108],shade(c,.68),M.fabric);
    k.decal([0,0,d*.522+.071],w*.507,h*.469,24+storybook.indexOf(c));
  });
  k.wall(p,[w*.95,h,d*.94]);
}
function block(k,p,c,scale=3.23,angle=.16){
  k.group(p,qy(angle),scale,()=>{
    k.soft(zero,[1,1,1],c,M.timber);
    k.soft([0,0,.51],[.816,.816,.037],ivory,M.timber);
    k.box([-.14,0,.539],[.095,.53,.045],c,M.clay,qz(-.38));
    k.box([.14,0,.539],[.095,.53,.045],c,M.clay,qz(.38));
    k.box([0,-.05,.545],[.31,.083,.042],c);
  });
  k.wall(p,[scale*.96,scale,scale*.96]);
}
function station(k){
  // The launch marble runs in a horizontal groove across the player's path.
  const start=[-5.2,.39,8.32],goal=[1.16,.393,8.32];
  marble(k,start,goal,.385,0xf75e21,.84);
  for(let i=0;i<2;i++)control(k,[-2.42+i*4.84,1.24,11.27],i,3,i+1,['West points','East points'][i]);
  control(k,[0,1.24,11.27],2,2,1,'Marble plunger','button');
  for(const x of [-2.42,2.42]) k.line([x,.37,11],[x,.17,9.49],.173,brass,M.metal);
  for(const z of [7.64,9.01])k.soft([-2.42,.081,z],[7.63,.16,.19],0xc18d59,M.timber);
  k.rod([-5.86,.42,8.32],.91,.84,0xbb3631,M.lacquer,qz(pi/2));
  for(let j=0;j<9;j++){
    const x=1.08+j*.73;
    k.part(S.round,M.lacquer,j%2?0xf4c74f:0xf7dcaa,[x,.741,8.32],[.25,1.46,.785],identity,A.drive,-1.246,j*.102);
    for(const sign of [-1,1])k.part(S.rod,M.rubber,ink,[x,.742+sign*.31,8.709],[.135,.025,.135],qx(pi/2),A.drive,-1.246,j*.102);
  }
  railway(k);
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.34,.249,.62],horizon:[1.22,.78,1.47],ground:[.26,.177,.224],sun:[3.714,2.19,1.15],fog:68});
  walls(k,0x6967a3,ivory);floor(k,M.timber,0xcc9565);
  k.pitch=.09;
  windowFrame(k,[-9,18,-31],1.07);
  k.block([0,1.154,-17.31],[45,2.308,21.15],0x874836,M.timber);
  k.part(S.cushion,M.fabric,0xefbdb0,[0,3.502,-17.31],[45,2.596,21.15]);
  k.wall([0,3.502,-17.31],[45,2.596,21.15]);
  for(const s of [-1,1]){
    const px=s===1?16.6:-11.8,pw=s===1?10.36:16.51;
    k.part(S.cushion,M.linen,s===1?0xc1c5fc:0xffefd0,[px,7.21,-20],[pw,4.67,10.18],rot(.15,.169*s,.08*s));
    k.wall([px,6.87,-20],[pw*.956,4.06,9.12]);
    k.group([px,7.21,-20],rot(.15,.169*s,.08*s),1,()=>{
      k.cord([[-pw*.46,-.336,4.463],[-pw*.397,-.04,4.875],[pw*.399,-.04,4.875],[pw*.464,-.27,4.498]],.132,0xc18cba,M.linen);
      for(let j=0;j<19;j++)k.line([pw*(-.367+j*.04),-.178,4.883],[pw*(-.359+j*.04),-.125,4.908],.031,0x94576c,M.linen);
    });
    k.rod([23.6*s,5.68,-8.46],2.11,11.36,0xc88b5e,M.timber);
    k.ball([23.6*s,11.78,-8.46],3.61,brass,M.metal);
  }
  for(let j=0;j<7;j++)book(k,[-12.72,1.04+j*2.05,9.39],10.91,2.06,8.44,.11*Math.cos(j*7),storybook[j%6]);
  for(let j=0;j<5;j++)book(k,[18.16,.716+j*1.431,14.7],9.45,1.43,7.23,.14*Math.sin(j),storybook[(j+2)%6]);
  for(let i=0;i<9;i++){
    const x=-15.33+i*3.68;
    if(Math.abs(x-6.97)>3.75)block(k,[x,1.69,-4.75],storybook[i%6],3.38,Math.sin(i)*.114);
  }
  block(k,[12.72,1.92,6.95],0xcc4434,3.84);block(k,[12.68,5.64,6.95],0x498fc7,3.58,-.21);
  for(let i=0;i<36;i++){
    const x=-26+i*1.48, y=19-5.5*Math.cos(x*.09);
    k.line([x,y,-7],[x+1.48,19-5.5*Math.cos((x+1.48)*.09),-7],.075,ink);
    k.ball([x,y-.27,-7],.424,i%2?0xffc467:0xff8b35,M.glow);
    k.halo([x,y-.27,-7],1.94,0xffae52);
  }
  station(k);pulley(k,-3.51,-6.12,5.25);
  upperStation(k);
  anchor(k,[1,8.33,-5.12],[1,4.8,-10]);
  k.line([1,9.63,-5.12],[1,13.52,-7],.096,ivory,M.fabric);
  indoorSupplies(k);
  settlement(k,-8,-1.23,.84);
  resident(k,-5.27,.89,'button',1);
  tunnel(k,[-12,.61,4.26],[-10,5.41,-10.11],.31);
  secret(k,[-14,5.26,-9.766]);cache(k,14,-10,4.8);
  animal(k,B.beetle,[1,.06,2],[9,.06,12],1.15);
  animal(k,B.mouse,[-14,0,-1.14],[-9,0,1.76],1.33);
  animal(k,B.butterfly,[1,7,-6.1],[5.11,7.73,-10],1.3);
  core(k,1.36,-12.09,4.8);common(k,{hatch:[-7.41,-12.13,4.8],exit:[-1,-18.37,4.8]});
  return k;
}
function upperStation(k){
  const x=6.97,floor=4.803;
  // Red buffer stops and a walk-through clock arch mark the upstairs terminus.
  for(const s of [-1,1]){
    const a=x+s*2.24;
    k.bezel([a,floor+2.81,-18.09],.268,5.621,0x2a7978,M.enamel);
    k.bezel([a,floor+.56,-18.09],.547,1.143,0x205261,M.enamel);
    k.bezel([a,floor+1.23,-18.09],.59,.18,brass,M.metal);
    k.bezel([a,floor+5.376,-18.09],.49,.25,brass,M.metal);
    k.cord([[a,floor+4.1,-18.09],[a-s*.333,floor+4.92,-18.09],[a-s*1.56,floor+5.62,-18.09]],.124,brass,M.metal);
    for(const z of [-21.4,-22.497]){
      k.soft([x+s*1.36,floor+.51,z],[.551,.998,.448],red,M.enamel,qx(-.26));
    }
    k.bezel([x+s*1.358,floor+.722,-21.169],.742,.354,ink,M.rubber,qx(pi/2));
    k.line([a,10.394,-18.091],[a,10.394,-15.21],.133,brass,M.metal);
    k.globe([a,10.202,-15.21],.324,0xffce77,M.glow);
    k.halo([a,10.202,-15.14],.83,0xfc9b3f);
  }
  k.soft([x,10.616,-18.091],[5.358,.758,.523],0x116560,M.lacquer);
  k.soft([x,11.005,-18.091],[5.654,.142,.793],brass,M.metal);
  k.bezel([x,10.016,-17.812],1.984,.52,0x88543d,M.metal,qx(pi/2));
  k.bezel([x,10.016,-17.512],1.79,.195,brass,M.metal,qx(pi/2));
  k.bezel([x,10.016,-17.39],1.648,.102,ivory,M.lacquer,qx(pi/2));
  for(let j=0;j<12;j++){
    const t=j/12*tau;
    k.soft([x+Math.sin(t)*.678,10.016+Math.cos(t)*.678,-17.313],[.051,.179,.043],ink,M.lacquer,qz(-t));
  }
  k.line([x,10.016,-17.291],[x+.198,10.639,-17.291],.06,ink);
  k.line([x,10.016,-17.242],[x-.291,10.233,-17.242],.087,ink);
  k.bezel([x,10.016,-17.193],.167,.176,red,M.lacquer,qx(pi/2));
  k.soft([x,floor+1,-21.634],[4.732,.316,.483],red,M.enamel);
  for(let j=-5;j<=5;j++)k.soft([x+j*.38,floor+1,-21.366],[.161,.33,.03],ivory,M.lacquer,qz(-.476));
}
