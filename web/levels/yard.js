import {Kit,S,M,A,K,qx,qy,qz,rot,pi,tau,ink,brass,red,steel,light,ivory,leaf,identity,zero,choose,add,mul,shade} from './kit.js';
import {supplies,common,core,anchor,cache,secret,tunnel,resident,pickup} from './props.js';
import {Species as B,Mode} from '../schema.js';
import {sprinklerHead,leafFerry} from './hydraulics.js';
import {animal} from './animals.js';
import {pencil,button,bottleCap,lamp} from './construction.js';

const greens=[0x558427,0x719c27,0x366e23,0x628621,0x90ad31,0x346e33,0x286137];
function tuft(k,x,z,size,short=false){
  const r=k.rng;
  // Keep the climb and the chip beside the pencil clear, without changing
  // the random sequence that places the rest of the garden.
  const reserved=Math.hypot(x-9.54,z+10.1)<3.41||Math.hypot(x-17,z+14.6)<8.21||
    x>6.65&&x<17.65&&z>11.1&&z<16.6;
  for(let j=0;j<(short?5:8);j++){
    const h=size*r(.47,1.16),w=h*r(.071,.18);
    const c=choose(r,greens),pos=[x+r(-.53,.53),-.08,z+r(-.53,.53)],depth=h*r(.42,1.2),q=rot(r(-.27,.36),r(0,tau),r(-.38,.38));
    if(!reserved)k.part(S.blade,M.grass,c,pos,[w,h,depth],q,A.still,0,0,short?16:0);
  }
}
function dew(k,pos,size){
  k.globe(pos,[size,size*.926,size],0x88edff,M.dew);
  k.ball(add(pos,mul([-.219,.309,.286],size)),size*.113,0xe9ffff,M.glow);
}
function blossom(k,x,z,h,c=0xfff9dc,a=0){
  const p=[x,h,z];
  k.line([x,0,z],p,h*.036,0x679630,M.grass,S.rod);
  for(const s of [-1,1]){
    k.part(S.leaf,M.foliage,0x699423,[x,h*(.27+s*.09),z],[h*.28,h*.59,h*.42],rot(.46,s*.9,s*1.11));
  }
  const f=h*.24;
  k.group(p,rot(1.02,a,-.47),f,()=>{
    for(let j=0;j<14;j++){
      const angle=j*tau/14;
      k.group(zero,qz(angle),1,()=>{
        k.part(S.petal,M.petal,j%2?c:shade(c,.937),[0,.147,.036],[.472,1.165,.941],qx(.141+.073*(j%2)));
      });
    }
    k.ball([0,0,.118],[.931,.922,.41],0xfdb015,M.clay);
    k.lod(25,()=>{
      for(let j=0;j<22;j++){
        const t=j*2.399,w=.403*Math.sqrt(j/22);
        k.pebble([Math.sin(t)*w,Math.cos(t)*w,.33-w*w*.59],.115,j%2?0xf58a0d:0xffcb17);
      }
    });
  });
}
function mushrooms(k,x,z,h){
  for(const [dx,dz,s] of [[0,0,1],[1,.43,.56],[-.57,.81,.44]]){
    const p=[x+dx*h*.77,0,z+dz*h*.79];
    k.group(p,identity,h*s,()=>{
      k.ball([0,.42,0],[.31,.97,.31],0xffdfb1);
      k.part(S.dome,M.wax,0xe13e18,[0,.788,0],[1.27,.85,1.27]);
      k.rod([0,.779,0],1.21,.05,0xfbbf8d);
      for(let i=0;i<8;i++){
        const r=i%2?.34:.489;
        k.pebble([r*Math.sin(i*.785),.783+.424*Math.sqrt(1-(r/.63)**2),r*Math.cos(i*.785)],.144,ivory);
      }
    });
  }
}
function house(k){
  k.box([0,13,-48],[85,31,6],0xf9dba2,M.timber);
  for(let i=0;i<18;i++)k.box([0,1.6*i,-44.85],[84,.14,.43],0xecbd86,M.timber);
  for(const x of [-33,-16,0,16,33]){
    k.box([x,15,-44.46],[10,15,.83],ivory);
    k.box([x,15,-43.91],[8.7,13.7,.46],0x367589,M.lacquer);
    for(const side of [-1,1])k.box([x+side*6.3,15,-44.28],[2.9,14.61,.62],0x30938c,M.timber);
    k.box([x,15,-43.53],[.4,14,.43],ivory);
    k.box([x,15,-43.53],[9,.41,.5],ivory);
    k.box([x,7.63,-43.5],[11,.81,2],ivory);
  }
  k.box([0,31,-47],[94,1.1,16],0xbd4735,M.tile,qx(.58));
  k.box([-23,35,-49],[6,10,5],0xbd522c,M.tile);
  for(const s of [-1,1])for(let i=0;i<17;i++){
    k.soft([s*37,5,-36+i*4.5],[1.8,16,4.2],i%2?0xcbab77:0xeac086,M.timber);
  }
}
function sprinkler(k){
  sprinklerHead(k,[-1.66,1.242,8.6]);
  const points=[];
  for(let i=0;i<=19;i++)points.push([-1.65-1.67*i,.419,7.97+1.58*Math.sin(i*.58)]);
  k.cord(points,1.16,0x319967,M.rubber);
  for(let i=0;i<5;i++)k.rod([-2.52-i*.17,.56,8.197],1.29,.126,brass,M.metal,qz(pi/2));
  // The hub projects past the body. Keep the back edge at 8.155 and
  // stop the player's eyes in front of the brass stud at 9.595.
  k.wall([-1.66,.8,8.885],[1.51,1.67,1.46]);
  // The winch carries the two towing lines past thread guides on each bank.
  k.cord([[-.759,1.24,2.196],[-.73,.876,4.793],[-.732,.953,5.04]],.043,0xf6d1a3,M.linen);
  for(const z of [-4.81,4.81]){
    for(const x of [-.716,6.23]){
      k.bezel([x,.515,z],.263,1.03,0xa66c2c,M.timber);
      k.bezel([x,.819,z],.376,.119,brass,M.metal);
      k.bezel([x,.98,z],.366,.105,red,M.lacquer);
    }
  }
  for(const x of [-.716,6.23])k.cord([[x,.91,4.81],[x,.559,0],[x,.91,-4.81]],.052,ivory,M.linen);
}
function pond(k){
  k.node(K.water,0,[0,.031,0],{name:'Hose river',half:[33,.033,4.8]});
  k.part(S.plane,M.water,0x088898,[0,.074,0],[65,1,9.65]);
  const r=k.rng;
  for(const side of [-1,1])for(let j=0;j<56;j++){
    const x=r(-31,31);
    if(Math.abs(x)<5.1)continue;
    k.pebble([x,.074,side*r(4.4,5.21)],[r(.8,2.4),r(.56,1.4),r(.53,1.43)],choose(r,[0x827364,0x919175,0x535848,0x7a6c4d]),M.dirt,rot(0,r(0,pi)));
  }
  for(let i=0;i<46;i++){
    const x=r(-27,27),z=r(-4.5,4.5),d=r(.21,1.57);
    k.part(S.loop,M.glass,0x95ffed,[x,.108,z],[d,.13,d*.756],identity,A.still,0,0,21);
  }
  leafFerry(k,1.24,4.22,[1.24,.04,-6.7]);
  leafFerry(k,4.36,-4.47,[4.36,.04,6.6]);
}
export function create(room,seed,mode){
  const k=new Kit(room,mode===Mode.expedition||mode===Mode.daily?seed:114,mode);
  const r=k.rng;
  k.pitch=.079;
  k.part(S.plane,M.dirt,0x785636,[0,-.014,0],[90,1,94]);
  house(k);
  // Tiny sprouts, loose moss and soil in the shade at the foot of the stems.
  const patchRng=()=>{let a=171;return ()=>(a=(a*16807)%2147483647)/2147483647};
  const moss=patchRng();
  for(let i=0;i<390;i++){
    const x=(i%2?1:-1)*(2.48+moss()**2*12),z=(i%3?1:-1)*(4.88+moss()*19),size=.33+moss()*1.32;
    if(Math.hypot(x-9.71,z+10.67)<1.22)continue;
    k.part(S.pebble,M.moss,greens[i%greens.length],[x,-.14,z],[size*1.37,size*.66,size],qy(moss()*pi),A.still,0,0,19);
    if(i%2)for(let j=0;j<4;j++)k.part(S.blade,M.grass,greens[(i+j)%greens.length],[x+.15*j,-.016,z],[.13,size*.83,.34],rot(moss(),moss()*6,moss()*1.34-.66),A.still,0,0,14);
  }
  for(let i=0;i<245;i++){
    const x=r(-36,36),z=r(-36,31);
    if(Math.abs(z)<5.01||Math.abs(x)<6.7&&z<25&&z>-26)continue;
    if(x<-12&&z<-9)continue;
    const h=r(4.5,15.5);
    tuft(k,x,z,h);
  }
  for(const [x,z,h] of [[-4.85,15.3,6.55],[5.89,14.03,7.52],[7.9,6.41,8.3],[-6.16,5.47,9.35],[-8,20,12],[6,-9,6],[-6.43,-14,5.68]])tuft(k,x,z,h);
  for(let i=0;i<118;i++){
    const x=r(-29,29),z=r(-31,29);
    if(Math.abs(z)<5.2||Math.abs(x)<2.45)continue;
    tuft(k,x,z,r(.54,2.53),true);
  }
  for(const [x,z,h,c,a] of [[-5.12,10.266,8.1,ivory,.37],[8.4,6.72,9.32,0xff8d48,-.56],[5.21,-10,13.1,0xffe346,-.39],[-8.45,-6.52,10,0xe687ff,.68],[3.3,-24,15,0xffffff,-.54],[11.25,21,8.9,ivory,1.5],[-13,17,9.6,0xffbe42,1.05]])blossom(k,x,z,h,c,a);
  for(let i=0;i<340;i++){
    const x=r(-29,29),z=r(-25,23),d=r(.086,.76);
    if(Math.abs(z)<5)continue;
    k.part(S.pebble,M.dirt,choose(r,[0xa48354,0x735231,0xb78c53,0x5d472c,0x828042]),[x,-.026,z],[d,d*.38,d*.81],qy(r(0,pi)),A.still,0,0,21);
  }
  for(const [x,z,h] of [[-6.71,12.74,3.98],[6.39,-16,3.2],[11,9.56,3.1],[-19,-21,5.13],[4.7,23,2.65]])mushrooms(k,x,z,h);
  for(let i=0;i<10;i++){
    const x=i%2?-1:1;
    k.part(S.leaf,M.foliage,choose(r,greens),[x*r(4,8),.05,r(10,16)],[r(1,3),r(2.1,4.6),2.13],rot(.54,x*r(0,3),-x*r(.7,1.12)));
  }
  // A broad leaf at the edge of the starting path catches the morning dew.
  k.part(S.leaf,M.foliage,0x87b832,[-5.02,.14,15],[2.5,3.74,2.41],rot(.08,.01,-1.21));
  dew(k,[-2.69,1.431,15.116],1.03);
  dew(k,[-1.86,1.531,14.91],.474);
  dew(k,[-3.64,.891,15.16],.311);
  pond(k);sprinkler(k);
  anchor(k,[1.94,7.87,-2.63],[1.19,0,-7.84]);
  k.line([1.94,9.13,-2.63],[5.21,11.2,-10],.17,0xc19357,M.timber);
  // Half-buried toy, sand dunes and a web of tunnels under the ant mound.
  k.part(S.plane,M.dirt,0xfaaf60,[-19,.022,-19],[18,1,21]);
  for(let i=0;i<10;i++)k.pebble([r(-26,-12),-.39,r(-27,-10)],[r(4,9),r(1.6,4.23),r(2,7)],0xe7ac61,M.dirt);
  k.soft([-19,1.39,-18],[7.3,4.36,8.32],0xe45432,M.lacquer,rot(-.36,.47,.17));
  k.ring([-17.68,2.74,-14.03],3.02,ink,M.rubber,qx(pi/2));
  k.ring([-21.67,2.52,-15.055],2.71,ink,M.rubber,qx(pi/2));
  // Lay the barrel along its handhold. Cotton windings mark the grip.
  pencil(k,[11.75,.61,13.18],5.8,1.3,qz(pi/2));
  for(const x of [9.16,9.26,9.74,9.84])k.rod([x,.61,13.18],1.36,.076,ivory,M.linen,qz(pi/2));
  k.wall([12.1,.66,13.18],[7.9,1.2,1.33]);
  button(k,[13,.29,-12],2.18,0x158a98);
  // Hollow arch, with room to walk underneath. The two routes through
  // the colony fork here, beside a letter hidden under the roots.
  k.pebble([18,-.4,-23],[17,12.6,8.781],0x844e29,M.dirt);
  for(const j of [0,1,2]){
    const x=11.27+j*5.13;
    k.pebble([x,.46,-18.6],[4.55,7.39,6.18],0x844e29,M.dirt);
    k.pebble([x,2.5,-18.8],[4.41,3.5,5.38],0x81913a,M.moss);
    k.cord([[x+1.29,4.23,-18.2],[x,3.29,-16.8],[x+.611,1.83,-16.02],[x+.19,0,-15.72]],.387,0x855632,M.timber);
  }
  for(let j=0;j<3;j++) {
    const x=11.27+j*5.13;
    for(const s of [-1,1])k.cord([[x+s*.37,1.214,-16.099],[x+s*.187,2.86,-16.38],[x+s*1.226,3.71,-16.64],[x+s*2.564,4.03,-16.75]],.87,0x875730,M.timber);
    k.wall([x,1.664,-18.382],[3.006,3.38,3.933]);
  }
  k.wall([16.55,1.8,-21.71],[12.03,3.67,3.8]);
  k.pebble([16.42,4.76,-18.72],[15.75,3.627,7.018],0x785335,M.dirt);
  k.pebble([16.04,5.93,-18.4],[12.02,2.15,5.69],0x76852a,M.moss);
  tunnel(k,[14,.61,10],[13.81,.61,-16.98],1.01);
  secret(k,[16.01,.82,-14.94]);
  resident(k,9.71,-11,'seed',2);lamp(k,[10.68,0,-11],1);
  if(mode===Mode.expedition){
    for(const [sx,sz] of [[1,1],[-1,1],[1,-1]]){
      const x=sx*r(7,25),z=sz*r(7,18);
      cache(k,x,z);mushrooms(k,x+1.27,z-1.52,r(1.6,3));
    }
    for(let i=0;i<6;i++)k.block([choose(r,[-1,1])*r(8,24),.54,r(7,21)],[r(1.44,3.54),1.08,r(1.33,2.01)],0xb5844b,M.timber);
  }else cache(k,-15.1,-12.68);
  supplies(k,[['seed',1.46,16.94,0,4],['leaf',-1.22,16.48],['string',-2.06,13.72],['clip',.486,12.26],['wood',-3.96,11.39],['toothpick',3.31,10.11,0,4],['cloth',2.66,8.31],['button',-5.11,7.24],['band',-6.82,8.994],['foil',5.62,12.23],['cap',-8.28,16.86],['plastic',-6.18,20.66],['chip',7.6,15.19],['leaf',12.94,8.48],['string',8.95,20.88],['seed',-2.92,-8.89],['band',-1.73,-11.2],['cap',3.52,-11.04],['clip',-3.18,-16.72],['toothpick',-1.38,-21.56],['leaf',6.3,-9.92]]);
  animal(k,B.ladybug,[5,.04,12.64],[2.97,.04,13.67],1.5,1.4);
  animal(k,B.butterfly,[-5.7,5.51,9.41],[-1.65,4.88,2.6],1.09);
  animal(k,B.dragonfly,[-3.88,2.49,-.76],[6.22,2.51,2.33],1.04);
  animal(k,B.beetle,[-8.4,.04,9.73],[-3.91,.04,7.29]);
  animal(k,B.snail,[3.63,0,-8.4],[5.48,0,-15.58]);
  animal(k,B.caterpillar,[-2.33,0,-16.36],[-6.69,0,-8.92]);
  animal(k,B.hopper,[7.47,.03,17.18],[4.6,.03,9.18]);
  animal(k,B.bee,[-12.1,2.42,-11.88],[-3.83,2.42,-21.5]);
  for(let j=0;j<5;j++)animal(k,B.ant,[13+j*1.8,0,-14.38],[8.1,0,-7.32],.62,j*1.5);
  for(let i=0;i<128;i++)k.bind(-3,()=>k.part(S.tube,M.glass,0xa9e5f1,[r(-24,24),18,r(-24,24)],[.017,.65,.017],qz(.104),A.rain,1.1,r(0,1),27));
  core(k,-.4,-13.31);
  common(k,{hatch:[18.93,-16.47]});
  return k;
}
