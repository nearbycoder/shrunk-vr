import { S,M,A,qx,qy,qz,rot,ink,red,brass,ivory,steel,pi,tau,identity } from './kit.js';

// Sol's rain jacket, a salvaged timer as the pack dial and two little climbing
// shoes. The other player has a teal scarf and reflector to help tell them apart.
export function traveller(k,partner=false){
  const jacket=0xffb329,dark=0x49241a,leather=0x914623,skin=0xb57144;
  const accent=partner?0x20d8d0:0xff5837;
  k.shadow([0,.009,0],.83,.51);
  k.globe([0,.87,0],[.671,.752,.511],jacket,M.fabric);
  k.ball([0,.633,0],[.621,.291,.527],0xe98919,M.fabric);
  k.globe([0,1.099,.119],[.767,.352,.624],0xf4951d,M.fabric);
  k.globe([0,1.171,.04],[.692,.25,.643],jacket,M.fabric);
  k.globe([0,1.164,-.15],[.517,.151,.295],accent,M.fabric);
  k.line([0,.556,-.206],[0,1.144,-.256],.023,leather);
  for(const s of [-1,1]){
    k.line([s*.24,1.173,-.155],[s*.196,.66,-.211],.086,leather,M.fabric);
    k.soft([s*.216,.874,-.226],[.108,.082,.053],brass,M.metal);
    k.globe([s*.342,.918,0],[.201,.376,.292],jacket,M.fabric,qz(.245*s));
    k.globe([s*.397,.742,-.06],[.176,.337,.212],jacket,M.fabric,qx(.49));
    k.globe([s*.402,.636,-.135],[.177,.215,.195],leather,M.fabric);
    k.globe([s*.343,.676,-.181],[.086,.125,.087],dark,M.fabric,qx(-.46));
    const stride=s*.619;
    k.part(S.globe,M.fabric,0x2b394b,[s*.155,.38,0],[.245,.56,.343],identity,A.tread,stride,0);
    k.part(S.round,M.lacquer,leather,[s*.155,.146,-.041],[.267,.242,.382],identity,A.tread,stride,0);
    k.part(S.round,M.rubber,ink,[s*.155,.067,-.059],[.278,.093,.427],identity,A.tread,stride,0);
    for(let i=0;i<2;i++)k.part(S.round,M.fabric,ivory,[s*.155,.167+i*.048,-.222],[.179,.027,.031],identity,A.tread,stride,0);
  }
  k.globe([0,1.465,-.065],[.578,.616,.551],skin,M.clay);
  k.globe([0,1.537,.037],[.673,.671,.593],dark,M.fur);
  for(const s of [-1,1]){
    k.globe([s*.277,1.417,-.066],[.132,.171,.112],skin,M.clay);
    k.globe([s*.114,1.445,-.317],[.082,.124,.056],0x412820,M.eye);
    k.globe([s*.111,1.538,-.31],[.137,.038,.049],dark,M.fur,qz(.122*s));
  }
  k.globe([0,1.396,-.331],[.088,.091,.096],0xc47e4e,M.clay);
  k.cord([[-.066,1.347,-.308],[0,1.324,-.307],[.066,1.347,-.308]],.015,dark);
  for(let i=0;i<11;i++){
    const a=i*tau/11;
    k.globe([Math.sin(a)*.246,1.734+.056*Math.cos(a*3),Math.cos(a)*.249],[.271,.222,.246],i%3===1?0x602d17:dark,M.fur,qy(a));
  }
  k.globe([-.114,1.844,.013],[.452,.234,.313],0x632c1d,M.fur,qz(-.24));
  k.soft([0,.886,.329],[.686,.738,.398],leather,M.fabric);
  k.soft([0,.913,.389],[.591,.655,.373],red,M.lacquer);
  k.rod([0,.972,.596],.41,.117,0x58211d,M.metal,qx(pi/2));
  k.ring([0,.973,.657],.389,brass,M.metal,qx(pi/2));
  k.ball([0,.973,.655],[.288,.288,.044],partner?0x19ecd1:0xffad21,M.glow);
  k.rod([0,.971,.696],.148,.024,ivory,M.glow,qx(pi/2));
  k.soft([0,.682,.591],[.448,.116,.15],dark,M.fabric);
  k.rod([0,1.292,.397],.189,.87,ivory,M.fabric,qz(pi/2));
  for(const s of [-1,1]){
    k.rod([.236*s,1.294,.396],.197,.071,leather,M.fabric,qz(pi/2));
    k.rod([.439*s,1.292,.397],.106,.013,0x9f7739,M.timber,qz(pi/2));
    k.rod([s*.312,.862,.362],.061,.488,steel,M.metal);
    k.soft([s*.27,.742,.519],[.072,.126,.099],brass,M.metal);
  }
  k.ring([-.393,.746,.337],.178,steel,M.metal,rot(.55,.44,.29),true);
}
