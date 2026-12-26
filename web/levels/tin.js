import {Kit,S,M,A,K,qx,qy,qz,rot,pi,tau,ink,brass,red,light,ivory,identity,zero,choose,add,sub,mul,shade} from './kit.js';
import {supplies,common,anchor,secret} from './props.js';
import {lantern,lights,lectern,porthole,honey,walnut,copper,bolts} from './details.js';
import {Species as B} from '../schema.js';
import {animal} from './animals.js';
import {railway} from './railway.js';
import {floor} from './house.js';

const oxblood=0x942336,slate=0x2f3965,sage=0x448d83,brick=0xbd674a,butter=0xf6c572;
const linen=0xffdbad,front=qx(pi/2),colours=[0xf59385,sage,brick,0x59788f,0xe7b35c,0x8f5475];
function sash(k,p,w,h,c,open){
  k.group(p,identity,1,()=>{
    k.soft(zero,[w+.252,h+.258,.186],c,M.timber);
    k.soft([0,0,.103],[w,h,.072],ink,M.enamel);
    k.soft([0,0,.151],[w-.14,h-.14,.048],open?honey:0x393557,open?M.glow:M.lacquer);
    k.soft([0,0,.2],[.087,h,.096],c,M.timber);
    k.soft([0,.095,.198],[w,.084,.092],c,M.timber);
    k.soft([0,-h*.5-.104,.116],[w+.46,.154,.391],linen,M.timber);
    if(open)k.halo([0,0,.23],2.89,0xf39b47);
  });
}
function cottage(k,p,s,a,tint,style=0){
  const levels=style%3+1,h=3.1+levels*2.56;
  const trim=style%2===1?0xffecce:0xf9d799,roof=style%2?oxblood:slate;
  k.group(p,qy(a),s,()=>{
    k.soft([0,h*.5,0],[5.728,h,4.752],tint,M.timber);
    for(let j=0;j<=levels;j++)k.soft([0,.171+2.53*j,0],[5.959,.278,4.843],trim,M.timber);
    for(const sign of [-1,1]){
      k.soft([sign*2.737,h*.51,2.388],[.297,h,.173],trim,M.timber);
      k.soft([sign*1.507,h+.776,0],[3.79,.321,5.653],roof,M.lacquer,qz(-sign*.581));
      k.soft([sign*1.518,h+.723,2.786],[3.84,.212,.154],trim,M.timber,qz(-sign*.581));
      k.soft([sign*3.054,h-.22,.011],[.293,.352,5.891],trim,M.timber);
      sash(k,[sign*1.716,1.337,2.413],.943,1.281,trim,true);
      for(let j=0;j<levels;j++){
        sash(k,[sign*1.244,3.923+j*2.531,2.413],1.344,1.513,trim,(j+style+sign+7)%3!==0);
        k.lod(25,()=>sash(k,[sign*2.869,3.883+j*2.46,1.301],.71,1.319,trim,false));
      }
    }
    for(let j=0;j<5;j++)k.box([0,h+.253+j*.299,0],[5.595-j*.89,.321,4.673],tint,M.timber);
    k.soft([1.617,h+1.552,-.939],[.87,2.254,.878],brick,M.timber);
    k.soft([1.617,h+2.629,-.939],[1.045,.221,1.046],trim,M.timber);
    porthole(k,[0,h+.577,2.407],.811,honey,0,trim);
    k.soft([0,1.176,2.472],[1.538,2.332,.177],trim,M.timber);
    k.soft([0,1.119,2.587],[1.217,2.126,.157],roof,M.lacquer);
    k.soft([0,1.547,2.688],[.811,.598,.081],0xffc65a,M.glow);
    k.soft([0,.514,2.694],[.754,.812,.074],shade(roof,1.284),M.enamel);
    k.ball([.431,1.014,2.736],.157,brass,M.metal);
    k.soft([0,.165,2.862],[1.89,.331,.651],linen,M.timber);
    if(style%2===1)for(let j=-5;j<=5;j++){
      const x=j*.453,c=j%2?tint:trim;
      k.soft([x,2.58,2.932],[.472,.143,1.383],c,M.linen,qx(.226));
      k.ball([x,2.417,3.561],[.473,.446,.148],c,M.linen);
    }
    k.shadow(zero,7.822,6.98);
  });
  k.wall(add(p,[0,h*s*.5,0]),mul([5.196,h,4.886],s));
}
function tower(k,p){
  k.group(p,identity,1,()=>{
    k.soft([0,5.23,0],[5.057,10.46,4.686],0xb5493a,M.timber);
    for(const y of [.417,3.21,6.08,10.626])k.soft([0,y,0],[5.56,.59,5.231],linen,M.timber);
    for(const x of [-2.346,2.346]){
      k.soft([x,5.023,2.261],[.324,10.226,.292],0xf7c963,M.timber);
      k.part(S.point,M.enamel,oxblood,[x,11.481,2.278],[.848,1.59,.878]);
      k.globe([x,12.306,2.278],.349,brass,M.metal);
    }
    k.part(S.point,M.enamel,0x20405c,[0,12.824,0],[7.001,5.169,7.041]);
    k.globe([0,15.395,0],.771,brass,M.metal);
    k.rod([0,16.007,0],.113,1.267,brass,M.metal);
    k.soft([.874,16.201,0],[1.793,.799,.104],red,M.fabric);
    sash(k,[0,1.616,2.332],1.911,2.239,linen,true);
    k.soft([0,4.779,2.412],[4.109,1.288,.269],0x60402f,M.timber);
    k.decal([0,4.799,2.566],4.03,1.206,63);
    k.bezel([0,8.264,2.496],4.055,.65,brass,M.metal,front);
    k.bezel([0,8.264,2.87],3.669,.126,slate,M.enamel,front);
    k.rod([0,8.264,2.97],3.433,.084,ivory,M.glow,front);
    for(let j=0;j<12;j++){
      const a=tau*j/12;
      k.soft([Math.sin(a)*1.456,8.264+Math.cos(a)*1.456,3.055],[j%3?.093:.17,j%3?.214:.381,.051],ink,M.enamel,qz(-a));
    }
  });
  const at=add(p,[0,8.264,3.129]),clock=k.node(K.waymark,0,at);
  k.bind(clock,()=>{
    k.part(S.round,M.enamel,ink,[0,.616,0],[.109,1.397,.052],identity,A.fan,-tau/3600,.473);
    k.part(S.round,M.enamel,ink,[0,.444,.069],[.163,1.187,.08],identity,A.fan,-tau/43200,-2.043);
    k.part(S.round,M.enamel,red,[0,.546,.142],[.071,1.82,.053],identity,A.second);
    k.bezel([0,0,.172],.308,.136,brass,M.metal,front);
  });
  k.wall(add(p,[0,5.128,0]),[5.123,10.597,4.718]);
}
function signals(k){
  for(let i=0;i<3;i++){
    const x=(i-1)*3.19,z=11.796;
    const lever=k.node(K.control,i,[x,1.075,z],{name:['West lever','Centre lever','East lever'][i],param:i===1?0:1,amount:2,half:[.896,.881,.516]});
    k.shadow([x,0,z],2.74,1.943);
    k.soft([x,.191,z],[1.916,.39,1.164],walnut,M.timber);
    k.soft([x,.428,z],[1.694,.159,1.042],brass,M.metal);
    k.soft([x,.672,z],[1.568,.469,.966],slate,M.enamel);
    k.decal([x,.69,z+.493],1.086,.421,52+i);
    k.bezel([x,1.076,z],.68,.501,oxblood,M.metal,front);
    k.bezel([x,1.076,z+.29],.328,.18,brass,M.metal,front);
    k.bind(lever,()=>{
      k.part(S.rod,M.metal,brass,[0,.596,0],[.112,1.29,.112],identity,A.switch,-1.296);
      k.part(S.globe,M.lacquer,red,[0,1.101,0],.527,identity,A.switch,-1.296);
      k.part(S.rod,M.lacquer,brass,[0,1.043,0],[.546,.072,.546],identity,A.switch,-1.296);
    });
    for(let j=-1;j<=1;j++)k.rod([x+j*.579,.192,z+.59],.184,.041,Math.abs(j-i+1)<2?0xffc84e:ink,Math.abs(j-i+1)<2?M.glow:M.clay,front);
    const pos=[x,3.507,z-.796],n=k.node(K.receiver,i,pos);
    k.rod([x,1.57,z-.808],.169,3.098,slate,M.metal);
    k.bezel(pos,1.293,.469,ink,M.enamel,front);
    k.ring(add(pos,[0,0,.249]),1.236,brass,M.metal,front,true);
    k.soft(add(pos,[0,.553,.331]),[1.339,.164,.812],slate,M.metal);
    k.bind(n,()=>{
      k.part(S.globe,M.glow,red,[0,0,.23],[.938,.927,.423],identity,A.lit);
      k.part(S.quad,M.halo,red,[0,0,.436],[2.615,2.615,1],identity,A.lit);
      // Each lit signal raises its white semaphore too, so the puzzle is
      // legible without relying on the difference between red and green.
      k.part(S.round,M.enamel,ivory,[0,.83,0],[.163,1.529,.107],qz(0),A.switch,pi/2,-pi/4);
      k.part(S.round,M.enamel,oxblood,[0,1.394,0],[.211,.26,.145],qz(0),A.switch,pi/2,-pi/4);
    });
    const h=i*1.493,rz=5.31-i*4.427;
    for(const sign of [-1,1]){
      const a=[2.77+sign*2.057,h+.552,rz];
      k.bezel(a,.369,1.036,slate,M.enamel);
      k.bind(n,()=>k.part(S.globe,M.glow,red,sub(add(a,[0,.641,0]),pos),.331,identity,A.lit));
    }
  }
}
function canopy(k,x,z){
  k.soft([x,5.874,z],[6.271,.497,17.951],0x793738,M.timber);
  for(let i=-4;i<=4;i++)k.soft([x,6.173,z+i*1.978],[6.359,.187,1.952],i%2?red:linen,M.linen);
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const px=x+side*2.711,pz=z-8.317+i*5.562;
      k.rod([px,2.81,pz],.291,5.634,sage,M.timber);
      k.line([px,4.079,pz],[x,5.862,pz],.229,sage,M.timber);
      k.bezel([px,.427,pz],.594,.841,slate,M.metal);
      for(const y of [.914,4.857,5.579])k.bezel([px,y,pz],.442,.193,brass,M.metal);
      k.wall([px,2.787,pz],[.374,5.6,.376]);
      if(side>0){
        k.rod([x,5.27,pz],.087,1.291,ink,M.metal);
        lantern(k,[x,4.585,pz],1.531);
      }
    }
  }
  for(const pz of [z-5.66,z-.12,z+5.646]){
    const px=x-1;
    for(let i=0;i<5;i++)k.soft([px+(i<3?i*.265:0),i<3?.753:.316*i+.095,pz],[.245,.152,2.91],red,M.timber);
    for(const s of [-1,1]){
      k.soft([px+.224,.392,pz+s*1.079],[.667,.739,.233],slate,M.metal);
      k.soft([px,1.127,pz+s*1.079],[.237,1.093,.169],slate,M.metal);
    }
  }
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.183,.151,.441],horizon:[.714,.384,.423],ground:[.139,.077,.124],sun:[2.513,1.798,1.307],fog:67});
  k.pitch=.144;k.radius=25;
  floor(k,M.timber,0xbf7543);
  k.block([0,2.4,-16.98],[44,4.8,16.077],0xac6945,M.timber);
  for(let i=0;i<15;i++){
    const x=-17.5+2.51*i;
    k.soft([x,2.351,-8.953],[2.396,4.857,.294],i%2?brick:0xa9523b,M.timber);
    k.soft([x,4.516,-8.738],[2.461,.585,.347],linen,M.lacquer);
    k.rod([x,2.774,-8.691],1.734,.316,slate,M.enamel,front);
    k.soft([x,1.344,-8.683],[1.734,2.779,.351],slate,M.timber);
  }
  for(let s of [-1,1]){
    for(let j=0;j<5;j++){
      const p=[s*(13.21+j%2*1.753),0,-5.531+j*6.747];
      cottage(k,p,1.107+j%2*.19,-s*1.329,choose(k.rng,colours),j%3);
    }
    for(let j=0;j<2;j++){
      const x=s*(7.329+7.941*j);
      cottage(k,[x,4.8,-19.387],1.204+.183*j,-s*.113,choose(k.rng,colours),2-j);
    }
    k.box([s*24.971,9.417,0],[1.173,22.771,55.221],0x433968,M.timber);
    k.box([0,9.417,s*26.614],[55.221,22.771,1.173],0x594066,M.timber);
    for(let j=0;j<14;j++){
      const z=22-j*2.94;
      k.rod([s*19.9,8.924,z],.323,19.371,0x79354b,M.timber);
      if(j%4===1)lights(k,[-14,11.031,z],[14,12.432,z-1.56],3.359,23,honey,1.353);
    }
    for(let j=0;j<14;j++)k.soft([s*9.058,.016,21.91-j*2.12],[.128,.037,1.93],butter,M.lacquer);
  }
  canopy(k,-6.912,7.312);
  tower(k,[.348,4.8,-20.443]);
  lectern(k,[-1.815,4.8,-13.627],1.197);secret(k,[-1.815,6.429,-13.627]);
  railway(k,2.77,true);signals(k);
  for(let j=0;j<265;j++)k.part(S.gem,M.glow,0xffddad,[k.rng(-23,23),k.rng(8.541,23.267),k.rng(-24.738,24)],k.rng(.036,.132),identity,A.sparkle,k.rng(.233,.899),k.rng(0,tau));
  animal(k,B.mouse,[7.536,0,-4.172],[6.916,0,11.487],1.451);
  // At noon the moth roosts low enough for its wings to enter the cab.
  // Keep its perch on the station side of the rails.
  animal(k,B.moth,[-1.48,5.888,4.228],[-3.918,3.916,8.712],1.181);
  animal(k,B.ant,[-3.541,4.824,-10.898],[4.583,4.814,-16.414],1.117);
  supplies(k,[['seed',2.487,15.976,0,4],['button',-3.241,14.576],['chip',-6.363,6.071],['cap',8.013,15.241],['cloth',-6.193,-11.167,4.8],['clip',5.871,-12.549,4.8]]);
  common(k);return k;
}
