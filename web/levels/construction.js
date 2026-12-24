import {Kit,S,M,A,red,brass,ink,ivory,steel,light,pi,tau,rot,qx,qz,qy,zero,identity} from './kit.js';
import {Build as B, Layout as L, Out as O} from '../schema.js';

export function pencil(k,at,length,width,rotation,c=0xffb428){
  k.group(at,rotation,width,()=>{
    const l=length/width;
    k.part(S.tube,M.lacquer,c,zero,[1,l,1]);
    k.part(S.point,M.timber,0xf6d79e,[0,l*.5+.62,0],[1,1.26,1]);
    k.part(S.point,M.clay,ink,[0,l*.5+1.17,0],[.22,.3,.22]);
    k.rod([0,-l*.5-.38,0],1.05,.77,steel,M.metal);
    k.rod([0,-l*.5-.98,0],.95,.65,0xcd5959,M.rubber);
    for(const h of [.12,.24,.63])k.rod([0,-l*.5-h,0],1.09,.055,0x62635f,M.metal);
    k.line([-.21,-l*.5,.419],[-.21,l*.5,.419],.035,0xe7a529);
  });
}
export function button(k,p,r,c,q=identity){
  k.group(p,q,r,()=>{
    k.rod(zero,2,.33,c,M.lacquer);
    k.ring([0,.18,0],2.02,c,M.lacquer,identity,true);
    for(const x of [-.28,.28])for(const z of [-.28,.28])k.rod([x,.173,z],.27,.024,ink);
  });
}
export function bottleCap(k,p,r,c){
  k.group(p,identity,r,()=>{
    k.rod([0,.19,0],1.88,.38,c,M.metal);
    k.ring([0,.37,0],1.95,ivory,M.metal,identity,true);
    for(let i=0;i<20;i++)k.box([Math.sin(i*pi/10)*.946,.19,Math.cos(i*pi/10)*.946],[.19,.4,.085],c,M.metal,qy(i*pi/10));
    k.rod([0,.384,0],1.2,.02,ivory,M.lacquer);
    k.rod([0,.399,0],.98,.021,c,M.lacquer);
  });
}
export function lamp(k,p,s=1,c=0xffcb66){
  k.group(p,identity,s,()=>{
    k.rod([0,1,0],.12,2,ink,M.metal);
    k.rod([0,2,0],.48,.13,brass,M.metal);
    k.ball([0,2.25,0],[.43,.56,.43],c,M.glow);
    k.part(S.point,M.metal,red,[0,2.62,0],[.8,.38,.8]);
    k.halo([0,2.27,.1],1.5,c);
  });
}
export function structure(k,type,at,yaw,length,size){
  k.group(at,qy(yaw),1,()=>{
    const l=length;
    if([B.bridge,B.ramp,B.rail].includes(type)){
      const ramp=type===B.ramp, rise=ramp?l*.5:0;
      const y=z=>(.5-z/l)*rise;
      for(const side of [-1,1]){
        const x=side*.91;
        k.line([x,0,l*.5],[x,rise,-l*.5],.26,type===B.rail?steel:0xe6a04b,type===B.rail?M.metal:M.timber,S.rod);
        if(type!==B.rail){
          k.line([x,.65,l*.5],[x,rise+.65,-l*.5],.058,ivory);
          for(let i=0;i<=4;i++){
            const z=(.5-i/4)*l;
            k.rod([x,y(z)+.31,z],.115,.88,0xd89845,M.timber);
            k.rod([x,y(z)+.67,z],.18,.11,red);
          }
        }
      }
      for(let j=0;j<Math.ceil(l*2.1);j++){
        const z=l/2-j*.476-.2;
        k.soft([0,y(z),z],[2.24,.23,.425],j%3===0?0xe6a348:0xf4c87e,M.timber,qx(Math.atan2(rise,l)));
      }
      if(type===B.rail)button(k,[0,.16,l*.4],.88,red);
    }else if(type===B.shelter||type===B.tower){
      const tower=type===B.tower,h=tower?5:2.38;
      for(const x of [-1.22,1.22])for(const z of [-1.22,1.22]){
        k.rod([x,h*.5,z],.2,h,0xc0894c,M.timber);
        k.rod([x,h-.26,z],.25,.21,0xc63c26,M.fabric);
        k.line([x,.12,z],[x,h*.5,-z],.115,ivory,M.timber);
        k.line([x,h*.5,z],[x,h,-z],.115,ivory,M.timber);
      }
      if(tower){
        bottleCap(k,[0,4.63,0],1.75,red);
        for(let i=0;i<12;i++)k.line([-.54,.22+i*.41,1.28],[.54,.22+i*.41,1.28],.1,ivory,M.timber);
        for(const x of [-.5,.5])k.rod([x,2.5,1.28],.08,5,0xce9e69,M.timber);
        lamp(k,[-1,5,-.56],.76);
      }else{
        for(let j=0;j<8;j++){
          const a=tau*j/8;
          k.part(S.leaf,M.leaf,j%2?0x8dc64c:0x518e3b,[0,h+.57,0],[2.5,2.96,2.36],rot(1.89,a));
        }
        k.soft([0,.15,-.53],[2.3,.31,1.2],0x258883,M.fabric);
        k.soft([-.7,.33,-.58],[.57,.25,1.12],ivory,M.fabric);
        lamp(k,[1.43,0,1.23],.67);
      }
    }else if(type===B.bench){
      for(const x of [-1,1])k.rod([x,.33,0],.5,.77,steel,M.metal);
      k.soft([0,.79,0],[2.8,.23,1.47],0xa96838,M.timber);
      k.soft([.52,1.13,0],[.75,.58,.65],red,M.lacquer);
      for(const x of [.285,.756]){
        k.soft([x,1.463,0],[.248,.191,.703],steel,M.metal);
        k.soft([x,1.531,0],[.268,.052,.727],ink,M.rubber);
      }
      k.line([-.91,.959,-.313],[-.07,.959,-.311],.081,brass,M.metal);
      for(const z of [-.314,.314])k.line([-1.071,.99,z],[-.784,1.332,z],.054,ivory,M.timber);
      k.ring([.53,1.14,.33],.52,brass,M.metal,qx(pi/2));
      k.rod([-.58,1.03,.1],.61,.24,steel,M.metal);
    }else if(type===B.launcher){
      button(k,[0,.13,0],1.2,0xff673d);
      for(let i=0;i<4;i++)k.ring([0,.25+i*.14,0],1.15,steel,M.metal,identity,true);
      button(k,[0,.86,0],.91,0xffc344);
    }else if(type===B.lamp){lamp(k,zero,1.45)}
    else if(type===B.mill){
      k.rod([0,1.31,0],.24,2.62,steel,M.metal);
      for(let i=0;i<6;i++)k.part(S.feather,M.leaf,i%2?red:ivory,[0,2.56,0],[.5,1.4,.5],qz(i*pi/3),A.pinwheel,1.87);
      k.ball([0,2.56,.07],.35,brass,M.metal);
    }else{
      bottleCap(k,zero,1.25,ink);
      k.ring([0,1.62,0],3,type===B.gate?steel:brass,M.metal,qx(pi/2));
      if(type===B.gate){
        for(const s of [-1,1])k.soft([s*1.399,1.303,0],[.311,1.737,.478],red,M.metal);
        k.soft([0,3.061,0],[1.721,.338,.548],red,M.lacquer);
        k.decal([0,3.067,.285],1.372,.261,51);
      }else{
        k.rod([0,1.169,0],.134,1.944,steel,M.metal);
        k.globe([0,1.583,.149],.493,0xffb232,M.glow);
        k.ring([0,1.611,0],1.31,brass,M.metal,qx(pi/2),true);
        for(let j=0;j<5;j++) k.rod([0,.634+.116*j,0],.291,.08,red,M.lacquer);
      }
      k.ring([0,1.62,.12],2.78,type===B.gate?light:0xff963b,M.glow,qx(pi/2),true);
      k.halo([0,1.62,0],3.3,0x417870);
    }
  });
}
export function buildParts(b){
  const k=new Kit();
  for(let i=0;i<b[O.built];i++){
    const a=L.builds+i*L.buildStride;
    if(b[a]!==b[O.zone])continue;
    structure(k,b[a+1],[b[a+2],b[a+3],b[a+4]],b[a+5],b[a+6],b[a+7]);
  }
  return new Float32Array(k.parts);
}
export function planParts(type){
  const k=new Kit();
  const length=type===B.bridge?12:type===B.ramp?7:type===B.rail?15:3;
  structure(k,type,[0,0,0],0,length,1.4);
  return new Float32Array(k.parts);
}
