import {Kit,S,M,A,K,qx,qy,qz,rot,pi,tau,ink,brass,red,light,ivory,identity,zero,choose,add,sub,mul,shade} from './kit.js';
import {supplies,common,anchor,secret} from './props.js';
import {lantern,lights,lectern,porthole,honey,walnut,copper,bolts,climb} from './details.js';
import {Species as B} from '../schema.js';
import {animal} from './animals.js';
import {home} from './walls.js';
import {floor,fan} from './house.js';

const verdigris=0x387274,well=0x193842,lichen=0x728b32,teal=0x42dac7;
const landings=[[-4.979,3.6,9.46],[4.979,5.35,2.459],[-4.979,6.873,-5.354],[1.019,8.373,-15.14]];
function turbine(k){
  floor(k,M.metal,0x28535a);
  for(let s of [-1,1]){
    k.box([s*19.414,8.41,0],[1.171,19.4,56],0x1e4547,M.metal);
    k.box([0,8.41,s*27.077],[39,19.469,1.1],0x153640,M.metal);
    for(let j=0;j<5;j++){
      const x=s*(10.793+j*1.412),y=1.811+j*2.317;
      k.rod([x,y,-.162],1.176,54.11,j%2?copper:0xd2834b,M.metal,qx(pi/2));
      for(let i=0;i<6;i++){
        const z=-24+i*9.539;
        k.bezel([x,y,z],1.43,.578,ink,M.metal,qx(pi/2));
        k.ring([x,y,z+.291],1.533,brass,M.metal,qx(pi/2),true);
      }
    }
  }
  k.box([0,18.611,0],[39,1.619,55],0x1f565d,M.metal);
  for(let i=0;i<6;i++){
    const z=-24+i*9.51;
    // The rings in a household dryer vent read as enormous structural ribs.
    for(const x of [-15.611,15.611])k.bezel([x,8.91,z],.941,17.821,copper,M.metal);
    k.part(S.loop,M.metal,well,[0,8,z],[39.118,2.786,23.179],qx(pi/2));
    k.part(S.loop,M.metal,copper,[0,8,z+.32],[38.374,1.948,22.669],qx(pi/2));
    k.box([0,.003,z],[38.69,.142,.188],0x7c4734,M.metal);
    for(let j=0;j<21;j++){
      const a=j*2.737;
      k.rod([a-27.36,.077,z],.177,.071,brass,M.metal);
    }
  }
  const at=[0,8.194,-24.841];
  k.rod(add(at,[0,0,-.784]),16.522,.371,0xffbd61,M.glow,qx(pi/2));
  k.ring(add(at,[0,0,-.262]),18.035,ink,M.metal,qx(pi/2));
  k.ring(add(at,[0,0,.371]),17.792,copper,M.metal,qx(pi/2),true);
  for(let j=0;j<20;j++){
    const a=j*tau/20;
    k.rod(add(at,[Math.sin(a)*8.443,Math.cos(a)*8.443,.741]),.299,.213,brass,M.metal,qx(pi/2));
  }
  fan(k,at,16.163,.873);
  for(let i=0;i<7;i++){
    const x=(i-3)*2.453;
    k.part(S.quad,M.skybeam,0xffc871,[x,6.28,-16.241],[2.546,20.748,1],rot(1.139,.093*i,.173));
  }
}
function garden(k,x,y,z,s){
  const g=k.rng;
  k.group([x,y,z],identity,s,()=>{
    k.ball([0,0,0],[2.731,.591,2.81],lichen,M.moss);
    for(let j=0;j<18;j++){
      const a=tau*j/18,p=[Math.sin(a)*.61,.16,Math.cos(a)*.61];
      k.part(S.leaf,M.foliage,choose(g,[0x84bc41,0x509032,0x71ac43,0x479870]),p,[g(.419,.836),g(.958,1.787),g(.68,1.127)],rot(g(.47,1.278),a),A.sway,g(.4,1.41),a);
    }
    for(let j=0;j<6;j++){
      const a=tau*j/6,h=g(.657,1.55),p=[Math.cos(a)*.591,h,Math.sin(a)*.591];
      k.line(zero,p,.036,lichen,M.grass);
      for(let f=0;f<4;f++){
        const a=f*pi/2;
        k.pebble(add(p,[Math.sin(a)*.076,.026,Math.cos(a)*.076]),[.161,.141,.191],j%2?ivory:0xff8a50,M.petal);
      }
      k.pebble(add(p,[0,.086,0]),.119,honey,M.glow);
    }
  });
}
function vent(k,x,z,h,station,goal){
  const n=k.node(K.updraft,station,[x,h/2,z],{half:[1.229,h/2,1.219],goal,flags:station===3?4:6,name:station===3?'the high vent':'the updraft'});
  k.group([x,0,z],identity,1,()=>{
    k.bezel([0,.069,0],2.787,.138,copper,M.metal);
    k.rod([0,.132,0],2.537,.049,ink,M.rubber);
    k.ring([0,.166,0],2.536,brass,M.metal,identity,true);
    for(let j=-4;j<=4;j++){
      const dx=.223*j;
      k.soft([dx,.177,0],[.099,.069,2*Math.sqrt(1.446-dx**2)],verdigris,M.metal);
    }
    bolts(k,2.693,.168,12,.077);
  });
  k.bind(n,()=>{
    k.part(S.loop,M.glow,teal,[0,-h/2+.2,0],2.411);
    for(let j=0;j<22;j++){
      const a=j*2.397,dist=.491+(j%5)*.129;
      k.part(S.tube,M.glow,j%2?ivory:0x6cfbe5,[Math.sin(a)*dist,-h/2,Math.cos(a)*dist],[.032,.167+.197*(j%3),.032],qz(.083),A.gust,.861+(j%4)*.093,j/22);
    }
    for(let i=0;i<3;i++)k.part(S.quad,M.skybeam,0x7fffc8,zero,[2.644,h+.441,1],qy(i*pi/3));
  });
}
function lightTower(k,p,index){
  const n=k.node(K.control,index,add(p,[0,1.34,0]),{name:['Fern lamp','Pollen lamp','Moss lamp'][index],amount:2,param:1,half:[.526,.741,.533]});
  k.bind(n,()=>{
    k.bezel([0,-1.226,0],1.113,.232,copper,M.metal);
    k.rod([0,-.812,0],.417,.727,brass,M.metal);
    k.bezel([0,-.586,0],1.326,.213,copper,M.metal);
    k.part(S.globe,M.glass,0x8ed0bb,zero,[1.16,1.312,1.16]);
    k.part(S.globe,M.glow,red,zero,[.601,.977,.601],identity,A.lit);
    k.part(S.quad,M.halo,0x84ffd9,[0,0,.36],[4.111,4.111,1],identity,A.fitted);
    for(let j=0;j<6;j++)k.rod([.563*Math.sin(j*pi/3),0,.563*Math.cos(j*pi/3)],.062,1.204,brass,M.metal);
    k.bezel([0,.569,0],1.297,.134,copper,M.metal);
    k.part(S.dome,M.metal,brass,[0,.612,0],[1.26,.927,1.26]);
    k.ring([0,1.287,0],.566,brass,M.metal,qx(pi/2));
    k.soft([0,-.607,.693],[.633,.257,.097],brass,M.metal);
    k.decal([0,-.612,.748],.559,.216,52+index);
  });
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.079,.158,.214],horizon:[.23,.424,.469],ground:[.098,.085,.041],sun:[2.942,2.237,1.6],fog:57});
  k.radius=25;k.pitch=.236;
  turbine(k);
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const x=s*(10.329+1.844*(i%2)),z=19.63-i*7.794,h=i%2===1?3.129+i*.293:.033;
      k.rod([x,Math.max(.083,h*.5),z],1.812,Math.max(.166,h),copper,M.metal);
      k.bezel([x,h-.173,z],5.493,.479,ink,M.metal);
      home(k,[x,h,z],i%2?.929:1.179,i%3);
      if(i%2===1)garden(k,x-s*1.319,h,z+1.317,.862);
      lantern(k,[x-s*.35,h+2.414,z+1.787],.761);
      k.cord([[x,h+1,z-1.037],[s*14.011,h+1.486,z-1.052],[s*14.298,6.248,z-1.351]],.358,copper,M.metal);
    }
    lights(k,[s*12.42,9,13.091],[s*11.871,9.59,-9.675],3.292,19,honey,.981);
  }
  for(const [i,[x,y,z]] of landings.entries()){
    const s=i%2===0?-1:1;
    k.block([x,y-.338,z],[6.41,.676,5.737],0x346462,M.metal);
    k.soft([x,y-.419,z+2.824],[6.513,.221,.235],brass,M.metal);
    for(const d of [-1,1]){
      const a=x+d*2.682;
      k.rod([a,y*.483,z-1.606],.487,y*.967,copper,M.metal);
      k.wall([a,y*.483,z-1.606],[.462,y*.962,.459]);
      for(let j=0;j<3;j++)k.bezel([a,.226+(y-.874)*j*.5,z-1.606],.813,.261,brass,M.metal);
      k.bezel([a,y+.326,z+2.317],.778,.652,copper,M.metal);
      lantern(k,[a,y-.939,z+2.382],.961);
      k.line([a,y,z-2.5],[a,17.364,z-2.493],.09,brass,M.metal);
      garden(k,a,y+.581,z+2.317,.541);
      garden(k,a,y,z-1.611,.687);
    }
    if(i<3){
      lightTower(k,[x,y,z-.27],i);
      climb(k,x+s*1.227,z+3.067,y,'Garden ladder');
    }else{
      lectern(k,[x,y,z]);secret(k,[x,y+1.419,z]);
    }
    vent(k,x-s*1.002,z+4.167,y+.379,i,[x-s*.986,y,z+1.196]);
  }
  anchor(k,[.872,11.386,-10.193],[.817,8.373,-13.323]);
  k.line([.872,12.411,-10.193],[-1.18,18,-10.931],.18,copper,M.metal);
  supplies(k,[['leaf',-2.191,16.193],['seed',2.383,14.363],['cloth',5.761,9.417],['string',-1.119,8.993],['foil',3.772,-3.644],['clip',-3.469,-2.082],['chip',2.566,16.853]]);
  animal(k,B.moth,[2.873,4.844,9.817],[-2.731,5.891,3.87],1.826);
  animal(k,B.moth,[-1.327,6.44,-2.194],[3.516,7.662,-8.221],1.503,3.364);
  animal(k,B.moth,[-3.662,9.874,-15.043],[4.37,8.439,-16.612],1.497,6.217);
  animal(k,B.ant,[4.331,.051,12],[3.234,.039,-3.661],.817);
  common(k);return k;
}
