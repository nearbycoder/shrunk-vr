import {S,M,A,K,qx,qy,qz,rot,pi,tau,ink,red,brass,steel,light,ivory,identity,zero,add} from './kit.js';
import {control} from './instruments.js';

export function sprinklerHead(k,origin){
  const n=control(k,origin,0,6,2,'Sprinkler','valve');
  const axis=qz(pi/2),a=tau/6,phase=-a*2;
  k.bind(n,()=>{
    k.bezel([0,1.01,0],.46,1.28,steel,M.metal);
    for(let i=0;i<4;i++)k.bezel([0,.824+i*.176,0],.509,.063,0x7a5539,M.metal);
    k.bezel([0,1.559,0],.697,.25,brass,M.metal);
    k.globe([0,1.818,0],.753,red,M.enamel);
    k.bezel([0,2.166,0],.338,.081,brass,M.metal);
    k.part(S.reel,M.metal,brass,[0,1.81,-.65],[.391,1.23,.391],qx(pi/2),A.wheel,a,phase);
    for(let i=0;i<3;i++)k.part(S.reel,M.metal,0xc48236,[0,1.81,-.634-i*.083],[.448,.052,.448],qx(pi/2),A.wheel,a,phase);
    k.part(S.reel,M.rubber,ink,[0,1.81,-1.167],[.488,.388,.488],qx(pi/2),A.wheel,a,phase);
    k.part(S.reel,M.metal,brass,[0,1.81,-1.331],[.508,.082,.508],qx(pi/2),A.wheel,a,phase);
    k.part(S.jet,M.stream,0x38c4e6,[0,1.81,-1.364],1,identity,A.wheel,a,phase);
    for(let j=0;j<18;j++){
      const large=j%4===1;
      const pos=[Math.sin(j*6.71)*.128,1.81+.103*Math.cos(j*3.623),-1.355];
      k.part(S.sphere,large?M.dew:M.stream,0x9df2ff,pos,large?[.054,.056,.163]:[.036,.043,.12],identity,A.jet,a,j/18,22);
    }
  });
  const base=add(origin,[0,.004,-6.39]),amber=0xf58f19;
  const rotor=k.node(K.waymark,0,base,{name:'Water wheel',flags:16});
  k.bind(rotor,()=>{
    for(const s of [-1,1]){
      k.line([s*.624,-1.167,.476],[s*.624,0,0],.138,0x6c5139,M.timber);
      k.line([s*.624,-1.167,-.476],[s*.624,0,0],.138,0x926331,M.timber);
      k.rod([s*.638,0,0],.34,.163,red,M.enamel,axis);
      k.bezel([s*.739,0,0],.236,.11,brass,M.metal,axis);
      k.ring([s*.365,0,0],1.486,brass,M.metal,axis,true);
    }
    k.bezel(zero,.184,1.672,steel,M.metal,axis);
    k.bezel(zero,.412,.747,0xb34e29,M.enamel,axis);
    for(let j=0;j<8;j++){
      const t=tau*j/8,h=Math.cos(t),z=Math.sin(t);
      for(const s of [-1,1]){
        k.part(S.round,M.timber,0xb37a38,[s*.353,h*.413,z*.413],[.077,.682,.079],qx(t),A.paddle);
        k.part(S.sphere,M.metal,steel,[s*.453,h*.82,z*.82],.106,identity,A.paddle,0,0,17);
      }
      k.part(S.round,M.lacquer,j%2?amber:0xffc43b,[0,.824*h,.824*z],[.931,.322,.186],qx(t-.26),A.paddle);
    }
    for(let i=0;i<17;i++){
      const d=i%2?.044:.081;
      k.part(S.sphere,M.stream,0xb4fcff,[.397*Math.sin(i*7),.632+.1*Math.cos(i*13),.662],[d,d*1.527,d],identity,A.foam,2.145,i/17,22);
    }
    k.bezel([.908,0,0],.682,.193,brass,M.metal,axis);
    k.rod([.912,0,0],.489,.248,0x752913,M.rubber,axis);
    for(const s of [-1,1])k.bezel([.905+s*.124,0,0],.684,.066,brass,M.metal,axis);
  });
  return n;
}

// Flexible ribs follow the folded leaf mesh. A lash of thread around the
// gunwales carries a little storm lantern and the tiller is a wooden spoon.
export function leafFerry(k,x,z,goal){
  const n=k.node(K.ride,0,[x,.342,z],{name:'Leaf ferry',half:[1.79,.733,1.97],goal,amount:3.55,angle:z<0?pi:0});
  const hazel=0x945729,cord=0xf2d097;
  k.bind(n,()=>{
    k.globe([0,-.228,0],[2.773,.441,3.575],0x45752d,M.leaf);
    k.part(S.hull,M.foliage,0x89c531,[0,-.089,0],[3.628,3.48,4.494]);
    k.part(S.hull,M.foliage,0x558f29,[0,-.153,0],[3.714,3.46,4.611]);
    const ribs=[],rails=[[],[]];
    for(let i=0;i<17;i++){
      const t=i/16,a=Math.sin(pi*t),v=(t-.5)*4.494;
      const w=3.628*(.014+.48*Math.sqrt(a)*(.78+.328*t)),h=.432*(1-a);
      ribs.push([0,h-.084,v]);
      for(const s of [-1,1]){
        const p=[s*w,h+.361+.0626*s*Math.sin(t*20.7),v];
        rails[s<0?0:1].push(p);
        if(i%2===0&&i>1&&i<15){
          k.line([0,h-.054,v+.25],[s*w*.71,h+.111,v],.05,0xd4e26b,M.leaf);
          k.line([s*w*.71,h+.111,v],p,.052,0xc7df65,M.leaf);
        }
      }
    }
    for(const line of rails)k.cord(line,.068,0xc4d653,M.leaf);
    k.cord(ribs,.093,0xe2e883,M.leaf);
    for(let j=0;j<7;j++){
      const y=.082+Math.abs(j-3)*.042,z=-.982+j*.32;
      k.soft([0,y,z],[2.58-.092*(j-3)**2,.124,.307],j%2?0xc5904b:0xe8ae61,M.timber,qy(.021*Math.sin(j*3)));
      for(const s of [-1,1]){
        const a=(1.012-.039*(j-3)**2)*s;
        k.line([a,y+.073,z-.171],[a,y+.073,z+.171],.043,hazel,M.linen);
        k.line([a-.064,y+.071,z],[a+.064,y+.071,z],.043,cord,M.linen);
      }
    }
    k.line([-1.39,.19,.157],[-1.39,.967,.157],.086,hazel,M.timber);
    k.cord([[-1.39,.961,.157],[-1.336,1.136,.157],[-1.21,1.16,.157],[-1.151,1.04,.157]],.042,brass,M.metal);
    k.bezel([-1.145,.818,.157],.318,.094,red,M.lacquer);
    k.globe([-1.145,.937,.157],[.224,.268,.224],0xffc26a,M.glow);
    k.bezel([-1.145,1.051,.157],.29,.09,hazel,M.metal);
    k.halo([-1.145,.927,.199],.694,0xffb62d);
    k.line([.553,1.002,-1.1],[1.709,.217,.773],.091,hazel,M.timber);
    k.globe([1.808,.239,1.003],[.352,.096,.771],0xe69d49,M.timber,rot(.252,.474,.091));
    k.ring([1.425,.377,.325],.211,brass,M.metal,qx(pi/2));
    for(const s of sides)k.globe([s*.998,-.216,0],[.455,.38,3.391],hazel,M.cork);
  });
  return n;
}
const sides=[-1,1];
