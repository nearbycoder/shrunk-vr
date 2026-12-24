import {Kit,S,M,A,K,qx,qy,qz,rot,pi,tau,ink,brass,red,light,ivory,identity,zero,choose,add,sub,mul,shade} from './kit.js';
import {supplies,common,anchor,secret} from './props.js';
import {pad,lantern,lights,lectern,porthole,honey,walnut,copper,bolts,climb} from './details.js';
import {Species as B} from '../schema.js';
import {animal} from './animals.js';
import {button,pencil} from './construction.js';
import {spool,yarn} from './textiles.js';
import {floor} from './house.js';
import {alongY} from '../engine/view.js';

const cord=0xcc3928,denim=0x1e7477,ochre=0xf3ae30,rose=0xb03049,flock=0xffcca3;
const tones=[denim,ochre,rose,0xb15933,0x793343,0x8c97bf];
const dock=5.25,tower=-7.08;
function pulley(k,p,q=identity){
  k.group(p,q,1,()=>{
    k.bezel(zero,1.003,.321,walnut,M.metal,qx(pi/2));
    for(const s of [-1,1]){
      k.bezel([0,0,s*.149],1.212,.126,brass,M.metal,qx(pi/2));
      k.ring([0,0,s*.211],.884,0xa75127,M.metal,qx(pi/2),true);
      k.bezel([0,0,s*.203],.334,.181,ink,M.metal,qx(pi/2));
      k.rod([0,0,s*.309],.209,.054,brass,M.metal,qx(pi/2));
    }
  });
}
function frame(k,x,z,h,bottom=0){
  const tall=h-bottom;
  k.bezel([x,bottom+.167,z],1.154,.332,walnut,M.timber);
  k.rod([x,bottom+tall*.5,z],.312,tall,copper,M.metal);
  for(const y of [bottom+.49,h-.849,h-.594,h-.228,h]){
    k.bezel([x,y,z],.546,.17,brass,M.metal);
  }
  k.line([x,h-.33,z],[x*.51,h+.18,z],.126,brass,M.metal);
  lantern(k,[x,h+.545,z],.927);
}
function loom(k){
  const h=4.91,end=9.788;
  for(let i=0;i<3;i++){
    const s=i-1,x=s*2.767,z=i===1?10.09:8.947;
    const p=[x,1.316,z];
    const id=k.node(K.control,i,p,{param:1,amount:2,half:[.704,.819,.541],name:['Left cord','Button wheel','Right cord'][i]});
    k.shadow([x,0,z],2.981,1.423);
    k.bezel([x,.147,z],1.188,.278,walnut,M.timber);
    k.rod([x,.528,z],.419,.871,copper,M.metal);
    k.bezel([x,.268,z],.892,.261,brass,M.metal);
    k.bind(id,()=>{
      k.bezel(zero,1.411,.54,0x732527,M.enamel,qx(pi/2));
      k.ring([0,0,.286],1.37,brass,M.metal,qx(pi/2));
      k.rod([0,0,.287],1.087,.053,ink,M.felt,qx(pi/2));
      k.part(S.sphere,M.glow,red,[0,.576,.357],.153,identity,A.lit);
      if(i===1){
        for(let j=0;j<4;j++)k.rod([.164*(2*Number(j%2)-1),.164*(2*Number(j>1)-1),.427],.093,.283,ivory,M.lacquer,qx(pi/2));
        k.ring([0,0,.343],.947,0xb56b3a,M.metal,qx(pi/2),true);
        k.part(S.reel,M.enamel,red,[0,0,.444],[.89,.171,.89],qx(pi/2),A.fitted);
        k.part(S.loop,M.metal,brass,[0,0,.53],.923,qx(pi/2),A.fitted);
        k.part(S.quad,M.halo,0xfc9135,[0,0,.549],[1.65,1.65,1],identity,A.fitted);
        return;
      }
      k.bezel([0,0,.426],.333,.363,copper,M.metal,qx(pi/2));
      k.bezel([0,0,.617],.462,.104,brass,M.metal,qx(pi/2));
      for(let j=0;j<3;j++)k.part(S.ring,M.knit,cord,[0,0,.397+j*.062],.553,qx(pi/2),A.fitted);
      const path=[[x*.91,1.321,z],[x*.827,h-.263,5.17],[s*1.306,h,5.17],[s*1.306,end,tower],[s*2.453,end,tower],[s*2.453,dock+1.15,tower-1.067]];
      for(let j=1;j<path.length;j++){
        const u=path[j-1],v=path[j],d=sub(v,u);
        k.part(S.rod,M.knit,cord,sub(mul(add(u,v),.5),p),[.119,Math.hypot(...d),.119],alongY(d),A.fitted,1);
      }
    });
    if(!s)continue;
    frame(k,s*2.484,5.083,h);frame(k,s*2.484,tower-.46,end,dock);
    pulley(k,[s*2.021,h-.264,5.26]);
    pulley(k,[s*2.021,end-.234,tower]);
  }
  for(const [z,y] of [[5.083,h],[tower-.46,end]])k.line([-2.487,y-.57,z],[2.487,y-.57,z],.152,copper,M.metal);
  // The carrier and the two ropes use the same slope. Their handles stay
  // at eye level, including in the middle of the crossing.
  const n=k.node(K.ride,8,[0,.486,5.17],{name:'Button ferry',goal:[0,dock,tower-2.87],half:[1.79,1.37,1.69],amount:4.834});
  k.bind(n,()=>{
    button(k,zero,1.673,0xc01b23);
    k.ring([0,.327,0],3.002,brass,M.metal,identity,true);
    for(const s of [-1,1]){
      for(const dir of [-1,1]){
        const px=s*1.306;
        k.line([px,.262,dir*.766],[px,4.459,0],.082,0xd35032,M.fabric);
        k.bezel([px,.398,dir*.766],.311,.294,brass,M.metal);
        k.ring([px,.544,dir*.766],.316,0xf79031,M.knit);
      }
      pulley(k,[s*1.306,4.511,0],qy(pi/2));
      k.line([s*1.306,1.21,-.617],[s*1.306,1.21,.617],.084,copper,M.metal);
      k.line([s*1.306,1.211,-.421],[s*1.306,1.211,.421],.115,brass,M.metal);
    }
    k.line([-1.316,4.646,0],[1.316,4.646,0],.12,brass,M.metal);
  });
}
function loft(k){
  // A wooden work basket, with a pin-cushion roof and a silk-lined deck.
  k.block([0,dock*.5,-15.16],[19.46,dock,16.518],0x773a26,M.timber);
  for(let j=0;j<8;j++){
    const y=.236+j*.57;
    for(let i=0;i<16;i++){
      const x=-9.016+i*1.193;
      k.soft([x,y,-6.926+.083*Math.cos((j+i)*pi)],[1.239,.41,.257],j%2?0xc78846:0xe2a860,M.timber,qy((i+j)%2?.199:-.199));
    }
  }
  for(let j=0;j<=15;j++)k.rod([-8.408+j*1.193,2.566,-6.894],.154,4.969,walnut,M.timber);
  for(const s of [-1,1]){
    k.rod([0,4.898+s*.147,-6.899],.278,19.38,0x914734,M.timber,qz(pi/2));
    k.soft([s*6.38,dock+.484,-7.503],[6.981,.934,.421],0xbb6136,M.timber);
    k.rod([s*6.38,dock+1.035,-7.51],.22,6.97,brass,M.metal,qz(pi/2));
    for(let j=0;j<4;j++){
      const x=s*(3.18+j*1.937);
      lantern(k,[x,dock+1.509,-7.51],.951);
    }
    spool(k,[s*5.644,dock,-13.858],1.524,s===1?denim:rose,true,-s*.503);
    yarn(k,[s*7.427,dock+2.219,-19.411],4.436,s===1?0xeb8856:denim);
  }
  lights(k,[-5.82,10.177,-13.27],[5.82,10.177,-13.27],2.112,16);
  lectern(k,[0,dock,-13.054]);secret(k,[0,dock+1.376,-13.054]);
}
function basket(k){
  const r=k.rng;
  floor(k,M.felt,0xb45339);
  k.part(S.cushion,M.knit,0x762435,[0,17.98,1.74],[55,6.61,55]);
  for(const s of [-1,1]){
    k.box([s*26.287,8,0],[2.414,17.65,55],0x502534,M.felt);
    for(let i=0;i<7;i++){
      const z=i*6.914-22,x=s*r(13.227,19.47),d=r(7.733,12.682);
      yarn(k,[x,d*.413,z],d,choose(r,tones),rot(.73*i,i*2.783));
      k.wall([x,d*.437,z],[d*.767,d*.886,d*.89]);
      if(i===2||i===4){
        k.rod([x,7.68,z],3.428,14.874,walnut,M.timber);
        for(let j=0;j<4;j++)k.bezel([x,10.241+j*.95,z],4.591,.777,j%2?0xb97439:walnut,M.timber);
      }
    }
    for(let j=0;j<18;j++){
      const z=r(-6.31,16.18),d=r(.713,2.237);
      yarn(k,[s*r(5.713,10.299),d*.418,z],d,choose(r,tones),rot(.9*j,.1*j));
    }
    if(s===1)k.soft([0,8.2,26.681],[54,18,1.91],0x982738,M.knit);
    else {
      k.box([0,9,-29.24],[58,22,1.21],0x82332a,M.timber);
      k.soft([0,9.442,-28.28],[21.364,15.596,.825],0xa0533e,M.timber);
      k.soft([0,9.41,-27.66],[19.578,13.863,.851],0xffd894,M.glow);
      for(let x of [-9.6,-4.781,0,4.781,9.6])k.soft([x,9.41,-27.08],[.413,13.927,.251],0xc37548,M.timber);
      for(let y of [5.996,11.045])k.soft([0,y,-27.08],[19.109,.434,.464],0xc37548,M.timber);
      for(let j=0;j<8;j++)spool(k,[12.14-j*3.316,0,-22.34],.777+.466*Math.cos(2*j),tones[j%6]);
    }
    for(let i=0;i<8;i++)yarn(k,[(i-3.5)*6.78,2.972,s*24.37],6.561,choose(r,tones),rot(i,i*2.372));
    for(let j=0;j<35;j++){
      const x=s*r(4.131,12.77),z=r(-6.45,20.79);
      for(let i=0;i<7;i++)k.part(S.tuft,M.knit,i%4===2?0xffb489:0xe07b5c,[x+i*.112,.204,z+.144*Math.cos(i)],[.505,r(.475,1.09),.601],rot(.21,i*.312,r(-.367,.367)),A.still,0,0,17);
    }
  }
  for(let s of [-1,1]){
    spool(k,[s*8.261,0,11.413],1.58,s===1?ochre:denim,false,-s*.213);
    k.cord([[s*8.26,6.361,13.618],[s*7.184,4.02,14.249],[s*5.91,1.228,14.16],[s*5.577,.127,15.47],[s*4.92,.09,16.977],[s*3.587,.101,16.19],[s*3.261,.091,15.504]],.137,s===1?ochre:denim,M.knit);
    for(let j=0;j<8;j++){
      const x=s*r(8.383,13.49),z=r(-6,12.199);
      const top=[x-s*r(1,2.566),r(5.832,13.916),z-1.944];
      k.line([x,0,z],top,.111,0xe6dee4,M.metal);
      k.globe(top,.797,choose(r,[red,light,ochre,0xfff1bc]),M.lacquer);
    }
    lights(k,[s*8.291,7.849,10.11],[s*6.13,11.685,-11.981],2.21,16);
  }
  lights(k,[-8.291,7.413,10.11],[8.291,7.413,10.11],1.062,21,honey,.926);
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.48,.121,.097],horizon:[1.061,.479,.141],ground:[.189,.081,.059],sun:[4.28,2.313,1.084],fog:57});
  k.pitch=.19;k.radius=24;
  basket(k);loft(k);loom(k);
  // A skein unravels below the aerial line and threads a lost needle.
  const curve=[[6.59,.419,1.869],[4.01,.091,3.054],[2.51,.083,2.883],[.143,.084,1.256],[-1.82,.087,1.923],[-3.42,.084,1.296],[-3.91,.09,.012],[-2.917,.09,-1.27],[-.12,.094,-1.557],[2.21,.137,-.823],[3.476,.227,-1.091],[3.82,.121,-2.416],[2.42,.124,-3.491],[.643,.071,-3.329],[-1.384,.114,-4.425],[-3.084,.25,-5.518]];
  k.cord(curve,.138,0xf1bc46,M.knit);
  button(k,[-1.92,.119,.27],.789,denim);
  button(k,[-2.401,.269,.418],.723,rose,rot(.216,.423,-.03));
  button(k,[2.461,.149,-2.092],.711,0x218690);
  k.part(S.loop,M.mirror,0xfff3da,[-2.94,.251,-5.231],[.336,.884,.716],qz(-.976));
  k.line([-2.67,.11,-5.219],[2.917,.065,-4.919],.139,0xeff9ff,M.mirror);
  k.part(S.point,M.mirror,0xfef2e1,[3.489,.065,-4.897],[.15,1.182,.15],qz(-pi*.5));
  for(let j=0;j<3;j++)k.part(S.quad,M.skybeam,0xffbc61,[-4+j*3.58,7,-1.78+j*.311],[2.811,18,1],rot(-.49,-.346,.344));
  for(let j=0;j<3;j++)k.line([-.694+j*.662,.408,-6.669],[-4-j*.7,3.958,-6.612],.121,j%2?flock:denim,M.fabric);
  anchor(k,[3.906,10.175,-4.261],[3.979,dock,-9.575]);
  k.line([3.906,11.215,-4.261],[5.276,15.716,-3.227],.238,copper,M.metal);
  button(k,[-4.604,.243,4.199],1.432,denim);
  supplies(k,[['string',-1.948,15.219,0,1],['string',2.013,15.591,0,1],['button',.028,12.113,0,1],['cloth',3.997,14.433],['toothpick',-3.977,12.531],['seed',-3.567,6.708],['clip',4.268,5.521],['band',-3.991,-10.149,dock],['chip',3.619,-11.833,dock]]);
  animal(k,B.moth,[-4.841,3.991,5.492],[-1.261,5.765,-6.884],1.225);
  animal(k,B.spider,[-6.672,.07,-5.267],[-4.693,.044,1.481],.927);
  animal(k,B.ant,[3.783,dock,-11.142],[-3.42,dock,-12.494],.871);
  common(k);return k;
}
