import {S,M,A,K,pi,tau,qx,qy,qz,rot,zero,identity,ink,steel,red,brass,light,ivory,shade} from './kit.js';
import {chapters} from '../content.js';

const front=qx(pi/2),wine=0x902727,iron=0x27353b,brushed=0x906039;
const trim=[0x296c51,0x217784,0xb16d31,0x2a507c,0x284753,0x783529];
function detail(k,style,s,c){
  const x=s*1.998;
  if(style===0){
    k.bezel([x,.356,0],.723,2.274,c,M.enamel);
    for(let j=0;j<6;j++)k.bezel([x,-.469+j*.312,0],.763,.061,brass,M.metal);
    for(let i=0;i<3;i++)k.part(S.leaf,M.foliage,i%2?0x8eae37:0x83bc43,[x,-1.292,.44],[.351,.971,.574],rot(.342,s*.454,s*(.429+i*.47)));
  }else if(style===1){
    k.rod([x,.032,0],.527,3.081,steel,M.mirror);
    for(const y of [-1.163,1.04])k.bezel([x,y,0],.679,.209,c,M.enamel);
    k.ring([x,.136,.389],.633,red,M.lacquer,front);
    for(const a of [0,pi/3,2*pi/3])k.soft([x,.136,.39],[.077,.541,.065],red,M.enamel,qz(a));
    k.bezel([x,.136,.461],.167,.122,brass,M.metal,front);
  }else if(style===2){
    for(let i=0;i<2;i++){
      const y=i*1.279-.438;
      k.bezel([x,y,0],.753,1.166,0xe5ab64,M.timber);
      for(let j=0;j<8;j++)k.ring([x,y-.341+j*.097,0],.807,j%2?0xc15830:0xe4793f,M.linen);
      for(const t of [-1,1])k.bezel([x,y+.478*t,0],.918,.119,brass,M.metal);
    }
  }else if(style===3){
    k.bezel([x,.014,0],.39,3.179,brass,M.metal);
    for(const y of [-.66,.276,1.155]){
      k.soft([x,y,0],[.811,.814,.811],c,M.timber);
      k.soft([x,y,.421],[.666,.665,.058],ivory,M.timber);
      k.part(S.gem,M.lacquer,y>0?red:0x31aca3,[x,y,.457],[.452,.466,.101]);
    }
  }else if(style===4){
    for(const d of [-1,1])k.rod([x+s*d*.159,.029,0],.21,3.083,d===1?red:steel,M.metal);
    for(let i=0;i<9;i++)k.bezel([x,-.934+i*.25,0],.554,.096,0xcb8856,M.metal);
    k.soft([x,.203,.33],[.649,.974,.197],ink,M.rubber);
    for(let j=0;j<3;j++)k.soft([x,-.058+j*.234,.452],[.417,.091,.063],j?light:brass,M.glow);
  }else{
    k.bezel([x,.066,0],.456,2.997,steel,M.metal);
    for(let i=0;i<10;i++)k.ring([x,-.618+i*.172,0],.682,steel,M.metal,qz(.203));
    k.bezel([x,1.088,0],.789,.332,brass,M.metal);
  }
}

export function portal(k,zone,x,z,y=0,back=false){
  const dest=chapters[zone];if(!dest)return;
  const style=k.room.id%6,c=trim[style];
  const n=k.node(K.exit,zone,[x,y+1.51,z],{name:dest.name,half:[1.78,1.78,1.05],angle:back?pi:0});
  k.bind(n,()=>{
    const steelPlate=0x405459;
    k.shadow([0,-1.516,0],6.83,3.339);
    k.soft([0,-1.45,0],[4.99,.135,1.601],steelPlate,M.metal);
    for(const s of [-1,1]){
      // Twin enamel shutters retract behind the upright housings.
      const panel=(dx,h,d,size,color,mat=M.enamel)=>
        k.part(S.round,mat,color,[s*(.639+dx),h,d],size,identity,A.shutter,s*1.371);
      panel(0,0,0,[1.288,3.029,.174],iron);
      panel(0,.023,.091,[1.197,2.885,.081],shade(c,1.28));
      for(let i=0;i<6;i++)panel(0,-1.147+i*.444,.14,[1.031,.323,.085],c);
      panel(-.527,.015,.162,[.112,2.92,.105],brass,M.metal);
      panel(-.21,.074,.296,[.131,.785,.177],ivory,M.lacquer);
      k.soft([s*1.828,.037,0],[1.093,3.063,.741],wine,M.lacquer);
      for(const end of [-1,1]){
        const side=s*1.581;
        k.soft([side,.047,end*.444],[.501,3.064,.567],red,M.enamel);
        k.part(S.round,M.glow,light,[s*1.292,.03,.439*end],[.073,2.958,.113],identity,A.indicator,1);
        for(let i=0;i<5;i++)k.soft([side,-1.052+i*.156,end*.742],[.339,.073,.102],brushed,M.metal);
        for(let i=0;i<3;i++)k.bezel([side,.223+i*.428,end*.749],.152,.094,brass,M.metal,front);
      }
      for(const v of [-1.316,1.505]){
        k.soft([s*1.842,v,0],[1.294,.414,1.352],steelPlate,M.metal);
        k.soft([s*1.842,v+(v<0?.161:-.165),0],[1.326,.091,1.381],brass,M.metal);
      }
      k.group([0,0,.383],identity,1,()=>detail(k,style,s,c));
      k.bezel([s*2.188,2.251,0],.668,.678,brushed,M.metal);
      k.part(S.dome,M.glow,light,[s*2.188,2.49,0],[.599,.791,.599],identity,A.indicator,1);
      k.part(S.quad,M.halo,0x5bffb1,[s*2.188,2.61,.253],[1.562,1.562,1],identity,A.indicator);
    }
    k.soft([0,1.939,0],[4.998,.934,1.473],wine,M.enamel);
    for(const d of [-1,1]){
      k.soft([0,1.94,.716*d],[3.902,.945,.216],brass,M.metal);
      k.decal([0,1.94,d*.837],3.735,.807,zone,d<0?qy(pi):identity);
    }
    k.soft([0,2.381,0],[4.12,.087,1.446],brass,M.metal);
    k.part(S.quad,M.threshold,0x4bdcca,zero,[2.674,3.039,1],identity,A.indicator);
    for(let i=0;i<16;i++)k.part(S.gem,M.glow,light,[Math.sin(i*9)*.683,Math.cos(i*4)*1.105,0],.038,identity,A.sparkle,1.34,i*8,18);
  });
  return n;
}
