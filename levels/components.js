import {S,M,A,K,pi,tau,qx,qy,qz,rot,identity,zero,add,ink,brass,steel,ivory,light,red} from './kit.js';
import {bottleCap} from './construction.js';

const front=qx(pi/2),copper=0xca7241,bronze=0x81502d,wine=0xaa2521,navy=0x173445,blue=0x22b9d8,glint=0xffdc85;
const signs=[-1,1];
const polar=(t,r,z)=>[Math.sin(t)*r,Math.cos(t)*r,z];

// Each part has a different silhouette at ten paces. The bayonet pins on the
// rim, enamel trim and slotted screws belong to the same old instrument case.
function screw(k,p,d=.089){
  k.lod(13,()=>{
    k.bezel(p,d,.044,brass,M.metal,front);
    k.box(add(p,[0,0,.024]),[d*.62,d*.13,.011],bronze,M.clay,qz(6.8*p[0]+4.73*p[1]));
  });
}
function sunLens(k){
  k.bezel(zero,1.451,.316,bronze,M.metal,front);
  k.bezel(zero,1.492,.186,wine,M.enamel,front);
  for(const s of signs){
    k.ring([0,0,s*.157],1.425,brass,M.metal,front);
    k.ring([0,0,s*.197],1.082,navy,M.metal,front,true);
    k.ring([0,0,s*.209],.956,glint,M.glow,front,true);
    k.bezel([0,0,s*.199],.911,.068,0x125f71,M.lacquer,front);
    k.globe([0,0,s*.24],[.924,.924,.337],0x60e8f0,M.glass);
    k.ball([0,0,s*.274],[.524,.524,.16],0xffc65c,M.glow);
  }
  for(let i=0;i<16;i++){
    const a=i*tau/16;
    k.soft(polar(a,.741,0),[.094,.139,.183],i%2?navy:brass,M.metal,qz(-a));
    if(!(i%2))screw(k,polar(a,.609,.29),.079);
    k.part(S.point,M.glow,0xffd167,polar(a,.331,.248),[.066,.151,.052],qz(-a),A.fan,.181);
  }
  k.halo([0,0,.422],1.211,0xffac21);
}
function flowCell(k){
  for(const s of signs){
    k.bezel([0,s*.621,0],.933,.259,brass,M.metal);
    k.bezel([0,s*.762,0],.764,.092,bronze,M.metal);
    k.bezel([0,s*.852,0],.417,.173,navy,M.rubber);
    k.bezel([0,s*.879,0],.458,.06,light,M.glow);
    k.bezel([0,s*.563,0],.966,.108,wine,M.enamel);
    for(const x of signs){
      const a=x*.336;
      k.rod([a,0,.197*s],.085,1.329,bronze,M.metal);
      k.rod([a,0,.197*s],.106,.173,brass,M.metal);
    }
  }
  k.globe(zero,[.812,1.693,.812],0x2eb9cb,M.glass);
  k.globe(zero,[.543,1.39,.543],0x0986a6,M.lacquer);
  for(let i=0;i<5;i++){
    k.part(S.ring,M.glow,i%2?0x5ceeee:0x21e8fb,[0,-.39+i*.186,0],[.527,.309,.534],qz(-.33),A.spin,.89,i);
  }
  k.bezel([0,0,.366],.407,.139,brass,M.metal,front);
  k.bezel([0,0,.426],.338,.073,navy,M.rubber,front);
  k.part(S.ear,M.glow,light,[0,.026,.474],[.183,.221,.121]);
  k.ball([0,-.031,.471],.147,light,M.glow);
}
function balance(k){
  for(let j=0;j<22;j++){
    const a=j*tau/22;
    k.part(S.round,M.metal,brass,polar(a,.77,-.053),[.119,.19,.243],qz(-a),A.fan,.522);
  }
  k.ring([0,0,-.067],1.567,copper,M.metal,front);
  k.ring([0,0,.054],1.418,brass,M.metal,front,true);
  k.ring([0,0,-.068],1.058,0x47c1c3,M.glow,front,true);
  for(let i=0;i<6;i++){
    const a=i*tau/6;
    k.part(S.round,M.metal,i%2?brass:bronze,polar(a,.411,-.053),[.11,.592,.116],qz(-a-.23),A.fan,.522);
    k.part(S.reel,M.lacquer,wine,polar(a,.623,.073),[.167,.143,.167],front,A.fan,.522);
  }
  k.bezel(zero,.474,.511,navy,M.metal,front);
  k.bezel([0,0,.258],.431,.093,brass,M.metal,front);
  k.globe([0,0,.306],[.317,.317,.206],red,M.lacquer);
  const spring=[];
  for(let j=0;j<46;j++){
    const a=j*.345;
    spring.push(polar(a,.119+j*.009,.144));
  }
  k.lod(14,()=>k.cord(spring,.029,steel,M.metal));
}
function timingKey(k){
  for(const s of signs){
    k.ring([s*.323,.437,0],.841,brass,M.metal,front);
    k.ring([s*.323,.437,.038],.687,copper,M.metal,front,true);
    for(let i=0;i<3;i++)screw(k,[s*(.323+.301*Math.sin(i*.551)),.437+.301*Math.cos(i*.551),.075],.061);
  }
  k.soft([0,.264,0],[.257,.618,.234],brass,M.metal);
  k.bezel([0,.069,0],.461,.233,wine,M.enamel);
  k.bezel([0,.069,.209],.265,.074,brass,M.metal,front);
  k.globe([0,.069,.26],[.187,.187,.116],0xff9341,M.glow);
  k.rod([0,-.381,0],.206,.902,brass,M.metal);
  for(const y of [-.073,-.146,-.784])k.bezel([0,y,0],.292,.067,copper,M.metal);
  k.soft([.171,-.58,0],[.273,.291,.115],brass,M.metal);
  for(const y of [-.483,-.681])k.soft([.314,y,0],[.247,.111,.146],brass,M.metal);
}
function prism(k){
  for(let i=0;i<3;i++){
    const x=(i-1)*.438,h=i===1?.287:0;
    const c=[0xff5659,0x57ffc3,0x79bdff][i];
    k.group([x,h-.051,0],qz((1-i)*.18),1,()=>{
      k.part(S.gem,M.glass,c,[0,.087,0],[.477,1.229,.477]);
      k.part(S.gem,M.glow,c,[0,.082,0],[.226,.957,.226]);
      k.bezel([0,-.342,0],.377,.239,brass,M.metal);
      k.bezel([0,-.297,0],.397,.083,wine,M.enamel);
      k.bezel([0,.496,0],.247,.117,bronze,M.metal);
      k.ball([0,.621,0],.203,c,M.glow);
    });
  }
  k.bezel([0,-.53,0],1.288,.184,navy,M.enamel);
  k.bezel([0,-.659,0],1.177,.112,brass,M.metal);
  for(const s of signs)k.bezel([s*.34,-.789,0],.167,.233,copper,M.metal);
  k.ring([0,.062,-.208],1.493,brass,M.metal,front,true);
}
function returnCoil(k){
  k.bezel(zero,.558,1.272,0xdbffec,M.glow);
  for(let i=0;i<9;i++){
    const t=-.453+i*.111;
    k.part(S.ring,M.metal,i%3===1?brass:copper,[0,t,0],[.963,.635,.963],qz(.132));
  }
  for(const s of signs){
    k.bezel([0,s*.588,0],1.011,.214,wine,M.enamel);
    k.bezel([0,s*.713,0],.926,.075,brass,M.metal);
    k.bezel([0,s*.81,0],.47,.136,navy,M.rubber);
    k.bezel([0,s*.888,0],.333,.095,brass,M.metal);
    k.rod([s*.551,0,.031],.1,1.422,navy,M.metal);
    for(const y of [-.598,.598])k.bezel([s*.551,y,.031],.176,.13,brass,M.metal);
    k.cord([[s*.548,.517,.05],[s*.717,.336,.082],[s*.71,-.346,.062],[s*.548,-.503,.016]],.086,red,M.lacquer);
  }
}

export const parts=[sunLens,flowCell,balance,timingKey,prism,returnCoil];
export function component(k,id){
  (parts[id]||parts[0])(k);
}
export function core(k,x,z,y=0){
  const id=k.room.id;
  const n=k.node(K.core,id,[x,y+1.688,z],{name:k.room.core,half:[.891,1.13,.817]});
  k.group([x,y,z],identity,1,()=>{
    bottleCap(k,zero,1.242,navy);
    k.ring([0,.508,0],2.099,brass,M.metal,identity,true);
    k.bezel([0,.562,0],1.629,.096,0x145360,M.metal);
    k.ring([0,.621,0],1.443,light,M.glow,identity,true);
    k.ring([0,.623,0],.661,light,M.glow,identity,true);
    k.soft([0,.243,1.169],[.587,.398,.161],bronze,M.metal);
    k.decal([0,.24,1.251],.504,.321,52+id);
    k.shadow(zero,3.36,3.12);
  });
  k.bind(n,()=>{
    component(k,id);
    for(let i=0;i<7;i++){
      const p=[.921,Math.sin(i)*.793,0];
      k.part(S.gem,M.glow,glint,p,.048,identity,A.orbit,1.84,i*tau/7);
    }
    k.halo([0,0,-.323],2.644,0xff9131);
    k.halo([-.053,0,0],2.172,0xec9229,qy(pi/2));
  });
  return n;
}
