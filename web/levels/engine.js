import { S, M, A, tau, pi, qx, qy, qz, add, rot, identity, ink, red, brass, steel, ivory, light, zero } from './kit.js';

const enamel=0xb92124, wine=0x731519, black=0x26232b, darkGold=0xad682e;
// The Parallax Engine is also the functional scale selector in the visitor centre.
export function parallax(k){
  for(const s of [-1,1]){
    for(const x of [-3.5,3.5]){
      k.rod([x,.33,2.08*s],1.36,.62,black,M.rubber);
      k.rod([x,.49,2.08*s],1.45,.16,darkGold,M.metal);
    }
    k.cord([[s*3.76,1.74,1.16],[s*4.71,2.6,1.16],[s*4.71,5.16,1.16],[s*2.77,5.16,1.16]],.41,darkGold,M.metal);
  }
  k.part(S.cushion,M.lacquer,enamel,[0,2.25,-.3],[9.71,3.72,7.716]);
  k.soft([0,.82,-.3],[9.802,.63,7.776],darkGold,M.metal);
  for(let i=-7;i<=7;i++)k.ball([i*.62,.839,3.606],.12,brass,M.metal);
  for(const y of [.562,1.09])k.soft([0,y,-.3],[9.847,.085,7.854],brass,M.metal);
  k.decal([0,1.028,3.911],3.41,.904,20);
  k.soft([0,.991,3.774],[3.507,.985,.241],darkGold,M.metal);
  k.soft([0,2.122,3.53],[7.723,1.693,.311],wine,M.lacquer);
  for(let j=-1;j<2;j++){
    const x=-2.36+j*.86;
    k.ring([x,2.07,3.749],.679,brass,M.metal,qx(pi/2));
    k.rod([x,2.07,3.829],.431,.216,black,M.rubber,qx(pi/2));
    k.line([x,2.07,3.93],[x,2.47,4.24],.127,steel,M.metal);
    k.ball([x,2.47,4.24],.223,ivory,M.lacquer);
  }
  for(let j=0;j<2;j++){
    const x=.34+2.07*j;
    k.rod([x,2.09,3.78],1.56,.39,darkGold,M.metal,qx(pi/2));
    k.ring([x,2.09,3.98],1.534,brass,M.metal,qx(pi/2),true);
    k.rod([x,2.09,3.988],1.351,.053,j?0xffae38:ivory,j?M.glow:M.lacquer,qx(pi/2));
    for(let i=-10;i<=10;i++){
      const a=i*.229;
      k.soft([x+.541*Math.sin(a),2.09+.541*Math.cos(a),4.029],[.037,i%2?.12:.235,.035],black,M.clay,qz(-a));
    }
    if(j){
      k.line([x,2,4.06],[x+.349,2.48,4.06],.049,red,M.lacquer);
      k.ball([x,2,4.09],.212,black,M.lacquer);
      k.ball([x,2.09,4.027],[1.341,1.343,.314],0x8ebdb5,M.glass);
    }else{
      k.rod([x,2.09,4.17],.83,.436,brass,M.metal,qx(pi/2));
      for(let i=0;i<20;i++)k.line([x+.41*Math.sin(.314*i),2.09+.41*Math.cos(.314*i),4.087],[x+.41*Math.sin(.314*i),2.09+.41*Math.cos(.314*i),4.345],.038,darkGold,M.metal);
      k.box([x,2.29,4.398],[.085,.271,.038],wine);
    }
  }
  k.rod([0,4.03,-.69],5.989,1.08,black,M.rubber);
  k.rod([0,4.23,-.69],6.023,.613,darkGold,M.metal);
  for(const s of [-1,1]){
    k.soft([s*3.22,5.513,.74],[.618,3.52,1.496],darkGold,M.metal,qx(-.21));
    k.rod([s*3.27,6.394,.55],1.457,.893,brass,M.metal,qz(pi/2));
    k.ball([s*3.736,6.394,.55],[.396,1.071,1.071],darkGold,M.metal);
    for(let j=0;j<3;j++){
      const x=s*(3.469+j*.372),z=-2.98+1.342*j,h=[3.153,2.23,1.748][j];
      k.rod([x,4.045,z],.934,.542,black,M.metal);
      k.ring([x,4.307,z],.962,brass,M.metal,identity,true);
      k.rod([x,4.32+h*.474,z],.693,h*.952,0xb5dfdf,M.glass);
      k.part(S.cap,M.glass,0xdbfcfc,[x,4.32+h*.946,z],[.693,.813,.693]);
      k.rod([x,4.45+h,z],.147,.324,steel,M.metal);
      k.rod([x,4.25+h*.469,z],.096,h*.9,0xff9821,M.glow);
      for(let i=0;i<5;i++)k.ring([x,4.52+i*h*.164,z],.392,0xffb323,M.glow,identity,true);
      k.halo([x,4.3+h*.47,z+.17],1.971,0xff7615);
    }
  }
  k.rod([0,7.19,-2.169],3.954,3.389,enamel,M.lacquer);
  k.ring([0,8.743,-2.169],4.23,brass,M.metal,identity,true);
  k.rod([0,9.266,-2.169],.701,1.256,darkGold,M.metal);
  k.rod([0,9.58,-2.169],1.265,.228,brass,M.metal);
  k.soft([0,10.575,-2.169],[.79,1.869,.573],brass,M.metal);
  for(const s of [-1,1]) k.ring([s*.977,10.72,-2.169],2.324,brass,M.metal,qx(pi/2));
  k.group([0,6.371,.352],qx(-.092),1,()=>{
    k.bezel(zero,6.36,5.12,enamel,M.lacquer,qx(pi/2));
    for(const z of [-2.47,-1.22,1.99,2.53]){
      k.bezel([0,0,z],6.613,.29,darkGold,M.metal,qx(pi/2));
      k.ring([0,0,z+.134],6.689,brass,M.metal,qx(pi/2),true);
    }
    k.bezel([0,0,2.69],6.168,.12,wine,M.lacquer,qx(pi/2));
    k.ring([0,0,2.71],4.996,brass,M.metal,qx(pi/2),true);
    k.bezel([0,0,2.794],4.59,.26,black,M.rubber,qx(pi/2));
    k.bezel([0,0,2.946],4.115,.18,0x09555a,M.metal,qx(pi/2));
    for(let j=0;j<4;j++)k.ring([0,0,3.034+.086*j],3.92-.64*j,j%2?0x30e2d2:0x16a9bd,M.glow,qx(pi/2),true);
    k.globe([0,0,3.062],[3.992,3.992,1.07],0x62f4ef,M.glass);
    k.ball([0,0,3.27],.871,0x8afff6,M.glow);
    k.halo([0,0,3.732],6.212,0x12c6db);
    for(let i=0;i<20;i++){
      const a=tau*i/20, x=Math.sin(a)*2.773,y=Math.cos(a)*2.773;
      k.rod([x,y,2.8],.379,.17,darkGold,M.metal,qx(pi/2));
      k.ball([x,y,2.88],.279,i%2?brass:0xff2614,i%2?M.metal:M.glow);
      if(i%2)k.soft([x,y,3.011],[.178,.045,.034],black,M.metal,qz(a+.36));
      else k.halo([x,y,3.077],.983,0xff3226);
    }
  });
  const helix=Array.from({length:114},(_,j)=>[4.68+.228*Math.cos(j*.573),5.9-.032*j+.173*Math.sin(j*.573),.96+.02*j+.138*Math.sin(j*.573)]);
  k.lod(26,()=>k.cord(helix,.121,red,M.lacquer));
}
