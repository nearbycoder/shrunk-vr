import {S,M,A,K,qx,qy,qz,rot,pi,tau,ink,brass,red,steel,light,ivory,leaf,identity,zero,add,mul,choose} from './kit.js';
import {supplies,common,control,cache,secret,tunnel,resident,pickup} from './props.js';
import {pencil,button,bottleCap,lamp} from './construction.js';
export const porcelain=0xe7dfc4, jade=0x228575, pine=0xb87435, cherry=0xb42e29, navy=0x24395b, aqua=0x4bbbb0;

export function windowFrame(k,at,scale=1){
  k.group(at,identity,scale,()=>{
    k.soft(zero,[24.5,23,1.38],0xf7e1b6,M.timber);
    k.soft([0,.2,.6],[22,20.21,.6],0x7ecff4,M.glow);
    for(let i=-1;i<=1;i++)k.box([i*6.1,.2,1],[.38,20.3,.62],porcelain);
    for(const y of [-3.8,3.8])k.box([0,y,1],[22,.4,.61],ivory);
    k.soft([0,-11,1.12],[26,1.59,3.62],porcelain,M.timber);
    for(const side of [-1,1])for(let j=0;j<4;j++){
      k.rod([side*(11-j*1.14),0,1.12+.61*(j%2)],2.34,23.53,j%2?0xf4b761:0xe6993e,M.fabric,qz(.07*side));
    }
  });
}
export function walls(k,c=0x909f93,base=ivory,mat=M.clay){
  for(const s of [-1,1]){
    k.box([s*34,16,0],[1.7,38,71],c,mat);
    k.box([0,16,s*34],[70,38,1.7],c,mat);
    k.soft([s*32.83,1.15,0],[1.2,2.48,69],base,M.timber);
    k.soft([0,1.15,s*32.8],[68,2.48,1.27],base,M.timber);
  }
  k.box([0,35,0],[70,1.37,70],ivory);
}
export function floor(k,mat=M.timber,c=pine){
  k.part(S.plane,mat,c,[0,-.011,0],[70,1,70]);
  if(mat===M.timber)for(let i=-8;i<=8;i++){
    k.box([i*4,-.014,0],[.04,.031,70],0x723f28);
    for(let j=0;j<3;j++)k.box([i*4+2,-.013,-27+j*23+(i%3)*3.34],[4,.03,.04],0x784831);
  }
}
export function fan(k,p,diameter,rate=2.36){
  const n=k.node(K.hazard,1,p,{half:[diameter*.48,diameter*.48,.42],amount:0,flags:1});
  k.bind(n,()=>{
    k.ring(zero,diameter,steel,M.metal,qx(pi/2),true);
    k.ring(zero,diameter*.8,ink,M.metal,qx(pi/2),true);
    for(let j=0;j<6;j++){
      const a=tau*j/6;
      k.part(S.cushion,M.metal,0x819b9e,[Math.cos(a)*diameter*.224,Math.sin(a)*diameter*.224,0],[diameter*.394,diameter*.105,.29],rot(.4,0,a),A.fan,rate);
    }
    k.ball(zero,[diameter*.25,diameter*.25,.72],red,M.lacquer);
  });
}
export function pulley(k,x,z,top){
  for(const s of [-1,1]){
    k.rod([x+s*1.58,top*.5,z],.288,top,0xcb994d,M.timber);
    k.line([x+s*1.58,0,z+.68],[x+s*1.58,top,z],.081,ivory,M.fabric);
    button(k,[x+s*1.58,top,z],.639,red,qx(pi/2));
  }
  k.line([x-1.66,top,z],[x+1.66,top,z],.135,brass,M.metal);
  k.node(K.ladder,0,[x,.88,z+.81],{name:'Thread pulley',goal:[x,top-.43,z-1.38],param:1,half:[1.51,1,.98]});
  for(let y=.32;y<top;y+=.63)k.box([x,y,z+.44],[3.11,.133,.134],0xcf8f45,M.timber);
}
export function marble(k,p,goal,r=.485,c=0x51adcc,weight=1.32){
  const n=k.node(K.loose,0,p,{name:'Steel marble',half:[r,r,r],goal,amount:weight});
  k.bind(n,()=>{
    k.globe(zero,r*2,c,k.puzzle===3?M.swirl:M.mirror);
    k.ring(zero,r*2.12,ivory,M.lacquer,identity,true);
    k.ring(zero,r*2.08,brass,M.metal,qx(pi/2),true);
    k.ball([0,r*.9,0],r*.36,light,M.glow);
  });
  return n;
}
export function target(k,p){
  k.node(K.pad,0,p,{name:'Striped cup',half:[1.45,.63,1.45]});
  k.rod([p[0],.06,p[2]],2.9,.12,ink,M.metal);
  for(let i=0;i<3;i++)k.ring([p[0],.16,p[2]],2.6-.57*i,i%2?ivory:0xff9942,M.lacquer,identity,true);
  k.rod([p[0],.17,p[2]],.74,.09,red,M.lacquer);
}
export function indoorSupplies(k){
  // A guaranteed low-tech return path in every room, even if a save comes
  // from a different visit with an empty inventory.
  supplies(k,[['seed',1.88,17],['clip',-1.96,16.94],['string',-3.86,14.66],['toothpick',4.61,14.72],['chip',6.24,12.81],['cloth',-6.42,11.69],['wood',-6.11,15.94],['foil',8.27,8.9],['cap',-7.82,7.21],['band',-2.06,21.9],['button',4.01,21.38],['leaf',5.77,18.27],['plastic',-8.23,19.13],['seed',11,19.5],['clip',8.73,16.08],['foil',-8.41,14.861]]);
}
export function cable(k,points,c=red,d=.51){k.cord(points,d,c,M.rubber)}
export function settlement(k,x,z,scale=1){
  k.group([x,0,z],identity,scale,()=>{
    for(let j=0;j<3;j++){
      const pos=[(j-1)*3.05,0,j===1?-1:0],h=2.86+(j%2);
      const c=[jade,red,0x476ea8][j];
      k.rod(add(pos,[0,h*.5,0]),2.53,h,0xf9c77e,M.timber);
      k.part(S.point,M.lacquer,c,add(pos,[0,h+.69,0]),[3.3,1.56,3.31]);
      k.soft(add(pos,[0,.635,1.253]),[.77,1.27,.15],c,M.timber);
      k.ball(add(pos,[.231,.678,1.362]),.147,brass,M.metal);
      for(const s of [-1,1]){
        k.ring(add(pos,[s*.68,1.81,1.04]),.75,brass,M.metal,rot(pi/2,s*.48));
        k.ball(add(pos,[s*.68,1.81,1.04]),[.579,.579,.325],0xffb540,M.glow);
      }
    }
    for(const x of [-4,4])lamp(k,[x,0,2],1.12);
  });
}
