import * as A from '../bxr/abi.js';
import { openSession } from '../bxr/xr/session.js';
import { createXRInput } from '../bxr/xr/input.js';
import { createQuality } from '../bxr/xr/adapt.js';
import { Out as O, Act, Control as C, Kind as K, Gear, Size, Msg } from '../schema.js';
import { has } from '../content.js';
import { add, sub, mul, rotate, qmul, qx, qy, rot, norm, clamp, flatView, pi } from '../engine/view.js';
import { Space, yawOf, pitchOf, poseAt, panelHit, fromInput, point, landing, dot, floorAt } from './space.js';
import { isVisible } from '../ui/guide.js';
import { PARTS } from './glove.js';
import { Overlay } from './overlay.js';
import { Slate } from './slate.js';
import { Table } from './table.js';
import { Dwell } from './dwell.js';
import { Props, Slot } from './props.js';
import { Cards, Note, cream, gold } from './cards.js';
import { Grasp } from './grasp.js';
import { Bench } from './bench.js';
import { Wrist } from './wrist.js';
import { Pip } from './pip.js';
import { Lessons } from './lessons.js';

const adjusted=v=>Math.abs(v)<.16?0:Math.sign(v)*(Math.abs(v)-.16)/.84;
const nearAngle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const length=v=>Math.hypot(...v);

export class Headset {
  constructor(g,type){
    this.g=g;this.sim=g.sim;this.renderer=g.stage.renderer;
    this.ar=type==='ar';this.space=new Space();this.raw=new Float32Array(A.IN_WORDS);
    this.snap=true;this.turn=0;this.prev=[0,0];this.aiming=false;this.teleport=false;
    this.stickReady=[true,true];
    this.last=0;this.lastHead=null;this.shade=0;this.ticks=0;this.island=false;
    this.dwell=new Dwell();this.untracked=0;
    this.grow=1;this.torso=0;this.torsoView=0;this.flash=0;this.mark=null;this.love=[];this.pushed='';
    this.active=1;this.tracked=false;
    this.driver=this.driver.bind(this);this.primary=g.prefs.primary==='left'?0:1;
  }
  get placing(){return !!(this.table&&!this.table.placed)}
  // In VR the hands do everything. The printed strip and its ray are for the
  // tabletop, and for anyone who plays with head movement alone.
  get direct(){return !this.ar&&!this.looking&&!this.offer}
  get world(){const b=this.g.b;return [b[O.x],b[O.y],b[O.z]]}
  get cameraReady(){return this.g.b[O.size]!==Size.human&&!this.bench.on&&!this.slate.big&&!this.lessons.active}
  async enter(){
    const xr=this.xr=await openSession({
      mode:this.ar?'immersive-ar':'immersive-vr',
      wants:A.WANT_HANDS|(this.ar?A.WANT_ANCHORS|A.WANT_PLANES:0),
      renderer:this.renderer,targetHz:90,features:this.ar?['hit-test']:[],
      onVisibility:visible=>{
        this.last=0;this.lastHead=null;this.g.syncAudio();
        if(!visible)this.g.save(true);
      },onEnd:()=>this.dispose()
    });
    try{
      document.getElementById('game').classList.add('headset');
      this.g.settings(false);
      this.input=createXRInput(xr.session,xr.space,xr);
      this.quality=createQuality(xr,this.renderer);
      this.overlay=new Overlay(this.renderer);
      this.slate=new Slate(this);
      this.cards=new Cards(this.renderer,this.overlay,this.slate.images);
      if(!this.ar){
        this.props=new Props(this.sim);
        this.grasp=new Grasp(this);this.bench=new Bench(this);this.wrist=new Wrist(this);
        this.pip=new Pip(this);this.lessons=new Lessons(this);
      }
      this.configure();
      if(this.ar){this.table=new Table(this);this.table.listen()}
      this.arrive();
      xr.space.addEventListener?.('reset',()=>{this.lastHead=null;this.origin=null});
      xr.session.updateRenderState({depthNear:.035,depthFar:this.ar?40:340});
      if(this.ar)this.g.hud.message('Select a desk or place the floating tray.',6);
      else if(this.g.prefs.dwell)this.g.hud.message('Hold the ring on Pack to get started.',6);
      else this.g.hud.message('',0);
      await this.renderer.ready();
      if(!xr.ended)xr.session.requestAnimationFrame(this.driver);
    }catch(e){await xr.end();throw e}
  }
  configure(){
    const level={low:A.QUALITY_SMOOTH,balanced:A.QUALITY_BALANCED,high:A.QUALITY_SHARP}[this.g.prefs.quality]||0;
    this.quality.use(level,90);
    this.primary=this.g.prefs.primary==='left'?0:1;
  }
  dispose(){
    if(this.stopped)return;
    this.stopped=true;
    document.getElementById('game').classList.remove('headset');
    this.table?.close();this.overlay?.close();
    if(this.props){this.grasp.drop();this.props.clear();this.props.flush(this.space)}
    this.sim.controls[C.guided]=this.sim.controls[C.hang]=this.sim.controls[C.knob]=0;
    this.input?.clear(this.sim.x.input);
    this.sim.controls[C.xr]=0;
    this.g.cancel();this.g.backToScreen();
  }
  arrive(){
    this.slate?.close();this.teleport=false;this.aiming=false;this.origin=null;
    this.lastHead=null;this.slatePose=null;this.holding=false;
    this.g.paused=false;
    this.fade=.18;this.dwell.clear();this.grow=1;this.fresh=true;
    if(this.grasp){this.grasp.drop();this.bench.toggle(false)}
  }
  open(page){
    if(!this.slate)return;
    if(this.direct&&['gear','build','items','pack'].includes(page)){this.bench.toggle(true);return}
    this.grasp?.drop();this.bench?.toggle(false);
    this.aiming=this.teleport=false;
    this.slate.open(page);
  }
  calibrate(feedback=false){
    if(!this.head)return;
    this.origin=this.head.p.slice();
    this.turn=this.sim.yaw-yawOf(this.head.d);
    this.slatePose=null;
    this.lastHead=null;
    if(feedback)this.g.hud.message('Eye height set to '+this.g.prefs.height+' m',3);
  }
  measure(){
    const {g,head}=this,b=g.b,s=b[O.factor];
    const height=clamp(head.p[1]-this.origin[1]+g.prefs.height,.29,2.5);
    // On arrival the room is still far below, and each blink brings it closer.
    const k=s*this.grow;
    this.space.set(head.p,[b[O.x],b[O.y]+k*height,b[O.z]],this.turn,k);
  }
  fitSlate(dt){
    const {head,slate}=this,big=slate.big;
    const yaw=yawOf(head.d);
    if(!this.ar&&big&&!this.looking){
      // Within reach of a fingertip, tilted like a page held in both hands.
      let card=this.slatePose;
      if(!card?.near){
        const q=rot(-.26,yaw);
        card=this.slatePose={big,near:true,angle:yaw,w:.74,h:.517,q,p:add(head.p,rotate(q,[0,0,-.6]))};
      }
      return card;
    }
    let card=this.slatePose;
    if(!card||card.big!==big||Math.abs(nearAngle(yaw,card.angle))>1.65){
      card=this.slatePose={big,angle:yaw,w:big?1.3:.875,h:big?.908:.146};
    }
    if(!big){
      const gap=nearAngle(yaw,card.angle);
      if(Math.abs(gap)>(this.looking||this.offer ? .67 : .28))card.angle+=gap*Math.min(1,dt*5.5);
    }
    const pitch=big?-.09:this.ar?.135:-.329;
    card.q=rot(pitch,card.angle);
    card.p=add(head.p,rotate(card.q,[0,0,big?-1.15:-1.06]));
    return card;
  }
  // Losing tracking is never a release. Walking can resume immediately,
  // but a snap or Blink needs a fresh gesture from the affected side.
  trackMotion(side,hand){
    if(!hand?.stickTracked)this.stickReady[side]=false;
    else if(!this.stickReady[side]&&Math.hypot(...hand.axes)<.25)this.stickReady[side]=true;
    const h=this.grasp?.hands[side];
    if(h?.hold?.type==='step'||h?.hold?.type==='swivel'){
      if(hand?.joint)return;
      this.grasp.cancel(h);h.waitOpen=true;
    }
    if(this.guide===side&&(!hand?.stickTracked||!hand.aim))this.aiming=false;
  }
  motion(dt,hands,p,s){
    const {g,sim}=this,c=sim.controls,b=g.b,opts=g.prefs;
    const [lx,ly]=hands[0].axes,[rx,ry]=hands[1].axes;
    c[C.climb]=c[C.grip]=c[C.posX]=c[C.posZ]=0;
    c[C.forward]=c[C.strafe]=c[C.glide]=c[C.held]=c[C.run]=0;
    c[C.xr]=this.ar?this.island?3:2:1;
    if(opts.quality==='auto')c[C.quality]=clamp(.945-.09*this.quality.level,.54,1.06);
    if(!this.ar){
      if(!this.origin)this.calibrate();
      if(!g.paused){
        if(opts.snap===0){
          this.turn-=adjusted(rx)*dt*1.84;
          if(Math.abs(rx)>.6)this.lessons.event('pivot');
        }else if(this.snap&&this.stickReady[1]&&Math.abs(rx)>.69){this.snap=false;this.pivot(-Math.sign(rx))}
        if(Math.abs(rx)<.3)this.snap=true;
      }
      this.measure();
      if(this.lastHead&&!g.paused&&!this.lessons.arriving){
        const delta=this.space.vector(sub(this.head.p,this.lastHead));
        c[C.posX]=delta[0]*b[O.factor];c[C.posZ]=delta[2]*b[O.factor];
      }
      this.lastHead=this.head.p;
      const d=this.space.vector(this.head.d),yaw=yawOf(this.head.d);
      // Shoulders lag behind the head, so looking down at a pocket or over a
      // shoulder does not carry the pack away with it.
      if(Math.abs(this.head.d[1])<.93){
        const gap=nearAngle(yaw,this.torso),free=Math.abs(gap)>.62?gap-Math.sign(gap)*.62:0;
        this.torso+=this.ticks<3?gap:free*Math.min(1,dt*9)+gap*Math.min(1,dt*.9);
        this.torsoView+=nearAngle(yaw,this.torsoView)*(this.ticks<3?1:Math.min(1,dt*4));
      }
      c[C.yaw]=sim.yaw=yawOf(d);c[C.pitch]=pitchOf(d);
    }else{
      c[C.yaw]=sim.yaw;c[C.pitch]=sim.pitch;
    }
    const ray=this.space.ray(p.aim||this.head);
    const head=this.space.ray(this.head);
    c.set(head.p,C.eyeX);c.set(ray.p,C.aimX);c.set(ray.d,C.dirX);
    this.ray=ray;
    if(g.paused||g.busy)return;
    if(this.direct){this.walk(dt,hands);return}
    // Head pointing starts Blink explicitly from the strip. It must never
    // inherit a controller's landing spot or release.
    if(opts.locomotion==='smooth'||this.ar){
      c[C.strafe]=adjusted(lx);c[C.forward]=-adjusted(ly);
      if(this.ar)sim.yaw-=dt*adjusted(rx)*1.42;
    }
    c[C.run]=+(!!(hands[0].buttons&A.BTN_STICK));
    c[C.glide]=+(!!(hands[1].buttons&A.BTN_PRIMARY));
    c[C.held]=+(!!(s.buttons&A.BTN_SQUEEZE));
    if(g.placing>=0){
      const dest=landing(sim,ray,this.ar);
      if(dest){
        c[C.grip]=1;
        c.set(dest,C.targetX);
      }
      if(s.grip&&p.grip&&(s.buttons&A.BTN_SQUEEZE)){
        const v=this.space.vector(sub(p.grip.p,s.grip.p));
        if(Math.hypot(...v)>.08)c[C.turn]=yawOf(v)-c[C.yaw];
      }
    }else if(b[O.held]>=0){
      c[C.grip]=1;
      let aim=point(ray,Math.max(1.4,2.45*Math.sqrt(b[O.factor])));
      if(this.ar){
        const at=landing(sim,ray,true);
        if(at)aim=add(at,[1e-3,1.2,0]);
      }else if(this.holding&&p.grip){
        const grip=this.space.position(p.grip.p);
        // Keep the grip-to-object offset. Moving either hand moves the piece.
        aim=add(grip,rotate(this.space.q,this.offset));
      }
      c.set(aim,C.handX);
    }
    if(!this.ar&&!this.holding&&b[O.held]<0&&has(b[O.gear],Gear.claws)){
      for(const hand of hands)if(hand.grip&&(hand.buttons&A.BTN_SQUEEZE)&&hand.lastGrip){
        const dy=(hand.lastGrip[1]-hand.grip.p[1])/Math.max(.005,dt);
        if(dy>.04){
          c[C.climb]=clamp(dy*2.4,0,4);
          c[C.forward]=Math.max(.65,c[C.forward]);
        }
      }
    }
  }
  // Thumbstick travel in VR. The hand that pushes the stick also aims.
  walk(dt,hands){
    const {g,lessons,grasp,sim}=this,c=sim.controls,[lx,ly]=hands[0].axes,[rx,ry]=hands[1].axes;
    c[C.glide]=+(!!(hands[1].buttons&A.BTN_PRIMARY));
    if(lessons.locks('move')||grasp.hands.some(h=>h.hold?.type==='climb')){this.aiming=false;return}
    if(g.prefs.locomotion==='smooth'){
      const pace=.65*g.prefs.pace;
      c[C.strafe]=clamp(adjusted(lx)*pace,-1,1);c[C.forward]=clamp(-adjusted(ly)*pace,-1,1);
      c[C.run]=+(!!(hands[0].buttons&A.BTN_STICK));
    }else if(this.stickReady[0]&&hands[0].aim&&Math.hypot(lx,ly)>.59&&!this.aiming){this.aiming=true;this.guide=0}
    if(this.stickReady[1]&&hands[1].aim&&ry<-.72&&Math.abs(rx)<.55&&!this.aiming){this.aiming=true;this.guide=1}
    const hand=hands[this.guide??0];
    if(!this.aiming||hand.joint||!hand.aim)return;
    const ray=this.space.ray(hand.aim);
    this.ray=ray;
    if(Math.hypot(...hand.axes)<.25){this.aiming=false;this.move(ray)}
  }
  // Arm reach. Hands near the body stay true, and the last stretch of the arm
  // carries them further, so a pocket or the mouth never moves out of place.
  stretch(hands){
    const k=this.g.prefs.arms-1;
    for(const hand of hands){
      if(!hand.grip)continue;
      const shoulder=add(this.head.p,rotate(qy(this.torso),[hand.side?.17:-.17,-.2,.02]));
      const d=sub(hand.grip.p,shoulder),far=length(d);
      hand.extent=far;
      const t=clamp((far-.28)/.34,0,1),gain=k*.6*t*t*(3-2*t);
      if(gain<.001)continue;
      const by=mul(d,gain/far),{grip,aim,joint}=hand;
      hand.grip={...grip,p:add(grip.p,by)};
      if(aim)hand.aim=aim===grip?hand.grip:{...aim,p:add(aim.p,by)};
      if(joint)hand.joint=i=>{const j=joint(i);return {...j,p:add(j.p,by)}};
    }
  }
  pivot(dir){
    this.turn+=dir*(this.g.prefs.snap||30)*pi/180;
    this.fade=.107;this.lessons?.event('pivot');
  }
  // Somewhere for Pip to stand beside the traveller, in view.
  beside(){
    const b=this.g.b,s=b[O.factor],d=rotate(qy(b[O.yaw]),[-.75,0,-1.9]);
    const x=b[O.x]+d[0]*s,z=b[O.z]+d[2]*s;
    return [x,floorAt(this.sim,x,z,b[O.y]+s),z];
  }
  note(n,time=.12){this.mark={...n,time}}
  caption(text){this.g.hud.message(text,.5)}
  hearts(p,tame){this.love.push({p:Array.from(p),t:0,tame})}
  headControl(dt,p,hit,hot){
    const {g,dwell:d,head,slate,ray}=this,b=g.b;
    let key='';
    if(this.looking||this.offer){
      if(this.offer)key=hot==='enableAim'?hot:'';
      else if(hot)key=slate.page+'|'+hot;
      else if(!slate.big&&!hit){
        if(this.placing)key='desk';
        else if(this.teleport){
          const dest=landing(this.sim,ray,this.ar);
          if(dest&&!this.sim.blinkError(dest))key='move';
        }
        else if(g.placing>=0)key=b[O.canPlace]?'build':'';
        else if(b[O.held]>=0)key='release';
        else if(b[O.near]>=0)key='use/'+b[O.near];
        else if(b[O.targetBuild]>=0)key='structure/'+b[O.targetBuild];
        else if(b[O.riding]>=0||b[O.length]>0)key='dismount';
      }
    }
    if(g.busy||this.xr.session.visibilityState!=='visible')key='';
    const delay=key.startsWith('use/')||key==='release'||key==='dismount'?1.55:1.12;
    if(d.advance(key,head.d,dt,delay))p.press|=A.BTN_TRIGGER;
  }
  move(ray){
    const dest=landing(this.sim,ray,this.ar);
    if(!dest){this.g.hud.message('Aim at a clear spot');return}
    if(this.g.b[O.riding]>=0&&this.direct){this.g.act(Act.use);return}
    if(this.g.b[O.moving])return;
    this.sim.controls.set(dest,C.targetX);this.g.act(Act.teleport);
    if(this.g.b[O.moving])this.lessons?.event('blink');
  }
  blinkPreview(aim){
    const {sim,space,g}=this;
    if(!aim)return;
    if(this.direct&&g.b[O.riding]>=0){
      if(g.prefs.labels)this.note({title:'Release to dismount',point:true});
      return;
    }
    const dest=landing(sim,this.ray,this.ar);
    const error=dest?sim.blinkError(dest):Msg.unlandable;
    this.landingHint=error===Msg.slip?'Strong current':error===Msg.blocked?'Path blocked':error?'No landing here':
      this.aiming?'Release to blink':'Select a landing spot';
    if(!dest)return;
    const at=space.inverse(dest);
    this.overlay.teleport(aim,at,!error);
    if(this.direct&&g.prefs.labels)this.note({
      at:add(at,[0,.3,0]),title:this.landingHint,bad:!!error,
      text:error===Msg.slip?'Aim for dry ground':error?'Try a closer, clear spot':''
    });
  }
  photo(){
    const head=this.space.ray(this.head),c=this.sim.controls;
    c.set(head.p,C.aimX);c.set(head.d,C.dirX);
    this.g.act(Act.photo);
  }
  // The handful of controller buttons that VR keeps, all of them shortcuts.
  shortcuts(hands){
    const {g,slate,lessons,bench,grasp}=this,b=g.b,on=(side,bit)=>!!(hands[side].press&bit);
    if(g.busy||lessons.arriving)return;
    if(on(0,A.BTN_MENU|A.BTN_SECONDARY)||slate.big&&on(1,A.BTN_SECONDARY)){
      if(slate.big)slate.back();else this.open('home');
      return;
    }
    if(slate.big)return;
    if(on(1,A.BTN_SECONDARY)&&!lessons.locks('pack')){bench.toggle();return}
    if(lessons.active)return;
    if(on(1,A.BTN_PRIMARY)){if(b[O.riding]>=0)g.act(Act.use);else g.do('jump')}
    if(on(0,A.BTN_PRIMARY))this.photo();
    if(g.placing>=0&&!grasp.hands.some(h=>h.hold?.type==='plan'))g.cancel();
  }
  // Pages can be pressed with a fingertip as well as pointed at.
  poke(hands){
    const {slate,slatePose:card}=this;
    if(!slate.big||!card)return '';
    const back=[-card.q[0],-card.q[1],-card.q[2],card.q[3]];
    let found='';
    for(const hand of hands){
      const tip=hand.joint?hand.joint(9).p:this.grasp?.hands[hand.side].on?this.grasp.hands[hand.side].tip:null;
      if(!tip)continue;
      const p=rotate(back,sub(tip,card.p));
      if(p[2]>.05||p[2]<-.06)continue;
      const key=slate.view.hit({u:p[0]/card.w+.5,v:.5-p[1]/card.h});
      if(!key)continue;
      found=key;
      if(p[2]<.008){
        if(this.pushed!==key){this.pushed=key;this.input.pulse(hand.side,.6,45);this.choose(key)}
        return key;
      }
    }
    if(!found||this.pushed!==found)this.pushed='';
    return found;
  }
  choose(key){
    if(key==='photo'){this.slate.close();this.photo()}
    else this.slate.handle(key);
  }
  press(frame,hands,p,s,hot){
    const {g,sim,slate}=this,b=g.b;
    const menu=!!(hands[1].press&A.BTN_SECONDARY||hands[0].press&A.BTN_MENU||s.press&A.BTN_TRIGGER);
    const use=!!(p.press&A.BTN_TRIGGER);
    if(g.busy)return;
    if(menu){slate.back();return}
    if(use&&hot){
      this.choose(hot);return;
    }
    if(slate.big){
      if(p.grip&&s.grip&&slate.page==='gear'){
        const both=p.buttons&s.buttons&A.BTN_SQUEEZE;
        const d=Math.hypot(...sub(p.grip.p,s.grip.p));
        if(both&&d>.25)this.crafting=true;
        if(!both)this.crafting=false;
        if(this.crafting&&d<.17){
          this.crafting=false;slate.handle('make');
          this.input.pulse(1-this.primary,.61,55);
        }
      }
      return;
    }
    if(this.placing){
      if(use)this.table.place(frame);
      return;
    }
    if(use&&this.teleport){this.teleport=false;this.move(this.ray);return}
    if(use||p.press&A.BTN_SQUEEZE)sim.tick(0,false);
    if(hands[1].press&A.BTN_PRIMARY)g.do('jump');
    if(hands[0].press&A.BTN_PRIMARY)this.photo();
    if(hands[0].press&A.BTN_SECONDARY)g.do('grapple');
    if(hands[1].press&A.BTN_STICK)g.do('other');
    if(p.press&A.BTN_SQUEEZE){
      if(g.placing>=0)g.do('turn');
      else if(p.grip&&b[O.held]<0&&sim.level.nodes[b[O.near]]?.kind===K.loose){
        const at=Array.from(sim.target(b[O.near]));
        const pos=this.space.position(p.grip.p);
        this.offset=rotate(qy(-this.space.yaw),sub(at,pos));
        this.holding=true;g.act(Act.use);
      }
    }
    if(this.holding&&(!(p.buttons&A.BTN_SQUEEZE)||!p.grip)){
      this.holding=false;g.act(Act.release);
    }
    if(use&&!this.holding){
      if(b[O.near]<0&&b[O.targetBuild]<0&&!this.ar&&p.pinch&&b[O.held]<0&&b[O.riding]<0&&!b[O.length]&&g.placing<0){
        this.move(this.ray);
      }else g.do('use');
      this.input.pulse(p.side,.26,39);
    }
  }
  ornaments(hands,p,card,hit,hot,dt){
    const {g,space,overlay:o,head,sim,slate}=this,b=g.b;
    // Passthrough already shows the real hands. Mark only where they touch.
    if(this.ar)for(const hand of hands)if(hand.grip)o.ball(hand.grip.p,.011,hand===p?0xffd257:0x78e2c5,[0,0,0,1],1);
    if(this.placing)o.outline(this.table.position,qy(this.table.yaw),65/this.table.scale,this.table.detected?0x68ffe2:0xffcd64);
    const aim=p.aim||head,at=b[O.near]>=0?sim.target(b[O.near]):null;
    if(this.placing&&!slate.big&&p.aim)o.pointer(aim,this.table.position,true);
    else if(!this.aiming&&!this.teleport&&p.aim){
      let d=1.56;
      if(!slate.big&&at){
        const to=sub(space.inverse(at),aim.p);
        d=clamp(dot(to,aim.d),.12,5);
      }
      o.pointer(aim,hit?.world||point(aim,d),!!hot||!slate.big&&!!at);
    }
    this.beacon(o);
    o.panel(card,slate.big);
    if(this.looking||this.offer)o.dwell(head,this.dwell.progress,!!this.dwell.key,Math.min(.96,(hit?.t??1)-.04));
  }
  beacon(o){
    const {g,space,head,sim,slate}=this,b=g.b;
    if(!slate.big&&!this.island&&g.prefs.guidance&&b[O.target]>=0&&g.placing<0){
      const goal=sim.target(),n=sim.level.nodes[b[O.target]];
      if(goal&&n){
        const loc=space.inverse(add(goal,[0,Math.max(.57,n.half[1])+.58,0]));
        const diff=sub(loc,head.p),distance=Math.hypot(...diff);
        const to=norm(diff),cos=dot(to,head.d);
        if(cos>.51&&distance>.52){
          const span=clamp(distance*.025,.033,.17);
          o.band(loc,head.q? qmul(head.q,qx(pi/2)):qy(0),span,0xffc448,1);
          o.ball(loc,span*.39,0xffce4a,head.q,1);
        }else if(cos<=.51&&distance>.52){
          const right=dot(to,rotate(head.q,[1,0,0]));
          const side=right<0?-1:1;
          const pos=add(head.p,rotate(head.q,[side*.39,-.042,-.76]));
          for(const s of [-1,1])o.line(pos,add(pos,rotate(head.q,[-side*.021,s*.017,0])),.006,0xffcb43,1);
        }
      }
    }
  }
  curtain(o,dt){
    const {g,head,slate}=this,b=g.b;
    let speed=0;
    if(!this.ar&&g.prefs.vignette&&!slate.big&&!b[O.hang]){
      speed=clamp((Math.hypot(b[O.vx],b[O.vy],b[O.vz])/Math.sqrt(b[O.factor])-2.2)*.121,0,.84);
      if(b[O.moving]>.35)speed=Math.max(.41,speed);
    }
    this.shade+=(speed-this.shade)*Math.min(1,dt*7);
    this.fade=Math.max(0,this.fade-dt);
    o.shade(head,Math.max(this.fade*5.94,g.busy?.94:!this.ar?b[O.blink]*5:0),this.shade);
    this.flash=Math.max(0,this.flash-dt);
    if(this.flash>0)o.flash(head,this.flash*3.4);
  }
  // Everything VR draws besides the room: gloves, tray, dial, Pip and notes.
  scenery(hands,hit,hot,dt,play){
    const {g,overlay:o,head,space,slate,grasp,bench,wrist,pip,lessons,props,sim}=this;
    const {direct}=this,step=play?dt:0;
    if(direct){
      bench.draw(dt);grasp.draw(dt);
      if(slate.big)props.hide(Slot.dial,2);else wrist.draw(dt);
      if(!slate.big)this.reticles(o);
    }else{bench.t=0;bench.on=false;bench.draw(0);props.hide(Slot.gloves,PARTS*2);props.hide(Slot.held,2);props.hide(Slot.dial,2);props.hide(Slot.camera)}
    if(!slate.big&&!g.busy){
      lessons.update(step);
      if(!lessons.active&&!lessons.arriving&&pip.on)pip.lead();
      pip.draw(step);
      const line=direct?lessons.message():null;
      if(line)pip.say(line.text,line.sender||'Pip');
      pip.bubble(dt,bench.on&&lessons.active?'':line?.text,line||undefined);
      if(!lessons.active&&!lessons.arriving)this.beacon(o);
    }else pip.card=null;
    if(slate.big){
      this.fitSlate(0);o.panel(this.slatePose,true);
      for(const h of grasp.hands)if(h.on&&h.input.aim){
        const at=panelHit(h.aim,this.slatePose);
        if(at&&at.t>.09)o.pointer(h.aim,at.world,!!slate.view.hit(at));
      }
    }
    this.pulses(o,dt);
    if(direct&&!slate.big)this.toast(o,dt);
  }
  // Show what each hand would take hold of, and say what will happen.
  reticles(o){
    const {grasp,space,lessons}=this;
    let said=false;
    for(const h of grasp.hands){
      if(!h.on)continue;
      const hit=h.hover;
      if(hit&&grasp.hands[1-h.side].hold?.id===hit.id)continue;
      if(!h.hold&&hit&&!lessons.blocks(hit.id)&&!lessons.locks('take')&&!this.aiming){
        const at=space.inverse(this.sim.target(hit.id)),r=Math.max(hit.n.half[0],hit.n.half[2])/space.scale;
        if(!hit.near&&h.input.aim)o.pointer(h.aim,at,true);
        if(!lessons.active)o.band(sub(at,[0,Math.min(hit.n.half[1]/space.scale,.3),0]),[0,0,0,1],clamp(r*2.5,.09,1.6),hit.near?0x82ffe3:0xffc84b,1);
      }else if(!h.hold&&h.input.aim&&!h.part&&!this.aiming&&!h.input.joint&&!this.pip.hover){
        o.line(h.aim.p,add(h.aim.p,mul(h.aim.d,.24)),.0016,0xfff9d2,3,.28);
      }
      if(this.pip.hover&&this.pip.hoverSide===h.side&&this.pip.at)o.pointer(h.aim,this.pip.at,true);
      if(this.aiming||said||lessons.arriving||!this.g.prefs.labels)continue;
      if(!h.hold&&hit&&(lessons.blocks(hit.id)||lessons.locks('take')))continue;
      const tag=grasp.tag(h);
      if(tag){this.note(tag);said=true}
    }
    const n=this.mark;
    if(!n)return;
    const {head}=this;
    let p=n.at;
    if(n.view!==undefined)p=add(head.p,rotate(qy(this.torsoView),[n.view?.13:-.13,-.16,-.8]));
    else if(n.point){
      const dest=landing(this.sim,this.ray);
      p=dest?add(space.inverse(dest),[0,.42,0]):add(head.p,mul(head.d,1));
    }else if(n.id!==undefined){
      const node=this.sim.level.nodes[n.id];
      if(!node)return;
      p=add(space.inverse(this.sim.target(n.id)),[0,Math.min(node.half[1]/space.scale,.8)+.1,0]);
    }
    // Keep nearby action cards readable even when seated under a tall prop.
    // Limit the angle in the viewer's frame, so looking down still works.
    const [x,y,z,w]=head.q,d=rotate([-x,-y,-z,w],sub(p,head.p));
    const far=length(d),k=clamp(far,.65,2.3);
    if(far<.001||d[2]>0)return;
    const depth=Math.max(.01,-d[2]);
    const ray=norm([clamp(d[0]/depth,-.57,.57),clamp(d[1]/depth+(n.at?.085:0),-.4,.36),-1]);
    p=add(head.p,rotate(head.q,mul(ray,k)));
    this.sign(o,n,p,k);
  }
  sign(o,n,p,k){
    const {head}=this;
    this.cards.paint(Note.tag,[n.title,n.text,n.bad].join('|'),(v,w)=>{
      v.text(n.title,w/2,n.text?50:75,41,n.bad?'#ffb199':gold,800,undefined,'center',w-50);
      if(n.text)v.text(n.text,w/2,103,34,cream,700,undefined,'center',w-50);
    });
    const to=norm(sub(head.p,p)),q=qmul(qy(Math.atan2(to[0],to[2])),qx(-Math.asin(clamp(to[1],-1,1))));
    o.card(Note.tag,p,q,.31*k,.31*k*150/680);
  }
  toast(o,dt){
    const {hud}=this.g,{head}=this;
    if(this.mark){this.mark.time-=dt;if(this.mark.time<=0)this.mark=null}
    // Keep the tour's interactive card available while Pip speaks.
    const subtitle=this.lessons.active&&hud.guide;
    const on=subtitle||hud.messageTime>0&&!!hud.toast;
    this.pop=clamp((this.pop||0)+(on?dt/.14:-dt/.2),0,1);
    if(!this.pop)return;
    if(on)this.said=subtitle||hud.toast;
    this.cards.paint(Note.toast,this.said,(v,w,h)=>v.text(this.said,w/2,h/2+2,40,cream,750,undefined,'center',w-60));
    const q=qmul(qy(this.torsoView),qx(-.56)),p=add(head.p,rotate(q,[0,-.02*(1-this.pop),-.86]));
    o.card(Note.toast,p,q,.4,.4*112/860,this.pop);
  }
  pulses(o,dt){
    for(const f of this.love){
      f.t+=dt/1.5;
      for(let i=0;i<4;i++){
        const u=f.t*1.25-i*.09;
        if(u<=0||u>=1)continue;
        const a=i*2.4,s=this.space.scale,r=(.2+.16*u)*s;
        const at=this.space.inverse(add(f.p,[Math.sin(a)*r,(.3+.75*u)*s,Math.cos(a)*r])),d=.05*Math.sin(u*pi),c=f.tame?0xff5e6c:0xff9f7d;
        const side=rotate(qy(this.torsoView),[d*.29,0,0]);
        o.ball(add(at,side),d*.72,c,[0,0,0,1],1);o.ball(sub(at,side),d*.72,c,[0,0,0,1],1);o.ball(sub(at,[0,d*.42,0]),[d*.62,d*.8,d*.5],c,[0,0,0,1],1);
      }
    }
    this.love=this.love.filter(f=>f.t<1);
  }
  // On the tabletop, a pinch right beside something takes that thing.
  near(p){
    if(!p.grip||!p.aim||this.slate.big)return;
    const {space,sim,g}=this,at=space.position(p.grip.p);
    let best=.055,to=null;
    for(const n of sim.level.nodes){
      if(![K.resource,K.critter,K.control,K.loose,K.core,K.secret,K.cache,K.friend,K.exit,K.ride].includes(n.kind)||!isVisible(g.b,n))continue;
      const q=Array.from(sim.target(n.id));
      const gap=length([0,1,2].map(i=>Math.max(0,Math.abs(at[i]-q[i])-n.half[i])))/space.scale;
      if(gap<best){best=gap;to=q}
    }
    if(!to)return;
    const end=space.inverse(to),d=norm(sub(end,add(p.grip.p,[0,.05,0])));
    p.aim={p:sub(end,mul(d,.09)),d,q:p.aim.q};
  }
  driver(now,frame){
    if(this.stopped||this.xr.ended)return;
    const {xr,g,sim,raw,space,renderer,slate}=this,{b}=g;
    try{
      const pose=frame.getViewerPose(xr.space);
      if(!pose||renderer.lost||xr.session.visibilityState==='hidden'){
        this.trackMotion(0);this.trackMotion(1);
        this.lastHead=null;this.last=0;return;
      }
      const dt=clamp((now-(this.last||now-11))*.001,0,.067);
      this.last=now;this.ticks++;
      this.quality.reading=slate.big;this.quality.update(now,pose);
      this.input.write(frame,pose,raw);
      const head=this.head=poseAt(raw,A.IN_HEAD);
      const hands=[0,1].map(side=>{
        const hand=fromInput(raw,side,this.prev[side]&A.BTN_TRIGGER);
        this.trackMotion(side,hand);
        hand.press=hand.buttons&~this.prev[side];hand.lastGrip=this.grips?.[side];
        this.prev[side]=hand.buttons;
        return hand;
      });
      this.grips=hands.map(hand=>hand.grip?.p);
      if(!this.ar)this.stretch(hands);
      this.tracked=hands.some(h=>h.aim)?hands.some(h=>h.joint):this.tracked;
      const lead=this.direct?this.active:this.primary;
      const p=hands[lead].aim?hands[lead]:hands[1-lead].aim?hands[1-lead]:hands[lead];
      const s=hands[1-p.side];
      this.untracked=p.aim?0:this.untracked+dt;
      this.looking=!p.aim&&g.prefs.dwell;
      this.offer=!this.looking&&this.untracked>2.5;
      if(this.ar){this.table.frame(frame,p.aim||head,head,raw,space);this.near(p)}
      this.motion(dt,hands,p,s);
      const {direct}=this,open=xr.session.visibilityState!=='visible-blurred';
      if(this.lessons){
        // The first frame of a room has a measured head and a fitted space.
        if(this.fresh&&!g.busy){this.fresh=false;this.pip.leave();this.lessons.begin()}
        if(this.looking&&this.lessons.active)this.lessons.end();
        sim.controls[C.guided]=Number(this.pip.on);
      }
      const card=this.fitSlate(dt);
      const hit=panelHit(p.aim||head,card);
      const poked=this.poke(hands);
      const hot=direct&&!slate.big?'':poked||slate.view.hit(hit);
      if(direct){
        this.pip.aim(slate.big?[]:this.grasp.hands);
        this.grasp.update(dt,hands,!slate.big&&!g.busy&&!this.lessons.arriving&&open);
        if(slate.big&&!poked)for(const hand of hands)if(hand.press&A.BTN_TRIGGER&&hand.aim){
          const key=slate.view.hit(panelHit(hand.aim,card));
          this.active=hand.side;
          if(key){this.choose(key);break}
        }
        this.shortcuts(hands);
      }else{
        this.headControl(dt,p,hit,hot);
        this.press(frame,hands,p,s,hot);
      }
      const play=!slate.big&&!this.placing&&!g.busy&&open;
      if(play&&!this.lessons?.arriving)g.advance(dt);
      if(!this.ar)this.measure();
      space.apply(raw,sim.x.input);
      if(this.ar&&sim.x.input[A.IN_BLEND]===A.BLEND_OPAQUE)sim.x.input[A.IN_BLEND]=A.BLEND_ALPHA;
      this.overlay.start(space);
      g.hud.update(play?dt:0);
      if(!slate.big&&(this.aiming||this.teleport))this.blinkPreview(direct?hands[this.guide??0].aim:p.aim||head);
      if(slate.big||!direct)slate.paint(hot);
      if(this.props){this.scenery(hands,hit,hot,dt,play);this.props.flush(space)}
      if(!direct)this.ornaments(hands,p,this.slatePose||this.fitSlate(0),hit,hot,dt);
      this.curtain(this.overlay,dt);
      this.overlay.finish();
      sim.frame(play?dt:0);
      g.stage.sync();
      g.audio.frame(sim,play?dt:0,this.lessons?.arriving);
      renderer.begin(sim.x);
      renderer.drawXR(sim.x,frame,pose);
      if(g.shot!==undefined){
        // An unadorned mono render contains only game art, never passthrough.
        const overlay=renderer.overlay;
        renderer.overlay=null;
        if(this.props){
          // Look through the camera that was in the hand, with nobody in shot.
          const c=sim.controls,d=[c[C.dirX],c[C.dirX+1],c[C.dirX+2]],{canvas}=g;
          this.props.clear();this.props.flush(space);
          flatView(sim.x.input,c[C.aimX],c[C.aimX+1],c[C.aimX+2],yawOf(d),pitchOf(d),canvas.width/canvas.height,58,b[O.factor]);
          sim.frame(0);g.stage.sync();renderer.begin(sim.x);
        }
        renderer.drawFlat(sim.x);
        g.photograph();
        renderer.overlay=overlay;
      }
    }catch(e){
      console.error('XR frame',e);
      this.stopped=true;
      xr.end().then(()=>{this.stopped=false;this.dispose();g.hud.message('Session interrupted. Your game is still here.',5)});
    }finally{
      if(!this.stopped&&!xr.ended)xr.session.requestAnimationFrame(this.driver);
    }
  }
}
