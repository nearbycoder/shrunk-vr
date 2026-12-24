import {Kit,S,M,A,K,qx,qy,qz,rot,pi,tau,ink,brass,red,light,steel,ivory,identity,zero,choose,add,mul,shade} from './kit.js';
import {supplies,common,anchor,secret} from './props.js';
import {bolts,lantern,lectern,copper,honey} from './details.js';
import {Species as B} from '../schema.js';
import {animal} from './animals.js';
import {floor} from './house.js';
const frost=0xcaf2ff,blue=0x6ab6da,gold=0xffb137,front=qx(pi/2);

// The normal of each silver disc is local +Z. The head rotates on its yoke
// through the same angle that game/optics.blood uses to trace the beam.
function mirror(k,index,p,angle,target){
  const id=k.node(K.control,index,p,{angle,amount:4,param:target,half:[1.108,1.128,.419],name:['Shore mirror','Ridge mirror','Summit mirror'][index]});
  k.bind(id,()=>{
    k.shadow([0,-1.53,0],3.112);
    k.bezel([0,-1.436,0],1.875,.167,ink,M.enamel);
    k.bezel([0,-1.303,0],1.734,.17,copper,M.metal);
    k.rod([0,-1.186,0],1.48,.065,0x1c4747,M.enamel);
    for(let j=0;j<8;j++){
      const a=j*pi/4;
      k.soft([Math.sin(a)*.618,-1.141,Math.cos(a)*.618],[.07,.036,.209],j%4===target?gold:ivory,j%4===target?M.glow:M.clay,qy(a));
    }
    k.rod([0,-1.1,0],.364,.399,brass,M.metal);
    const spin=(shape,mat,c,at,size,q=identity)=>k.part(shape,mat,c,at,size,q,A.wheel,pi/4);
    spin(S.reel,M.enamel,copper,zero,[2.031,.137,2.031],front);
    spin(S.rod,M.mirror,0xbfeeff,zero,[1.873,.171,1.873],front);
    for(const s of [-1,1]){
      spin(S.loop,M.metal,brass,[0,0,s*.082],2.023,front);
      spin(S.loop,M.glow,0xffc373,[0,0,s*.106],1.855,front);
      spin(S.rod,M.metal,brass,[s*1.012,0,0],[.291,.314,.291],qz(pi/2));
      spin(S.globe,M.enamel,red,[s*1.159,0,0],.263);
      spin(S.round,M.lacquer,red,[0,-1.078,s*.558],[.102,.077,.357]);
      spin(S.point,M.glow,0xff9e1b,[0,-1.065,s*.765],[.243,.174,.061],qx(s*pi/2));
      for(let j=0;j<4;j++){
        const a=(j+.5)*pi/2;
        spin(S.sphere,M.metal,ivory,[Math.cos(a)*.981,Math.sin(a)*.981,s*.112],.089);
      }
    }
  });
}
function optics(k){
  const lamp=[-6,1.53,16.664],a=[-6,1.53,9],b=[6,1.53,9],c=[6,1.53,-6],end=[-5,1.53,-6];
  k.group(lamp,identity,1,()=>{
    k.shadow([0,-1.53,0],3.6,2.294);
    k.bezel([0,-1.424,0],2.078,.201,ink,M.metal);
    bolts(k,1.848,-1.302,10,.092);
    for(let s of [-1,1])k.rod([s*.594,-.818,0],.129,1.282,brass,M.metal);
    k.bezel([0,0,.561],1.36,1.162,red,M.enamel,front);
    for(let i=0;i<7;i++)k.ring([0,0,.211+i*.138],1.52,i%2?ink:copper,M.metal,front,true);
    k.bezel([0,0,-.03],1.579,.142,brass,M.metal,front);
    k.rod([0,0,-.117],1.11,.12,gold,M.glow,front);
    k.halo([0,0,-.227],3.486,gold);
    k.bezel([0,0,1.161],1.074,.173,ink,M.metal,front);
    k.bezel([0,0,1.282],.512,.132,gold,M.glow,front);
  });
  mirror(k,0,a,0,1);mirror(k,1,b,-pi/4,2);mirror(k,2,c,0,3);
  for(let i=0;i<5;i++){
    const id=k.node(K.beam,i,lamp,{goal:a});
    k.bind(id,()=>{
      k.part(S.tube,M.glow,0xffd356,zero,[.058,1,.058],front,A.ray);
      k.part(S.tube,M.skybeam,0xff9b28,zero,[.226,1,.226],front,A.ray);
      k.part(S.sphere,M.glow,0xffefac,zero,.193,identity,A.flare);
      for(const q of [identity,qy(pi/2)])k.part(S.quad,M.halo,0xffb850,zero,[1.312,1.312,1],q,A.flare);
    });
  }
  const id=k.node(K.receiver,0,end,{half:[.689,.78,.57]});
  k.bind(id,()=>{
    k.bezel([0,-1.443,0],1.544,.176,brass,M.metal);
    k.rod([0,-.892,0],.447,.965,copper,M.metal);
    for(const s of [-1,1])k.ring([0,-.89+.211*s,0],.538,brass,M.metal);
    k.globe(zero,1.553,ink,M.lacquer);
    for(const a of [0,pi/2]){
      k.group(zero,qy(a),1,()=>{
        k.bezel([0,0,.583],1.041,.263,brass,M.metal,front);
        k.part(S.globe,M.glow,red,[0,0,.714],[.842,.842,.28],identity,A.lit);
        k.part(S.quad,M.halo,0x54ffab,[0,0,.81],[3.31,3.31,1],identity,A.fitted);
      });
    }
  });
}
function strawberry(k){
  const center=[-7,5.8,-12.448];
  k.group(center,rot(.082,.216,-.233),1,()=>{
    k.part(S.berry,M.berry,0xef152a,zero,[8.87,9.52,8.876]);
    for(let j=0;j<11;j++){
      const a=j*tau/11;
      k.group([0,4.59,0],qy(a),1,()=>{
        k.part(S.leaf,M.foliage,j%2?0x61932a:0x359849,[0,0,.123],[1.567,3.764,1.747],qx(1.541+.528*Math.sin(a*3)));
        k.pebble([0,.231,.873],[.486,.316,1.378],0x7baf39,M.foliage);
      });
    }
    k.cord([[0,4.18,0],[.48,5.579,-.298],[1.778,6.576,-.242]],.537,0x608034,M.grass);
    for(let j=0;j<58;j++){
      const a=j*2.397,h=2.763+1.937*Math.sqrt(j/58),r=4.46*Math.sqrt(Math.max(0,1-(h/4.76)**2))*(.939+.71*h/9.52);
      k.pebble([r*Math.sin(a),h,r*Math.cos(a)],k.rng(.131,.399),frost,M.ice);
    }
  });
  k.part(S.cushion,M.ice,blue,[-7,.416,-12.8],[13.43,2.436,10.174]);
  k.wall([-7,.674,-12.8],[12.723,1.941,9.844]);
  k.wall(center,[7.57,8.21,7.46]);
  for(const s of [-1,1]){
    k.part(S.cushion,M.glass,0xb2ecff,[-7+s*4.49,4.31,-12.8],[2.859,8.7,9.703],rot(0,.048,-s*.069));
    k.part(S.cushion,M.ice,blue,[-7+s*4.8,1.413,-10.628],[3.172,3.544,5.161],rot(.171,.128*s,.049));
  }
  const ice=k.node(K.door,0,[-7.722,1.449,-5.547],{half:[1.394,1.446,1.312]});
  k.bind(ice,()=>{
    k.part(S.cushion,M.glass,0x92dfff,zero,[2.788,2.9,2.54],rot(-.129,.114,.069));
    for(let j=0;j<17;j++){
      const a=j*tau/17,h=k.rng(.392,1.459);
      k.part(S.point,M.ice,frost,[Math.sin(a)*1.316,-1.393+.5*h,Math.cos(a)*1.256],[.323,h,.36],rot(.335,a,.111));
    }
  });
  lectern(k,[-7.722,0,-5.547],1,0x855138);
  secret(k,[-7.722,1.44,-5.547]);
}
function glacier(k){
  const r=k.rng;
  floor(k,M.ice,0x77bddd);
  for(let s of [-1,1]){
    k.box([s*26.778,9,0],[2.21,22.64,56],0x5c7d9b,M.tile);
    k.box([0,9,s*26.981],[56,22.79,2.34],0x5c7d9b,M.tile);
    for(let j=0;j<11;j++){
      const z=-23+j*4.58,x=s*r(14.471,19.986);
      const h=r(4.2,11),w=r(6.799,9.819);
      k.part(S.cushion,M.ice,choose(r,[0x4f92be,0x6ea4da,0x739ecd]),[x,h*.294,z],[w,h,7.414],rot(r(-.16,.16),r(-.48,.48),r(-.263,.263)));
      k.wall([x,h*.294,z],[w*.817,.921*h,6.87]);
      k.part(S.cushion,M.ice,0x4c7fb4,[x+s*4.69,10.1,z],[8,8,9.31],rot(-.132,r(-.22,.22),s*.206));
      k.part(S.cushion,M.glass,0xc1efff,[x,h*.757,z],[w*.91,h*.181,6.42],rot(-.24,r(-.4,.4),r(-.32,.32)));
    }
    for(let j=0;j<76;j++){
      const x=s*r(8.725,14.694),z=r(-21.13,23.78),h=r(.571,3.267);
      k.part(S.point,j%3===0?M.glass:M.ice,j%2?0x8dceef:0xaaddf9,[x,h*.384,z],[h*.419,h,h*.439],rot(r(-.45,.45),.546,s*r(-.231,.542)));
    }
    for(let j=0;j<10;j++){
      const x=r(-17,16);
      if(s>0&&Math.abs(x)<4)continue;
      k.part(S.cushion,M.ice,0x6199cd,[x,r(0,3.656),s*22.827],[r(4.23,10.539),r(6.39,13.48),9.97],rot(.024,r(-.215,.215),r(-.28,.28)));
    }
  }
  // The drawer light shines down through a bank of faceted icicles.
  k.soft([0,16.2,0],[52,2.248,53],0x406984,M.metal);
  for(const z of [-18,-4,9,21]){
    k.soft([0,14.54,z],[33,1.58,2.921],blue,M.ice);
    for(let i=0;i<30;i++){
      const x=r(-15.78,15.68),l=r(.681,Math.abs(x)>6?8.687:5.982),d=.131+l*.167;
      k.part(S.point,M.glass,frost,[x,13.913-l*.487,z+r(-.62,.62)],[d,l,d],qz(pi));
      k.part(S.point,M.ice,0xaff5ff,[x,13.838-l*.447,z],[d*.654,l*.889,d*.659],qz(pi));
      if(i%5===1)k.ball([x,13.806-l,z],.18,0xb7fbff,M.glow);
    }
  }
  k.soft([4.624,10.116,-21.05],[14.92,6.827,2.27],frost,M.ice);
  k.soft([4.624,10.116,-19.791],[13.574,5.653,.813],0x374b6b,M.metal);
  k.soft([4.624,10.116,-19.286],[12.713,4.768,.577],0xb4fbff,M.glow);
  for(let x=-1;x<12;x+=1.6)k.soft([x,10.11,-18.889],[.193,4.899,.312],frost,M.lacquer);
  for(let i=0;i<16;i++){
    const p=[r(-9,9),.034,r(-11,17)];
    if(Math.abs(p[0])<2.7)continue;
    k.part(S.pebble,M.ice,frost,p,[r(.248,1.346),.096,r(.096,.891)],qy(i*3.1415));
  }
  for(let j=0;j<235;j++)k.part(S.gem,M.sparkle,0xa6dcfe,[r(-14,14),r(.17,12),r(-16,21)],r(.026,.071),identity,A.sparkle,r(.141,1.612),r(0,13),25);
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.06,.295,.58],horizon:[.356,.769,1.381],sun:[2.953,3.816,4.858],ground:[.198,.344,.429],fog:58});
  k.radius=25;k.pitch=.121;
  glacier(k);strawberry(k);optics(k);
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const p=[s*8.78,.818,14.776-4.42*j];
    k.part(S.gem,M.ice,frost,add(p,[0,-.657,0]),[1.422,.757,1.497]);
    lantern(k,p,.998);
  }
  supplies(k,[['seed',-1.987,15.72],['band',3.77,12.993],['foil',-2.881,1.3],['clip',1.731,-5.719],['chip',-3.49,8.713],['cloth',4.44,-11.717]]);
  animal(k,B.moth,[4,6.108,-12],[-3.281,4.844,-7.413],1.429);
  common(k);return k;
}
