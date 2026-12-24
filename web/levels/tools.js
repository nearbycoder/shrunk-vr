import { S, M, A, K, red, brass, ink, ivory, steel, light, pi, tau, rot, qx, qy, qz, zero, add, identity, shade } from './kit.js';
import { Gear as G } from '../schema.js';
import { pencil, button, bottleCap } from './construction.js';
const walnut=0x874529,jade=0x189985,seal=0x192129,copper=0xc97d44,ochre=0xffaf32,foam=0x97d758;

function ferrule(k,p,d,h,c){
  k.bezel(p,d,h,c,M.metal);
  for(const side of [-1,1])k.ring(add(p,[0,side*h*.393,0]),d*1.047,brass,M.metal,identity,true);
}
function fasteners(k,center,w,h,d=.073){
  for(const x of [-w,w])for(const y of [-h,h]){
    const p=add(center,[x,y,0]);
    k.bezel(p,d,.058,brass,M.metal,qx(pi/2));
    k.soft(add(p,[0,0,.032]),[d*.6,d*.12,.017],walnut,M.clay,qz(x+y));
  }
}
function spool(k,p,s=1,c=red){
  k.group(p,identity,s,()=>{
    for(const y of [-.413,.413])k.bezel([0,y,0],1.127,.137,walnut,M.timber);
    k.rod(zero,.746,.73,c,M.fabric);
    for(let j=0;j<8;j++)k.ring([0,j*.088-.311,0],.839,shade(c,j%2?.887:1),M.fabric,identity,true);
    k.bezel([0,.472,0],.47,.083,brass,M.metal);
    k.rod([0,.521,0],.259,.029,ink,M.rubber);
  });
}
function coils(k,p,d,h,c,n=4){
  const line=[];
  for(let j=0;j<=n*15;j++){
    const t=j/15;
    line.push(add(p,[d*.5*Math.sin(t*tau),t*h/n,d*.5*Math.cos(t*tau)]));
  }
  k.cord(line,d*.108,c,M.metal);
}
function lens(k,p,s,c=light){
  k.group(p,qx(pi/2),s,()=>{
    ferrule(k,zero,1,.425,ink);
    k.bezel([0,.221,0],.844,.161,brass,M.metal);
    k.rod([0,.304,0],.701,.027,seal,M.rubber);
    k.globe([0,.334,0],[.693,.272,.693],c,M.glass);
    k.ring([0,.337,0],.59,c,M.glow,identity,true);
    k.globe([0,.331,0],[.341,.127,.341],c,M.glow);
    k.halo([0,.464,0],1.48,c,qx(-pi/2));
  });
}
function hook(k){
  spool(k,[0,-.79,0],1.099,0xdc4a24);
  k.bezel([0,.126,0],.345,1.504,steel,M.metal);
  for(let i=0;i<3;i++){
    const a=tau*i/3+.29;
    k.group([0,.671,0],qy(a),1,()=>{
      const curve=[];
      for(let j=0;j<=12;j++){
        const angle=pi*j/12-.323;
        curve.push([0,.447*Math.sin(angle),.414-.426*Math.cos(angle)]);
      }
      k.cord(curve,.127,steel,M.metal);
      k.part(S.point,M.metal,brass,[0,-.022,.787],[.191,.497,.19],qx(pi+.295));
    });
  }
  ferrule(k,[0,.658,0],.511,.354,red);
  k.bezel([0,.928,0],.192,.412,brass,M.metal);
  k.ring([0,1.372,0],.659,steel,M.metal,qx(pi/2));
  k.cord([[.345,-.918,.138],[.774,-.994,.292],[.862,-1.421,.228],[.411,-1.72,.015],[-.21,-1.291,-.076]],.063,red,M.fabric);
  k.globe([0,.672,.266],.121,light,M.glow);
}
function glider(k,flying=false){
  for(const s of [-1,1]){
    k.group(zero,qz(s*.247),1,()=>{
      k.part(S.blade,M.leaf,ivory,[s*.28,-.01,.192],[2.121,2.47,.342],rot(pi/2,-s*pi/2));
      k.part(S.feather,M.leaf,0xffecae,[s*.11,.043,-.175],[1.74,2.615,.572],rot(pi/2,s*pi/2));
      k.line([0,0,-1.039],[s*2.365,0,-.134],.068,red,M.lacquer);
      k.line([0,0,.928],[s*2.394,0,-.132],.065,brass,M.timber);
      k.line([s*.224,-.963,0],[s*1.642,-.04,.196],.025,ivory,M.fabric);
      k.line([s*.224,-.963,0],[s*.469,-.04,-.619],.027,red,M.fabric);
    });
  }
  pencil(k,[0,.066,-.083],1.791,.148,qx(-pi/2),0xffbf29);
  if(flying)return;
  k.soft([0,-.939,.01],[.692,.217,.64],red,M.lacquer);
  k.rod([0,-.844,.01],.387,.141,ink,M.rubber);
}
function raft(k){
  for(let i=-2;i<=2;i++)k.rod([i*.418,0,0],.446,3.148- i*i*.272,0x996026,M.timber,qx(pi/2));
  for(const z of [-.758,.758])k.line([-1.04,.224,z],[1.04,.224,z],.076,ivory,M.fabric);
  k.line([0,.143,-.134],[0,2.096,-.134],.09,brass,M.timber);
  k.part(S.leaf,M.leaf,foam,[0,.289,-.117],[2.162,1.725,1.575],qy(.107));
  k.ring([0,.396,1.081],.702,red,M.lacquer);
  for(const y of [.793,1.528])k.line([-.77,y,-.076],[.772,y,-.076],.032,ivory,M.timber);
  k.part(S.feather,M.leaf,red,[0,2.096,-.083],[.421,.852,.351],qz(-1.67));
}
function claws(k,springs=false){
  for(const s of [-1,1])k.group([s*.563,0,0],qy(s*.169),1,()=>{
    k.soft([0,.23,0],[.917,.423,1.489],walnut,M.lacquer);
    k.soft([0,.694,-.325],[.739,.766,.805],red,M.fabric);
    for(let j=0;j<3;j++)k.soft([0,.704-j*.109,.079+j*.161],[.859,.087,.213],ivory,M.fabric,qz(j%2?.121:-.09));
    k.ring([0,1.067,-.299],.871,ink,M.rubber);
    k.bezel([s*.391,.762,-.301],.391,.09,brass,M.metal,qz(pi/2));
    if(springs){
      coils(k,[0,-.857,-.071],.627,.959,brass,3);
      k.soft([0,-.879,-.07],[.876,.154,1.231],ink,M.rubber);
    }else{
      k.soft([0,.037,0],[.931,.166,1.503],seal,M.rubber);
      for(let i=-1;i<=1;i++)k.part(S.point,M.metal,steel,[i*.265,-.072,.702],[.132,.452,.132],qx(2.366));
    }
  });
}
function lamp(k){
  k.bezel(zero,1.162,1.81,0x366a53,M.lacquer);
  for(const y of [-.794,.794])ferrule(k,[0,y,0],1.317,.276,red);
  for(let j=0;j<8;j++)k.ring([0,j*.153-.524,0],1.224,0x93e9a0,M.glass,identity,true);
  k.ring([0,1.206,0],1.112,brass,M.metal,qx(pi/2),true);
  k.halo(zero,2.91,0xffb034);
  lens(k,[0,0,.634],.972,0xffd652);
  k.cord([[-.474,.793,.302],[-.922,.454,.272],[-.941,-.583,.222],[-.487,-.788,.361]],.108,steel,M.metal);
}
function rover(k){
  k.soft([0,.649,0],[1.963,.549,3.121],red,M.lacquer);
  k.soft([0,1.017,-.367],[1.751,.248,1.788],0x8e2922,M.lacquer);
  k.soft([0,1.218,-.93],[1.501,.874,.244],ink,M.fabric,qx(-.171));
  k.soft([0,1.022,.773],[1.682,.368,.812],ochre,M.lacquer);
  for(const s of [-1,1]){
    for(const z of [-.876,.876])k.group([s*1.107,.451,z],qz(-s*pi/2),1,()=>{
      k.bezel(zero,1.111,.394,seal,M.rubber);
      k.bezel([0,.195,0],.751,.113,steel,M.metal);
      k.ring([0,.261,0],.704,brass,M.metal,identity,true);
      k.rod([0,.284,0],.187,.137,red,M.lacquer);
    });
    lens(k,[s*.603,.748,1.592],.427,0xffbe52);
    k.ring([s*.242,1.978,-1.299],.608,brass,M.metal,qx(pi/2));
  }
  k.rod([0,1.438,-1.323],.147,1.045,brass,M.metal);
  for(let j=-2;j<=2;j++)k.soft([j*.14,.684,1.576],[.081,.298,.102],ink,M.metal);
  k.soft([0,.429,1.612],[2.19,.177,.215],steel,M.metal);
}
function drone(k){
  k.globe(zero,[1.54,.887,1.596],red,M.lacquer);
  k.ring(zero,1.59,brass,M.metal,identity,true);
  lens(k,[0,-.054,.674],.609);
  for(const s of [-1,1])for(const z of [-1,1]){
    const x=s*1.14;
    k.line(zero,[x,.14,z],.183,ink,M.metal);
    k.bezel([x,.157,z],.389,.326,steel,M.metal);
    k.ring([x,.29,z],1.432,copper,M.metal,identity,true);
    k.part(S.round,M.lacquer,ivory,[x,.303,z],[1.264,.052,.143],identity,A.spin,18*s*z,s*z);
    k.line([x*.69,-.583,z*.778],[x*.865,-.658,z*.778],.105,brass,M.metal);
    k.globe([x,.33,z],.211,0xffc142,M.glow);
    k.line([x*.451,-.156,z*.544],[x*.779,-.64,z*.778],.083,ink,M.rubber);
  }
}
function fieldPack(k,sensor){
  k.soft([0,.18,0],[1.598,1.91,.817],walnut,M.fabric);
  k.soft([0,.183,.126],[1.531,1.729,.796],red,M.lacquer);
  for(const s of [-1,1]){
    k.soft([s*.62,.161,.518],[.137,1.64,.105],0x703123,M.timber);
    k.ring([s*.62,.54,.599],.298,brass,M.metal,qx(pi/2));
    k.soft([s*.817,-.011,.034],[.347,.739,.423],0xb44027,M.fabric);
    k.line([s*.568,.907,-.353],[s*.676,-.319,-.569],.207,ink,M.fabric);
  }
  k.ring([0,1.217,.103],.581,walnut,M.fabric,qx(pi/2));
  k.rod([-.878,.539,0],.216,1.493,ivory,M.timber);
  k.rod([-.878,1.304,0],.136,.059,ink,M.metal);
  k.soft([0,-.831,.127],[1.642,.237,.931],0x703123,M.fabric);
  fasteners(k,[0,0,.552],.451,.448);
  if(sensor){
    for(let i=0;i<16;i++){
      const a=tau*i/16;
      k.soft([.575*Math.sin(a),.112+.575*Math.cos(a),.594],[.044,.106,.097],i%4?ivory:brass,M.metal,qz(-a));
    }
    lens(k,[0,.118,.656],1.072,0xffaa17);
  }else{
    k.soft([0,-.23,.562],[.948,.773,.292],ochre,M.fabric);
    k.soft([0,.096,.622],[1.057,.244,.331],walnut,M.timber);
    k.soft([0,.013,.815],[.202,.257,.083],brass,M.metal);
  }
}
export function equipment(k,id){
  switch(id){
    case G.hook:hook(k);break;
    case G.glider:glider(k);break;
    case G.raft:raft(k);break;
    case G.claws:case G.springs:claws(k,id===G.springs);break;
    case G.lamp:lamp(k);break;
    case G.scoop:
      k.part(S.dome,M.metal,steel,[0,-.754,0],[1.542,1.107,1.692],qx(pi));
      k.ring([0,-.728,0],1.642,brass,M.metal,identity,true);
      k.line([0,-.719,-.695],[0,1.5,-1.12],.193,walnut,M.timber);
      k.ring([0,1.53,-1.12],.589,red,M.lacquer,qx(pi/2));
      for(let i=0;i<7;i++)k.globe([.387*Math.cos(i*2.41),-.763+i*.039,.326*Math.sin(i*2.41)],[.283,.33,.421],ochre,M.lacquer,qy(i));
      break;
    case G.rover:rover(k);break;
    case G.shield:
      k.part(S.dome,M.metal,steel,zero,[2.293,2.114,2.287],qx(pi/2));
      k.ring(zero,2.414,red,M.lacquer,qx(pi/2),true);
      for(let i=0;i<8;i++){
        const t=tau*i/8;
        k.globe([.948*Math.sin(t),.948*Math.cos(t),.599],.179,brass,M.metal);
      }
      lens(k,[0,0,1.03],.86);
      break;
    case G.drone:drone(k);break;
    case G.satchel:case G.dial:fieldPack(k,id===G.dial);break;
    case G.magnet:
      for(let i=0;i<18;i++){
        const a=pi*i/18,b=pi*(i+1)/18;
        k.line([.761*Math.cos(a),-.346-.761*Math.sin(a),0],[.761*Math.cos(b),-.346-.761*Math.sin(b),0],.612,red,M.lacquer,S.rod);
      }
      for(const s of [-1,1]){
        k.bezel([s*.761,.126,0],.612,1.08,red,M.lacquer);
        ferrule(k,[s*.761,.851,0],.668,.518,steel);
      }
      break;
    case G.lens:
      for(const s of [-1,1]){
        k.group([s*.69,0,0],qx(pi/2),1,()=>{
          k.bezel(zero,1.038,1.791,ink,M.metal);
          ferrule(k,[0,-.831,0],.743,.57,red);
          for(let j=0;j<3;j++)k.ring([0,-.294+j*.134,0],1.097,steel,M.metal,identity,true);
        });
        lens(k,[s*.69,0,.839],1.26);
      }
      k.soft(zero,[1.255,.377,.547],brass,M.metal);break;
  }
}
export const toolViews=[
  [0,0,0,5.84],[0,-.074,0,8.357],[0,.741,0,6.18],[0,.47,0,4.394],
  [0,.266,0,5.41],[0,.219,-.447,5.31],[0,.021,0,4.899],[0,.867,0,7.087],
  [0,0,.146,4.68],[0,-.13,0,6.821],[0,.23,0,4.578],[0,0,0,4.59],[0,.21,0,4.58],[0,0,0,5.58]
];
// Keep the machine the player builds, the catalogue and the actual vehicle
// in sync. The avatar sits in the rover and hangs under the glider. Leave
// clearance around the view when the player is physically leaning forward.
export function fieldEquipment(k){
  k.bind(-7,()=>k.group(zero,identity,.351,()=>{
    drone(k);
    for(const s of [-1,1]){
      k.globe([s*.587,.131,.301],.139,ivory,M.glow);
      k.line([s*.91,-.639,-.983],[s*.91,-.639,.993],.073,ink,M.rubber);
    }
    k.bezel([0,.366,-.036],.562,.195,brass);
    k.globe([0,.465,-.036],[.41,.22,.41],light,M.glow);
  }));
  k.bind(-8,()=>k.group([0,.034,.073],qy(pi),.847,()=>{
    rover(k);
    k.line([0,.84,.493],[0,1.093,.697],.068,ink,M.metal);
    k.ring([0,1.09,.708],.624,0x673923,M.rubber,qx(1.897));
    for(const s of [-1,1]){
      k.line([s*.286,1.087,.71],[0,1.09,.708],.053,steel,M.metal);
      k.soft([s*.982,.908,.067],[.126,.232,1.946],brass,M.metal);
    }
    k.bezel([0,1.092,.709],.14,.094,red,M.lacquer,qx(1.897));
    for(let i=0;i<5;i++)k.soft([.568-i*.288,1.219,.681],[.17,.026,.108],i===1?light:ink,i===1?M.glow:M.rubber);
    k.shadow([0,-.039,0],3.497,3.871);
  }));
  k.bind(-9,()=>k.group([0,2.548,.211],identity,1.283,()=>{
    glider(k,true);
    for(const s of [-1,1]){
      k.line([s*.44,-1.188,-.232],[s*1.75,.36,-.42],.028,red,M.linen);
      k.line([s*.44,-1.188,-.232],[s*.859,.139,-.77],.017,ivory,M.linen);
      k.bezel([s*.44,-1.16,-.232],.108,.172,brass);
    }
  }));
  k.bind(-10,()=>{
    const cord=0xffdb8d;
    k.part(S.hull,M.foliage,0x69ae34,[0,-.148,0],[2.89,2.819,3.8]);
    for(let i=-2;i<=2;i++)k.rod([.346*i,.032,0],.38,2.857-.228*i*i,0xc3874a,M.timber,qx(pi/2));
    for(const s of [-1,1]){
      k.line([-.954,.201,s*.641],[.954,.201,s*.641],.069,cord,M.linen);
      k.line([s*1.189,.177,-.603],[s*.935,.148,.864],.095,brass,M.timber);
      k.part(S.feather,M.foliage,0x8bae4b,[s*1.16,.158,-.49],[.459,.817,.757],qx(-1.46));
      for(const t of [-1,1])k.bezel([s*.841,.239,t*.628],.131,.107,red,M.lacquer);
    }
    k.ring([0,.324,-1.186],.598,red,M.rubber);
    k.line([-.876,.648,1.117],[-.876,1.916,1.117],.069,brass,M.timber);
    k.part(S.leaf,M.foliage,0x9fcc38,[-.249,.34,1.143],[2.134,1.77,1.487],qz(.213));
    k.part(S.feather,M.leaf,red,[-.869,1.86,1.117],[.396,.663,.338],qz(-1.493));
  });
}
