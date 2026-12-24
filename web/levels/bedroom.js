import {Kit,S,M,A,K,pi,tau,qx,qy,qz,rot,add,mul,ink,brass,red,steel,light,ivory,identity,zero,choose,shade} from './kit.js';
import {common,control,secret,tunnel,resident,anchor,cache,core,pickup} from './props.js';
import {Species as B} from '../schema.js';
import {animal} from './animals.js';
import {windowFrame,porcelain,jade,navy,indoorSupplies,walls,floor,marble,settlement,cable,pulley} from './house.js';
import {button,lamp,pencil} from './construction.js';

const storybook=[0xbd3940,0x215479,0xf1b041,0x34928b,0x79477c,0xea6741];
function book(k,p,w,h,d,angle,c){
  k.group(p,qy(angle),1,()=>{
    k.soft(zero,[w*.969,h*.854,d*.96],0xf3dda9,M.pages);
    for(const s of [-1,1]) k.soft([0,s*h*.445,0],[w,h*.121,d],c,M.lacquer);
    k.soft([0,0,d*.452],[w,h,d*.132],c,M.fabric);
    for(const x of [-.425,-.37,.37,.425])k.soft([w*x,0,d*.518],[h*.073,.93*h,.095],brass,M.metal);
    k.soft([0,0,d*.521],[w*.525,h*.55,.108],shade(c,.68),M.fabric);
    k.decal([0,0,d*.522+.071],w*.507,h*.469,24+storybook.indexOf(c));
  });
  k.wall(p,[w*.95,h,d*.94]);
}
function block(k,p,c,scale=3.23,angle=.16){
  k.group(p,qy(angle),scale,()=>{
    k.soft(zero,[1,1,1],c,M.timber);
    k.soft([0,0,.51],[.816,.816,.037],ivory,M.timber);
    k.box([-.14,0,.539],[.095,.53,.045],c,M.clay,qz(-.38));
    k.box([.14,0,.539],[.095,.53,.045],c,M.clay,qz(.38));
    k.box([0,-.05,.545],[.31,.083,.042],c);
  });
  k.wall(p,[scale*.96,scale,scale*.96]);
}
function locomotive(k){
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
  k.decal([0,3.248,2.023],1.907,.418,22);
  for(const s of [-1,1])k.decal([s*1.216,1.223,1.02],1.318,.648,21,qy(s*pi/2));
  for(const s of [-1,1]){
    k.bezel([s*1.05,.987,2.094],.332,.191,brass,M.metal,qx(pi/2));
    k.rod([s*1.05,.987,2.211],.241,.099,0xff9832,M.glow,qx(pi/2));
  }
}
function station(k){
  // The launch marble runs in a horizontal groove across the player's path.
  const start=[-5.2,.39,8.32],goal=[1.16,.393,8.32];
  marble(k,start,goal,.385,0xf75e21,.84);
  for(let i=0;i<2;i++)control(k,[-2.42+i*4.84,1.24,11.27],i,3,i+1,['West points','East points'][i]);
  control(k,[0,1.24,11.27],2,2,1,'Marble plunger','button');
  for(const x of [-2.42,2.42]) k.line([x,.37,11],[x,.17,9.49],.173,brass,M.metal);
  for(const z of [7.64,9.01])k.soft([-2.42,.081,z],[7.63,.16,.19],0xc18d59,M.timber);
  k.rod([-5.86,.42,8.32],.91,.84,0xbb3631,M.lacquer,qz(pi/2));
  for(let j=0;j<9;j++){
    const x=1.08+j*.73;
    k.part(S.round,M.lacquer,j%2?0xf4c74f:0xf7dcaa,[x,.741,8.32],[.25,1.46,.785],identity,A.drive,-1.246,j*.102);
    for(const sign of [-1,1])k.part(S.rod,M.rubber,ink,[x,.742+sign*.31,8.709],[.135,.025,.135],qx(pi/2),A.drive,-1.246,j*.102);
  }
  for(let i=0;i<49;i++){
    const z=15-i*.875;
    const y=.037+Math.min(14.12,Math.max(0,5-z))*.34;
    k.soft([6.97,y,z],[3.93,.167,.46],0xab6233,M.timber,qx(z<5&&z>-9.12?.327:0));
  }
  for(const dx of [-1.34,1.34]){
    const x=6.97+dx;
    k.line([x,.21,15.52],[x,.21,5],.196,brass,M.metal);
    k.line([x,.21,5],[x,5.01,-9.12],.196,brass,M.metal);
    k.line([x,5.01,-9.12],[x,5.01,-26.12],.196,brass,M.metal);
  }
  const rail=k.node(K.ride,3,[6.97,.56,4.79],{name:'Wind-up train',half:[2.1,1.87,2.61],goal:[6.97,4.8,-10.28],amount:4.71});
  k.bind(rail,()=>locomotive(k));
  for(const z of [13,1,-8])lamp(k,[9.53,Math.max(0,5-z)*.34,z],1.81);
  for(let j=0;j<5;j++) {
    const z=3.5-j*2.31,h=(5-z)*.34;
    k.soft([6.97,h*.5,z],[3.63,h,.388],0xb9763d,M.timber);
  }
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.34,.249,.62],horizon:[1.22,.78,1.47],ground:[.26,.177,.224],sun:[3.714,2.19,1.15],fog:68});
  walls(k,0x6967a3,ivory);floor(k,M.timber,0xcc9565);
  k.pitch=.09;
  windowFrame(k,[-9,18,-31],1.07);
  k.block([0,1.154,-17.31],[45,2.308,21.15],0x874836,M.timber);
  k.part(S.cushion,M.fabric,0xefbdb0,[0,3.502,-17.31],[45,2.596,21.15]);
  k.wall([0,3.502,-17.31],[45,2.596,21.15]);
  for(const s of [-1,1]){
    const px=s===1?16.6:-11.8,pw=s===1?10.36:16.51;
    k.part(S.cushion,M.linen,s===1?0xc1c5fc:0xffefd0,[px,7.21,-20],[pw,4.67,10.18],rot(.15,.169*s,.08*s));
    k.wall([px,6.87,-20],[pw*.956,4.06,9.12]);
    k.group([px,7.21,-20],rot(.15,.169*s,.08*s),1,()=>{
      k.cord([[-pw*.46,-.336,4.463],[-pw*.397,-.04,4.875],[pw*.399,-.04,4.875],[pw*.464,-.27,4.498]],.132,0xc18cba,M.linen);
      for(let j=0;j<19;j++)k.line([pw*(-.367+j*.04),-.178,4.883],[pw*(-.359+j*.04),-.125,4.908],.031,0x94576c,M.linen);
    });
    k.rod([23.6*s,5.68,-8.46],2.11,11.36,0xc88b5e,M.timber);
    k.ball([23.6*s,11.78,-8.46],3.61,brass,M.metal);
  }
  for(let j=0;j<7;j++)book(k,[-12.72,1.04+j*2.05,9.39],10.91,2.06,8.44,.11*Math.cos(j*7),storybook[j%6]);
  for(let j=0;j<5;j++)book(k,[18.16,.716+j*1.431,14.7],9.45,1.43,7.23,.14*Math.sin(j),storybook[(j+2)%6]);
  for(let i=0;i<9;i++){
    const x=-15.33+i*3.68;
    if(Math.abs(x-6.97)>3.75)block(k,[x,1.69,-4.75],storybook[i%6],3.38,Math.sin(i)*.114);
  }
  block(k,[12.72,1.92,6.95],0xcc4434,3.84);block(k,[12.68,5.64,6.95],0x498fc7,3.58,-.21);
  for(let i=0;i<36;i++){
    const x=-26+i*1.48, y=19-5.5*Math.cos(x*.09);
    k.line([x,y,-7],[x+1.48,19-5.5*Math.cos((x+1.48)*.09),-7],.075,ink);
    k.ball([x,y-.27,-7],.424,i%2?0xffc467:0xff8b35,M.glow);
    k.halo([x,y-.27,-7],1.94,0xffae52);
  }
  station(k);pulley(k,-3.51,-6.12,5.25);
  upperStation(k);
  anchor(k,[1,8.33,-5.12],[1,4.8,-10]);
  k.line([1,9.63,-5.12],[1,13.52,-7],.096,ivory,M.fabric);
  indoorSupplies(k);
  settlement(k,-8,-1.23,.84);
  resident(k,-5.27,.89,'button',1);
  tunnel(k,[-12,.61,4.26],[-10,5.41,-10.11],.31);
  secret(k,[-14,5.26,-9.766]);cache(k,14,-10,4.8);
  animal(k,B.beetle,[1,.06,2],[9,.06,12],1.15);
  animal(k,B.mouse,[-14,0,-1.14],[-9,0,1.76],1.33);
  animal(k,B.butterfly,[1,7,-6.1],[5.11,7.73,-10],1.3);
  core(k,1.36,-12.09,4.8);common(k,{exit:[-1,-18.37,4.8]});
  return k;
}
function upperStation(k){
  const x=6.97,floor=4.803;
  // Red buffer stops and a walk-through clock arch mark the upstairs terminus.
  for(const s of [-1,1]){
    const a=x+s*2.24;
    k.bezel([a,floor+2.81,-18.09],.268,5.621,0x2a7978,M.enamel);
    k.bezel([a,floor+.56,-18.09],.547,1.143,0x205261,M.enamel);
    k.bezel([a,floor+1.23,-18.09],.59,.18,brass,M.metal);
    k.bezel([a,floor+5.376,-18.09],.49,.25,brass,M.metal);
    k.cord([[a,floor+4.1,-18.09],[a-s*.333,floor+4.92,-18.09],[a-s*1.56,floor+5.62,-18.09]],.124,brass,M.metal);
    for(const z of [-21.4,-22.497]){
      k.soft([x+s*1.36,floor+.51,z],[.551,.998,.448],red,M.enamel,qx(-.26));
    }
    k.bezel([x+s*1.358,floor+.722,-21.169],.742,.354,ink,M.rubber,qx(pi/2));
    k.line([a,10.394,-18.091],[a,10.394,-15.21],.133,brass,M.metal);
    k.globe([a,10.202,-15.21],.324,0xffce77,M.glow);
    k.halo([a,10.202,-15.14],.83,0xfc9b3f);
  }
  k.soft([x,10.616,-18.091],[5.358,.758,.523],0x116560,M.lacquer);
  k.soft([x,11.005,-18.091],[5.654,.142,.793],brass,M.metal);
  k.bezel([x,10.016,-17.812],1.984,.52,0x88543d,M.metal,qx(pi/2));
  k.bezel([x,10.016,-17.512],1.79,.195,brass,M.metal,qx(pi/2));
  k.bezel([x,10.016,-17.39],1.648,.102,ivory,M.lacquer,qx(pi/2));
  for(let j=0;j<12;j++){
    const t=j/12*tau;
    k.soft([x+Math.sin(t)*.678,10.016+Math.cos(t)*.678,-17.313],[.051,.179,.043],ink,M.lacquer,qz(-t));
  }
  k.line([x,10.016,-17.291],[x+.198,10.639,-17.291],.06,ink);
  k.line([x,10.016,-17.242],[x-.291,10.233,-17.242],.087,ink);
  k.bezel([x,10.016,-17.193],.167,.176,red,M.lacquer,qx(pi/2));
  k.soft([x,floor+1,-21.634],[4.732,.316,.483],red,M.enamel);
  for(let j=-5;j<=5;j++)k.soft([x+j*.38,floor+1,-21.366],[.161,.33,.03],ivory,M.lacquer,qz(-.476));
}
