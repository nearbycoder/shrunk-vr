import {S,M,A,K,qx,qy,qz,rot,add,mul,pi,tau,ink,brass,steel,red,light,ivory,leaf,identity,zero,choose,shade} from './kit.js';
import {pencil,button,bottleCap,lamp} from './construction.js';
import {chapters,items} from '../content.js';
import {Item,Mode} from '../schema.js';

export function pickup(k,what,x,z,y=0,amount=2){
  const id=typeof what==='number'?what:Item[what];
  const p=[x,y+.31,z],node=k.node(K.resource,id,p,{name:items[id],amount,half:[.5,.36,.5]});
  k.bind(node,()=>{
    k.shadow([0,-.31,0],1.48,1.26);
    switch(id){
      case Item.leaf:
        k.part(S.leaf,M.leaf,0xa1dd39,[-.34,-.18,.51],[.94,1.52,.84],rot(-1.19,-.55));
        k.line([-.34,-.174,.51],[.25,.25,-.54],.043,0xdee777);
        break;
      case Item.seed:
        for(let i=0;i<3;i++){
          const a=i*tau/3;
          k.ball([.265*Math.sin(a),-.08,.265*Math.cos(a)],[.34,.41,.63],i===1?0xbc7525:0xffbd49,M.lacquer,rot(.23,a,.12));
          k.ball([.235*Math.sin(a),.074,.235*Math.cos(a)],[.076,.083,.48],0xffdd8d,M.clay,qy(a));
        }break;
      case Item.clip:
        k.cord([[-.32,-.17,.22],[.46,-.09,.22],[.62,-.09,.14],[.62,-.09,-.18],[.46,-.09,-.26],[-.47,-.187,-.26],[-.59,-.19,-.16],[-.59,-.19,.046],[-.47,-.19,.119],[.29,-.08,.119],[.38,-.08,.03],[.29,-.08,-.115],[-.28,-.17,-.115]],.092,0xe6fbff,M.metal);break;
      case Item.string:
        for(const r of [-.29,.29])k.rod([0,r*.78,0],.774,.094,0xc99964,M.timber);
        k.rod(zero,.564,.38,ivory,M.fabric);
        for(let i=0;i<4;i++)k.ring([0,i*.086-.133,0],.61,0xa98361,M.fabric,identity,true);
        k.cord([[0,-.2,0],[.51,-.265,.1],[.73,-.26,.41]],.044,ivory);
        break;
      case Item.button:button(k,[0,-.16,0],.59,0x27c2b5);break;
      case Item.cap:bottleCap(k,[0,-.3,0],.59,red);break;
      case Item.band:
        k.part(S.ring,M.rubber,0xff914c,[0,-.18,0],[1.38,.52,.69],qy(.65));
        k.part(S.ring,M.rubber,0xf4cc39,[.1,-.07,.18],[1.18,.54,.78],qy(-.56));break;
      case Item.toothpick:
        for(const [j,a] of [-.618,-.314,.237].entries()){
          k.group([0,-.19+j*.061,a*.23],rot(0,a*.37,pi/2),1,()=>{
            k.rod(zero,.109,1.209,0xf6c579,M.timber);
            k.part(S.point,M.timber,0xffdc91,[0,.714,0],[.109,.231,.109]);
            for(const y of [-.551,-.461])k.rod([0,y,0],.115,.042,0xb67541,M.timber);
          });
        }break;
      case Item.chip:
        k.soft([0,-.16,0],[1,.23,.81],0x147061,M.metal);
        k.box([0,.018,0],[.51,.16,.56],0x19252c);
        for(const s of [-1,1])for(let i=0;i<4;i++)k.box([s*.415,-.02,-.283+.19*i],[.28,.096,.093],brass,M.metal);
        k.pebble([.12,.12,.12],.081,light,M.glow);break;
      case Item.cloth:
        for(let i=0;i<3;i++)k.soft([0,-.24+i*.125,0],[.92,.16,.67],i%2?0xedad8b:0xd64f55,M.fabric,qy(.25*i));break;
      case Item.wood:
        // A curled pencil shaving, including its painted outer edge.
        for(let i=0;i<24;i++){
          const t=i/24,a=t*tau*1.18,r=.49-.259*t;
          const d=r*.333;
          const pos=[Math.sin(a)*r,-.096+t*.278,Math.cos(a)*r];
          k.box(pos,[d,.335,.039],0xeaae65,M.timber,rot(.192,a,.068));
          k.box(add(pos,[.019*Math.sin(a),.165,.019*Math.cos(a)]),[d,.047,.048],0xe24725,M.lacquer,qy(a));
        }break;
      case Item.foil:
        for(let j=0;j<4;j++){
          const f=j*1.556;
          k.part(S.gem,M.metal,0xc8d6ee,[.267*Math.sin(f),-.077+j*.017,.191*Math.cos(f)],[.714,.371,.558],rot(.29*j,1.39*j,.437*j));
        }
        for(let j=0;j<6;j++)k.box([.129*j-.32,.109,.164*Math.sin(j)],[.171,.046,.46],j%2?steel:0xecfeff,M.metal,rot(.23*Math.sin(j*3),j*.623,.479*Math.cos(j)));
        break;
      case Item.plastic:
        for(let i=0;i<3;i++){
          const c=[0x35c7cf,0x0a7eb7,0x84fbdf][i];
          k.group([-.189+i*.198,-.206+i*.089,.071*Math.sin(i)],rot(.101,.786*i,.067),1,()=>{
            k.soft(zero,[.829,.109,.497],c,M.lacquer);
            k.soft([.361,.097,0],[.107,.157,.484],c,M.lacquer);
            k.ring([-.154,.062,.026],.212,c,M.lacquer);
          });
        }break;
      default:
        for(let i=0;i<4;i++)k.pebble([-.35+i*.16,-.04,.197*Math.sin(i*4)],[.56,.47,.47],id===Item.foil?0xb2cdda:0x42c7d8,id===Item.foil?M.metal:M.lacquer,rot(i*.6,i*.87));
    }
    k.part(S.gem,M.glow,0xffb339,[0,.474,0],[.094,.164,.094],identity,A.bob,2.4,x,14);
    k.lod(13,()=>k.halo([0,.51,0],.37,0xcd8832));
  });
  return node;
}
export function supplies(k,positions){
  for(const [name,x,z,y,num] of positions)pickup(k,name,x,z,y,num);
}
export function checkpoint(k,x,z,y=0){
  const node=k.node(K.checkpoint,0,[x,y+.87,z],{name:'Camp radio',goal:[x,y,z+1.48]});
  k.bind(node,()=>{
    k.soft([0,-.33,0],[1.51,1.09,.83],red,M.lacquer);
    k.soft([0,-.29,.481],[1.31,.86,.19],0x342f2b,M.rubber);
    for(let i=0;i<5;i++) k.soft([-.23,-.57+i*.122,.59],[.65,.049,.048],brass,M.metal);
    k.rod([.372,-.426,.614],.358,.163,ivory,M.lacquer,qx(pi/2));
    k.soft([.372,-.082,.621],[.351,.17,.052],light,M.glow);
    k.decal([.31,.051,.59],.41,.179,46);
    k.line([-.46,.185,0],[-.84,1.32,0],.058,steel,M.metal);
    k.ball([-.84,1.32,0],.15,red,M.glow);
    k.halo([-.84,1.32,0],.56,0xfa5535);
  });
}
export function core(k,x,z,y=0){
  const n=k.node(K.core,k.room.id,[x,y+1.27,z],{name:k.room.core,half:[.87,.81,.87]});
  bottleCap(k,[x,y,z],1.29,0x27323a);
  k.bind(n,()=>{
    k.part(S.ring,M.metal,brass,zero,[1.47,1.47,1.47],qx(pi/2),A.spin,1.5);
    k.part(S.loop,M.glow,light,zero,[1.86,1.86,1.86],qx(.82),A.spin,-1.05);
    k.part(S.pebble,M.lacquer,red,zero,.887,identity,A.float,1.82);
    k.part(S.gem,M.glow,0xffb02c,zero,1.05,identity,A.spin,.8);
    k.ball(zero,.57,0xfff465,M.glow);
    k.halo(zero,2.43,0xfd8739);
    k.halo(zero,2.43,0xfd8739,qy(pi/2));
    for(let i=0;i<6;i++)k.part(S.gem,M.glow,0xffe277,[.76,Math.sin(i)*.59,0],.072,identity,A.orbit,1.7,i);
  });
  return n;
}
export function portal(k,zone,x,z,y=0,back=false){
  if(!chapters[zone])return;
  const dest=chapters[zone];
  const n=k.node(K.exit,zone,[x,y+1.51,z],{name:dest.name,half:[1.84,1.83,1.17]});
  k.bind(n,()=>{
    for(const s of [-1,1]){
      k.soft([s*1.69,0,0],[.77,3.15,.838],ink,M.lacquer);
      k.soft([s*1.66,.3,0],[.85,1.26,.9],red,M.lacquer);
      k.soft([s*1.25,.15,0],[.088,3.15,.23],light,M.glow);
      for(let j=0;j<5;j++)k.soft([s*1.69,-1.36+j*.169,.449],[.538,.056,.17],steel,M.metal);
    }
    k.soft([0,1.93,0],[4.22,.82,1.07],0xad382f,M.lacquer);
    k.decal([0,1.934,.548],3.624,.638,zone);
    k.decal([0,1.934,-.548],3.624,.638,zone,qy(pi));
    for(let i=0;i<19;i++)k.part(S.gem,M.glow,light,[Math.sin(i*9),Math.cos(i*4)*1.325,0],.044,identity,A.sparkle,1.34,i*8,18);
    k.shadow([0,-1.51,0],5.4,3.23);
  });
}
export function anchor(k,p,goal){
  const id=k.node(K.anchor,0,p,{name:'Grapple ring',half:[.896,.896,.896],goal});
  k.bind(id,()=>{
    k.ring(zero,1.62,brass,M.metal,qx(pi/2));
    k.ring(zero,1.15,0xffba24,M.glow,qx(pi/2),true);
    k.rod([0,.92,0],.26,.61,brass,M.metal);
    k.soft([0,1.37,0],[.85,.43,.77],red,M.lacquer);
  });
}
export function control(k,p,id,count,correct,name,type='dial'){
  const n=k.node(K.control,id,p,{name,amount:count,param:correct,half:[.724,.66,.72]});
  k.bind(n,()=>{
    const push=type==='button';
    k.soft([0,-.17,-.17],[1.67,1.51,.846],0x26353b,M.metal);
    k.soft([0,-.28,0],[1.51,1.03,.644],0xc23425,M.lacquer);
    k.bezel([0,0,.36],1.305,.257,0x2b353b,M.rubber,qx(pi/2));
    k.ring([0,0,.514],1.35,brass,M.metal,qx(pi/2),true);
    k.bezel([0,0,.63],.92,.27,red,M.lacquer,qx(pi/2));
    if(push){
      k.ball([0,0,.714],[.85,.85,.334],0xff4227,M.lacquer);
      k.ring([0,0,.72],1.143,0xffbe53,M.glow,qx(pi/2),true);
    }else{
      for(let j=0;j<count;j++){
        const a=tau*j/count;
        const c=j===correct?0xffd027:0x8d9792;
        k.part(S.box,j===correct?M.glow:M.metal,c,[Math.sin(a)*.545,Math.cos(a)*.545,.588],[.094,.193,.108],qz(-a));
      }
      k.part(S.round,M.glow,0xfff3c7,[0,.196,.792],[.088,.428,.069],identity,A.twist,-tau/count);
      if(type==='valve'){
        k.ring([0,0,.8],1.21,red,M.lacquer,qx(pi/2));
        for(let j=0;j<3;j++)k.part(S.box,M.lacquer,0xcc251b,[0,0,.768],[.14,1.19,.144],qz(j*pi/3),A.twist,-tau/count);
        k.part(S.sphere,M.glow,0xffdb75,[0,.52,.883],.15,identity,A.twist,-tau/count);
      }
    }
    const stamp=[[0],[1,2,3],[4],[5,7,6],[8,9,10],[11,13,12]][k.puzzle]?.[id];
    if(stamp!==undefined){
      k.soft([0,-.823,.402],[.979,.309,.082],brass,M.metal);
      k.decal([0,-.823,.452],.914,.263,30+stamp);
    }
    k.rod([0,-.94,0],.68,.758,steel,M.metal);
    k.ring([0,-1.219,0],1.17,ink,M.rubber);
    for(const s of [-1,1])k.pebble([s*.688,-.73,.33],.126,steel,M.metal);
  });
  return n;
}
export function cache(k,x,z,y=0){
  const n=k.node(K.cache,Item.cap,[x,y+.42,z],{name:'Lost tin',amount:2});
  k.bind(n,()=>{
    k.soft(zero,[1.67,.84,.896],0x914820,M.timber);
    k.soft([0,.404,0],[1.71,.261,.946],brass,M.metal);
    for(const x of [-.47,.47])k.soft([x,0,0],[.14,.96,.95],ink,M.metal);
    k.soft([0,.17,.47],[.32,.33,.148],0xffd66a,M.glow);
  });
}
export function secret(k,p){
  const n=k.node(K.secret,k.room.id,p,{name:k.room.note});
  k.bind(n,()=>{
    k.rod(zero,.347,1.39,ivory,M.timber,qz(pi/2));
    k.rod(zero,.38,.28,red,M.lacquer,qz(pi/2));
    k.ball([0,0,.23],.19,brass,M.glow);
    k.halo(zero,2.2,0xd89634);
  });
}
export function tunnel(k,from,to,limit=1.01){
  for(const [p,q] of [[from,to],[to,from]]){
    k.node(K.passage,0,p,{name:limit<1?'Hairline passage':'Hidden passage',param:limit,goal:add(q,[0,-.61,1.34])});
    k.ball(p,[2.01,2.12,.5],0x130f1c,M.flat);
    k.ring(p,2.22,0x866044,M.timber,qx(pi/2));
    for(let i=0;i<4;i++)k.pebble(add(p,[-.51+.34*i,-.26,.24]),.107,light,M.glow);
  }
}
export function resident(k,x,z,what,count,y=0){
  const p=[x,y,z],n=k.node(K.friend,Item[what],add(p,[0,.77,0]),{name:k.room.friend,amount:count,half:[.55,.76,.55]});
  k.bind(n,()=>{
    for(const s of [-1,1]){
      k.line([s*.18,-.73,0],[s*.15,-.18,0],.104,ink);
      k.ball([s*.18,-.709,.08],[.26,.18,.39],0x664431,M.lacquer);
      k.line([s*.242,.02,0],[s*.475,-.281,.14],.138,brass);
      k.ball([s*.475,-.281,.14],.19,ivory);
    }
    k.ball([0,-.122,0],[.64,.81,.62],0x208789,M.fabric);
    k.ball([0,.389,.01],[.775,.785,.775],0xffc085,M.clay);
    for(const s of [-1,1]){k.ball([s*.137,.41,.37],.112,ink,M.lacquer);k.pebble([s*.122,.434,.415],.037,ivory,M.glow)}
    k.ring([0,.104,0],.698,red,M.fabric);
    k.part(S.cap,M.lacquer,0xffb31e,[0,.52,0],[.855,.661,.91]);
    k.rod([0,.54,.054],.97,.082,brass,M.metal);
    k.ball([0,.896,0],.134,light,M.glow);
  });
}
export function common(k,options={}){
  const z=k.room.id;
  if(z>0)portal(k,z-1,-7,23,0,true);
  if(z<chapters.length-1)portal(k,z+1,...(options.exit||[2,-23,0]));
  checkpoint(k,-4.3,18.5);
  k.bind(-2,()=>k.rod(zero,.02,1,ivory));
  k.bind(-4,()=>{
    k.ball([0,.84,0],[.634,1.02,.58],0xf8ad29,M.fabric);
    k.ball([0,1.5,0],.597,0x643f29);
    k.soft([0,1,.319],[.55,.76,.38],red,M.lacquer);
    k.ball([0,1,.527],.192,brass,M.glow);
    for(const s of [-1,1]){
      k.line([s*.16,.09,0],[s*.15,.621,0],.236,ink);
      k.line([s*.31,1.21,0],[s*.44,.62,0],.17,brass);
    }
  });
  k.bind(-7,()=>{
    k.soft(zero,[.66,.24,.366],red,M.lacquer);
    for(const s of [-1,1])k.part(S.box,M.metal,steel,[s*.43,.13,0],[.59,.03,.06],identity,A.spin,33);
    k.ball([0,0,-.15],.148,light,M.glow);
  });
  k.bind(-8,()=>{
    k.soft([0,.33,0],[1.5,.4,1.96],red,M.lacquer);
    for(const x of [-.73,.73])for(const z of [-.61,.61])k.rod([x,.31,z],.62,.31,ink,M.rubber,qz(pi/2));
  });
  k.bind(-9,()=>{
    for(const s of [-1,1]){
      k.box([s*1.5,2.26,-.1],[3.02,.055,1.67],ivory,M.clay,qz(.19*s));
      k.line([s*.36,1.23,-.4],[s*2,2.3,-.5],.035,red);
    }
  });
  k.bind(-10,()=>k.ball([0,-.05,0],[2.85,.18,3.25],leaf,M.leaf));
  // A human sees the field station as a little tabletop installation.
  k.bind(-11,()=>{
    k.soft([0,-10,0],[506,18,425],0xb47a47,M.timber);
    pencil(k,[96,8,62],175,9,qz(1.19));
    k.rod([-113,42,-34],82,85,0x128692,M.lacquer);
    k.rod([-113,85,-34],72,2,0x613327,M.lacquer);
    k.ring([-153,48,-34],51,0x128692,M.lacquer,qx(pi/2));
    k.box([0,-216,0],[1490,13,1335],0xb28259,M.timber);
  });
  const random=k.rng;
  for(let j=0;j<160;j++) k.part(S.gem,M.sparkle,0xffdd8c,[random(-26,26),random(.32,14),random(-29,21)],random(.012,.042),identity,A.sparkle,random(.14,1.1),random(0,18),28);
}
