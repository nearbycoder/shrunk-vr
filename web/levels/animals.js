import {S,M,A,K,pi,tau,qx,qy,qz,rot,add,mul,identity,zero,ink,red,light,brass,ivory,shade} from './kit.js';
import {alongY} from "../engine/view.js";
import {Species as B} from '../schema.js';
import {species} from '../content.js';

const coal=0x22212c, pupil=0x111624;
const bodyColors=[0xf5321d,0x9c4525,0x715496,0x058d90,0xf4831f,0xffb317,0x76c933,0x80bf48,0x23b3c2,0xb66e38,0xffdfa5,0x88797a,0xf99e49,0xb6642f];
const size=[1.35,.82,1.09,1.42,.99,.94,.83,1.08,1.1,.94,1,1.65,4.1,4.55];
export function animal(k,id,pos,goal,scale=size[id],phase=1.65){
  const info=species[id], radius=scale*(id>=B.mouse?.96:.83);
  const node=k.node(K.critter,id,pos,{angle:id>=B.mouse?2.74:id===B.ladybug?2.11:0,name:info.nickname,goal,tag:Math.round(scale*1000),param:phase,half:[radius,scale*(id>=B.mouse?1.55:.78),radius]});
  k.bind(node,()=>k.group(zero,identity,scale,()=>model(k,id)));
  return node;
}
function eyes(k,x,y,z,r,color=0x47362b,h=1){
  for(const s of [-1,1]){
    const p=[s*x,y,z],q=rot(.028,-s*.162);
    k.part(S.globe,M.eye,color,p,[r*2,r*2.08*h,r*1.68],q,A.blink,.237,.319);
  }
}
function whiskers(k,y,z,d,c=coal,feather=false){
  for(const s of [-1,1]){
    const curve=[];
    for(let i=0;i<=6;i++){
      const u=i/6;
      curve.push([s*(.166+.352*u+.081*u*u),y+d*(1.47*u-.69*u*u),z-d*.874*u]);
    }
    k.cord(curve,.036,c,M.lacquer);
    k.ball(curve.at(-1),[.074,.085,.113],0xb96835,M.lacquer,qy(-s*.376));
    if(feather)for(let i=1;i<=5;i++)for(const dir of [-1,1]){
      const p=curve[i];
      k.line(p,add(p,[s*dir*(.154-.012*i),.019,.032*dir]),.018,brass,M.lacquer);
    }
  }
}
function legs(k,count=3,c=coal,width=.83,height=.68,hop=false){
  for(const s of [-1,1])for(let i=0;i<count;i++){
    const z=(i-(count-1)*.5)*.471, end=hop&&i===count-1;
    const a=[s*.288,height*.762,z], b=[s*width*.974,end?1.333:height*.943,z*1.321], d=[s*width*1.13,.062,z*1.578];
    const strike=(i%2===0?s:-s)*a[1]*k.factor,hip=a[2]*k.factor;
    const seg=(u,v,w)=>{
      const delta=v.map((n,j)=>n-u[j]),len=Math.hypot(...delta);
      k.part(S.tube,M.lacquer,c,mul(add(u,v),.5),[w,len,w],alongY(delta),A.stride,strike,hip);
    };
    seg(a,b,end?.234:.102);
    seg(b,d,.077);
    k.part(S.pebble,M.lacquer,c,b,.153,identity,A.stride,strike,hip);
    k.part(S.pebble,M.lacquer,c,d,[.125,.117,.228],identity,A.stride,strike,hip);
    k.lod(13,()=>{
      const toe=add(d,[s*.087,-.031,-.134]);
      seg(d,toe,.069);
      k.part(S.pebble,M.lacquer,c,toe,[.096,.073,.118],identity,A.stride,strike,hip);
      k.part(S.pebble,M.metal,0xad713b,b,.127,identity,A.stride,strike,hip);
    });
  }
}
function elytra(k,c,spotted){
  k.globe([0,.657,.166],[1.779,.906,2.166],coal,M.lacquer);
  k.part(S.dome,spotted?M.shell:M.chitin,c,[0,.604,.195],[2.016,1.996,2.257]);
  for(const s of [-1,1]){
    k.globe([s*.473,.943,-.665],[.483,.563,.521],coal,M.lacquer);
    k.ball([s*.579,1.031,-.833],[.243,.321,.128],ivory,M.clay,rot(.16,-s*.619,.13*s));
  }
  // The little neck shield nestles under the two wing cases.
  k.globe([0,.983,-.619],[1.272,.698,.739],coal,M.lacquer);
  k.globe([0,.698,-.949],[1.184,.939,.991],0x322835,M.fur);
  eyes(k,.337,.795,-1.263,.192,spotted?0x55351e:0xc47c21,1.034);
  whiskers(k,1.032,-1.101,.673);
  for(const s of [-1,1]){
    k.ball([s*.106,.534,-1.36],[.224,.134,.129],0xaa5926,M.lacquer,qz(s*.32));
    k.lod(14,()=>k.ball([s*.345,.602,-1.334],[.117,.053,.052],0xd98444,M.clay,qy(-s*.57)));
  }
  if(!spotted){
    k.cord([[0,.672,-1.336],[0,.941,-1.629],[0,1.229,-1.578]],.134,0x215254,M.metal);
    for(const s of [-1,1])k.line([0,1.229,-1.578],[s*.129,1.439,-1.609],.082,0xbe8032,M.metal);
  }
}
function wings(k,id,c){
  const dragon=id===B.dragonfly,bee=id===B.bee,moth=id===B.moth;
  const speed=dragon?32:bee?29:moth?6.35:4.42;
  for(const s of [-1,1])for(const j of [0,1]){
    const z=j?.096:-.231;
    const mat=dragon||bee?M.wing:moth?M.silkmoth:M.monarch;
    const shadeC=moth?0xffedbf:c;
    const p=[s*.115,.192,z];
    const size=dragon?[s*(2.251-j*.263),.239,.527]:bee?[s*(1.334-j*.285),.277,.724]:[s*(1.735-j*.367),.743,1.514-j*.269];
    const turn=rot((j?-.086:.072),s*(j?-.609:.238),.073*s);
    k.part(S.pinion,mat,dragon||bee?0xc5fff7:j?shade(shadeC,.931):shadeC,p,size,turn,A.flap,speed,j*.161);
  }
}
function mammal(k,id,c){
  const cat=id===B.cat,dog=id===B.dog,mice=id===B.mouse;
  const cream=cat?0xffebc4:dog?0xffe9c6:0xf4ddcc;
  k.globe([0,1.23,.649],[2.032,1.995,3.289],c,M.fur);
  k.globe([0,1.256,-.415],[1.633,1.759,1.517],cream,M.fur);
  k.globe([0,1.23,1.41],[1.89,2.01,1.89],c,M.fur);
  for(const s of [-1,1])for(const j of [0,1]){
    const z=j?1.586:-.469;
    const limb=(p,d,tint,shape=S.globe,q=identity)=>k.part(shape,M.fur,tint,p,d,q,A.tread,s*(j?-1:1)*k.factor*1.34,z*k.factor);
    limb([s*.669,.899,z],[.673,1.457,.756],c);
    limb([s*.669,.431,z-.066],[.609,.619,.616],cream);
    limb([s*.669,.245,z-.253],[.724,.503,.861],cream);
    if(!mice)for(const i of [-1,0,1])limb([s*.669+i*.181,.198,z-.551],[.235,.308,.346],cream,S.sphere);
  }
  // A cloth collar with a separate brass tag and bell.
  if(!mice){
    k.part(S.ring,M.fabric,dog?red:0x27ad95,[0,1.425,-.439],[1.863,1.526,1.814],qx(-.151));
    k.ring([0,1.378,-1.306],.22,brass,M.metal,qx(pi/2),true);
    k.bezel([0,1.178,-1.317],.339,.105,brass,M.metal,qx(pi/2));
    k.rod([0,1.176,-1.376],.225,.023,dog?red:0x15aeaf,M.lacquer,qx(pi/2));
  }
  k.globe([0,2.222,-1.013],[2.389,2.204,1.992],c,cat?M.tabby:M.fur);
  for(const s of [-1,1]){
    if(cat){
      k.part(S.ear,M.fur,c,[s*.759,3.074,-1.009],[1.248,1.624,1.019],rot(.097,0,-s*.214));
      k.part(S.ear,M.clay,0xe88d7b,[s*.769,3.173,-1.203],[.843,1.096,.684],rot(.108,0,-s*.225));
    }else if(dog){
      k.globe([s*1.094,2.309,-.913],[.643,1.733,.856],0x703524,M.fur,rot(-.17,0,.249*s));
      k.globe([s*1.113,2.806,-.889],[.844,.757,.812],0x703524,M.fur);
      k.globe([s*.457,2.766,-1.82],[.378,.13,.139],0xffd099,M.fur,qz(s*.24));
    }else{
      k.globe([s*.934,3.149,-.795],[1.134,1.118,.466],c,M.fur,qz(s*.15));
      k.globe([s*.934,3.149,-.946],[.849,.862,.337],0xeb9599,M.clay);
    }
  }
  eyes(k,.472,2.348,-1.813,mice?.235:.269,cat?0x8ed54d:0x995829,cat?1.055:.991);
  k.globe([0,1.726,-1.728],[1.031,.586,.709],cream,M.fur);
  const depth=dog?-2.109:-1.94;
  for(const s of [-1,1]){
    k.globe([s*.238,1.877,depth],[.738,.531,dog?.9:.566],cream,M.fur);
    k.cord([[0,1.894,depth-.28],[s*.086,1.792,depth-.299],[s*.151,1.764,depth-.285],[s*.254,1.786,depth-.271]],.019,coal);
    if(!dog)for(const i of [-1,0,1]){
      const p=[s*(.341+i*.024),1.857+i*.053,depth-.251];
      k.pebble(p,.032,0xa76c41);
      k.lod(22,()=>k.cord([p,[s*.914,1.874+i*.121,depth-.256],[s*(1.411+i*.063),1.832+i*.271,depth-.137]],.01,0xffecb7));
    }
  }
  k.globe([0,1.992,depth-(dog?.424:.271)],dog?[.472,.335,.281]:[.295,.171,.157],dog?coal:0xe5726a,M.lacquer);
  if(dog)k.globe([0,1.623,depth-.212],[.416,.412,.142],0xff8795,M.lacquer);
  const curve=[];
  for(let j=0;j<12;j++){
    const u=j/11;
    curve.push(mice?[.497*Math.sin(u*7),.916*(1-u)**4+.1,1.891+u*2.39]:
      [Math.sin(u*2.98)*.423,1.43+u*1.861-.184*Math.sin(6.4*u),1.945+Math.sin(u*2.817)*.762]);
    const radius=mice?.137-u*.092:.451-u*.131;
    k.part(S.sphere,M.fur,mice?0xe4938a:j>=9?cream:c,curve[j],[radius,radius+.159,radius+.132],identity,A.tail,dog?5.5:1.9,1.94*k.factor);
    if(j&&mice){
      const a=curve[j-1],b=curve[j],delta=b.map((v,i)=>v-a[i]);
      k.part(S.tube,M.clay,0xde9792,mul(add(a,b),.5),[radius,Math.hypot(...delta),radius],alongY(delta),A.tail,1.9,1.94*k.factor);
    }
  }
}
export function model(k,id){
  const c=bodyColors[id];
  if(id>=B.mouse){mammal(k,id,c);k.shadow(zero,4,5);return}
  if(id===B.ladybug||id===B.beetle){
    legs(k,3,coal,1.166,.77);
    elytra(k,c,id===B.ladybug);
  }else if(id===B.caterpillar){
    for(let i=0;i<7;i++){
      k.part(S.sphere,M.clay,i%2?0xb3d93e:c,[0,.41,-.84+i*.317],[.75,.78,.69],identity,A.curl,3.35,i*.8);
      for(const s of [-1,1])k.pebble([s*.253,.126,-.84+i*.317],.21,0x486830);
    }
    eyes(k,.194,.48,-1.12,.115);
    whiskers(k,.62,-.94,.45);
  }else if(id===B.snail){
    k.ball([0,.28,0],[.98,.57,2.57],0xb7bd8a);
    k.ball([0,.85,.25],[1.13,1.58,1.59],c,M.lacquer);
    for(const s of [-1,1]){
      for(const r of [.52,.85,1.3])k.ring([s*(.64-.22*r),.88,.25],r,0xfec068,M.clay,qz(pi/2),true);
      k.line([0,.39,-.83],[s*.24,1,-1.12],.08,0xb7bd8a);
    }
    eyes(k,.24,1,-1.12,.133);
  }else if([B.butterfly,B.bee,B.dragonfly,B.moth].includes(id)){
    const long=id===B.dragonfly;
    k.ball(zero,long?[.37,.39,2.61]:[.67,.73,1.63],id===B.bee?0xfec33d:c,M.fur);
    k.ball([0,.12,-.69],[.81,.78,.75],id===B.moth?0xffecac:coal,M.fur);
    if(id===B.bee)for(const z of [-.22,.167,.48])k.rod([0,0,z],.75-z*z*.61,.177,coal,M.fur,qx(pi/2));
    eyes(k,.213,.194,-.93,.146,long?0x2fb4ac:null);
    whiskers(k,.4,-.72,.46,id===B.moth?0xcc7b2b:coal,id===B.moth);
    wings(k,id,c);
  }else{
    const spider=id===B.spider;
    legs(k,spider?4:3,shade(c,.66),spider?1.15:.81,.55,id===B.hopper);
    k.ball([0,.57,.55],[1.05,1.02,1.41],c,M.lacquer);
    k.ball([0,.55,-.17],[.66,.74,.82],shade(c,.75),M.lacquer);
    k.ball([0,.64,-.72],[.94,.91,.92],c,M.clay);
    eyes(k,.236,.705,-1.037,.16);
    if(!spider)whiskers(k,.91,-.88,.61);
    else k.ball([0,.54,-1.106],[.181,.11,.087],0xfdb58b);
  }
  if(![B.butterfly,B.bee,B.dragonfly,B.moth].includes(id))k.shadow([0,-.006,0],2.62,3.02);
}
