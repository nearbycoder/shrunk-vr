import { Kind as K, Out as O, Size } from '../schema.js';
import { S, M, qx, qy, pi, tau, brass, ink, zero, identity } from '../levels/kit.js';
import { timer } from '../levels/people.js';
import { add, sub, mul, norm, rotate, qmul, clamp } from '../engine/view.js';
import { floorAt, panelHit } from './space.js';
import { Slot, loose } from './props.js';
import { Note, cream, fog, gold } from './cards.js';

const flat=v=>Math.hypot(v[0],v[2]),length=v=>Math.hypot(...v);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const TALL=.4;
// Pip in person. The workbench timer hops ahead of the traveller, looks back
// and does the talking, so directions come from a place in the world.
export class Pip {
  constructor(xr){
    this.xr=xr;this.g=xr.g;this.props=xr.props;this.on=false;this.p=[0,0,0];this.yaw=0;this.jump=null;this.t=0;this.grow=0;
    this.stand=null;this.squash=0;this.words='';this.talk=0;this.idle=0;this.busy=0;this.path=[];
    const {props}=xr;
    props.model(Slot.pip,1,'pip',(k,at)=>loose(k,at(0),1,timer,[0,.865,0]));
    // When the timer walks with us, leave a little lantern at the same grip.
    props.model(Slot.camp,1,'camp',(k,at)=>k.bind(at(0),()=>{
      k.bezel([0,-.734,0],1.17,.259,0xb63023,M.enamel);
      k.bezel([0,-.53,0],.97,.132,brass,M.metal);
      k.rod([0,-.08,0],.71,.81,0xffcb55,M.glow);
      for(const x of [-.3,.3])for(const z of [-.3,.3])k.rod([x,-.08,z],.061,.84,ink,M.metal);
      k.bezel([0,.344,0],.97,.132,brass,M.metal);
      k.bezel([0,.464,0],.784,.138,0xb63023,M.enamel);
      k.ring([0,.709,0],.44,brass,M.metal,qx(pi/2));
    }));
    props.model(Slot.stand,1,'stand',(k,at)=>k.bind(at(0),()=>{
      for(const y of [.07,.93])k.bezel([0,y,0],1,.14,0xb06a34,M.timber);
      k.rod([0,.5,0],.7,.76,0xd8482f,M.fabric);
      for(let i=0;i<8;i++)k.ring([0,.18+i*.09,0],.78,i%2?0xe0563a:0xc43a26,M.fabric,identity,true);
      k.ring([0,1,0],.86,brass,M.metal,identity,true);
      k.cord([[.36,.24,.1],[.52,.12,.24],[.66,.02,.46],[.52,.015,.72]],.045,0xe0563a,M.linen);
    }));
    props.model(Slot.trail,6,'trail',(k,at)=>{
      for(let i=0;i<6;i++)k.bind(at(i),()=>{
        k.part(S.point,M.glow,0xffc850,zero,[.34,.46,.08],qx(-pi/2));
        k.part(S.halo,M.halo,0,zero,0);
      });
    });
  }
  get size(){return TALL*this.xr.space.scale*this.grow}
  get key(){return add(this.p,[0,this.size*1.72,0])}
  get mouth(){return add(this.p,[0,this.size*.9,0])}
  appear(p,stand=null){
    this.camp=this.g.sim.level.nodes.find(n=>n.kind===K.checkpoint);
    this.on=true;this.grow=0;this.stand=stand;this.p=p;this.jump=null;this.t=0;
  }
  leave(){this.on=false;this.leaveQuietly();this.xr.props.hide(Slot.trail,6)}
  hop(to){
    const s=this.xr.space.scale,d=length(sub(to,this.p)),n=Math.max(1,Math.ceil(d/(1.9*s)));
    this.path=Array.from({length:n},(_,i)=>{
      const p=add(this.p,mul(sub(to,this.p),(i+1)/n));
      p[1]=i===n-1?to[1]:Math.max(0,floorAt(this.g.sim,p[0],p[2],Math.max(this.p[1],to[1])+.8*s));
      return p;
    });
    this.stand=null;
  }
  say(text,sender='Pip'){
    if(this.words===text)return;
    this.words=text;this.sender=sender;this.told=0;
    if(sender==='Pip'&&text){this.g.audio.chirp?.(text,this.mouth);this.talk=Math.min(3.2,.7+text.length*.035)}
  }
  tap(){this.squash=1;this.g.audio.ding?.()}
  // Walk ahead of the traveller towards the next objective.
  lead(){
    const {g,xr}=this,b=g.b,s=b[O.factor],{sim}=g;
    const me=[b[O.x],b[O.y],b[O.z]],away=length(sub(this.p,me));
    if(this.path.length||this.jump||b[O.moving]>0||b[O.riding]>=0)return;
    const target=g.prefs.guidance&&b[O.target]>=0?Array.from(sim.target(b[O.target])):null;
    const ahead=target?sub(target,me):rotate(qy(b[O.yaw]),[0,0,-1]);
    const distance=flat(ahead),dir=norm([ahead[0],0,ahead[2]]),side=[-dir[2],0,dir[0]];
    // Stay off the line of sight, a little to the left of the way forward.
    const far=target?clamp(distance-1.3*s,1.5*s,3.7*s):2.4*s;
    const spot=add(me,add(mul(dir,far),mul(side,-(target&&distance<4*s?1.35:.95)*s)));
    spot[0]=clamp(spot[0],-sim.level.radius+1,sim.level.radius-1);spot[2]=clamp(spot[2],-sim.level.radius+1,sim.level.radius-1);
    spot[1]=floorAt(sim,spot[0],spot[2],b[O.y]+1.1*s);
    if(away>11*s||Math.abs(this.p[1]-b[O.y])>3.5*s&&away>4*s){this.appear(spot);return}
    this.idle+=1;
    if(length(sub(spot,this.p))>(this.idle>140?.9:1.7)*s){this.idle=0;this.hop(spot)}
  }
  // The one button on the speech card. Any hand may point at it or press it.
  aim(hands){
    this.hover='';this.at=null;
    if(!this.card?.skip){this.pushed='';return}
    if(this.poke(hands))return;
    for(const h of hands){
      if(!h.on||h.hold||!h.aim)continue;
      const hit=panelHit(h.aim,this.card);
      const key=hit&&hit.t<3?this.card.view.hit(hit):'';
      if(key){this.hover=key;this.hoverSide=h.side;this.at=hit.world;return}
    }
  }
  // A fingertip pushed through the card counts as a press.
  poke(hands){
    const {card}=this,back=[-card.q[0],-card.q[1],-card.q[2],card.q[3]];
    for(const h of hands){
      if(!h.on||h.hold)continue;
      const p=rotate(back,sub(h.tip,card.p));
      if(p[2]>.05||p[2]<-.06)continue;
      const key=card.view.hit({u:p[0]/card.w+.5,v:.5-p[1]/card.h});
      if(!key)continue;
      this.hover=key;this.hoverSide=h.side;
      if(p[2]>.008){this.pushed='';return true}
      if(this.pushed!==key&&key!=='skip'){this.pushed=key;this.xr.grasp.pulse(h,.6,45);this.xr.lessons.adjust(key)}
      return true;
    }
    this.pushed='';return false;
  }
  press(h){
    if(!this.hover||h.side!==this.hoverSide)return false;
    if(this.hover!=='skip'){this.xr.lessons.adjust(this.hover);this.xr.grasp.start(h,'press',{pose:'point'});this.xr.grasp.pulse(h,.4,40);return true}
    this.xr.grasp.start(h,'skip',{pose:'point'});this.xr.grasp.pulse(h,.3,40);return true;
  }
  draw(dt){
    const {props,xr,g}=this,b=g.b,s=xr.space.scale;
    if(!this.on||b[O.size]===Size.human){this.leaveQuietly();return}
    this.t+=dt;this.grow+=(1-this.grow)*(1-Math.exp(-dt*9));this.squash*=Math.exp(-dt*7);
    this.talk=Math.max(0,this.talk-dt);
    if(!this.jump&&this.path.length){this.jump={from:this.p,to:this.path.shift(),t:0};if(!this.path.length)this.landing=true}
    let up=0,stretch=0;
    if(this.jump){
      const j=this.jump;
      j.t+=dt/.4;
      const u=clamp(j.t,0,1);
      this.p=add(j.from,mul(sub(j.to,j.from),u));up=.62*s*4*u*(1-u);stretch=.16*Math.cos(u*tau);
      const d=sub(j.to,j.from),way=Math.atan2(d[0],d[2]);
      this.yaw+=wrap(way-this.yaw)*Math.min(1,dt*13);
      if(u>=1){this.p=j.to;this.jump=null;this.squash=.55;if(length(sub(j.to,xr.world))<6*s)g.audio.play('land',.13,j.to)}
    }else{
      const d=sub(xr.world,this.p);
      this.yaw+=wrap(Math.atan2(d[0],d[2])-this.yaw)*Math.min(1,dt*6);
      up=this.talk>0?Math.abs(Math.sin(this.t*11))*.045*s:Math.abs(Math.sin(this.t*2.3))*.012*s;
    }
    const flex=.22*this.squash*Math.cos(this.squash*9)+stretch*.4;
    const size=this.size,scale=[size*(1+flex),size*(1-flex),size*(1+flex)];
    const lean=this.talk>0?.06*Math.sin(this.t*9):.02*Math.sin(this.t*1.7);
    props.set(Slot.pip,add(this.p,[0,up,0]),qmul(qy(this.yaw),[0,0,Math.sin(lean/2),Math.cos(lean/2)]),scale,true);
    if(this.camp)props.set(Slot.camp,this.camp.pos,identity,1,true);
    if(this.stand)props.set(Slot.stand,this.stand.p,identity,[this.stand.d*this.grow,this.stand.h*this.grow,this.stand.d*this.grow],true);
    else props.hide(Slot.stand);
  }
  leaveQuietly(){this.xr.props.hide(Slot.pip);this.xr.props.hide(Slot.camp);this.xr.props.hide(Slot.stand)}
  // A line of floating pointers over the ground, and a ring at the end.
  trail(to){
    const {props,xr}=this,s=xr.space.scale;
    if(!to){props.hide(Slot.trail,6);return}
    const me=xr.world,d=sub(to,me),far=flat(d),dir=norm([d[0],0,d[2]]),yaw=Math.atan2(-dir[0],-dir[2]);
    for(let i=0;i<6;i++){
      const at=(i+.5+(this.t*.9)%1)*Math.min(1.05*s,far/6),fade=Math.min(1,(far-at)/(.8*s),(at-.7*s)/(.6*s));
      if(fade<=.05){props.hide(Slot.trail+i);continue}
      const p=add(me,mul(dir,at));p[1]=floorAt(this.g.sim,p[0],p[2],me[1]+s)+.14*s;
      props.set(Slot.trail+i,p,qy(yaw),.55*s*fade,true);
    }
    const ring=xr.space.inverse(add(to,[0,.05*s,0])),beat=(this.t*.8)%1;
    xr.overlay.band(ring,identity,1.05,0xffc448,1);
    xr.overlay.band(add(ring,[0,.03+beat*.34,0]),identity,1.05*(1-beat*.42),0xffe08a,1);
  }
  // Words hang over Pip's head, or drift into view when Pip is out of sight.
  bubble(dt,text,{step=null,pad=null,sender='Pip',skip=false,fit=null}={}){
    const {xr}=this,{head}=xr;
    if(!text){this.card=null;return}
    this.told+=dt;
    const s=xr.space.scale,top=add(this.p,[0,this.size*2.02,0]);
    const real=xr.space.inverse(top),d=sub(real,head.p),far=length(d),to=norm(d);
    const facing=to[0]*head.d[0]+to[1]*head.d[1]+to[2]*head.d[2];
    const seen=this.on&&sender==='Pip'&&facing>.72&&far<7;
    let p,size;
    if(fit){size=.94;p=add(head.p,rotate(qy(xr.torsoView),[0,-.17,-.6]))}
    else if(seen){
      size=clamp(far,.75,2.4);
      p=add(add(head.p,mul(to,size)),[0,.135*size,0]);
    }else{
      // Neighbours speak from beside their own shoulder, never across the face.
      const n=sender==='Pip'?null:xr.sim.level.nodes.find(n=>n.kind===K.friend&&n.name===sender);
      const face=n&&sub(xr.space.inverse(add(Array.from(xr.sim.target(n.id)),[0,n.half[1]*.55,0])),head.p),gap=n?length(face):9;
      const dir=n&&norm(face);
      if(n&&gap<5&&dir[0]*head.d[0]+dir[1]*head.d[1]+dir[2]*head.d[2]>.5){
        size=clamp(gap,.75,2.4);
        const side=norm([-dir[2],0,dir[0]]);
        p=add(add(head.p,mul(dir,size)),mul(side,.3*size+.62*size*n.half[0]/gap));
      }else{size=1;p=add(head.p,rotate(qy(xr.torsoView),[0,-.3,-.96]))}
    }
    const at=this.card?.p,t=1-Math.exp(-dt*(seen?14:4));
    p=at?add(at,mul(sub(p,at),t)):p;
    const look=norm(sub(head.p,p)),q=qmul(qy(Math.atan2(look[0],look[2])),qx(-Math.asin(clamp(look[1],-1,1))));
    const w=.52*size,h=w*.38,long=text.length>104;
    const hover=this.hover||'',held=xr.grasp.hands.find(h=>h.hold?.type==='skip')?.hold.t||0,fill=Math.min(1,Math.round(held/.9*8)/8);
    const key=[text,step?.join('/'),pad,sender,skip,hover,fill,fit].join('|');
    const view=xr.cards.paint(Note.speech,key,(v,W,H)=>{
      const pic=pad?210:0;
      v.text(sender,44,54,34,gold,800);
      if(step)for(let i=0;i<step[1];i++)v.box(W-60-(step[1]-i)*27,45,17,17,i<step[0]?gold:'#ffffff30',9);
      v.prose(text,44,126,W-88-pic,skip?4:5,long?37:43,cream);
      if(pad)controller(v,W-160,H*.55,pad);
      if(fit)fit.forEach((value,i)=>{
        const name=['height','arms'][i],y=218+i*74;
        v.text(['Your height','Arm reach'][i],44,y+32,33,cream,800);
        for(const [cmd,x,art] of [['less',300,'minus'],['more',560,'plus']]){
          const key=cmd+'/'+name;
          v.area(key,x,y,84,66);v.box(x,y,84,66,hover===key?'#3b6a4a':'#20392e',18,hover===key?cream:'#d2f0c74a');v.icon(art,x+42,y+33,34,gold);
        }
        v.text(value,472,y+34,34,gold,800,undefined,'center');
      });
      if(fit){v.area('fitted',700,216,256,72);v.box(700,216,256,72,gold,20,hover==='fitted'?cream:null);v.text('Feels right',828,253,33,'#12251d',800,undefined,'center')}
      if(skip){v.area('skip',W-222,H-74,190,54);v.box(W-222,H-74,190,54,hover==='skip'?'#3b6a4a':'#20392e',18,'#d2f0c74a');if(fill)v.box(W-222,H-74,Math.max(36,190*fill),54,'#c98a2e',18);v.text('Hold to skip',W-127,H-46,25,fog,750,undefined,'center')}
    });
    this.card={p,q,w,h,view,skip};
    xr.overlay.card(Note.speech,p,q,w,h);
  }
}
// A simple drawing of the controller or hand gesture that a step asks for.
function controller(v,x,y,part){
  const c=v.ctx,hot=gold,cold='#e9efe0';
  const [kind,side]=part.split('/');
  c.save();c.translate(x,y);c.lineWidth=6;c.lineJoin=c.lineCap='round';
  if(side==='left')c.scale(-1,1);
  if(kind==='pinch'||kind==='grab'||kind==='air'){
    c.strokeStyle=cold;c.fillStyle='#ffffff18';
    c.beginPath();c.moveTo(-24,86);c.quadraticCurveTo(-52,30,-34,-6);c.lineTo(28,-10);c.quadraticCurveTo(56,34,34,86);c.closePath();c.fill();c.stroke();
    if(kind==='grab')for(let i=0;i<4;i++){c.beginPath();c.roundRect(-36+i*19,-34,17,40,8);c.fillStyle=hot;c.fill()}
    else{
      c.strokeStyle=hot;c.beginPath();c.moveTo(-30,0);c.quadraticCurveTo(-46,-44,-6,-62);c.moveTo(16,-10);c.quadraticCurveTo(34,-48,-6,-62);c.stroke();
      c.strokeStyle=cold;for(const i of [0,1]){c.beginPath();c.moveTo(24+i*8,-8);c.lineTo(38+i*17,-46+i*9);c.stroke()}
      if(kind==='air'){c.strokeStyle=hot;c.beginPath();c.moveTo(-82,-62);c.lineTo(66,-62);c.moveTo(-68,-75);c.lineTo(-84,-62);c.lineTo(-68,-49);c.moveTo(52,-75);c.lineTo(68,-62);c.lineTo(52,-49);c.stroke()}
    }
    c.restore();return;
  }
  c.strokeStyle=cold;c.fillStyle='#ffffff18';
  c.beginPath();c.roundRect(-27,-14,54,108,26);c.fill();c.stroke();
  c.beginPath();c.ellipse(0,-32,52,44,0,0,Math.PI*2);c.fill();c.stroke();
  const mark=(on,draw)=>{c.strokeStyle=c.fillStyle=on?hot:cold;draw(on)};
  mark(kind==='stick',on=>{c.beginPath();c.arc(-14,-36,16,0,Math.PI*2);on?c.fill():c.stroke();if(on){c.beginPath();c.moveTo(-14,-64);c.lineTo(-14,-96);c.moveTo(-26,-84);c.lineTo(-14,-98);c.lineTo(-2,-84);c.stroke()}});
  mark(kind==='turn',on=>{if(on){c.beginPath();c.arc(-14,-36,16,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(-62,-36);c.lineTo(-84,-36);c.moveTo(58,-36);c.lineTo(80,-36);c.stroke()}});
  mark(false,()=>{for(const i of [0,1]){c.beginPath();c.arc(20+i*8,-22-i*24,7,0,Math.PI*2);c.stroke()}});
  mark(kind==='trigger',on=>{c.beginPath();c.roundRect(-34,-88,40,18,8);on?c.fill():c.stroke()});
  mark(kind==='squeeze',on=>{c.beginPath();c.roundRect(-46,18,22,46,9);on?c.fill():c.stroke()});
  c.restore();
}
