// Each repair grew around an object in the room. A brass name plate, a
// notched amber stop and a green confirmation light connect the six families.
import { S,M,A,K,qx,qy,qz,rot,add,pi,tau,ink,brass,red,ivory,light,steel,identity,zero,shade } from './kit.js';
const front=qx(pi/2),coal=0x1c2b32,copper=0xd58b59,gold=0xffc34f,blue=0x129791;
const rotary=(theta,d,z)=>[Math.sin(theta)*d,Math.cos(theta)*d,z];

function stud(k,p,c=brass,r=.098){
  k.bezel(p,r,.046,c,M.metal,front);
  k.lod(9,()=>k.box(add(p,[0,0,.024]),[r*.53,r*.115,.008],ink,M.clay,qz(p[1]*2.644)));
}
function signal(k,p,d=.144,state){
  k.bezel(p,d*1.35,.108,0x7f5c38,M.metal,front);
  k.part(S.sphere,M.glow,light,add(p,[0,0,.056]),[d,d,d*.68],identity,A.signal,state==null?0:1,state??0);
}
function print(k,index,y,z,w=1.028){
  k.soft([0,y,z],[w+.114,.34,.089],brass,M.metal);
  k.decal([0,y,z+.05],w,.313,30+index);
}
function stops(k,count,correct,d,z,size=.147){
  for(let j=0;j<count;j++){
    const a=tau*j/count;
    if(j===correct){
      k.part(S.point,M.glow,gold,rotary(a,d,z),[size*.95,size*1.17,size*.398],qz(pi-a));
    }else k.soft(rotary(a,d,z),[size*.41,size,.057],0xc9c6ae,M.metal,qz(-a));
  }
}
function pointer(k,count,d,z,c=ivory){
  k.part(S.round,M.glow,c,[0,d*.56,z],[.077,d*.825,.042],identity,A.twist,-tau/count);
  k.part(S.sphere,M.glow,c,[0,d,z],[.116,.116,.08],identity,A.twist,-tau/count);
}

function spigot(k,id,count,correct){
  // Six bare spokes leave the backing scale readable through a rusty wheel.
  k.bezel([0,-1.123,0],1.44,.22,0x293f35,M.rubber);
  k.bezel([0,-.911,0],1.076,.23,0x276c53,M.enamel);
  for(let i=0;i<4;i++)k.rod([0,-.826+.155*i,0],.688,.141,i%2?brass:copper,M.metal);
  k.globe(zero,[1.341,1.32,1.38],0x2a6d58,M.enamel);
  k.bezel([0,.561,0],.811,.197,brass,M.metal);
  k.bezel([0,0,.288],1.689,.282,0x9d6439,M.metal,front);
  k.bezel([0,0,.459],1.58,.139,0x173532,M.rubber,front);
  k.ring([0,0,.543],1.66,brass,M.metal,front,true);
  for(let j=0;j<24;j++)if(j%4){
    const a=tau*j/24;
    k.soft(rotary(a,.732,.546),[.022,.064,.031],0xc2ab71,M.metal,qz(-a));
  }
  stops(k,count,correct,.703,.575,.193);
  k.rod([0,0,.63],.328,.38,copper,M.metal,front);
  k.part(S.ring,M.enamel,red,[0,0,.753],[1.249,1.197,1.249],front,A.twist,-tau/count);
  for(let j=0;j<count;j++){
    const a=tau*j/count;
    k.part(S.round,M.enamel,0xcc2019,rotary(a,.361,.747),[.092,.406,.094],qz(-a),A.twist,-tau/count);
    k.part(S.sphere,M.enamel,0xf13929,rotary(a,.551,.764),[.201,.223,.194],qz(-a),A.twist,-tau/count);
  }
  k.bezel([0,0,.793],.386,.173,0xd62c24,M.enamel,front);
  k.bezel([0,0,.914],.234,.112,brass,M.metal,front);
  stud(k,[0,0,.972],copper,.12);
  k.part(S.sphere,M.glow,ivory,[0,.567,.86],.126,identity,A.twist,-tau/count);
  print(k,0,-.933,.707,.697);
  signal(k,[.735,-.713,.418],.157);
  k.line([0,-.704,0],[.717,-.71,.279],.205,copper,M.metal);
}
function plumbing(k,id,count,correct){
  const c=[0x2889ae,0x17a18f,0xd14930][id],pale=0xffedcb;
  k.bezel([0,-1.105,0],1.27,.22,0x19444a,M.rubber);
  k.bezel([0,-.925,0],.841,.366,copper,M.metal);
  k.bezel([0,-.654,0],.644,.517,copper,M.metal);
  k.bezel([0,0,0],1.468,.81,c,M.enamel,front);
  k.bezel([0,0,.392],1.537,.158,pale,M.lacquer,front);
  k.ring([0,0,.445],1.56,copper,M.metal,front,true);
  k.bezel([0,0,.48],1.223,.062,0x264348,M.lacquer,front);
  stops(k,count,correct,.521,.534,.139);
  k.bezel([0,0,.62],.623,.224,brass,M.metal,front);
  for(let i=0;i<4;i++){
    const a=tau*i/4;
    k.part(S.reel,M.enamel,c,rotary(a,.232,.739),[.146,.291,.146],qz(-a),A.twist,-tau/count);
    k.part(S.globe,M.lacquer,i===0?ivory:c,rotary(a,.359,.739),[.197,.246,.197],qz(-a),A.twist,-tau/count);
  }
  k.bezel([0,0,.756],.44,.188,c,M.enamel,front);
  k.bezel([0,0,.854],.312,.032,pale,M.lacquer,front);
  signal(k,[0,0,.854],.141);
  pointer(k,count,.394,.879);
  print(k,1+id,-.888,.644,.903);
  k.bezel([0,1.55,-.256],.645,.281,c,M.enamel,front);
  for(const s of [-1,1]){
    k.bezel([.731*s,-.074,-.042],.58,.32,copper,M.metal,qz(pi/2));
    k.rod([.995*s,-.074,-.041],.364,.465,copper,M.metal,qz(pi/2));
    k.ring([.882*s,-.074,-.041],.507,brass,M.metal,qz(pi/2),true);
  }
}
function release(k){
  // A giant safety pin and a snap fastener make the pencil catch.
  k.soft([0,-1.067,0],[1.983,.335,1.257],0x9b663c,M.timber);
  k.soft([0,-.896,.07],[1.645,.061,.92],0xe7b558,M.timber);
  k.bezel([0,-.223,-.22],1.36,.34,0x625f98,M.enamel,front);
  k.ring([0,-.223,-.009],1.423,brass,M.metal,front,true);
  for(let i=0;i<4;i++){
    const a=tau*i/4+pi/4;
    k.bezel(add(rotary(a,.37,.001),[0,-.223,0]),.138,.018,0x29243a,M.rubber,front);
  }
  for(const s of [-1,1]){
    k.soft([.59*s,-.538,.075],[.171,.743,.403],brass,M.enamel);
    stud(k,[.59*s,-.267,.298],copper,.132);
    k.rod([.672*s,-.852,.241],.146,.129,brass,M.metal);
    for(let i=0;i<6;i++)k.part(S.rod,M.metal,steel,[s*(.47+.026*i),-.49+i*.063,.321],[.075,.152,.075],qz(s*.24));
  }
  k.bezel([0,0,.138],.674,.284,copper,M.metal,front);
  k.bezel([0,0,.336],.543,.196,coal,M.rubber,front);
  k.part(S.reel,M.metal,brass,[0,.392,.328],[.175,.966,.175],identity,A.switch,1.671);
  k.part(S.globe,M.enamel,red,[0,.894,.323],[.48,.48,.46],identity,A.switch,1.671);
  k.part(S.reel,M.metal,coal,[0,.676,.323],[.227,.09,.227],identity,A.switch,1.671);
  signal(k,[0,0,.446],.247);
  print(k,4,-.719,.411);
}
function railway(k,id,count,correct){
  const plunger=id===2;
  // The pair of semaphores stands on sleepers. The launcher compresses
  // against a spring, separately from the two rotary rail switches.
  k.soft([0,-1.118,0],[2.191,.226,1.311],0xbd7c38,M.timber);
  for(const s of [-1,1])k.bezel([s*.811,-1.006,.344],.134,.113,steel,M.metal);
  k.soft([0,-.804,0],[1.694,.471,1.08],plunger?0xb42e25:0x125560,M.enamel);
  for(const s of [-1,1])k.soft([s*.659,-.738,.521],[.126,.427,.095],gold,M.enamel,qz(-.43));
  if(plunger){
    k.soft([0,-.013,-.233],[1.304,1.424,.813],0xb32a26,M.enamel);
    k.bezel([0,.022,.221],1.229,.271,0x312825,M.rubber,front);
    k.ring([0,.022,.364],1.211,gold,M.enamel,front,true);
    for(let i=0;i<5;i++)k.ring([0,.022,.379+.051*i],.747,copper,M.metal,front,true);
    k.part(S.reel,M.enamel,red,[0,.022,.68],[.997,.296,.997],front,A.plunger,.261);
    k.part(S.globe,M.enamel,0xff3922,[0,.022,.789],[.834,.834,.245],identity,A.plunger,.261);
    k.bezel([0,.71,-.126],.452,.153,brass,M.metal);
    k.globe([0,.906,-.11],.327,0xffb336,M.glow);
  }else{
    const x=id===0?-.614:.614;
    k.rod([x,.295,-.279],.134,2.117,0x253c45,M.rubber);
    k.bezel([x,1.169,-.249],.433,.324,coal,M.enamel,front);
    signal(k,[x,1.169,-.079],.263);
    k.soft([0,-.421,0],[.617,.868,.413],blue,M.enamel);
    k.bezel([0,0,0],1.264,.53,0x145a63,M.enamel,front);
    k.bezel([0,0,.295],1.356,.144,brass,M.metal,front);
    k.bezel([0,0,.39],1.223,.058,coal,M.lacquer,front);
    stops(k,count,correct,.491,.443,.159);
    k.part(S.round,M.enamel,red,[0,.357,.537],[.26,.931,.217],identity,A.twist,-tau/count);
    k.part(S.box,M.lacquer,ivory,[0,.608,.654],[.246,.163,.031],identity,A.twist,-tau/count);
    k.bezel([0,0,.59],.385,.231,brass,M.metal,front);
    stud(k,[0,0,.719],coal,.183);
  }
  print(k,[5,7,6][id],-.799,.574,.942);
}
function circuit(k,id,count,correct){
  k.soft([0,-.226,-.283],[1.963,1.795,.35],0x15473b,M.enamel);
  k.soft([0,-.354,-.087],[1.765,1.425,.146],0x147769,M.metal);
  for(let i=0;i<5;i++)for(const s of [-1,1]){
    k.soft([s*.897,.382-.233*i,.031],[.258,.086,.111],brass,M.metal);
    k.line([s*.765,.382-.233*i,.043],[s*.516,.132-.133*i,.043],.036,copper,M.metal);
  }
  for(const s of [-1,1])stud(k,[s*.798,-.868,.126],steel,.122);
  k.bezel([0,0,.129],1.423,.266,coal,M.rubber,front);
  k.ring([0,0,.288],1.427,brass,M.metal,front,true);
  stops(k,count,correct,.562,.297,.177);
  k.bezel([0,0,.344],.906,.235,0x137b76,M.enamel,front);
  for(let i=0;i<12;i++){
    const angle=i*tau/12;
    k.part(S.round,M.metal,copper,rotary(angle,.427,.399),[.071,.154,.13],qz(-angle),A.twist,-tau/count);
  }
  k.bezel([0,0,.482],.712,.129,0x233235,M.rubber,front);
  pointer(k,count,.419,.596,light);
  signal(k,[0,0,.598],.122);
  print(k,8+id,-.85,.249,.857);
}
function hoist(k,id,count,correct){
  const power=id===2;
  k.soft([0,-.977,0],[2.245,.493,1.579],coal,M.rubber);
  k.soft([0,-.841,0],[2.261,.299,1.584],0xd79637,M.enamel);
  for(let i=0;i<7;i++)k.box([i*.303-.876,-.842,.793],[.123,.287,.04],coal,M.rubber,qz(-.33));
  k.soft([0,-.061,-.109],[2.1,1.577,1.085],power?0xa52121:0x364d52,M.enamel);
  k.soft([0,0,.426],[1.99,1.532,.159],power?0xe04329:0x507374,M.enamel);
  for(const x of [-.877,.877])for(const y of [-.564,.58])stud(k,[x,y,.521],steel,.101);
  if(power){
    k.soft([0,.004,.536],[1.038,1.284,.26],coal,M.rubber);
    for(let j=0;j<4;j++)k.soft([0,.256-.157*j,.67],[.133,.14,.081],ink,M.metal);
    k.part(S.reel,M.metal,steel,[0,0,.763],[.127,.55,.124],front,A.plunger,.186);
    k.part(S.reel,M.enamel,red,[0,0,.927],[.876,.248,.876],front,A.plunger,.186);
    k.part(S.sphere,M.enamel,0xff472f,[0,0,1.009],[.763,.763,.249],identity,A.plunger,.186);
    signal(k,[.742,.209,.578],.207,1);
  }else{
    k.bezel([0,0,.577],1.39,.185,brass,M.metal,front);
    k.bezel([0,0,.704],1.255,.136,coal,M.rubber,front);
    stops(k,count,correct,.522,.803,.169);
    for(let j=0;j<8;j++){
      const angle=tau*j/8;
      k.part(S.box,M.enamel,gold,rotary(angle,.362,.889),[.132,.158,.213],qz(-angle),A.twist,-tau/count);
    }
    k.bezel([0,0,.876],.739,.232,0xf4a731,M.enamel,front);
    k.bezel([0,0,1.004],.574,.06,0xd0591b,M.enamel,front);
    pointer(k,count,.362,1.054);
    k.part(S.sphere,M.metal,copper,[0,-.245,1.123],.177,identity,A.twist,-tau/count);
    signal(k,[.771,.216,.582],.159);
  }
  print(k,[11,13,12][id],-.839,.823,.579+Number(power)*.424);
}
const instruments=[spigot,plumbing,release,railway,circuit,hoist];
// Reach the working face of each instrument, including the projecting
// wheel rims and plungers. The wall and sprinkler have solid housings.
const faceDepth=[.925,.96,.703,.92,.703,1.21];

export function control(k,p,id,count,correct,name,type='dial'){
  const depth=faceDepth[k.puzzle]??.703;
  const n=k.node(K.control,id,p,{name,amount:count,param:correct,half:[.737,.717,depth],handle:type,
    flags:[1,2,3,5].includes(k.puzzle)?1:0});
  k.bind(n,()=>{
    const draw=instruments[k.puzzle]||spigot;
    draw(k,id,count,correct);
    k.shadow([0,.006-p[1],0],2.84,2.12);
  });
  return n;
}
