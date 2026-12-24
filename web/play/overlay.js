import * as A from '../bxr/abi.js';
import { add, sub, mul, rotate, qmul, qx, qy, qz, alongY, tau, clamp } from '../engine/view.js';
const identity=[0,0,0,1],white=0xffffff,cream=0xfff9d2,gold=0xffc84b,red=0xf6412c,graphite=0x283a3b,mint=0x82ffe3;
const sheet=0,sphere=1,rod=2,ring=3;
function shape(renderer,id,width,height,sample){
  const v=[],indices=[];
  for(let y=0;y<=height;y++)for(let x=0;x<=width;x++){
    const u=x/width,t=y/height,o=v.length/8;
    v.push(...sample(u,t),u,t);
    if(x&&y){
      const a=o-width-2,b=o-1,c=o,d=o-width-1;
      if(id===sphere)indices.push(a,c,b,a,d,c);
      else indices.push(a,b,c,a,c,d);
    }
  }
  renderer.setOverlayMesh(id,new Float32Array(v),new Uint32Array(indices));
}
function attach(r){
  shape(r,sheet,1,1,(u,t)=>[u-.5,.5-t,0,0,0,1]);
  shape(r,sphere,15,9,(u,t)=>{
    const a=u*tau,l=t*Math.PI,y=Math.cos(l),x=Math.cos(a)*Math.sin(l),z=Math.sin(a)*Math.sin(l);
    return [.5*x,.5*y,.5*z,x,y,z];
  });
  shape(r,rod,9,1,(u,t)=>[.5*Math.cos(u*tau),t-.5,.5*Math.sin(u*tau),Math.cos(u*tau),0,Math.sin(u*tau)]);
  shape(r,ring,40,6,(u,t)=>{
    const x=Math.cos(u*tau),z=Math.sin(u*tau),a=Math.sin(t*tau),b=Math.cos(t*tau),r=.48+.02*b;
    return [x*r,.02*a,z*r,x*b,a,z*b];
  });
  const flat=A.MATF_TWO_SIDED,trans=flat|A.MATF_BLEND|A.MATF_NO_DEPTH_WRITE;
  const values=[
    [A.SHADE_LIT,flat,0,.37,1,1,1,1,0,0,0,.11],
    [A.SHADE_UNLIT,flat,0,.5,1,1,1,1],
    [A.SHADE_UNLIT,trans,A.TEX_OVERLAY,.5,1,1,1,1,0,0,0,0,1],
    [A.SHADE_UNLIT,trans,0,.5,1,1,1,1],
    [A.SHADE_UNLIT,trans,A.TEX_CARDS,.5,1,1,1,1,0,0,0,0,1],
    [A.SHADE_UNLIT,trans,A.TEX_AHEAD,.5,1,1,1,1,0,0,0,0,1]
  ];
  const table=new Float32Array(values.length*A.MATERIAL_STRIDE);
  values.forEach((row,i)=>table.set(row,i*A.MATERIAL_STRIDE));
  r.setOverlayMaterials(table,values.length);
  r.overlayWanted=false;
}
function rgba(c,alpha=1){
  return (c>>16&255)|(c&65280)|((c&255)<<16)|(Math.round(clamp(alpha,0,1)*255)<<24);
}
function vignette(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  const shade=ctx.createRadialGradient(128,128,31,128,128,89);
  shade.addColorStop(0,'#050c0800');shade.addColorStop(.45,'#040c092a');shade.addColorStop(1,'#030b06fa');
  ctx.fillStyle=shade;ctx.fillRect(0,0,256,256);
  return canvas;
}
// Grouping the small instruments by mesh keeps the overlay to a handful of
// instanced draws. Its geometry is specified in metres in the tracking space.
export class Overlay {
  constructor(renderer){
    this.r=renderer;
    this.groups=[];this.draws=new Uint32Array(120);
    this.inst=new Float32Array(410*A.INSTANCE_STRIDE);
    this.words=new Uint32Array(this.inst.buffer);
    this.pieceCount=0;
    this.palette=new Map();
    this.mask=vignette();
    attach(renderer);
    renderer.setTexture(A.TEX_AHEAD,this.mask);
    renderer.overlay=this;
  }
  start(space){
    if(this.r.overlayWanted){attach(this.r);this.r.setTexture(A.TEX_AHEAD,this.mask)}
    this.space=space;
    for(let i=0;i<this.groups.length;i++)this.groups[i].count=0;
    this.instanceCount=this.drawCount=0;
  }
  // Extra ordering for a cursor or full-screen shade that has to land after text.
  piece(mesh,mat,p,q,d,color=white,alpha=1,order=mat){
    const key=(order*8+mat)*8+mesh;
    let group=this.palette.get(key);
    if(!group){
      group={mesh,mat,order,count:0,list:[]};
      this.palette.set(key,group);this.groups.push(group);this.groups.sort((a,b)=>a.order-b.order);
    }
    const item=group.list[group.count]??={};
    item.p=p;item.q=q;item.d=d;item.color=rgba(color,alpha);group.count++;
  }
  ball(p,d,color=white,q=identity,mat=0){this.piece(sphere,mat,p,q,typeof d==='number'?[d,d,d]:d,color)}
  line(a,b,width,color,mat=0,alpha=1){
    const delta=sub(b,a);
    this.piece(rod,mat,mul(add(a,b),.5),alongY(delta),[width,Math.hypot(...delta),width],color,alpha);
  }
  band(p,q,d,color=gold,mat=0){this.piece(ring,mat,p,q,[d,d,d],color)}
  // A small brass instrument is sewn into both gloves. Its luminous hand
  // moves with each squeeze. The flat sleeve end keeps the silhouette clean.
  cuff(at,q,focus,down,gauge){
    const where=(x,y,z)=>add(at,rotate(q,[x,y,z]));
    const roll=qmul(q,qx(Math.PI/2));
    const brown=0x593125,leather=0x954625,metal=0xc17a35;
    this.ball(at,[.089,.076,.074],0xf59d21,q);
    this.ball(where(0,0,.014),[.087,.077,.056],0xffb52a,q);
    this.ball(where(0,0,-.018),[.087,.078,.048],brown,q);
    this.band(where(0,0,-.012),roll,.084,metal);
    this.band(where(0,0,-.025),roll,.079,leather);
    this.ball(where(0,.033,0),[.06,.026,.061],0x561e16,q);
    this.ball(where(0,.039,0),[.058,.022,.06],red,q);
    this.ball(where(0,.046,0),[.045,.009,.045],0x112b30,q);
    this.band(where(0,.047,0),q,.048,gold);
    this.band(where(0,.0505,0),q,.036,metal);
    for(let i=0;i<4;i++){
      const angle=i*tau*.25;
      this.ball(where(.015*Math.sin(angle),.0505,.015*Math.cos(angle)),.0035,cream,q,1);
    }
    const t=clamp(gauge,0,1)*3.92-1.96;
    this.line(where(0,.051,0),where(.016*Math.sin(t),.051,-.016*Math.cos(t)),.0029,focus?gold:mint,1);
    this.ball(where(0,.0515,0),.006,down?mint:gold,q,1);
    for(const s of [-1,1])this.ball(where(s*.03,.038,0),.008,gold,q);
  }
  hand(hand,focus=false,gauge=1){
    if(!hand.grip)return;
    const {p,q}=hand.grip;
    const down=!!(hand.buttons&(A.BTN_TRIGGER|A.BTN_SQUEEZE));
    const brass=focus?gold:0xcb9551,brown=0x56261c,leather=0x993d22,tipColor=down?mint:brass;
    if(hand.joint){
      const points=Array.from({length:25},(_,i)=>hand.joint(i).p);
      const wrist=points[0];
      for(const start of [1,5,10,15,20]){
        const tip=start===1?4:start+4;
        for(let j=start;j<=tip;j++){
          const base=j===start,nearPalm=j<=start+1&&start!==1;
          const from=base?0:j-1,d=nearPalm?.025:j===tip?.014:.017;
          const col=nearPalm?leather:j===tip?brass:brown;
          this.line(points[from],points[j],d,col);
          this.ball(points[j],d*1.13,j===tip?tipColor:nearPalm?leather:0x853319);
        }
      }
      const across=mul(add(points[6],points[21]),.5);
      const knuckle=mul(add(points[6],points[16]),.5);
      this.ball(add(wrist,mul(sub(across,wrist),.58)),[.081,.038,.087],leather,q);
      this.ball(add(wrist,mul(sub(knuckle,wrist),.51)),[.059,.045,.073],red,q);
      this.cuff(sub(wrist,mul(sub(across,wrist),.157 )),q,focus,down,gauge);
      return;
    }
    const side=hand.side===0?-1:1;
    const local=qmul(q,qx(-.68));
    const where=(x,y,z)=>add(p,rotate(local,[side*x,y,z]));
    const line=(a,b,d,c)=>this.line(where(...a),where(...b),d,c);
    // Curled leather fingers, raised index and a brass-tipped probe. The
    // controller grip and the physical beam can have different directions.
    this.ball(where(.004,.001,.003),[.074,.077,.101],brown,local);
    this.ball(where(.014,.009,.004),[.069,.073,.087],leather,local);
    this.ball(where(.021,.016,.004),[.057,.066,.069],0xbf4d28,local);
    for(let i=0;i<4;i++){
      const y=.03-i*.018;
      const z=-.029+.003*i;
      const bend=i===0&&!down?-.02:-.004;
      this.ball(where(.018,y,z),[.053,.022,.033],leather,local);
      line([.01,y,z],[-.017,y,z+bend],.019,brown);
      this.ball(where(-.017,y,z+bend),.02,i===0?leather:brown,local);
      this.ball(where(.038,y,.002),.007,brass,local);
    }
    this.ball(where(-.019,.03,.014),[.033,.026,.054],leather,qmul(local,qy(-side*.28)));
    this.ball(where(-.014,.031,-.009),[.026,.026,.027],brown,local);
    const lens=qmul(local,qx(Math.PI/2));
    line([0,.012,-.019],[0,.012,-.072],.043,graphite);
    line([0,.012,-.044],[0,.012,-.066],.047,red);
    this.band(where(0,.012,-.045),lens,.05,brass);
    this.band(where(0,.012,-.068),lens,.047,brass);
    this.ball(where(0,.012,-.073),[.037,.035,.019],tipColor,local,1);
    this.ball(where(0,-.012,.045),[.062,.063,.069],brown,local);
    this.cuff(where(.006,-.022,.066),qmul(local,qx(.27)),focus,down,gauge);
  }
  outline(p,q,span,color){
    for(const x of [-1,1])for(const z of [-1,1]){
      const edge=(u,v)=>add(p,rotate(q,[x*span*(.49-u),.007,z*span*(.49-v)]));
      const a=edge(.035,0),b=edge(0,.035);
      for(const [from,to] of [[edge(.229,0),a],[a,b],[b,edge(0,.229)]])this.line(from,to,.004,color,1);
    }
  }
  dwell(head,progress,enabled,depth=1){
    const center=add(head.p,mul(head.d,depth)),q=qmul(head.q,qx(Math.PI/2));
    const colour=enabled?mint:cream;
    const scale=depth*.027;
    this.piece(ring,3,center,q,[scale,scale,scale],colour,.94,8);
    this.piece(sphere,3,center,head.q,[scale*.21,scale*.21,scale*.21],enabled?gold:cream,.97,8);
    for(let i=0;i<Math.floor(progress*20);i++){
      const a=(i+.5)*tau/20;
      const pos=add(center,rotate(head.q,[Math.sin(a)*scale*.605,Math.cos(a)*scale*.605,.001]));
      this.piece(sphere,3,pos,head.q,[scale*.16,scale*.16,scale*.16],gold,1,8);
    }
  }
  pointer(ray,dest,hot=false){
    const delta=sub(dest,ray.p),d=Math.hypot(...delta);
    if(d<.025)return;
    const end=add(ray.p,mul(delta,Math.min(1,5/d)));
    const width=.0019;
    this.line(ray.p,end,width,hot?gold:cream,3,hot?.93:.46);
    const at=sub(end,mul(ray.d,.006));
    this.piece(sphere,3,at,identity,[.014,.014,.014],hot?gold:white,1,8);
    this.piece(ring,3,at,qmul(ray.q,qx(Math.PI/2)),[.028,.027,.028],hot?cream:gold,.87,8);
  }
  teleport(ray,dest,valid=true){
    const color=valid?mint:red;
    this.band(dest,identity,.47,color,1);
    this.band(dest,identity,.352,color,1);
    let p=ray.p;
    const length=Math.min(2,Math.hypot(...sub(dest,p))*.23);
    for(let i=1;i<=18;i++){
      const t=i/18,at=add(mul(ray.p,1-t),mul(dest,t));
      at[1]+=length*4*t*(1-t);
      this.line(p,at,.006,color,3,i%2?.55:.92);
      p=at;
    }
  }
  shade(head,blink,amount){
    const at=add(head.p,mul(head.d,.29)),d=[1.77,1.77,1];
    if(amount>.015)this.piece(sheet,5,at,head.q,d,white,amount,9);
    if(blink>.01)this.piece(sheet,3,at,head.q,d,0x06110b,blink,10);
  }
  panel(card,large){
    this.piece(sheet,large?2:4,card.p,card.q,[card.w,card.h,1],white,1,4);
  }
  finish(){
    const f=this.inst,space=this.space;
    for(const group of this.groups){
      if(!group.count)continue;
      const first=this.instanceCount;
      for(let i=0;i<group.count;i++){
        if(this.instanceCount>=f.length/A.INSTANCE_STRIDE)break;
        const item=group.list[i],k=this.instanceCount++*A.INSTANCE_STRIDE;
        f.set(space.position(item.p),k);
        this.words[k+3]=item.color;
        f.set(qmul(space.q,item.q),k+4);
        f.set(mul(item.d,space.scale),k+8);f[k+11]=0;
      }
      this.draws.set([group.mesh,group.mat,first,this.instanceCount-first],this.drawCount++*4);
    }
  }
  close(){this.r.overlay=null;this.r.tabletop=null}
}
