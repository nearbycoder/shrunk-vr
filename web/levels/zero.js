import {Kit,S,M,A,K,qx,qy,qz,rot,pi,tau,ink,brass,red,light,ivory,identity,zero,choose,add,sub,mul,shade} from './kit.js';
import {supplies,common,anchor,secret} from './props.js';
import {lantern,lights,lectern,porthole,honey,walnut,copper,bolts,pad} from './details.js';
import {Species as B,Size} from '../schema.js';
import {animal} from './animals.js';
import {pencil} from './construction.js';
import {floor} from './house.js';

const burgundy=0x911f2c,gilt=0xe79b41,mahogany=0x592e27,cobalt=0x284059,steel=0x9da7b8;
const planets=[
  ['Mercury',0xff962a,Size.micro,-5.742,7.119,3.387,1.719,.313,1.038,1.54],
  ['Verdant',0x309eac,Size.insect,0,4.536,4.981,-1.491,-.172,3.642,2.047],
  ['Indigo',0x5959d7,Size.toy,5.742,7.119,7.144,1.082,.127,-1.214,2.896]
];
function tube(k,p,s,c){
  k.group(p,identity,s,()=>{
    k.bezel([0,.227,0],1.199,.444,copper,M.metal);
    k.rod([0,.424,0],1.288,.1,brass,M.metal);
    k.bezel([0,1.744,0],1.039,2.645,0xcbe4fb,M.glass);
    k.part(S.dome,M.glass,0xc3dbea,[0,2.918,0],[1.069,.787,1.069]);
    k.bezel([0,3.343,0],.281,.248,brass,M.metal);
    k.rod([0,1.617,0],.112,2.252,c,M.glow);
    for(let j=0;j<7;j++)k.ring([0,.913+j*.226,0],.739,j%3?c:brass,j%3?M.glow:M.metal,qz(.154),true);
    for(const s of [-1,1])k.rod([s*.278,1.508,0],.057,2.264,copper,M.metal);
    k.halo([0,1.63,.48],3.67,c);
  });
}
function orrery(k){
  const desk=[0,0,-9.439],center=add(desk,[0,8.667,0]);
  k.group(desk,identity,1,()=>{
    k.shadow([0,0,0],17.246);
    for(const [h,d,t,c,m] of [[.31,12.91,.623,ink,M.rubber],[.712,13.347,.338,brass],[1.428,12.917,1.283,burgundy,M.enamel],[2.118,12.79,.344,gilt],[2.388,12.261,.351,mahogany,M.timber],[2.679,10.356,.431,brass],[2.967,9.647,.26,cobalt,M.enamel]]){
      k.bezel([0,h,0],d,t,c,m||M.metal);
    }
    bolts(k,11.347,2.578,32,.262,brass);
    for(let j=0;j<24;j++){
      const a=tau*j/24;
      k.group([6.421*Math.sin(a),1.465,6.421*Math.cos(a)],qy(a),1,()=>{
        k.bezel(zero,.733,.253,brass,M.metal,qx(pi/2));
        k.bezel([0,0,.143],.516,.1,j%2?0x623429:ink,M.enamel,qx(pi/2));
        k.rod([0,0,.206],.221,.039,j%2?light:0xffad51,M.glow,qx(pi/2));
      });
    }
    k.bezel([0,5.559,0],.963,5.316,brass,M.metal);
    for(let j=0;j<5;j++)k.bezel([0,3.387+j*.348,0],3.681-j*.528,.287,j%2?brass:copper,M.metal);
    for(let j=0;j<7;j++)k.bezel([0,5.053+j*.353,0],1.476,.213,j%2?burgundy:brass,M.metal);
    for(let s of [-1,1]){
      tube(k,[s*3.487,3.071,1.203],.822,0xff8338);
      tube(k,[s*2.436,3.071,3.033],.621,honey);
      k.cord([[s*3.487,5.791,1.203],[s*2.716,6.288,.901],[s*1.019,6.293,.162],[0,6.367,0]],.11,copper,M.metal);
      k.rod([s*6.825,2.45,0],.343,4.9,copper,M.metal);
      k.globe([s*6.825,4.885,0],.677,brass,M.metal);
    }
  });
  k.wall([0,1.247,-9.439],[10.892,2.491,10.319]);
  k.group(center,identity,1,()=>{
    k.globe(zero,2.607,0xffbf5b,M.glow);
    k.globe(zero,2.958,0xffb548,M.glass);
    k.halo(zero,9.765,0xff9e33);
    for(let j=0;j<4;j++){
      k.part(S.hoop,M.metal,j%2===1?copper:brass,zero,[17.331,9.819,17.331],rot(.112+j*.461,.579*j,.166*j));
    }
    for(let i=0;i<24;i++){
      const a=tau*i/24;
      k.part(S.gem,M.glow,0xffdc85,[1.732*Math.cos(a),1.732*Math.sin(a),0],[.083,i%4?.276:.559,.083],qz(a-pi/2));
    }
  });
  for(const [i,[name,c,size,x,z,dist,rise,rate,phase,d]] of planets.entries()){
    const id=k.node(K.receiver,i,center,{name,amount:rate,angle:phase});
    k.bind(id,()=>{
      const orb=[dist,rise,0];
      k.line([0,rise*.382,0],[dist,rise*.382,0],.134,brass,M.metal);
      k.line([dist,rise*.382,0],orb,.131,copper,M.metal);
      k.globe([dist,rise*.382,0],.313,brass,M.metal);
      k.globe(orb,d,c,M.planet);
      k.globe(orb,d*1.036,0xc0deff,M.glass);
      k.part(S.loop,M.metal,brass,orb,[d*1.278,d*.48,d*1.278],rot(1.456,.446,.576));
      k.part(S.loop,M.glow,light,orb,[d*1.276,d*.329,d*1.276],rot(-.073,.139,.379),A.fitted);
      k.part(S.quad,M.halo,c,orb,[d*2.69,d*2.69,1],identity,A.fitted);
      k.part(S.globe,M.glow,c,[dist,d*.411+rise,d*.45],d*.147,identity,A.fitted);
    });
    k.part(S.hoop,M.metal,copper,add(center,[0,rise,0]),[2.033*dist,5.24,2.033*dist]);
    const plate=[x,.114,z],channel=k.node(K.scalePad,i,plate,{name:name+' pad',param:size,half:[1.48,.249,1.482]});
    pad(k,channel,3.532,burgundy);
    k.bind(channel,()=>{
      const seal=.247+i*.297;
      k.bezel([0,.065,0],seal,.031,c,M.planet);
      for(let j=0;j<=i;j++)k.ring([0,.075,0],seal+.241+j*.221,brass,M.metal,identity,true);
      k.part(S.quad,M.halo,0x54ffdc,[0,.151,0],[4.341,4.341,1],identity,A.fitted);
    });
    const cable=[[x,.062,z-1.52],[x,.071,1.692],[x*.636,.078,-1.011],[x*.611,.074,-5.486]];
    k.cord(cable,.159,c,M.lacquer);
    k.bezel([x,.276,z-2.191],.799,.51,brass,M.metal);
    k.globe([x,.514,z-2.191],.438+i*.299,c,M.planet);
  }
}
function desk(k){
  const r=k.rng;
  floor(k,M.timber,0x995732);
  k.soft([0,20.928,0],[56,2.231,57],mahogany,M.timber);
  for(const s of [-1,1]){
    k.box([s*25.198,8.743,0],[1.616,24.314,55.87],mahogany,M.timber);
    k.box([0,8.179,s*26.155],[54,24.057,1.159],mahogany,M.timber);
    for(let i=0;i<4;i++){
      const y=i*4.6+.6;
      k.soft([s*24.421,y,0],[.41,.298,52],walnut,M.timber);
      k.soft([0,y,s*25.511],[51,.411,.291],walnut,M.timber);
    }
    // An array of tiny specimen drawers frames the apparatus.
    for(let x=0;x<3;x++)for(let j=0;j<5;j++){
      const p=[s*(10.691+x*5.116),1.667+j*3.384,-20.416];
      k.soft(p,[5.184,3.432,9.422],mahogany,M.timber);
      k.soft(add(p,[0,0,4.773]),[4.877,3.197,.736],walnut,M.timber);
      k.soft(add(p,[0,.518,5.174]),[2.946,.784,.188],brass,M.metal);
      k.decal(add(p,[0,.531,5.278]),2.623,.62,52+(j+x)%6);
      k.bezel(add(p,[0,-.538,5.281]),.406,.426,brass,M.metal,qx(pi/2));
      k.ring(add(p,[0,-.979,5.518]),1.037,gilt,M.metal,qx(pi/2));
    }
    k.wall([s*15.99,8.426,-20.344],[15.527,16.939,9.839]);
    for(let j=0;j<6;j++){
      const x=s*r(12.348,19.281),z=r(-8.475,7.462);
      tube(k,[x,0,z],r(1.17,2.95),j%3?0xff8c24:0x78dbcf);
      k.wall([x,2.255,z],[1.346,4.854,1.346]);
    }
  }
  k.group([-14.762,0,12.631],qy(.657),1,()=>{
    k.bezel([0,3.613,0],6.267,7.184,0xbd8045,M.metal);
    for(let i=0;i<=2;i++)k.ring([0,.338+i*3.24,0],6.651,brass,M.metal,identity,true);
    for(let j=0;j<6;j++)pencil(k,[2.066*Math.cos(j*1.049),8.156,2.066*Math.sin(j*1.049)],r(12.731,16.646),.929,rot(r(-.31,.31),j*.644,r(-.245,.245)),[red,0xffaf24,0x265675][j%3]);
  });
  k.wall([-14.768,3.572,12.631],[5.779,7.246,5.761]);
  k.group([-10.793,10.869,-.62],rot(.186,.68,-.367),1,()=>{
    for(const [z,c] of [[0,brass],[-.178,gilt],[-.368,copper]])k.part(S.hoop,M.metal,c,[0,0,z],[10.462,16.487,10.462],qx(pi/2));
    k.globe([0,0,-.072],[10.009,10.009,1.393],0xbad8ee,M.dew);
    k.rod([0,-6.034,0],.79,2.321,brass,M.metal);
    k.bezel([0,-8.942,0],1.233,4.339,burgundy,M.enamel);
    for(let j=0;j<4;j++)k.ring([0,-7.046-j*.259,0],1.401,gilt,M.metal,identity,true);
  });
  k.group([14.419,0,11.112],qy(.467),1,()=>{
    for(let j=0;j<4;j++){
      k.soft([0,.137+j*.233,-j*.118],[12.497,.237,17.943],ivory,M.linen,qy(j*.073));
    }
    for(let j=0;j<4;j++)k.part(S.loop,M.flat,cobalt,[0,.964,1],[3.686+j*1.487,1.713,4.637+j*1.769],qy(j*.476));
    pencil(k,[2.493,1.519,-.524],12.47,.879,rot(.167,.351,-1.56),red);
  });
  for(let j=0;j<56;j++){
    const a=r(0,tau),d=r(1.127,8.372);
    k.ball([d*Math.sin(a),8.7+d*Math.cos(a),-14.834],r(.039,.133),honey,M.glow);
  }
  for(let j=0;j<15;j++){
    const p=[4.228+j*.679,18.197,1.318];
    k.soft(p,[.244,.087,5.643],ivory,M.glow);
    if(j%2)k.part(S.quad,M.skybeam,0xbddcfb,[p[0]-3.98,9.788,p[2]-1.39],[3.279,22.367,1],rot(.142,.374,-.499));
  }
}
export function create(room,seed,mode){
  const k=new Kit(room,seed,mode,{sky:[.068,.071,.171],horizon:[.554,.277,.163],ground:[.178,.073,.049],sun:[2.986,2.146,1.389],fog:64});
  k.pitch=.204;k.radius=24;
  desk(k);orrery(k);
  lectern(k,[0,0,-1.31],1.124,burgundy);secret(k,[0,1.521,-1.31]);
  const bell=k.node(K.door,0,[0,1.31,-1.311],{half:[1.346,1.31,1.168]});
  k.bind(bell,()=>{
    k.rod([0,-.169,0],2.711,2.206,0xbfe4f4,M.glass);
    k.part(S.dome,M.glass,0xe9ccff,[0,.926,0],[2.711,2.293,2.711]);
    k.ring([0,-1.139,0],2.879,brass,M.metal,identity,true);
    k.ring([0,.917,0],2.86,brass,M.metal,identity,true);
    k.globe([0,2.091,0],.338,brass,M.metal);
    for(let j=0;j<6;j++){
      const a=j*tau/6;
      k.rod([Math.sin(a)*1.343,-.113,Math.cos(a)*1.343],.089,2.113,copper,M.metal);
    }
  });
  supplies(k,[['chip',-2.616,12.482],['string',1.842,14.557],['seed',-2.67,16.772],['foil',-7.939,12.123],['button',2.838,9.026],['clip',5.389,-3.271]]);
  animal(k,B.beetle,[-9.645,.021,-1.167],[-7.057,.037,12.736],1.076);
  animal(k,B.moth,[4.557,7.016,-1.713],[9.566,6.724,-9.175],1.16,2.741);
  common(k);return k;
}
