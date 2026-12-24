import {S,M,A,K,pi,tau,qx,qy,qz,rot,add,mul,ink,brass,ivory,identity,zero,choose,shade} from './kit.js';
import {porthole,lantern,honey} from './details.js';

export function yarn(k,p,d,c,rotation=identity){
  k.group(p,rotation,d,()=>{
    k.globe(zero,.959,c,M.knit);
    // At a distance the two broad wraps describe the entire skein. Nearby,
    // secondary strands cross the first layer at a different tension.
    for(let j=0;j<3;j++)k.group(zero,rot(j*.929,j*.713,j*.349),1,()=>{
      const offset=(j-1)*.136;
      for(let i=-3;i<=3;i++){
        const y=i*.042+offset,diameter=1.007*Math.sqrt(1-Math.pow(y*1.952,2))+.009*j;
        k.part(S.loop,M.felt,shade(c,.943+(i%2)*.096),[0,y,0],[diameter,.811,diameter],qx(.029*i),A.still,0,0,j===1&&Math.abs(i)%3===0?0:Math.min(19,4+d*1.7));
      }
    });
    for(let j=0;j<23;j++){
      const a=j*2.399,h=1-2*j/22,rad=.5*Math.sqrt(1-h*h);
      k.part(S.tuft,M.knit,shade(c,1.297),[rad*Math.cos(a),h*.5,rad*Math.sin(a)],[.054,.049,.059],rot(-a,1.377,a),A.still,0,0,6.75);
    }
  });
  k.shadow([p[0],p[1]-d*.495,p[2]],d*1.36);
}
export function spool(k,p,scale,c,house=false,yaw=0){
  k.group(p,qy(yaw),scale,()=>{
    const wood=0xbb743c,edge=0xdb9c54;
    k.shadow(zero,6.143);
    k.bezel([0,2.79,0],3.556,5.059,c,M.knit);
    for(const y of [.214,5.367]){
      k.bezel([0,y,0],4.674,.427,wood,M.timber);
      k.ring([0,y+.202,0],4.46,edge,M.timber,identity,true);
      k.bezel([0,y+.249,0],3.89,.094,edge,M.timber);
    }
    k.rod([0,5.674,0],1.174,.031,0x391928,M.flat);
    k.ring([0,5.676,0],1.326,wood,M.timber);
    for(let j=0;j<30;j++){
      const y=.572+j*.153;
      k.part(S.loop,M.knit,shade(c,.94+.088*Math.cos(j*1.125)),[0,y,0],[3.793,3.621,3.793],qx(j===8?.119:.036*Math.cos(j)),A.still,0,0,j%3?17:0);
    }
    for(let t=0;t<3;t++)k.ring([0,3.89+t*.106,0],3.799,shade(c,1.277),M.knit,rot(-.413,.33,.086),true);
    if(!house)return;
    for(const s of [-1,1]){
      porthole(k,[s*1.396,2.268,1.327],.927,honey,s*.819);
      lantern(k,[s*.91,1.914,1.838],.72);
    }
    k.rod([0,1.724,1.906],1.431,.408,wood,M.timber,qx(pi/2));
    k.soft([0,1.086,1.919],[1.393,1.324,.384],wood,M.timber);
    k.rod([0,1.724,2.098],1.119,.096,honey,M.glow,qx(pi/2));
    for(let i=-2;i<=2;i++)k.soft([i*.241,1.043,2.142],[.227,1.404,.113],i%2?0x80371c:0xa3562d,M.timber);
    k.globe([.388,1.21,2.229],.172,brass,M.metal);
    k.cord([[-1.002,2.511,1.772],[0,2.924,2.231],[1.002,2.511,1.772]],.134,wood,M.timber);
    for(let i=-5;i<=5;i++){
      const a=i*.223;
      k.group([1.041*Math.sin(a),2.531+.371*Math.cos(a),1.733+.34*Math.cos(a)],rot(.259,0,-a*.325),1,()=>{
        k.soft(zero,[.212,.083,1.251],i%2?0xe44f3b:ivory,M.linen);
        k.ball([0,-.052,.559],[.221,.249,.122],i%2?0xe44f3b:ivory,M.linen);
      });
    }
  });
  k.wall(add(p,[0,2.781*scale,0]),mul([3.45,5.624,3.45],scale));
}
