import {Kit,S,M,A,K,qx,qy,qz,rot,pi,tau,ink,brass,red,light,ivory,identity,zero,choose,add,mul,shade} from './kit.js';
import {supplies,common,anchor,secret} from './props.js';
import {pad,lantern,lights,lectern,porthole,honey,walnut} from './details.js';
import {Species as B} from '../schema.js';
import {animal} from './animals.js';
import {floor} from './house.js';

const moss=[0x4a641f,0x63852d,0x68872f,0x90a023,0x457134],bark=0x80522e,cap=0x623019;
function archive(k,at,size,yaw,library=false){
  const wood=0xb8763e;
  k.group(at,qy(yaw),size,()=>{
    k.globe([0,1.067,0],[3.91,4.26,3.91],wood,M.timber);
    k.bezel([0,2.294,0],4.013,.306,cap,M.timber);
    k.part(S.dome,M.cork,0x794521,[0,2.275,0],[4.133,3.575,4.133]);
    for(let j=0;j<3;j++){
      const count=22-4*j,h=.24+.442*j,rad=2.05*Math.sqrt(1-(h/1.813)**2);
      for(let i=0;i<count;i++){
        const a=(i+.5*(j%2))*tau/count;
        k.part(S.pebble,M.timber,i%3===2?0x96552b:0x824422,[Math.sin(a)*rad,2.264+h,Math.cos(a)*rad],[.592,.611,.268],rot(-.55*h,a,.28));
      }
    }
    k.cord([[0,3.94,0],[-.146,4.491,-.07],[.135,4.749,-.217]],.27,walnut,M.timber);
    k.part(S.leaf,M.foliage,0x7e9721,[-.135,4.441,-.07],[.793,1.562,1.88],rot(.412,1.2,-1.573));
    for(const s of [-1,1])porthole(k,[s*1.436,1.294,1.331],.616,honey,s*.81,cap);
    // Inlaid arched door. The library's hinge is attached to a real lock.
    k.rod([0,1.21,1.903],1.375,.267,cap,M.timber,qx(pi/2));
    k.soft([0,.625,1.896],[1.379,1.334,.27],cap,M.timber);
    for(let j=-2;j<=2;j++){
      const x=j*.223,h=1.147+Math.sqrt(.571**2-x**2);
      k.soft([x,h/2,2.065],[.219,h,.089],j%2?0x683016:0x7c4021,M.timber);
    }
    k.ring([0,1.288,2.121],.618,brass,M.metal,qx(pi/2));
    k.rod([0,1.288,2.118],.484,.05,library?0xaffff1:honey,M.glow,qx(pi/2));
    k.ball([.359,.715,2.154],.14,brass,M.metal);
    for(const s of [-1,1])lantern(k,[s*.897,1.403,1.907],.688);
    k.shadow(zero,5.06);
  });
  k.wall(add(at,[0,1.349*size,0]),mul([3.241,3.043,3.181],size));
}

function puff(k,x,y,z,s){
  k.group([x,y,z],qy(k.rng()*tau),s,()=>{
    k.rod([0,.345,0],.156,.796,0xa1c3ab,M.wax);
    k.ball([0,.714,0],[.999,.196,.999],0x67faff,M.glow);
    k.part(S.dome,M.wax,0x129fb5,[0,.725,0],[1.081,.835,1.081]);
    k.halo([0,.755,.114],2.178,0x239dae);
    k.lod(15,()=>{
      for(let j=0;j<6;j++){
        const a=j*tau/6;
        k.ball([.317*Math.sin(a),1.047,.317*Math.cos(a)],.068,0xc9feff,M.glow);
      }
    });
  });
}
// Subdivide the control polygon to keep the bends rounded at arm's length.
function root(k,path,d){
  let curve=path;
  for(let j=0;j<2;j++){
    const next=[curve[0]];
    for(let i=1;i<curve.length;i++){
      const a=curve[i-1],b=curve[i];
      for(const t of [.75,.25])next.push(add(mul(a,t),mul(b,1-t)));
    }
    next.push(curve.at(-1));curve=next;
  }
  for(let i=1;i<curve.length;i++){
    const diameter=d*(.53+.61*Math.sin(i*pi/curve.length));
    k.line(curve[i-1],curve[i],diameter,bark,M.timber);
    k.pebble(curve[i],diameter*1.08,bark,M.timber);
  }
}
function roots(k){
  const r=k.rng;
  for(const s of [-1,1]){
    // Overlapping earthen galleries open above the stream. The irregular
    // roof leaves a real gap for the afternoon light to fall through.
    for(let j=0;j<8;j++){
      const z=-25+j*7.28,x=s*r(13.21,17.26);
      k.pebble([x,1.987,z],[13.21,14.72,12.12],0x67472f,M.dirt);
      k.wall([x,2.288,z],[8.59,10.12,7.12]);
      k.pebble([s*17,12.4,z],[24.29,11.06,13.41],0x58311e,M.dirt);
      const bend=Math.sin(j*2.412+s);
      const a=[x-s*5,0,z+2.01],b=[x-s*6.54,4.45,z+.65],c=[x-s*7.62,7.78+bend,z-1.47],d=[s*(4.711+bend),10.1+bend*1.14,z-1.129],e=[-s*3.69,13.81-bend,z+bend*6.12];
      root(k,[a,b,c,d,e,[-s*8.7,14.02,z+5.51*bend]],r(.844,1.723));
      if(s===1&&j!==4)k.pebble([s*bend*6.53,15.69,z],[14.16,7.56,9.81],0x714026,M.dirt);
      k.cord([c,add(c,[s*.591,-1.649,-2.633]),add(c,[s*2.395,-3.27,-3.741])],.736,0x764329,M.timber);
      k.cord([b,add(b,[-s*1.399,-2.336,1.425]),add(b,[-s*2.467,-4.635,2.339])],.381,0x6c4425,M.timber);
      for(let n=0;n<8;n++){
        const p=[s*r(4.9,9),r(7.838,9.98),z+r(-3.2,3.2)];
        k.part(S.leaf,M.foliage,choose(r,moss),p,[r(.7,1.4),r(1.08,3.66),2.29],rot(r(-.39,.49),r(0,tau),pi+r(-.791,.791)));
      }
      if(j%3!==0){
        k.line(d,add(d,[0,-2.4,0]),.046,0x714028,M.fabric);
        lantern(k,add(d,[0,-2.946,0]),1.22);
      }
    }
    k.box([0,5,29*s],[54,18,3.4],0x5b402d,M.dirt);
    for(let j=0;j<7;j++)k.pebble([j*5-15,3.46,s*27.42],[11.6,17.02,7.69],0x59422f,M.dirt);
    for(let i=0;i<96;i++){
      const x=s*r(5.814,13),z=r(-24,24),t=r(.717,2.79);
      k.pebble([x,-.277,z],[t*1.51,t,t*1.82],choose(r,moss),M.moss,rot(0,r(0,tau),0));
      if(i%4===0)puff(k,x-s*1.236,.02,z,r(.38,1.426));
    }
  }
  for(let i=0;i<453;i++){
    const x=r(-8,8),z=r(-24,24);
    if(Math.abs(z+2.16)<3.6)continue;
    const t=r(.02,.157)*(Math.abs(x)>4?1.84:1);
    k.part(S.pebble,M.dirt,choose(r,[0xb7884c,0x946232,0x603923]),[x,.005,z],[t*1.47,t,t],qy(i*.421),A.still,0,0,16);
  }
}
function bridge(k){
  const z=-2.16;
  k.node(K.water,0,[0,.01,z],{half:[24,.016,3.208]});
  k.part(S.plane,M.water,0x2b9ea7,[0,.034,z],[25,1,6.415]);
  // An old twig crosses the brook on the porters' side of the bridge.
  for(let i=-2;i<=2;i++)k.line([-4.6+i*.398,-.123,z+4.34],[-4.6+i*.398,-.123,z-4.34],.454,i%2?0x876338:0x704323,M.timber,S.rod);
  for(let s of [-1,1]){
    for(let j=0;j<19;j++){
      const x=k.rng(2.61,10.2)*s,h=k.rng(.173,.68);
      k.pebble([x,.043,z+k.rng(-3.23,3.27)],[h*2.12,h,h*1.38],j%2?0x8a7657:0x4e4e45,M.dirt);
    }
    for(let p=-4;p<=4;p+=2){
      k.rod([s*1.5,.625,z+p],.237,1.364,walnut,M.timber);
      for(let i=0;i<3;i++)k.ring([s*1.5,.932+.071*i,z+p],.321,ivory,M.fabric);
      if(p<4)k.cord([[s*1.5,1.036,z+p],[s*1.5,.872,z+p+1],[s*1.5,1.036,z+p+2]],.072,0xe5ad63,M.fabric);
    }
    lantern(k,[s*1.5,1.582,z+4],.872);
  }
  for(let j=-7;j<=7;j++){
    const h=.143+.079*(1-(j/7)**2),p=[0,h-.069,z+j*.564];
    k.soft(p,[k.rng(2.937,3.343),.138,.543],j%2?0xcc8b46:0xb77a3e,M.timber,qy(k.rng(-.028,.028)));
    for(let s of [-1,1])k.rod([s*1.221,h,p[2]],.094,.038,steelGrey,M.metal);
  }
  k.wall([0,.08,z],[2.91,.16,8.471]);
}
const steelGrey=0x697279;
function weights(k){
  for(let i=0;i<2;i++){
    const s=i*2-1,x=s*2.65,p=[x,.083,5.992];
    const plate=k.node(K.pad,i,p,{name:'Striped seed pan',half:[1.358,.233,1.353]});
    pad(k,plate);
    k.bind(plate,()=>k.part(S.quad,M.halo,0x69efc9,[0,.193,0],[2.677,2.677,1],identity,A.fitted));
    k.line([x,.076,4.57],[s*1.582,.082,2.027],.092,brass,M.metal);
    const seed=k.node(K.loose,i,[s*1.87,.553,12.292],{name:'Amber seed',half:[.538,.538,.538],tag:i,goal:p,amount:1.273});
    k.bind(seed,()=>{
      k.globe(zero,[1.047,1.144,1.023],0xf48811,M.wax);
      for(let n=0;n<8;n++){
        const a=n*tau/8;
        k.group(zero,qy(a),1,()=>k.cord([[0,-.543,.136],[0,-.327,.431],[0,.078,.503],[0,.373,.386],[0,.552,.114]],.032,0xffc044,M.lacquer));
      }
      k.part(S.leaf,M.foliage,0xa5cd3e,[0,.448,.021],[.31,.462,.398],qz(-1.201));
      k.rod([0,.531,0],.116,.245,0x725026,M.timber,qz(.22));
      k.ball([0,.028,.509],.09,0xffef7f,M.glow);
    });
    k.rod([s*1.756,1.787,2.41],.417,3.573,walnut,M.timber);
    k.ring([s*1.756,3.366,2.41],.5,brass,M.metal);
    k.bind(plate,()=>k.part(S.globe,M.glow,red,[s*1.756-x,2.961,2.41-p[2]],.388,identity,A.lit));
  }
  const door=k.node(K.door,0,[0,1.526,2.39],{half:[1.573,1.526,.159]});
  k.bind(door,()=>{
    for(let i=-4;i<=4;i++)k.soft([i*.357,0,0],[.34,2.418+.273*Math.cos(i*.77),.247],i%2?0x965334:0xb5743b,M.timber);
    for(let h of [-.771,.71])k.soft([0,h,.148],[3.28,.213,.112],brass,M.metal);
    k.bezel([0,0,.173],.746,.17,brass,M.metal,qx(pi/2));
    k.rod([0,0,.276],.213,.13,ink,M.clay,qx(pi/2));
    k.box([0,-.121,.29],[.131,.226,.1],ink);
  });
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.28,.497,.478],horizon:[.593,.331,.123],sun:[4.16,3.01,1.311],ground:[.123,.071,.042],fog:59});
  k.pitch=.059;k.radius=25;
  floor(k,M.dirt,0x987044);roots(k);bridge(k);weights(k);
  archive(k,[0,0,-15.772],2.154,0,true);
  for(const s of [-1,1]){
    archive(k,[s*7.683,.027,-8.916],1.127,-s*.674);
    archive(k,[s*7,0,9.246],1.253,-s*.962);
    archive(k,[s*6.783,0,20.446],.986,-s*1.943);
  }
  lights(k,[-7,4.643,-8.87],[7,4.643,-8.87],1.212,15);
  lights(k,[-7,4.364,9.105],[7,4.364,9.105],1.043,15);
  lectern(k,[0,0,-9.55]);secret(k,[0,1.392,-9.55]);
  supplies(k,[['seed',-2.71,15.72,0,5],['seed',3.747,10.89,0,5],['leaf',-2.88,-8.524],['string',2.232,-7.774],['wood',4.876,17.169],['chip',3.08,-12]]);
  for(let j=0;j<6;j++){
    const a=animal(k,B.ant,[-4.86,.114,14.094-j*1.881],[-4.28,.118,-10.833-j*.873],.695,.328+j*1.217);
    k.bind(a,()=>{
      k.globe([0,.78,-.132],[.544,.634,.598],0xf9b742,M.wax,rot(-.4,.251));
      k.part(S.leaf,M.foliage,0x85a531,[0,1.012,-.291],[.253,.338,.342],qz(-.908));
    });
  }
  animal(k,B.snail,[3.11,0,-6.416],[2.848,.033,-12.9],1.083);
  animal(k,B.moth,[-2,3.71,3],[2.541,2.858,-5.182],.87);
  anchor(k,[0,6.773,-1.76],[0,0,-7.526]);
  k.line([0,7.84,-1.76],[-4.52,10.274,-2.232],.112,walnut,M.timber);
  common(k);return k;
}
