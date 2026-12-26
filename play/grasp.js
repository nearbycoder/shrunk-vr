import * as A from '../bxr/abi.js';
import { Act, Build, Control as C, Gear, Item, Kind as K, Layout as L, Msg, Out as O, Size, Species } from '../schema.js';
import { chapters, gear, has, items, sizes, species } from '../content.js';
import { rideRoute, searched, infinite, isMount, isVisible, phase, point as nodeAt } from '../ui/guide.js';
import { pickup } from '../levels/props.js';
import { M } from '../levels/kit.js';
import { equipment } from '../levels/tools.js';
import { component } from '../levels/components.js';
import { structure } from '../levels/construction.js';
import { add, sub, mul, norm, rotate, qmul, qx, qy, qz, clamp, pi, tau } from '../engine/view.js';
import { dot, landing, point, yawOf } from './space.js';
import { Gloves, poses, wristOf } from './glove.js';
import { Slot, loose } from './props.js';

const length=v=>Math.hypot(v[0],v[1],v[2]);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const mix=(a,b,t)=>add(mul(a,1-t),mul(b,t));
const smooth=t=>t*t*(3-2*t);
const reachable=new Set([K.resource,K.core,K.exit,K.critter,K.control,K.anchor,K.secret,K.passage,K.loose,K.ride,K.ladder,K.friend,K.finish,K.checkpoint,K.cache,K.station,K.scalePad]);
const solid=new Set([K.solid,K.wall,K.moving,K.door,K.drop]);
// A pocket camera made from a matchbox, a thimble and a bead of glass.
function camera(k){
  k.soft([0,0,0],[.128,.074,.04],0xd8352a,M.enamel);
  k.soft([0,.03,0],[.13,.02,.042],0xf4e4c1,M.enamel);
  k.bezel([0,-.004,-.026],.062,.022,0xd9a545,M.metal,qx(pi/2));
  k.bezel([0,-.004,-.042],.05,.018,0x1c2523,M.rubber,qx(pi/2));
  k.ball([0,-.004,-.047],.034,0x57d9e8,M.glass);
  k.bezel([.042,.045,.002],.02,.012,0xffc246,M.metal);
  k.bezel([-.04,.043,.002],.026,.009,0x2a312e,M.metal);
  k.soft([0,.05,0],[.036,.022,.03],0xd9a545,M.metal);
  k.soft([0,.05,.017],[.022,.013,.004],0x1c2523,M.rubber);
  k.soft([0,-.006,.022],[.084,.046,.005],0x1c2523,M.rubber);
  for(const s of [-1,1])k.ring([s*.068,.022,0],.016,0xd9a545,M.metal,qx(pi/2));
}
export const TAP=.27;
export const carrySize=.17;

// What the two hands are doing. Each one senses what is close or pointed at,
// then keeps a single hold until it opens. Blood checks every result.
export class Grasp {
  constructor(xr){
    this.xr=xr;this.g=xr.g;this.sim=xr.sim;this.props=xr.props;
    this.gloves=new Gloves(this.props);
    this.hands=[0,1].map(side=>({side,on:false,hold:null,hover:null,grab:false,velocity:[0,0,0],curl:poses.rest,touching:'',rub:0}));
    this.flights=[];this.calm=0;this.lead=-1;this.line=-1;
  }
  get b(){return this.g.b}
  pulse(h,power=.3,ms=30){this.xr.input.pulse(h.side,power,ms)}
  allowed(what){return !this.xr.lessons?.locks(what)}
  drop(){
    for(const h of this.hands){if(h.hold)this.cancel(h);h.hover=null}
    this.flights.length=0;this.props.hide(Slot.held,2);this.props.hide(Slot.marks,2);
  }
  // --- sensing -----------------------------------------------------------
  sense(h,input,dt){
    const {xr}=this,{space}=xr;
    h.input=input;h.on=!!input.grip;
    if(!h.on){this.gloves.hide(h.side);h.was=null;if(h.hold)this.finish(h);h.grab=false;h.hover=null;return}
    if(input.joint){
      const root=input.joint(0);
      h.wrist={p:root.p,q:root.q};
      h.joints=Array.from({length:25},(_,i)=>input.joint(i).p);
      this.gloves.place(h.side,h.wrist,h.joints);
    }else{
      h.wrist=wristOf(input.grip,h.side);
      const {trigger,squeeze}=input,rest=h.curl,fist=poses.fist,index=Math.max(trigger,h.hold?squeeze:0);
      const thumb=Math.max(trigger,squeeze)*.8;
      const target=h.hold&&h.pose?h.pose:rest.map((v,i)=>v+(fist[i]-v)*(i===0?thumb:i===1?index:squeeze));
      h.joints=this.gloves.pose(h.side,h.wrist,target,dt);
    }
    h.palm=add(h.wrist.p,rotate(h.wrist.q,[0,-.036,-.078]));
    h.tip=h.joints[9];
    // Tracked hands act where thumb and finger meet, controllers in the fist.
    h.at=input.joint&&!(input.buttons&A.BTN_SQUEEZE)?mix(h.joints[4],h.joints[9],.5):h.palm;
    if(h.was&&dt>.001){
      const v=mul(sub(h.palm,h.was),1/dt),t=1-Math.exp(-dt*24);
      h.velocity=mix(h.velocity,v,t);
    }
    h.was=h.palm;
    h.aim=input.aim||{p:h.palm,q:h.wrist.q,d:rotate(h.wrist.q,[0,0,-1])};
    h.ray=space.ray(h.aim);
    const down=!!(input.buttons&(A.BTN_TRIGGER|A.BTN_SQUEEZE));
    // A hand may come back still pinched after a cancelled step or turn.
    if(h.waitOpen&&input.joint){h.waitOpen=down;h.grab=down}
    h.pressed=down&&!h.grab;h.released=!down&&h.grab;h.grab=down;
  }
  world(p){return this.xr.space.position(p)}
  spot(id){return Array.from(this.sim.target(id))}
  usable(n){
    const b=this.b;
    if(!reachable.has(n.kind)&&!(n.kind===K.updraft&&n.flags&4))return false;
    if(!isVisible(b,n)||n.kind===K.loose&&(phase(b,n)>.5||n.id===b[O.held]))return false;
    if(n.kind===K.critter&&b[O.riding]===n.sub)return false;
    if(n.kind===K.ride&&b[nodeAt(b,n.id)+6]>0)return false;
    if(n.kind===K.control&&has(b[O.cleared],b[O.zone])&&b[O.zone]!==8&&b[O.zone]!==10)return false;
    return !(n.kind===K.anchor&&!has(b[O.gear],Gear.hook));
  }
  reach(n,p){
    const b=this.b,s=b[O.factor],limit=clamp(this.g.prefs.reach,1,3)*2.85*Math.sqrt(s)-.03;
    const d=[p[0]-b[O.x],p[1]-b[O.y]-.86*s,p[2]-b[O.z]].map((v,i)=>Math.max(0,Math.abs(v)-n.half[i]));
    return length(d)<=limit;
  }
  muzzle(h){return add(h.palm,rotate(h.wrist.q,[0,-.02,-.09]))}
  look(h){
    const {sim}=this,s=this.b[O.factor],at=this.world(h.at);
    let best=null,score=1e9;
    for(const n of sim.level.nodes){
      if(!this.usable(n))continue;
      const p=sim.target(n.id),d=[0,1,2].map(i=>Math.max(0,Math.abs(at[i]-p[i])-n.half[i]));
      const gap=length(d)/s,limit=n.kind===K.resource?.17:.11;
      if(gap>limit||!this.reach(n,p))continue;
      const rank=gap+length(sub(at,p))/s*.04;
      if(rank<score){score=rank;best={id:n.id,n,near:true}}
    }
    if(best||!h.input.aim)return best;
    const {p:o,d}=h.ray;
    for(const n of sim.level.nodes){
      if(!this.usable(n))continue;
      const p=sim.target(n.id),to=sub(p,o),along=dot(to,d);
      if(along<=.05*s)continue;
      const off=length(sub(to,mul(d,along))),span=Math.max(n.half[0],n.half[1])+.2*s+along*.045;
      if(off>span)continue;
      if(n.kind===K.anchor?along>19:!this.reach(n,p))continue;
      const rank=off/span+along*.03+(n.kind===K.exit?.4:0);
      if(rank<score){score=rank;best={id:n.id,n,near:false}}
    }
    return best;
  }
  // The nearest solid surface within a hand's width, for climbing.
  hold(h){
    const {b,sim}=this,s=b[O.factor],at=this.world(h.palm);
    if(at[1]<.12*s)return false;
    if(this.room!==sim.level){
      this.room=sim.level;
      this.ledges=sim.level.nodes.filter(n=>solid.has(n.kind)||n.kind===K.ladder);
    }
    for(const n of this.ledges){
      if(!isVisible(b,n))continue;
      const p=sim.target(n.id);
      if(length([0,1,2].map(i=>Math.max(0,Math.abs(at[i]-p[i])-n.half[i])))>=.17*s)continue;
      // Aiming at a working wheel takes priority over climbing its casing.
      if(h.hover?.n.kind===K.control){
        const center=sim.target(h.hover.id);
        if([0,1,2].every(i=>Math.abs(center[i]-p[i])<=n.half[i]))continue;
      }
      return true;
    }
    for(let i=0;i<b[O.built];i++){
      const j=L.builds+i*L.buildStride;
      if(b[j]!==b[O.zone]||b[j+1]!==Build.tower)continue;
      if(Math.hypot(at[0]-b[j+2],at[2]-b[j+4])<b[j+7]+.3*s&&at[1]<b[j+3]+5.2)return true;
    }
    return false;
  }
  // Places on the body. They follow the shoulders, not the pitch of the head.
  zone(h,p=h.palm){
    const {head,torso}=this.xr;
    const mouth=add(head.p,rotate(head.q,[0,-.085,-.075]));
    if(length(sub(p,mouth))<.135)return 'mouth';
    const local=rotate(qy(-torso),sub(p,head.p));
    if(local[2]>-.03&&local[1]>-.42&&local[1]<.2&&Math.abs(local[0])<.46&&length(local)>.13)return 'pack';
    if(Math.abs(local[0])<.24&&local[1]<-.2&&local[1]>-.72&&local[2]>-.2)return 'chest';
    if(length(sub(p,add(head.p,rotate(head.q,[0,.06,-.09]))))<.09)return 'brow';
    return '';
  }
  chest(){
    const {head,torso}=this.xr;
    return {p:add(head.p,rotate(qy(torso),[-.075,-.33,-.17])),q:qy(torso)};
  }
  // --- one frame ---------------------------------------------------------
  update(dt,inputs,enabled=true){
    const {xr,sim}=this,c=sim.controls;
    c[C.knob]=c[C.hang]=0;
    if(this.line>=0){
      const b=this.b,out=b[O.length]>0||b[O.route]===K.anchor&&b[O.moving]>.35,h=this.hands[this.line];
      if(!out)this.line=-1;
      else if(h.on){c.set(this.world(this.muzzle(h)),C.handX);this.pulse(h,.12,20)}
    }
    for(const h of this.hands){
      this.sense(h,inputs[h.side],dt);
      if(!h.on)continue;
      if(!enabled){if(h.hold)this.cancel(h);h.hover=null;h.curl=poses.point;h.touching='slate';continue}
      if(!h.hold){
        h.hover=xr.aiming&&!h.input.joint?null:this.look(h);
        h.part=xr.bench.over(h)||xr.wrist.over(h);
        if(h.part||xr.pip.hover&&xr.pip.hoverSide===h.side)h.hover=null;
        h.ledge=!h.part&&!h.hover?.near&&this.allowed('climb')&&this.b[O.riding]<0&&!this.b[O.moving]&&this.hold(h);
        h.curl=h.part||h.hover?.near?poses.open:h.hover?poses.point:poses.rest;
        this.touch(h,dt);
      }
      if(h.pressed&&!h.hold)this.begin(h);
      if(h.hold){h.hold.t+=dt;this.carry(h,dt)}
      if(h.released&&h.hold)this.finish(h);
    }
    this.fly(dt);
  }
  setAim(h,id=-1){
    const c=this.sim.controls;
    let ray=h.ray;
    if(id>=0){
      const from=this.world(this.xr.head.p),to=this.spot(id);
      ray={p:from,d:norm(sub(to,from))};
    }
    c.set(ray.p,C.aimX);c.set(ray.d,C.dirX);
    this.xr.active=h.side;
  }
  act(h,action,arg=-1,other=0,id=-1){
    this.setAim(h,id);
    this.g.act(action,arg,other);
  }
  start(h,type,more={}){h.hold={type,t:0,...more};h.pose=poses[more.pose||'grab'];return h.hold}
  begin(h){
    const {g,xr}=this,b=this.b;
    if(g.busy||b[O.moving]>0)return;
    if(xr.pip.press(h)||xr.wrist.grab(h)||xr.bench.grab(h))return;
    const other=this.hands[1-h.side];
    const zone=this.zone(h);
    if(zone==='pack'&&this.allowed('pack')){this.start(h,'pack',{from:h.palm,pose:'fist'});this.pulse(h,.5,45);g.audio.play('click',.25);return}
    if(zone==='brow'&&has(b[O.gear],Gear.lamp)){this.act(h,Act.grow);this.pulse(h,.4,40);return}
    if(xr.cameraReady&&length(sub(h.palm,this.chest().p))<.105&&other.hold?.type!=='camera'&&this.allowed('camera')){
      this.start(h,'camera',{pose:'hold'});this.pulse(h,.4,40);return;
    }
    const hit=h.hover;
    if(hit?.near&&this.take(h,hit))return;
    if(h.ledge){
      this.lead=h.side;
      this.start(h,'climb',{anchor:this.world(h.palm),miss:0});
      this.pulse(h,.45,34);g.audio.play('land',.12);return;
    }
    if(b[O.length]>0){this.act(h,Act.release);return}
    if(hit&&!hit.near&&this.take(h,hit))return;
    if(b[O.riding]>=0&&!h.input.joint)return;
    if(h.input.joint&&this.allowed('move')){
      const flat=h.aim.d[1];
      if(flat<-.06&&landing(this.sim,h.ray)){this.start(h,'step',{pose:'pinch'});return}
      this.start(h,'swivel',{from:h.palm,pose:'pinch'});
    }
  }
  take(h,{id,n,near}){
    const {g,xr}=this,b=this.b;
    if(!this.allowed('take',id)||xr.lessons?.blocks(id))return false;
    xr.active=h.side;
    switch(n.kind){
      case K.resource:case K.core:case K.secret:case K.cache:
        if(near&&n.kind===K.resource)this.lift(h,id,n);
        else{this.start(h,'tug',{id,n,from:h.palm,pose:'pinch'});this.pulse(h,.22,26)}
        return true;
      case K.loose:{
        this.act(h,Act.use,id,0,id);
        if(b[O.held]!==id){this.pulse(h,.6,80);return true}
        const at=this.spot(id),offset=near?rotate(qy(-xr.space.yaw),sub(at,this.world(h.palm))):null;
        this.start(h,'loose',{id,n,offset,pose:'open'});this.pulse(h,.55,45);return true;
      }
      case K.control:{
        const side=b[O.zone]===8||b[O.zone]===10;
        if(n.amount>2&&!side&&!has(b[O.cleared],b[O.zone])){
          this.start(h,'knob',{id,n,near,value:phase(b,n),turned:0,last:this.angle(h,n,near),seen:phase(b,n),pose:'wheel'});
          this.pulse(h,.4,34);g.audio.play('click',.2);
        }else{this.act(h,Act.use,id,0,id);this.pulse(h,.55,45);h.touching='node'+id}
        return true;
      }
      case K.anchor:
        // The string leaves from the hand that fired.
        this.sim.controls.set(this.world(this.muzzle(h)),C.handX);
        this.act(h,Act.use,id,0,id);
        if(b[O.length]>0||b[O.route]===K.anchor){this.line=h.side;this.pulse(h,1,120);g.audio.play('shift',.3)}
        else this.pulse(h,.6,80);
        return true;
      default:
        this.act(h,Act.use,id,0,id);this.pulse(h,.45,45);return true;
    }
  }
  lift(h,id,n){
    const b=this.b,from=this.spot(id);
    this.act(h,Act.take,id,h.side,id);
    if(b[O.palmL+h.side]!==id){this.pulse(h,.6,80);h.hold=null;return false}
    this.start(h,'item',{item:n.sub,id,source:'world',from,pose:'hold'});
    this.pulse(h,.6,50);this.g.audio.play('pickup',.32);
    this.xr.lessons?.event('lift',n.sub);
    return true;
  }
  give(h,item){
    this.start(h,'item',{item,id:-1,source:'pouch',from:null,pose:'hold'});
    this.pulse(h,.45,40);this.g.audio.play('pickup',.2);
    this.xr.lessons?.event('draw',item);
  }
  model(slot,type,id){
    this.props.model(slot,1,type+id,(k,at)=>{
      if(type==='item')loose(k,at(0),1,q=>pickup(q,id,0,0));
      else if(type==='core')loose(k,at(0),.62,q=>component(q,id));
      else if(type==='gear')loose(k,at(0),.33,q=>equipment(q,id));
      else if(type==='build')loose(k,at(0),id===Build.rail?.09:id===Build.bridge?.11:.2,q=>structure(q,id,[0,0,0],pi/2,id===Build.bridge?12:id===Build.ramp?7:id===Build.rail?15:3,1.4));
    });
  }
  // Which way a hand is turned around the face of a dial, in radians.
  angle(h,n,near){
    const yaw=n.angle,right=[Math.cos(yaw),0,-Math.sin(yaw)],s=this.b[O.factor];
    const at=sub(this.world(h.palm),this.spot(n.id)),u=dot(at,right),v=at[1];
    if(near&&Math.hypot(u,v)>.1*s)return {rim:true,a:Math.atan2(v,u)};
    const x=this.xr.space.vector(rotate(h.wrist.q,[1,0,0]));
    return {rim:false,a:Math.atan2(x[1],dot(x,right))};
  }
  carry(h,dt){
    const {g,xr,sim,b}=this,o=h.hold,c=sim.controls;
    switch(o.type){
      case 'tug':{
        const pulled=dot(sub(o.from,h.palm),h.aim.d),lift=h.velocity[1];
        if(pulled>.045||lift>.62&&o.t>.05||o.t>.62){
          if(o.n.kind===K.resource)this.lift(h,o.id,o.n);
          else this.uncover(h,o)
        }
        return;
      }
      case 'item':{
        const zone=this.zone(h);
        if(zone!==o.zone){o.zone=zone;if(zone)this.pulse(h,.3,24)}
        if(o.item===Item.seed&&zone==='mouth'){
          o.bite=(o.bite||0)+dt;
          if(o.bite>.16&&this.allowed('eat'))this.eat(h);
        }else o.bite=0;
        o.offer=this.offerTo(h,o.item);
        return;
      }
      case 'loose':{
        if(b[O.held]!==o.id){h.hold=null;return}
        const s=b[O.factor],palm=this.world(h.palm);
        const offset=o.offset??mul(h.aim.d,(o.n.half[0]+.1)/s);
        c[C.grip]=1;c.set(add(palm,rotate(xr.space.q,o.offset?offset:mul(offset,s))),C.handX);
        return;
      }
      case 'knob':{
        const now=this.angle(h,o.n,o.near);
        if(now.rim===o.last.rim){
          const step=-wrap(now.a-o.last.a)*o.n.amount/tau;
          if(Math.abs(step)<o.n.amount*.3)o.turned+=step*(now.rim?1:1.55);
        }
        o.last=now;
        if(has(b[O.cleared],b[O.zone])){h.hold=null;this.pulse(h,.9,160);return}
        if(Math.abs(o.turned)>.12||o.moved){o.moved=true;c[C.knob]=o.id+1;
          // The dial falls into its notches, so close is good enough.
          const at=o.value+o.turned;c[C.knobTo]=at-.11*Math.sin(tau*at)}
        const mark=phase(b,o.n);
        if(mark!==o.seen){o.seen=mark;this.pulse(h,.7,34);xr.lessons?.event('turn',o.id)}
        return;
      }
      case 'climb':{
        if(b[O.moving]>0){h.hold=null;this.lead=-1;return}
        if(this.lead!==h.side)return;
        // Keep the original handhold for collision tests. The resting hand
        // travelled with the body, so only its next pull should lift us.
        const palm=this.world(h.palm);
        if(o.resume){o.rest=palm;o.resume=false}
        const pull=sub(o.rest||o.anchor,palm);
        c[C.hang]=1;c.set(o.anchor,C.gripX);c.set(pull,C.pullX);
        c[C.posX]=c[C.posZ]=0;
        o.miss=o.t>.12&&!b[O.hang]?o.miss+1:0;
        if(o.miss>2){h.hold=null;this.lead=-1;this.pulse(h,.7,70)}
        return;
      }
      case 'pack':{
        const local=rotate(qy(-xr.torso),sub(h.palm,xr.head.p));
        if(local[2]<-.13){h.hold=null;this.pulse(h,.6,60);xr.bench.toggle()}
        return;
      }
      case 'camera':{
        const raised=h.palm[1]>this.chest().p[1]+.1;
        o.raised||=raised;
        const shot=h.input.press&A.BTN_TRIGGER&&o.t>.25;
        if(shot&&h.input.buttons&A.BTN_SQUEEZE)this.snap(h);
        return;
      }
      case 'plan':{
        const s=landing(sim,h.ray);
        if(g.placing<0){h.hold=null;return}
        if(s){c[C.grip]=1;c.set(s,C.targetX)}
        const roll=this.roll(h);
        if(o.roll===undefined)o.roll=roll;
        c[C.turn]=wrap(roll-o.roll)*-1.6+(o.extra||0);
        return;
      }
      case 'skip':if(o.t>.9){h.hold=null;this.pulse(h,.7,90);xr.lessons.end(false)}return;
      case 'step':xr.aiming=true;xr.ray=h.ray;xr.guide=h.side;return;
      case 'swivel':{
        const across=dot(sub(h.palm,o.from),rotate(qy(xr.torso),[1,0,0]));
        if(Math.abs(across)>.085){
          // Pulling the view to the left turns you to the right.
          xr.pivot(across>0?1:-1);o.from=h.palm;o.used=true;this.pulse(h,.35,30);
          xr.lessons?.event('pivot');
        }
        return;
      }
      case 'ring':xr.wrist.twist(h,o);return;
      case 'belt':case 'blueprint':case 'tray':xr.bench.drag(h,o,dt);return;
    }
  }
  roll(h){
    const x=rotate(h.wrist.q,[1,0,0]);
    const side=norm([h.aim.d[2],0,-h.aim.d[0]]);
    return Math.atan2(x[1],-dot(x,side));
  }
  // A person or animal the held thing could go to.
  offerTo(h,item){
    const hit=this.look(h),b=this.b;
    if(!hit)return null;
    const {n}=hit;
    if(n.kind===K.critter&&item===Item.seed&&!has(b[O.tamed],n.sub))return hit;
    if(n.kind===K.friend&&n.sub===item&&!has(b[O.errands],b[O.zone]))return hit;
    if(n.kind===K.control&&b[O.zone]===8&&phase(b,n)<.5&&(n.sub===1?Item.button:Item.string)===item)return hit;
    return null;
  }
  // A machine part comes loose into the hand, warm and humming.
  uncover(h,o){
    const had=has(this.b[O.cores],this.b[O.zone]),from=this.spot(o.id);
    h.hold=null;
    this.act(h,Act.use,o.id,0,o.id);this.pulse(h,.8,90);
    if(o.n.kind===K.core&&!had&&has(this.b[O.cores],this.b[O.zone]))this.start(h,'core',{id:o.n.sub,from,pose:'hold'});
  }
  bank(h){
    const o=h.hold;
    if(o.source!=='world')return true;
    const before=this.b[O.gathered];
    this.act(h,Act.stow,h.side);
    return this.b[O.gathered]>before;
  }
  eat(h){
    this.bank(h);h.hold=null;
    this.act(h,Act.eat);this.pulse(h,.9,120);
    this.g.audio.crunch?.();
    this.xr.lessons?.event('eat');
  }
  finish(h){
    const {g,xr,b}=this,o=h.hold;
    h.hold=null;
    switch(o.type){
      case 'tug':
        // A quick tap still works: the supply hops straight into the pack.
        if(o.n.kind===K.resource){
          if(xr.lessons?.wants('lift')){g.hud.message('Hold on, then pull your hand back.',2);return}
          h.hold=o;
          if(this.lift(h,o.id,o.n)){this.fling(h,h.hold.item,h.hold.from,'pack');this.bank(h);xr.lessons?.event('stow',o.n.sub)}
          h.hold=null;
        }else{this.uncover(h,o);h.hold=null}
        return;
      case 'item':{
        h.hold=o;
        const zone=this.zone(h),offer=this.offerTo(h,o.item);
        if(xr.bench.accept(h,o)){h.hold=null;return}
        if(offer){
          this.bank(h);h.hold=null;
          this.act(h,offer.n.kind===K.friend?Act.help:Act.use,offer.id,0,offer.id);
          this.fling(h,o.item,null,this.spot(offer.id));this.pulse(h,.7,80);
          xr.lessons?.event('offer',offer.n.kind);return;
        }
        if(zone==='pack'||zone==='chest'||o.source==='pouch'){
          this.bank(h);h.hold=null;this.pulse(h,.75,70);
          this.fling(h,o.item,null,'pack');
          if(o.source==='world')xr.lessons?.event('stow',o.item);
          return;
        }
        h.hold=null;
        this.act(h,Act.putBack,h.side);
        this.fling(h,o.item,null,o.from);
        xr.lessons?.event('dropped');
        return;
      }
      case 'loose':{
        if(b[O.held]!==o.id)return;
        const v=mul(xr.space.vector(h.velocity),b[O.factor]*1.7);
        this.sim.controls.set(v,C.pullX);
        this.act(h,Act.toss);this.pulse(h,.35,30);return;
      }
      case 'knob':
        this.sim.controls[C.knob]=0;
        if(o.t<TAP&&!o.moved){this.act(h,Act.use,o.id,0,o.id);xr.lessons?.event('turn',o.id)}
        this.pulse(h,.3,28);return;
      case 'climb':{
        const other=this.hands[1-h.side];
        if(this.lead!==h.side)return;
        this.lead=-1;
        if(other.hold?.type==='climb'){this.lead=other.side;other.hold.resume=true}
        return;
      }
      case 'camera':if(!o.shots&&o.raised)this.snap(h,o);return;
      case 'gear':
        this.fling(h,o.id,null,'pack','gear');this.pulse(h,.8,90);
        g.audio.play('craft',.3);xr.bench.collected(o.id);return;
      case 'core':this.fling(h,o.id,null,'pack','core');this.pulse(h,1,180);g.audio.ding?.();return;
      case 'plan':{
        if(g.placing<0)return;
        if(b[O.canPlace]){this.setAim(h);g.do('use');this.pulse(h,.9,120)}
        else{g.cancel();g.hud.message('No room there. Your kit is back in the pack.',2.6)}
        return;
      }
      case 'step':xr.aiming=false;xr.move(h.ray);return;
      case 'ring':xr.wrist.release(h,o);return;
      case 'belt':case 'blueprint':case 'tray':xr.bench.release(h,o);return;
    }
  }
  cancel(h){
    const o=h.hold;h.hold=null;
    if(!o)return;
    if(o.type==='item'&&o.source==='world')this.act(h,Act.putBack,h.side);
    if(o.type==='loose'&&this.b[O.held]>=0)this.act(h,Act.release);
    if(o.type==='plan')this.g.cancel();
    if(o.type==='step')this.xr.aiming=false;
    if(o.type==='climb')this.lead=-1;
    this.sim.controls[C.knob]=this.sim.controls[C.hang]=0;
  }
  snap(h,o=h.hold){
    o.shots=(o.shots||0)+1;
    this.setAim(h);this.g.act(Act.photo);this.pulse(h,.8,55);this.g.audio.play('click',.5);
    this.xr.flash=.12;this.xr.lessons?.event('photo');
  }
  // Poking and petting need no button at all.
  touch(h,dt){
    const {b,sim}=this,s=b[O.factor];
    const tip=this.world(h.tip),palm=this.world(h.palm);
    let now='';
    h.cool=Math.max(0,(h.cool||0)-dt);
    if(!h.grab&&this.allowed('poke'))for(const n of sim.level.nodes){
      if(n.kind!==K.control&&n.kind!==K.critter||!isVisible(b,n))continue;
      const p=sim.target(n.id),margin=n.kind===K.control?-.02*s:.09*s,at=n.kind===K.control?tip:palm;
      if([0,1,2].some(i=>Math.abs(at[i]-p[i])>n.half[i]+margin))continue;
      if(n.kind===K.control){
        if(n.amount===2&&b[O.zone]!==8&&b[O.zone]!==10&&!has(b[O.cleared],b[O.zone]))now='node'+n.id;
        if(now&&h.touching!==now){this.act(h,Act.use,n.id,0,n.id);this.pulse(h,.7,55)}
      }else{
        now='pet'+n.id;
        h.rub+=Math.min(length(h.velocity),1)*dt;
        if(h.rub>.13&&h.cool===0){
          h.cool=4.2;h.rub=0;
          this.act(h,Act.stroke,n.id,0,n.id);this.pulse(h,.35,220);
          this.xr.hearts(p,has(b[O.tamed],n.sub));this.g.audio.play('purr',.4,Array.from(p));
          this.xr.lessons?.event('pet',n.sub);
        }
      }
    }
    if(!now)h.rub=0;
    h.touching=now;
  }
  // --- things in the hand ------------------------------------------------
  fling(h,id,from,to,type='item'){
    // A short arc makes it clear where a released thing went.
    const slot=Slot.marks+(this.flights.length&&this.flights[0].slot===Slot.marks?1:0);
    this.flights=this.flights.filter(f=>f.slot!==slot);
    this.model(slot,type,id);
    this.flights.push({slot,t:0,type,from:from?this.xr.space.inverse(from):h.palm,to,q:h.wrist.q,s:type==='gear'?.15:carrySize});
  }
  fly(dt){
    const {xr,props}=this,s=xr.space.scale;
    for(const f of this.flights){
      f.t+=dt/.42;
      const pack=f.to==='pack',end=pack?add(xr.head.p,rotate(qy(xr.torso),[.12,-.2,.14])):xr.space.inverse(f.to);
      if(f.t>=1){props.hide(f.slot);f.done=true;continue}
      const t=smooth(clamp(f.t,0,1)),p=mix(f.from,end,t);
      p[1]+=.22*Math.sin(t*pi);
      props.set(f.slot,p,qmul(f.q,qy(t*4)),pack?f.s*(1-.75*t):f.s+(1/s-f.s)*t);
    }
    this.flights=this.flights.filter(f=>!f.done);
  }
  draw(dt){
    const {props,xr}=this,s=xr.space.scale;
    for(const h of this.hands){
      const slot=Slot.held+h.side,o=h.hold;
      if(h.on&&!o&&this.line===h.side){
        this.model(slot,'gear',Gear.hook);
        props.set(slot,add(h.palm,rotate(h.wrist.q,[0,-.03,-.04])),h.wrist.q,.2);continue;
      }
      if(!h.on||!o||!['item','gear','core','plan'].includes(o.type)){props.hide(slot);continue}
      const type=o.type==='item'?'item':o.type==='gear'||o.type==='core'?o.type:'build',id=o.item??o.id;
      this.model(slot,type,id);
      const rest=type==='item'?carrySize:.16;
      const at=h.input.joint?add(h.at,rotate(h.wrist.q,[0,-.03,-.012])):add(h.palm,rotate(h.wrist.q,[0,-.035,-.028]));
      const t=o.from?smooth(clamp(o.t/.24,0,1)):1;
      const start=o.from?xr.space.inverse(o.from):at,p=mix(start,at,t);
      if(o.from)p[1]+=.1*Math.sin(t*pi);
      const size=o.type==='plan'?rest*.55:rest;
      props.set(slot,p,qmul(h.wrist.q,qmul(qx(-.35),qy(h.side?-.5:.5))),t<1?1/s+(size-1/s)*t:size*(1+.03*Math.sin(o.t*3)));
    }
    const holder=this.hands.find(h=>h.hold?.type==='camera');
    props.model(Slot.camera,1,'camera',(k,at)=>k.bind(at(0),()=>camera(k)));
    if(holder){
      // Brackets frame the shot where the lens is pointing.
      const {p,q}=holder.aim,o=xr.overlay,at=v=>add(p,rotate(q,v)),hit=this.look(holder)?.n.kind===K.critter,c=hit?0x9dffb0:0xfff3cf;
      for(const x of [-1,1])for(const y of [-1,1]){
        const corner=at([x*.34,y*.24,-1.3]);
        o.line(corner,at([x*.25,y*.24,-1.3]),.007,c,1);o.line(corner,at([x*.34,y*.16,-1.3]),.007,c,1);
      }
    }
    if(holder)props.set(Slot.camera,add(holder.palm,rotate(holder.wrist.q,[0,-.01,-.035])),holder.aim.q,1);
    else if(xr.cameraReady&&this.allowed('camera')){const c=this.chest();props.set(Slot.camera,c.p,qmul(c.q,qx(-.5)),.8)}
    else props.hide(Slot.camera);
  }
  // Words for the small tag beside whatever a hand is about to do.
  tag(h){
    const {b,xr}=this,o=h.hold,grip=xr.tracked?'Pinch':'Squeeze';
    if(o){
      if(o.type==='item'){
        if(o.offer){
          const title=o.offer.n.kind===K.critter?species[o.offer.n.sub].nickname:o.offer.n.name;
          const text=xr.bench.trayPoint(h)?'Move clear of the tray to give':'Let go to give the '+items[o.item].toLowerCase();
          return {id:o.offer.id,title,text};
        }
        if(o.zone==='pack')return {view:h.side,title:items[o.item],text:'Let go to stow'};
        return null;
      }
      if(o.type==='core')return {at:h.palm,title:this.sim.room.core,text:'Over your shoulder to keep it safe'};
      if(o.type==='tug')return {id:o.id,title:o.n.name,text:'Now pull'};
      if(o.type==='knob')return {id:o.id,title:o.n.name,text:o.near?'Turn it like a wheel':'Twist your wrist'};
      if(o.type==='plan')return {point:true,title:b[O.canPlace]?'Let go to build':'No room here',text:b[O.canPlace]?'Twist your wrist to turn it':'Try a clearer spot'};
      if(o.type==='camera'){
        const hit=this.look(h);
        return hit?.n.kind===K.critter?{id:hit.id,title:species[hit.n.sub].nickname,text:'Let go to take the picture'}:null;
      }
      return null;
    }
    if(h.ledge)return {at:h.palm,title:'Handhold',text:grip+' and pull down'};
    const hit=h.hover;
    if(!hit)return null;
    const {n,near,id}=hit,z=b[O.zone];
    const row=text=>({id,title:n.name,text});
    switch(n.kind){
      case K.resource:return row(near?grip+' to pick up':grip+' and pull');
      case K.cache:return row(grip+' and pull · '+(searched(b,n)?'Refill':'New cache'));
      case K.checkpoint:return row(grip+(b[O.checkpoint]===n.id+1?' to rest':' to set checkpoint'));
      case K.core:case K.secret:return row(grip+' and pull');
      case K.loose:return row(grip+' to lift');
      case K.critter:{
        const s=species[n.sub],tame=has(b[O.tamed],n.sub);
        return {id,title:s.nickname,text:tame?isMount(n.sub)&&b[O.size]<=Size.insect?grip+' to climb on':'Stroke, or '+grip.toLowerCase()+' to call':'Hold out a seed'};
      }
      case K.control:
        if(has(b[O.cleared],z))return {id,title:n.name,text:'Repaired'};
        if(z===8||z===10)return row(phase(b,n)>.5?'Done':z===8?'Hold a '+(n.sub===1?'button':'string')+' here':grip+' to light');
        return row(n.amount>2?near?grip+' and turn':grip+' and twist':near?'Push it':grip+' to switch');
      case K.anchor:return row(grip+' to fire the grapple');
      case K.ride:{
        const route=rideRoute(b,n);
        return row(route.locked?route.detail:grip+' to board · '+route.detail);
      }
      case K.ladder:return row(grip+' to climb');
      case K.friend:return row(has(b[O.errands],z)?grip+' to say hello':'Needs '+chapters[z].favor.toLowerCase());
      case K.exit:return row(phase(b,n)>.5?grip+' to go through':'Locked');
      default:return row(grip+' to use');
    }
  }
}
