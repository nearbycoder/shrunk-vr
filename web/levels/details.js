// Details shared by the six postal routes, sized for a 6 mm traveller.
import { S,M,A,K,qx,qy,qz,rot,add,sub,mul,pi,tau,ink,brass,steel,red,ivory,identity,zero,shade } from './kit.js';
export const honey=0xffae3d,walnut=0x7b3e22,copper=0xb26b41;
export function lantern(k,p,s=1,c=honey){
  k.group(p,identity,s,()=>{
    k.bezel([0,.346,0],.425,.141,copper,M.metal);
    k.bezel([0,-.324,0],.382,.127,brass,M.metal);
    k.globe(zero,[.407,.594,.407],c,M.glow);
    k.ring([0,.515,0],.305,brass,M.metal,qx(pi/2));
    for(let j=0;j<4;j++){
      const a=j*pi/2+pi/4;
      k.line([.166*Math.sin(a),.32,.166*Math.cos(a)],[.212*Math.sin(a),-.29,.212*Math.cos(a)],.024,ink,M.metal);
    }
    k.halo([0,0,.104],2.126,c);
  });
}
export function lights(k,from,to,sag,count=16,color=honey,size=1){
  const point=t=>add(add(from,mul(sub(to,from),t)),[0,-sag*4*t*(1-t),0]);
  let last=from;
  for(let i=1;i<=count;i++){
    const cur=point(i/count);
    k.line(last,cur,.055*size,ink,M.rubber);
    if(i<count){
      k.rod(add(cur,[0,-.089*size,0]),.135*size,.18*size,0x543b30,M.metal);
      k.ball(add(cur,[0,-.23*size,0]),.201*size,i%2===1?color:0xffd78e,M.glow);
      k.halo(add(cur,[0,-.239*size,.031]),1.33*size,color);
    }
    last=cur;
  }
}
export function porthole(k,p,s=1,c=honey,yaw=0,frame=walnut){
  k.group(p,qy(yaw),s,()=>{
    k.ring(zero,1.136,frame,M.timber,qx(pi/2));
    k.rod(zero,.934,.037,c,M.glow,qx(pi/2));
    for(const a of [0,pi/2])k.rod([0,0,.045],.08,.991,frame,M.timber,qz(a));
    k.halo([0,0,.077],1.786,c);
  });
}
export function climb(k,x,z,top,name='Brass ladder',base=0){
  const height=top-base;
  for(const d of [-1,1]){
    k.rod([x+d*.658,base+height*.5,z],.129,height+.32,copper,M.metal);
    k.bezel([x+d*.658,top+.152,z],.194,.126,brass,M.metal);
    k.ball([x+d*.658,top+.252,z],.151,honey,M.glow);
  }
  const steps=Math.ceil(height/.521);
  for(let i=1;i<=steps;i++)k.rod([x,base+i*height/steps,z],.123,1.354,brass,M.metal,qz(pi/2));
  k.node(K.ladder,0,[x,base+1.119,z],{name,half:[.688,1.12,.33],goal:[x,top,z-1.15]});
}
// Spherical fastener ring. Brass slots catch the light even at a grazing angle.
export function bolts(k,d,y,count=12,size=.112,c=brass){
  for(let j=0;j<count;j++){
    const a=tau*j/count,x=Math.sin(a)*d*.5,z=Math.cos(a)*d*.5;
    k.rod([x,y,z],size,size*.395,c,M.metal);
    k.box([x,y+size*.211,z],[size*.764,size*.026,size*.114],0x513931,M.metal,qy(a+.476));
  }
}
export function pad(k,id,d=2.7,base=0x92332c){
  k.bind(id,()=>{
    k.rod([0,-.065,0],d,.146,base,M.enamel);
    k.rod([0,.011,0],d*.91,.024,ink,M.rubber);
    k.ring([0,.033,0],d,brass,M.metal,identity,true);
    k.part(S.loop,M.glow,red,[0,.038,0],d*.72,identity,A.lit);
    for(let i=0;i<18;i++){
      const a=tau*i/18;
      k.soft([Math.sin(a)*d*.427,.037,Math.cos(a)*d*.427],[d*.055,.047,d*.089],i%2?ivory:base,M.lacquer,qy(a+.226));
    }
    bolts(k,d*.59,.042,6,.081);
  });
}
export function lectern(k,p,s=1,c=walnut){
  k.group(p,identity,s,()=>{
    k.shadow(zero,2.9,2.21);
    k.soft([0,.097,0],[1.807,.193,1.12],c,M.timber);
    for(const d of [-1,1])k.soft([d*.581,.411,0],[.229,.681,.625],c,M.timber,qz(.08*d));
    k.soft([0,.715,0],[1.898,.19,1.029],brass,M.metal,qx(.145));
    k.soft([0,.799,.013],[1.812,.118,.951],0x8a1933,M.felt,qx(.145));
    k.soft([0,.786,.412],[1.72,.17,.085],c,M.timber);
  });
}
