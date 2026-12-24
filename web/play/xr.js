import * as A from '../bxr/abi.js';
import { openSession } from '../bxr/xr/session.js';
import { createXRInput } from '../bxr/xr/input.js';
import { createQuality } from '../bxr/xr/adapt.js';
import { Out as O, Act, Control as C, Kind as K, Gear, ModeFlag as F, Size } from '../schema.js';
import { has } from '../content.js';
import { recipe } from '../ui/guide.js';
import { add, sub, mul, rotate, qmul, qx, qy, rot, norm, clamp, pi, tau } from '../engine/view.js';
import { Space, yawOf, pitchOf, poseAt, panelHit, fromInput, point, landing, dot } from './space.js';
import { Overlay } from './overlay.js';
import { Slate } from './slate.js';
import { Table } from './table.js';
import { Dwell } from './dwell.js';

const adjusted=v=>Math.abs(v)<.16?0:Math.sign(v)*(Math.abs(v)-.16)/.84;
const nearAngle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

export class Headset {
  constructor(g,type){
    this.g=g;this.sim=g.sim;this.renderer=g.stage.renderer;
    this.ar=type==='ar';this.space=new Space();this.raw=new Float32Array(A.IN_WORDS);
    this.snap=true;this.turn=0;this.prev=[0,0];this.aiming=false;this.teleport=false;
    this.last=0;this.lastHead=null;this.shade=0;this.ticks=0;this.island=false;
    this.dwell=new Dwell();this.untracked=0;
    this.driver=this.driver.bind(this);this.primary=g.prefs.primary==='left'?0:1;
  }
  get placing(){return !!(this.table&&!this.table.placed)}
  async enter(){
    const xr=this.xr=await openSession({
      mode:this.ar?'immersive-ar':'immersive-vr',
      wants:A.WANT_HANDS|(this.ar?A.WANT_ANCHORS|A.WANT_PLANES:0),
      renderer:this.renderer,targetHz:90,features:this.ar?['hit-test']:[],
      onVisibility:visible=>{
        this.last=0;this.lastHead=null;this.g.audio.volume(!visible);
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
      this.configure();
      if(this.ar){this.table=new Table(this);this.table.listen()}
      this.arrive();
      xr.space.addEventListener?.('reset',()=>{this.lastHead=null;this.origin=null});
      xr.session.updateRenderState({depthNear:.035,depthFar:this.ar?40:340});
      this.g.hud.message(this.ar?'Select a desk or place the floating tray.':this.g.prefs.dwell?'Hold the ring on Pack to get started.':'B or the other pinch opens your field pack.',6);
      await this.renderer.ready();
      if(!xr.ended)xr.session.requestAnimationFrame(this.driver);
    }catch(e){await xr.end();throw e}
  }
  configure(){
    const level={low:A.QUALITY_SMOOTH,balanced:A.QUALITY_BALANCED,high:A.QUALITY_SHARP}[this.g.prefs.quality]||0;
    this.quality.use(level,90);
    this.g.audio.volume(false);
    this.primary=this.g.prefs.primary==='left'?0:1;
  }
  dispose(){
    if(this.stopped)return;
    this.stopped=true;
    document.getElementById('game').classList.remove('headset');
    this.table?.close();this.overlay?.close();
    this.input?.clear(this.sim.x.input);
    this.sim.controls[C.xr]=0;
    this.g.cancel();this.g.backToScreen();
    this.g.audio.volume(false);
  }
  arrive(){
    this.slate?.close();this.teleport=false;this.aiming=false;this.origin=null;
    this.lastHead=null;this.slatePose=null;this.holding=false;
    this.g.paused=false;
    this.fade=.18;this.dwell.clear();
  }
  open(page){
    if(!this.slate)return;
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
    this.space.set(head.p,[b[O.x],b[O.y]+s*height,b[O.z]],this.turn,s);
  }
  fitSlate(dt){
    const {head,slate}=this,big=slate.big;
    const yaw=yawOf(head.d);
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
        if(opts.snap===0)this.turn-=adjusted(rx)*dt*1.84;
        else if(this.snap&&Math.abs(rx)>.69){
          this.turn-=Math.sign(rx)*opts.snap*pi/180;
          this.snap=false;this.fade=.107;
        }
        if(Math.abs(rx)<.3)this.snap=true;
      }
      this.measure();
      if(this.lastHead&&!g.paused){
        const delta=this.space.vector(sub(this.head.p,this.lastHead));
        c[C.posX]=delta[0]*b[O.factor];c[C.posZ]=delta[2]*b[O.factor];
      }
      this.lastHead=this.head.p;
      const d=this.space.vector(this.head.d);
      c[C.yaw]=sim.yaw=yawOf(d);c[C.pitch]=pitchOf(d);
    }else{
      c[C.yaw]=sim.yaw;c[C.pitch]=sim.pitch;
    }
    const ray=this.space.ray(p.aim||this.head);
    const head=this.space.ray(this.head);
    c.set(head.p,C.eyeX);c.set(ray.p,C.aimX);c.set(ray.d,C.dirX);
    this.ray=ray;
    if(g.paused||g.busy)return;
    if(opts.locomotion==='smooth'||this.ar){
      c[C.strafe]=adjusted(lx);c[C.forward]=-adjusted(ly);
      if(this.ar)sim.yaw-=dt*adjusted(rx)*1.42;
    }else{
      if(Math.hypot(lx,ly)>.59)this.aiming=true;
      if(this.aiming&&Math.hypot(lx,ly)<.25){
        this.aiming=false;this.move(ray);
      }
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
  headControl(dt,p,hit,hot){
    const {g,dwell:d,head,slate,ray}=this,b=g.b;
    let key='';
    if(this.looking||this.offer){
      if(this.offer)key=hot==='enableAim'?hot:'';
      else if(hot)key=slate.page+'|'+hot;
      else if(!slate.big&&!hit){
        if(this.placing)key='desk';
        else if(this.teleport&&landing(this.sim,ray,this.ar))key='move';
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
    this.sim.controls.set(dest,C.targetX);this.g.act(Act.teleport);
  }
  photo(){
    const head=this.space.ray(this.head),c=this.sim.controls;
    c.set(head.p,C.aimX);c.set(head.d,C.dirX);
    this.g.act(Act.photo);
  }
  press(frame,hands,p,s,hot){
    const {g,sim,slate}=this,b=g.b;
    const menu=!!(hands[1].press&A.BTN_SECONDARY||hands[0].press&A.BTN_MENU||s.press&A.BTN_TRIGGER);
    const use=!!(p.press&A.BTN_TRIGGER);
    if(g.busy)return;
    if(menu){slate.back();return}
    if(use&&hot){
      if(hot==='photo'){slate.close();this.photo()}
      else slate.handle(hot);
      return;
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
    if(use&&this.aiming){this.aiming=false;this.move(this.ray);return}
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
    o.start(space);
    for(const hand of hands)o.hand(hand,hand===p,(hand.side?b[O.stamina]:b[O.hp])*.01);
    if(this.placing)o.outline(this.table.position,qy(this.table.yaw),65/this.table.scale,this.table.detected?0x68ffe2:0xffcd64);
    const aim=p.aim||head,at=b[O.near]>=0?sim.target(b[O.near]):null;
    if(this.aiming||this.teleport){
      const dest=landing(sim,this.ray,this.ar);
      if(dest)o.teleport(aim,space.inverse(dest));
    }else if(this.placing&&!slate.big&&p.aim)o.pointer(aim,this.table.position,true);
    else if(p.aim){
      let d=1.56;
      if(!slate.big&&at){
        const to=sub(space.inverse(at),aim.p);
        d=clamp(dot(to,aim.d),.12,5);
      }
      o.pointer(aim,hit?.world||point(aim,d),!!hot||!slate.big&&!!at);
    }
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
    o.panel(card,slate.big);
    if(this.looking||this.offer)o.dwell(head,this.dwell.progress,!!this.dwell.key,Math.min(.96,(hit?.t??1)-.04));
    let speed=0;
    if(!this.ar&&g.prefs.vignette&&!slate.big){
      speed=clamp((Math.hypot(b[O.vx],b[O.vy],b[O.vz])/Math.sqrt(b[O.factor])-2.2)*.121,0,.84);
      if(b[O.moving]>.35)speed=Math.max(.41,speed);
    }
    this.shade+=(speed-this.shade)*Math.min(1,dt*7);
    this.fade=Math.max(0,this.fade-dt);
    o.shade(head,Math.max(this.fade*5.94,g.busy?.94:!this.ar?b[O.blink]*5:0),this.shade);
    o.finish();
  }
  driver(now,frame){
    if(this.stopped||this.xr.ended)return;
    const {xr,g,sim,raw,space,renderer,slate}=this;
    try{
      const pose=frame.getViewerPose(xr.space);
      if(!pose||renderer.lost||xr.session.visibilityState==='hidden'){
        this.lastHead=null;this.last=0;return;
      }
      const dt=clamp((now-(this.last||now-11))*.001,0,.067);
      this.last=now;this.ticks++;
      this.quality.reading=slate.big;this.quality.update(now,pose);
      this.input.write(frame,pose,raw);
      const head=this.head=poseAt(raw,A.IN_HEAD);
      const hands=[0,1].map(side=>{
        const hand=fromInput(raw,side,this.prev[side]&A.BTN_TRIGGER);
        hand.press=hand.buttons&~this.prev[side];hand.lastGrip=this.grips?.[side];
        this.prev[side]=hand.buttons;
        return hand;
      });
      this.grips=hands.map(hand=>hand.grip?.p);
      const p=hands[this.primary].aim?hands[this.primary]:hands[1-this.primary].aim?hands[1-this.primary]:hands[this.primary];
      const s=hands[1-p.side];
      this.untracked=p.aim?0:this.untracked+dt;
      this.looking=!p.aim&&g.prefs.dwell;
      this.offer=!this.looking&&this.untracked>2.5;
      if(this.ar)this.table.frame(frame,p.aim||head,head,raw,space);
      this.motion(dt,hands,p,s);
      const card=this.fitSlate(dt);
      const hit=panelHit(p.aim||head,card);
      const hot=slate.view.hit(hit);
      this.headControl(dt,p,hit,hot);
      this.press(frame,hands,p,s,hot);
      const play=!slate.big&&!this.placing&&!g.busy&&xr.session.visibilityState!=='visible-blurred';
      if(play)g.advance(dt);
      if(!this.ar)this.measure();
      space.apply(raw,sim.x.input);
      if(this.ar&&sim.x.input[A.IN_BLEND]===A.BLEND_OPAQUE)sim.x.input[A.IN_BLEND]=A.BLEND_ALPHA;
      sim.frame(play?dt:0);
      g.stage.sync();
      g.hud.update(play?dt:0);
      g.audio.frame(sim,play?dt:0);
      slate.paint(hot);
      this.ornaments(hands,p,this.slatePose||this.fitSlate(0),hit,hot,dt);
      renderer.begin(sim.x);
      renderer.drawXR(sim.x,frame,pose);
      if(g.shot!==undefined){
        // An unadorned mono render contains only game art, never passthrough.
        const overlay=renderer.overlay;
        renderer.overlay=null;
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
