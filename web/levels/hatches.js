import { S,M,A,K,qx,qy,qz,rot,add,pi,tau,ink,brass,steel,red,ivory,identity,zero,shade } from './kit.js';
import { rooms } from '../content.js';

// Each of the little postal tunnels is cut into a local material. The brass
// lip, envelope seal and lavender lamps are the post office's wayfinding mark.
export function hatch(k,zone,x,z,y=0,limit=1.05,angle=0){
  const style=zone>=6?zone-6:zone,returning=zone<6;
  const [base,trim,surface]=[
    [0x805336,0xc9954d,M.timber],[0x6196b4,0xace8fb,M.metal],[0x984932,0xef9161,M.knit],
    [0x923532,0xf9d99b,M.timber],[0x245962,0xb16f46,M.metal],[0x6f2231,0xc98843,M.lacquer]
  ][style%6];
  const s=limit&&limit<.85?.69:1;
  const center=[x,y+1.03*s,z];
  const n=k.node(K.exit,zone,center,{name:rooms[zone].place,flags:8,param:limit,angle,half:[1.13*s,1.05*s,.51*s],
    goal:[x+2.38*Math.sin(angle),y,z+2.38*Math.cos(angle)]});
  k.bind(n,()=>k.group(zero,identity,s,()=>{
    k.shadow([0,-1.03,0],4.9,3.4);
    k.bezel([0,0,-.44],3.06,1.03,base,surface,qx(pi/2));
    k.ring(zero,3.12,trim,surface,qx(pi/2));
    k.ring([0,0,.084],2.742,brass,M.metal,qx(pi/2),true);
    k.rod([0,0,.072],2.49,.07,0x180f28,M.flat,qx(pi/2));
    for(let i=0;i<3;i++)k.ring([0,-.13,.118+i*.022],2.18-i*.451,0x3e2944-i*0x0f0b0c,M.flat,qx(pi/2),true);
    for(let j=0;j<=14;j++){
      const a=(j-7)*.325,h=Math.cos(a),w=Math.sin(a);
      k.rod([w*1.417,h*1.417,.148],.088,.136,brass,M.metal,qx(pi/2));
      if(j%3===1){
        k.ball([w*1.262,h*1.262,.177],.122,0xe8a9ff,M.glow);
        k.halo([w*1.262,h*1.262,.226],.616,0xae49b2);
      }
    }
    for(const c of [-1,1]){
      k.soft([c*1.252,-.79,.169],[.397,.71,1.031],base,surface);
      k.soft([c*1.262,-.58,.237],[.445,.15,1.028],trim,M.metal);
    }
    for(let i=0;i<3;i++)k.soft([0,-1.012-i*.034,.28+.277*i],[2.04+i*.18,.12,.36],i===0?brass:trim,surface);
    k.bezel([0,1.49,.171],.852,.263,brass,M.metal,qx(pi/2));
    k.bezel([0,1.49,.321],.743,.04,0x613466,M.lacquer,qx(pi/2));
    k.soft([0,1.488,.358],[.473,.307,.049],ivory);
    for(const d of [-1,1])k.line([d*.212,1.604,.388],[0,1.45,.388],.035,0x713247);
    k.ball([0,1.455,.4],.081,red,M.lacquer);
    for(let j=0;j<13;j++){
      const a=j*2.4,h=.2+(j%5)*.12;
      k.part(S.gem,M.glow,0xfbb1ff,[Math.cos(a)*h,Math.sin(a)*h-.1,.208],.04+j*.002,identity,A.bob,1.62,j);
    }
    k.halo([0,-.34,.195],2.88,0x692869);
    if(returning)for(const d of [-1,1])k.line([d*.33,-.021,.316],[0,.237,.316],.089,ivory,M.glow);
  }));
  return n;
}

export function letter(k,p){
  const id=k.node(K.secret,k.room.id,p,{name:k.room.note,half:[.711,.482,.328]});
  k.bind(id,()=>{
    const paper=0xffe3a5;
    // A folded letter tied with red thread, hand cancelled in the corner.
    k.group(zero,rot(-.115,-.069,.117),1,()=>{
      k.soft(zero,[1.304,.836,.132],paper,M.linen);
      for(const s of [-1,1]){
        k.line([s*.618,.382,.079],[0,-.052,.08],.02,0xa16936);
        k.line([s*.621,-.381,.079],[s*.181,.028,.078],.018,0xc48849);
        k.line([s*.611,.413,.007],[0,-.084,-.074],.015,0x91513a);
        for(let j=0;j<5;j++)k.soft([s*(.572-j*.121),-.342,.073],[.063,.034,.019],j%2?red:0x46789f);
      }
      k.soft([.425,.241,.081],[.249,.272,.028],ivory);
      k.soft([.426,.243,.102],[.208,.227,.017],0x315d77);
      k.ball([.421,.249,.116],[.116,.116,.031],brass);
      k.soft(zero,[1.326,.04,.166],0xaa3029,M.fabric);
      k.soft([-.143,0,0],[.042,.841,.16],red,M.fabric);
      k.bezel([0,-.011,.107],.338,.096,0xac211d,M.wax,qx(pi/2));
      k.ring([0,-.011,.156],.256,red,M.wax,qx(pi/2));
      k.part(S.gem,M.glow,brass,[0,-.013,.164],[.094,.153,.037]);
    });
    k.halo([0,0,-.073],2.562,0xfe9635);
    for(let j=0;j<5;j++)k.part(S.gem,M.glow,0xffdb69,[.8,.1+j*.086,0],.064,identity,A.orbit,1.46,j*1.256);
  });
  return id;
}
