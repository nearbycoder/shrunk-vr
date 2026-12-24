import {Kit,S,M,A,K,pi,tau,qx,qy,qz,rot,add,mul,ink,brass,red,steel,light,ivory,identity,zero,choose,shade} from './kit.js';
import { lamp } from './construction.js';

function locomotive(k,post){
  const black=0x192338;
  k.soft([0,.28,0],[2.92,.48,5.2],red,M.lacquer);
  k.soft([0,.525,1.093],[2.447,.244,2.12],0x9d2d28,M.lacquer);
  for(let i=-3;i<=3;i++)k.soft([i*.268,.675,1.253],[.262,.076,1.532],i%2?0x9b552c:0xc77539,M.timber);
  k.soft([0,.847,1.165],[1.468,.421,.885],0xb14429,M.lacquer);
  k.soft([0,1.061,1.135],[1.373,.157,.843],0x583131,M.felt);
  for(const side of [-1,1]){
    k.soft([side*1.063,1.227,1.03],[.287,1.1,1.843],0x9c241c,M.enamel);
    k.soft([side*1.066,1.751,1.031],[.36,.108,2.021],brass,M.metal);
    k.bezel([side*.78,1.665,.479],.411,.127,brass,M.metal,qx(pi/2));
    k.bezel([side*.78,1.665,.551],.354,.029,ivory,M.lacquer,qx(pi/2));
    k.line([side*.78,1.665,.584],[side*.866,1.787,.584],.019,ink);
    k.line([side*.896,.821,.729],[side*.852,1.291,1.108],.071,steel,M.metal);
    k.globe([side*.852,1.291,1.108],.181,side>0?red:0x28bdae,M.lacquer);
  }
  k.rod([0,1.29,-1.05],1.745,2.9,0xca3025,M.lacquer,qx(pi/2));
  for(const z of [-2.38,-1.93,-.21])k.ring([0,1.29,z],1.949,brass,M.metal,qx(pi/2),true);
  k.rod([0,1.29,-2.56],1.64,.32,black,M.lacquer,qx(pi/2));
  k.rod([0,1.29,-2.78],1.08,.21,brass,M.metal,qx(pi/2));
  k.rod([0,1.29,-2.921],.81,.12,0xffb12c,M.glow,qx(pi/2));
  k.rod([0,2.51,-1.71],.61,1.16,black,M.metal);
  k.rod([0,3.05,-1.71],.94,.27,brass,M.metal);
  k.rod([0,2.16,-.67],.64,.53,brass,M.metal);
  k.ball([0,2.45,-.67],[.67,.46,.67],brass,M.metal);
  for(const x of [-1.05,1.05])for(const z of [.24,1.85])k.soft([x,2.46,z],[.213,1.97,.213],red,M.lacquer);
  k.soft([0,3.564,1],[2.97,.264,2.59],black,M.lacquer);
  k.soft([0,3.429,1],[2.99,.074,2.606],brass,M.metal);
  k.soft([0,3.254,1.932],[2.27,.41,.166],0x183f49,M.enamel);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const p=[s*1.38,.178,1.55-j*1.62];
      k.rod(p,1.116,.311,black,M.rubber,qz(pi/2));
      k.rod(add(p,[s*.18,0,0]),.857,.132,red,M.lacquer,qz(pi/2));
      k.ring(add(p,[s*.24,0,0]),.713,brass,M.metal,qz(pi/2),true);
      k.ball(add(p,[s*.29,0,0]),.258,steel,M.metal);
      for(let r=0;r<4;r++)k.part(S.round,M.metal,brass,add(p,[s*.264,0,0]),[.09,.696,.064],qx(pi*r/4),A.axle,0,p[2]);
      k.part(S.sphere,M.metal,steel,add(p,[s*.372,.314,0]),.141,identity,A.crank);
    }
    k.part(S.round,M.metal,brass,[s*1.705,.178,-.07],[.102,.146,3.377],identity,A.crank);
    k.ring([s*.393,4.27,1],.966,brass,M.metal,qx(pi/2));
  }
  k.rod([0,3.91,1],.174,.98,brass,M.metal);
  k.decal([0,3.248,2.023],1.907,.418,post?62:22);
  for(const s of [-1,1])k.decal([s*1.216,1.223,1.02],1.318,.648,21,qy(s*pi/2));
  for(const s of [-1,1]){
    k.bezel([s*1.05,.987,2.094],.332,.191,brass,M.metal,qx(pi/2));
    k.rod([s*1.05,.987,2.211],.241,.099,0xff9832,M.glow,qx(pi/2));
  }
}
export function railway(k,origin=6.97,post=false){
  for(let i=0;i<49;i++){
    const z=15-i*.875;
    const y=.037+Math.min(14.12,Math.max(0,5-z))*.34;
    k.soft([origin,y,z],[3.93,.167,.46],0xab6233,M.timber,qx(z<5&&z>-9.12?.327:0));
  }
  for(const dx of [-1.34,1.34]){
    const x=origin+dx;
    k.line([x,.21,15.52],[x,.21,5],.196,brass,M.metal);
    k.line([x,.21,5],[x,5.01,-9.12],.196,brass,M.metal);
    k.line([x,5.01,-9.12],[x,5.01,-26.12],.196,brass,M.metal);
  }
  const rail=k.node(K.ride,3,[origin,.56,4.79],{name:post?'Post train':'Wind-up train',half:[2.1,1.87,2.61],goal:[origin,4.8,-10.28],amount:4.71});
  k.bind(rail,()=>locomotive(k,post));
  if(!post)for(const z of [13,1,-8])lamp(k,[9.53,Math.max(0,5-z)*.34,z],1.81);
  for(let j=0;j<5;j++) {
    const z=3.5-j*2.31,h=(5-z)*.34;
    k.soft([origin,h*.5,z],[3.63,h,.388],0xb9763d,M.timber);
  }
}
