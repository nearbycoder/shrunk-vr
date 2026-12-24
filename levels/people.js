import { S,M,A,K,qx,qy,qz,rot,add,mul,pi,tau,ink,brass,steel,red,light,ivory,identity,zero,shade } from './kit.js';
import {Item} from '../schema.js';

// The six silhouettes use the same body pivots. Clothes, faces and accessories
// are modelled separately so the wave and gaze stay coherent at every scale.
const cast=[
  [0xad6540,0x271b19,0xffe5b9,0x636731,0xb27835,0x694129],
  [0xecae78,0xebe5db,0xfff6df,0xf0dabe,0xa93a26,0x5e7d70],
  [0xaa643a,0x9a909c,0x632d57,0x582345,0xae80bc,0x944d1e],
  [0xffb885,0x923d1b,0x323049,0x202438,0xffb72d,0x56825a],
  [0x995636,0x25191c,0x266963,0x203f5b,0xf8ad26,0x914f22],
  [0xe59a65,0x261b23,0xffeacf,0xf5e3c7,0xa11d38,0x794025]
];
const brown=0x743e25,boot=0x502921;
const sides=[-1,1];
const zFront=qx(pi/2);
const near=12;

function face(k,id,[skin,hair,,,trim,iris]){
  const y=.576,d=.037,w=id===1?.752:.686;
  k.globe([0,y,d],[w,.671,.635],skin,M.face);
  k.globe([0,.644,-.064],[w+.064,.687,.646],hair,M.fur);
  k.globe([0,.488,.344],id===1?[.201,.151,.185]:[.093,.081,.087],shade(skin,1.05),M.skin);
  for(const s of sides){
    const x=w*.173*s;
    k.ball([s*(w*.5-.023),.52,.051],[.128,.153,.117],skin,M.skin);
    k.lod(near,()=>{
      k.ball([s*(w*.5-.013),.517,.092],[.067,.086,.067],shade(skin,.8));
      if(id===0||id===2||id===5)k.ball([s*(w*.5-.013),.461,.093],.048,brass,M.metal);
    });
    const t=.582+(id===1?.023:0);
    k.part(S.globe,M.clay,0xfff7e2,[x,t,.316],[.131,.128,.061],qy(.26*s),A.blink,.215,id*.313+.1);
    k.part(S.globe,M.eye,iris,[x-.003*s,t,.339],[.099,.123,.055],qy(pi+.125*s),A.blink,.215,id*.313+.1);
    k.globe([x,t+.101,.319],[.131,.034,.041],id===1?ivory:hair,M.fur,qz((id===3?.065:-.052)*s));
    if(id===3||id===0||id===4){
      k.lod(10,()=>{
        for(let j=0;j<4;j++){
          const a=.148+.025*(j%3),b=.488+Math.sin(j*3+1)*.02+.03*(j===3);
          k.ball([s*a,b,.036+.318*Math.sqrt(Math.max(.03,1-(a*2/w)**2-((b-y)/.335)**2))],.012+j%2*.004,shade(skin,.55));
        }
      });
    }
  }
  if(id===1){
    for(const s of sides){
      k.globe([.123*s,.432,.348],[.307,.125,.151],0xfff5e1,M.fur,qz(-.29*s));
      k.globe([.221*s,.416,.324],[.163,.068,.081],0xeae1d9,M.fur,qz(.33*s));
      k.globe([.325*s,.65,.025],[.16,.29,.385],0xefe5d9,M.fur,qz(-.39*s));
    }
  }
  if(id===2){
    for(const s of sides){
      const g=[s*.14,.541,.384];
      k.ring(g,.264,brass,M.metal,zFront,true);
      k.line([s*.265,.541,.386],[s*.37,.583,.066],.017,brass,M.metal);
      k.globe([s*.229,.717,.146],[.19,.327,.274],hair,M.fur,qz(.69*s));
    }
    k.cord([[-.027,.553,.398],[0,.581,.405],[.027,.553,.398]],.018,brass,M.metal);
    k.globe([.035,.915,-.084],[.477,.403,.432],hair,M.fur);
    for(let i=0;i<6;i++)k.globe([-.142+.06*i,.954,-.02],[.177,.304,.361],shade(hair,1.08),M.fur,qz(-.42));
    k.line([-.149,.861,-.061],[.329,1.121,-.021],.022,brass,M.metal);
    k.ball([.329,1.121,-.021],.087,red,M.lacquer);
  }
}

function hairdo(k,id,[skin,hair,shirt,wear,trim]){
  if(id===0||id===4){
    for(let i=0;i<15;i++){
      const t=i*tau/15,front=Math.cos(t)>.536;
      for(let j=0;j<(front?1:3);j++){
        const r=.315+.046*j;
        const a=t+.098*j;
        const p=[Math.sin(a)*r,.765-.189*j+.043*Math.sin(i*2+j),Math.cos(a)*r-.034];
        k.ball(p,id===4?.172:.232,shade(hair,1+.078*Math.cos(i)),M.fur);
        k.lod(14,()=>k.ball(add(p,[Math.cos(i*7)*.098,.074,.019]),.139,hair,M.fur));
      }
    }
  }
  if(id===0){
    k.group([0,.819,0],rot(-.067,-.123,.13),1,()=>{
      k.globe(zero,[1.261,.094,1.132],0xf7bc68,M.linen);
      for(let j=0;j<3;j++)k.ring([0,.024-j*.004,0],1.11+j*.038,0xe8a852,M.linen,identity,true);
      k.part(S.dome,M.linen,0xeab170,[0,.034,0],[.827,.523,.775]);
      k.rod([0,.099,0],.813,.084,wear,M.linen);
      k.group([-.233,.12,.338],rot(-.18,-.627,.105),1,()=>{
        for(let i=0;i<9;i++){
          const a=i*tau/9;
          k.globe([Math.sin(a)*.089,Math.cos(a)*.089,0],[.064,.128,.034],ivory,M.wax,qz(-a));
        }
        k.ball([0,0,.029],.105,0xffa51e,M.linen);
      });
    });
  }else if(id===1){
    k.rod([0,.86,0],.702,.208,0xfffbec,M.linen);
    k.ring([0,.788,0],.736,0xefddbd,M.linen,identity,true);
    for(let j=0;j<9;j++){
      const a=j*tau/9;
      k.globe([.273*Math.sin(a),.994+.037*Math.cos(a*3),.273*Math.cos(a)],[.341,.34,.337],0xfff8ef,M.linen,qy(a));
    }
    k.globe([0,1.041,0],[.657,.39,.68],0xfff8ef,M.linen);
  }else if(id===3){
    for(const s of sides){
      for(let j=0;j<6;j++){
        const x=.334+j*.025+.024*Math.sin(j*2.95);
        k.globe([s*x,.586-j*.095,.036+j*.014],[.147,.198,.158],shade(hair,j%2?1.1:1),M.fur,qz(s*(j%2?.78:-.387)));
      }
      k.ball([s*.487,.072,.112],.133,trim,M.linen);
      k.globe([s*.52,.005,.126],[.136,.186,.15],hair,M.fur,qz(.472*s));
    }
    k.globe([-.139,.769,.206],[.454,.187,.275],hair,M.fur,qz(.32));
    k.group([0,.806,0],rot(-.112,.032,.078),1,()=>{
      k.globe([0,0,.27],[.892,.091,.579],0x262035,M.lacquer);
      k.rod([0,.085,0],.773,.161,wear,M.linen);
      k.globe([0,.18,0],[.979,.242,.921],shirt,M.linen);
      k.ring([0,.066,0],.823,brass,M.metal,identity,true);
      k.bezel([0,.115,.418],.161,.056,brass,M.metal,zFront);
      k.globe([0,.117,.455],[.073,.069,.039],0xd68a2a,M.metal);
    });
  }else if(id===4){
    k.part(S.dome,M.enamel,trim,[0,.748,-.011],[.883,.687,.863]);
    k.globe([0,.754,.081],[.96,.073,1.024],0xffbe2a,M.lacquer);
    k.ring([0,.839,0],.887,ink,M.rubber,identity,true);
    k.bezel([0,.859,.413],.235,.178,brown,M.metal,zFront);
    k.bezel([0,.859,.511],.221,.045,brass,M.metal,zFront);
    k.ball([0,.859,.529],[.169,.169,.108],0xffedb4,M.glow);
    k.halo([0,.859,.591],.61,0xffb53a);
  }else if(id===5){
    for(const s of sides){
      k.globe([s*.293,.548,-.032],[.292,.63,.566],hair,M.fur,qz(s*.21));
      k.globe([s*.23,.787,.166],[.197,.415,.268],hair,M.fur,qz(s*.83));
      k.group([s*.163,.86,.236],rot(-.79,s*.257,0),1,()=>{
        k.bezel(zero,.296,.117,brown,M.metal,zFront);
        k.ring([0,0,.057],.296,brass,M.metal,zFront);
        k.globe([0,0,.063],[.218,.218,.052],0x305164,M.mirror);
        k.ball([s*.146,0,0],.062,brass,M.metal);
      });
    }
    k.globe([-.204,.758,.249],[.082,.422,.138],0xece0c3,M.fur,qz(-.89));
    k.globe([-.322,.559,.192],[.071,.341,.12],0xece0c3,M.fur,qz(-.071));
    k.line([-.068,.904,.243],[.068,.904,.243],.039,brass,M.metal);
  }
}
function outfit(k,id,[skin,hair,shirt,wear,trim]){
  k.shadow([0,-.771,0],1.17,.769);
  k.globe([0,-.011,0],[.589,.68,.486],shirt,M.linen);
  k.globe([0,-.146,0],[.632,.493,.529],wear,M.linen);
  k.rod([0,.275,0],.258,.182,skin);
  k.ring([0,.228,0],.431,trim,M.linen);
  if(id===2){
    k.globe([0,-.259,0],[.723,.594,.632],wear,M.linen);
    k.globe([0,.157,-.079],[.805,.269,.632],trim,M.linen);
    for(const s of sides)k.globe([s*.167,.103,.149],[.451,.279,.23],trim,M.linen,qz(.417*s));
    k.globe([0,.059,.296],[.101,.106,.042],brass,M.metal);
  }
  if(id===1||id===3){
    k.globe([0,.203,.04],[.529,.12,.484],trim,M.linen);
    k.globe([-.089,.172,.259],[.143,.144,.119],trim,M.linen);
    for(const s of sides)k.globe([-.074+s*.055,.091,.25],[.085,.194,.077],trim,M.linen,qz(.439*s));
  }
  if(id===0||id===4){
    k.soft([0,.017,.216],[.413,.286,.078],wear,M.linen);
    k.soft([0,-.011,.25],[.273,.127,.076],shade(wear,1.19),M.linen);
    if(id===0){
      k.line([.042,.014,.255],[.112,.214,.25],.019,wear);
      k.part(S.leaf,M.foliage,0x98c33e,[.06,.068,.258],[.115,.156,.133],qz(-.841));
      k.part(S.leaf,M.foliage,0x78a938,[.069,.092,.265],[.123,.13,.128],qz(.635));
    }else{
      k.line([.045,.008,.269],[.108,.174,.26],.048,steel,M.metal);
      k.ring([.115,.158,.273],.101,steel,M.metal,zFront);
    }
  }
  if(id===5){
    k.soft([0,.039,.211],[.191,.37,.094],trim,M.linen);
    k.soft([-.16,-.009,.217],[.15,.164,.087],ivory,M.linen);
    k.line([-.175,.031,.25],[-.196,.153,.217],.028,brass,M.metal);
    for(const s of sides)k.soft([s*.134,.094,.253],[.122,.354,.065],0xfff6eb,M.linen,qz(-s*.371));
  }
  if(id===1||id===3||id===5)for(let i=0;i<3;i++)k.ball([0,-.214+i*.092,.264],.043,brass,M.metal);
  for(const s of sides){
    if(id===0||id===4||id===1){
      k.line([.151*s,.084,.247],[.233*s,.223,.117],.073,id===1?brown:wear,M.linen);
      k.line([.233*s,.223,.117],[.21*s,.174,-.098],.073,id===1?brown:wear,M.linen);
      k.ring([.155*s,.103,.272],.068,brass,M.metal,zFront);
    }
    k.globe([s*.149,-.449,.001],[.259,.586,.276],id===0||id===4?wear:0x293545,M.linen,qz(s*.051));
    k.soft([s*.163,-.659,.056],[.284,.204,.414],brown,M.lacquer,qy(s*.063));
    k.globe([s*.164,-.643,.159],[.281,.194,.303],brown,M.lacquer,qy(s*.063));
    k.soft([s*.163,-.743,.052],[.302,.083,.44],boot,M.rubber,qy(s*.083));
    k.rod([s*.162,-.551,0],.288,.082,boot,M.felt);
    k.lod(near,()=>{
      for(let j=0;j<2;j++)k.soft([s*.17,-.583+j*.024,.288-j*.044],[.127,.024,.034],ivory,M.linen);
    });
    // Resting hand carries a tool. The opposite arm shares one shoulder pivot.
    const wave=s===1?A.wave:A.still;
    k.part(S.globe,M.linen,shirt,[s*.322,.027,.021],[.211,.344,.236],qz(s*.43),wave);
    k.part(S.globe,M.linen,shirt,[s*.384,-.094,.082],[.181,.299,.216],rot(-.529,0,.175*s),wave);
    k.part(S.rod,M.linen,trim,[s*.404,-.186,.135],[.204,.063,.204],rot(-.529,0,.215*s),wave);
    k.part(S.globe,M.skin,skin,[s*.414,-.256,.182],[.163,.187,.168],identity,wave);
    k.part(S.sphere,M.skin,skin,[s*.353,-.231,.214],[.081,.098,.091],identity,wave);
  }
  k.group([-.437,-.208,.24],rot(.024,-.05,.163),1,()=>{
    if(id===0||id===1){
      k.rod([0,.052,0],.047,.539,brown,M.timber);
      k.globe([0,.365,0],id===0?[.161,.204,.062]:[.14,.192,.083],id===0?steel:0xc99055,id===0?M.metal:M.timber);
      k.globe([0,.362,.029],[.113,.148,.018],id===0?0x587381:0x9f592d,id===0?M.metal:M.timber);
    }else if(id===2){
      k.rod([0,.154,0],.153,.206,0xaf5287,M.knit);
      for(const s of sides)k.rod([0,.157+s*.103,0],.194,.035,brass,M.metal);
    }else if(id===3){
      k.soft([0,.108,0],[.184,.239,.042],0xf7d989,M.felt);
      k.soft([0,.123,.026],[.181,.044,.014],red,M.lacquer);
      k.ball([0,.195,.021],.034,brown);
    }else if(id===4){
      k.soft([0,.087,.011],[.074,.527,.063],steel,M.metal);
      k.ring([0,.312,.018],.189,steel,M.metal,zFront);
      k.ring([0,-.153,.016],.125,steel,M.metal,zFront);
    }else{
      k.soft([0,.101,0],[.238,.318,.073],red,M.lacquer);
      k.soft([0,.101,.042],[.192,.235,.045],ink,M.rubber);
      k.soft([0,.157,.073],[.15,.071,.022],light,M.glow);
      for(const s of sides)k.ball([.05*s,.051,.074],.049,brass,M.metal);
      k.line([-.057,.211,0],[-.057,.407,0],.017,steel,M.metal);
    }
  });
}

export function person(k,id){
  const style=cast[id%cast.length];
  outfit(k,id,style);
  face(k,id,style);
  hairdo(k,id,style);
}
export function resident(k,x,z,what,count,y=0){
  const n=k.node(K.friend,Item[what],[x,y+.771,z],{name:k.room.friend,amount:count,half:[.55,.873,.55]});
  k.bind(n,()=>person(k,k.room.id));
  return n;
}

export function timer(k){
  const black=0x281823,gold=0xffc676;
  k.shadow([0,-.865,0],1.96,1.37);
  k.part(S.cushion,M.enamel,0xc93429,[0,-.061,0],[1.347,1.346,.916]);
  k.rod([0,0,.431],1.297,.146,0x7c3a22,M.metal,zFront);
  k.bezel([0,0,.475],1.24,.133,brass,M.metal,zFront);
  k.bezel([0,0,.533],1.146,.044,0xffe3ae,M.lacquer,zFront);
  k.ring([0,0,.572],.905,0x8d4e31,M.metal,zFront,true);
  k.globe([0,0,.571],[.84,.84,.17],black,M.lacquer);
  for(const s of sides){
    k.globe([s*.361,-.732,0],[.269,.284,.426],brown,M.metal);
    k.globe([s*.361,-.812,.062],[.258,.105,.459],ink,M.rubber);
    k.bezel([s*.692,-.018,0],.395,.123,brown,M.metal,qz(pi/2));
    k.bezel([s*.768,-.018,0],.318,.097,brass,M.metal,qz(pi/2));
    k.rod([s*.821,-.018,0],.149,.028,red,M.lacquer,qz(pi/2));
    k.part(S.globe,M.glow,gold,[s*.179,.034,.656],[.111,.21,.043],identity,A.blink,.272,.785);
    k.halo([s*.179,.024,.677],.36,0xf79326);
  }
  const smile=[];
  for(let i=0;i<7;i++){
    const x=i/3-1;
    smile.push([x*.072,-.129+.037*x*x,.661]);
  }
  k.cord(smile,.019,gold,M.glow);
  k.lod(17,()=>{
    for(let j=0;j<40;j++){
      const a=j*tau/40,h=j%5===0?.081:.045;
      k.soft([.505*Math.sin(a),.505*Math.cos(a),.564],[h*.35,h,.026],0x511b17,M.clay,qz(-a));
    }
  });
  k.part(S.round,M.lacquer,red,[0,.516,.601],[.043,.134,.031],identity,A.second);
  k.bezel([0,.612,0],.295,.128,brass,M.metal);
  k.rod([0,.733,0],.082,.236,brown,M.metal);
  for(const s of sides)k.part(S.ring,M.metal,brass,[s*.156,.898,0],.382,zFront,A.wind);
  k.bezel([-.41,.558,0],.177,.084,brown,M.metal);
  k.line([-.41,.577,0],[-.548,.829,0],.051,steel,M.metal);
  k.ball([-.547,.83,0],.176,0xffbc48,M.glow);
  k.halo([-.547,.83,.021],.671,0xe68826);
  k.soft([0,-.121,-.441],[.878,.746,.189],brown,M.metal);
  for(let i=0;i<6;i++)k.soft([0,-.34+i*.097,-.55],[.62,.053,.057],black,M.rubber);
}
export function checkpoint(k,x,z,y=0){
  const n=k.node(K.checkpoint,0,[x,y+.87,z],{name:'Pip’s camp',goal:[x,y,z+1.48],half:[.716,.823,.645]});
  k.bind(n,()=>timer(k));
  return n;
}
