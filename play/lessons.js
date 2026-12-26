import { Act, Gear, Item, Kind as K, Layout as L, Msg, Out as O, Size, Species } from '../schema.js';
import { has, count } from '../content.js';
import { infinite, isVisible, story } from '../ui/guide.js';
import { learned, learn, forget } from '../engine/save.js';
import { add, sub, mul, norm, rotate, qmul, qx, qy, qz, clamp, pi, tau } from '../engine/view.js';
import { floorAt } from './space.js';
import { Gloves, poses } from './glove.js';
import { Slot } from './props.js';

const length=v=>Math.hypot(...v),flat=v=>Math.hypot(v[0],v[2]);
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const mix=(a,b,t)=>add(mul(a,1-t),mul(b,t));
// Key poses for the translucent hands: [time, position from the head, turn, grip].
const flatHand=(x=0,y=0,z=0)=>qmul(qy(y),qmul(qx(x),qz(z)));

// The first five minutes, one move at a time. A step names what it unlocks,
// what may be touched, how to show it and how to know that it happened.
// Nothing moves on until the player has done it with their own hands.
const steps=[
  {id:'wake',unlock:['poke'],pad:['','' ],
    text:['Psst! Sol! Down here. You’re six millimetres tall. Tap the key on my head so I know you’re real.','Psst! Sol! Down here. You’re six millimetres tall. Tap the key on my head so I know you’re real.'],
    demo:'tap'},
  {id:'fit',only:()=>[],pad:['',''],fit:true,
    text:['Let’s fit you in. Hold both arms straight out and squeeze both grips. Fine-tune it here.','Let’s fit you in. Hold both arms straight out and close both hands. Fine-tune it here.'],
    demo:'arms',until:e=>'fitted' in e},
  {id:'tug',unlock:['take'],only:t=>t.items(Item.seed),pad:['trigger','pinch'],wants:'lift',
    text:['You’re real! See those golden seeds? Point at them, squeeze, and pull your hand back.','You’re real! See those golden seeds? Point at them, pinch, and pull your hand back.'],
    demo:'tug',look:t=>t.near(Item.seed),until:e=>e.lift===Item.seed,skip:t=>!t.near(Item.seed)},
  {id:'eat',unlock:['eat'],only:()=>[],pad:['',''],text:['Good catch! Shrinking is hungry work. Bring the seed up to your mouth.','Good catch! Shrinking is hungry work. Bring the seed up to your mouth.'],
    demo:'eat',until:e=>'eat' in e,back:t=>!t.holding(Item.seed)&&'tug',skip:t=>!t.holding(Item.seed)},
  {id:'stow',only:t=>t.items(Item.leaf),pad:['trigger','pinch'],wants:'lift',
    text:['Now pull in that big leaf. Then reach over your shoulder and let go. That’s your pack.','Now pull in that big leaf. Then reach over your shoulder and let go. That’s your pack.'],
    demo:'stow',look:t=>t.near(Item.leaf),until:e=>e.stow===Item.leaf,skip:t=>!t.near(Item.leaf)&&!t.holding(Item.leaf)},
  {id:'walk',unlock:['move'],only:()=>[],pad:['stick/left','pinch'],spot:[-.55,0,14.75],
    text:['Quick hands! Now follow me. Push the left stick forward and walk to my light.','Quick hands! Now follow me. Pinch towards the ground, aim at my light and let go.'],
    demo:'step',until:(e,t)=>t.at([-.55,0,14.75],1.35)},
  {id:'turn',only:()=>[],pad:['turn/right','air'],text:['Have a look around. Flick the right stick to turn. Push it forward and let go to blink ahead.','Have a look around. Pinch up in the air and slide your hand sideways to turn.'],
    demo:'swivel',until:e=>'pivot' in e},
  {id:'gather',only:t=>[...t.items(Item.string),...t.items(Item.clip)],pad:['trigger','pinch'],
    text:['We’ll need a way over that river. Grab the string and the paper clip and stow them both.','We’ll need a way over that river. Grab the string and the paper clip and stow them both.'],
    look:t=>t.qty(Item.string)?t.near(Item.clip):t.near(Item.string),until:(e,t)=>t.qty(Item.string)>0&&t.qty(Item.clip)>0,skip:t=>t.gear(Gear.hook)},
  {id:'pack',unlock:['pack'],only:()=>[],pad:['squeeze','grab'],text:['Now the clever bit. Reach over your shoulder, grab hold and swing your pack out in front.','Now the clever bit. Reach over your shoulder, grab hold and swing your pack out in front.'],
    demo:'pack',until:(e,t)=>t.xr.bench.on,skip:t=>t.gear(Gear.hook)},
  {id:'craft',unlock:['cup'],only:()=>[],pad:['trigger','pinch'],back:t=>!t.xr.bench.on&&!t.gear(Gear.hook)&&'pack',
    text:['Your workshop! Pick the grapple from the belt. Then set the string and the clip on the round pad.','Your workshop! Pick the grapple from the belt. Then set the string and the clip on the round pad.'],
    until:(e,t)=>t.gear(Gear.hook),skip:t=>t.gear(Gear.hook)},
  {id:'collect',only:()=>[],pad:['trigger','pinch'],text:['A grapple! Go on, take it. Point at any brass ring and it will know what to do.','A grapple! Go on, take it. Point at any brass ring and it will know what to do.'],
    until:(e,t)=>'collected' in e||!t.xr.bench.on,skip:t=>!t.xr.bench.on||!t.xr.bench.result,after:t=>{t.xr.bench.toggle(false)}},
  {id:'river',only:()=>[],pad:['stick/left','pinch'],spot:[-1.46,0,9.62],pip:[-.47,0,9.03],text:['This way, to the sprinkler. Walk right up to it.','This way, to the sprinkler. Hop onto my light again.'],
    until:(e,t)=>t.at([-1.46,0,9.62],.5),skip:t=>t.solved()},
  {id:'valve',only:t=>t.controls(),pad:['squeeze','grab'],text:['Take hold of the red wheel and turn it like a steering wheel. Stop when the water hits the yellow paddle.','Take hold of the red wheel and turn it like a steering wheel. Stop when the water hits the yellow paddle.'],
    demo:'wheel',look:t=>t.place(t.controls()[0]),until:(e,t)=>t.solved(),back:t=>!t.at([-1.46,0,9.62],2.3)&&'river',skip:t=>t.solved()},
  {id:'watch',unlock:['wrist','dial'],only:()=>[],pad:['',''],text:['You did it! Now turn over your {off} wrist and read the dial. It always knows where we’re headed.','You did it! Now turn over your {off} wrist and read the dial. It always knows where we’re headed.'],
    demo:'watch',until:e=>'watch' in e},
  {id:'free',time:7,pad:['',''],text:['That’s everything. If it looks like you can grab it, you can. I’ll hop ahead. Climb on the leaf ferry!','That’s everything. If it looks like you can grab it, you can. I’ll hop ahead. Climb on the leaf ferry!']}
];
const unlockAll=['take','eat','pack','climb','camera','poke','move','cup','dial','wrist'];

// One-time notes, each shown the first time it is useful.
const tips=[
  ['ferry',t=>t.kind(K.ride,3.6)&&t.solved()&&!has(t.b[O.cores],t.b[O.zone]),'All aboard. Point at the raft and {grab}.'],
  ['anchor',t=>t.gear(Gear.hook)&&t.kind(K.anchor,13)&&!t.solved(),'See the brass ring up there? Point at it and {grab}. The grapple does the rest.'],
  ['friend',t=>t.kind(K.friend,3.4)&&!has(t.b[O.errands],t.b[O.zone]),'Somebody lives here! Take what they need from your pack and hold it out to them.'],
  ['feed',t=>t.critter(2.9)&&t.qty(Item.seed)>0,'Hold out a seed and see what happens. You can stroke it, too.'],
  ['core',t=>t.kind(K.core,3.4),'There it is, a piece of the engine! {Grab} and pull it towards you.'],
  ['scale',t=>count(t.b[O.cores])>=1,'Your dial woke up. Grab the brass rim on your {off} wrist and twist to change size.'],
  ['marble',t=>t.kind(K.loose,3.2)&&t.b[O.zone]<6,'You can lift that marble. Carry it, or throw it.'],
  ['climb',t=>t.b[O.zone]>0&&t.b[O.timer]>8&&t.ledge(),'You can climb almost anything. Grab the edge and pull yourself up, hand over hand.'],
  ['photo',t=>t.b[O.timer]>150&&t.critter(8),'Your camera hangs on your chest. Lift it, aim, and let go to take a picture.']
];

export class Lessons {
  constructor(xr){
    this.xr=xr;this.g=xr.g;this.step=-1;this.time=0;this.events={};this.clock=0;this.arrival=0;
    this.ghosts=new Gloves(xr.props,Slot.ghosts);this.tip=null;this.quiet=9;this.hint=0;
    this.known=learned();
  }
  get b(){return this.g.b}
  get sim(){return this.g.sim}
  get active(){return this.step>=0}
  get arriving(){return this.arrival>0}
  get now(){return steps[this.step]}
  // A brand-new story begins with the tour. Anyone else gets the short notes.
  begin(){
    const b=this.b;
    if(this.asked){this.asked=false;this.replay();return}
    const fresh=story(b)&&b[O.zone]===0&&!b[O.cores]&&!has(b[O.cleared],0)&&b[O.size]===Size.ant;
    this.xr.pip.on=false;
    if(fresh&&!this.known.tour)this.replay();
    else{this.step=-1;if(!infinite(b)||story(b))this.xr.pip.appear(this.xr.beside())}
  }
  // The tour lives in the garden, so walk back there before it starts over.
  restart(){
    this.asked=true;
    if(this.b[O.zone]!==0)this.g.act(Act.travel,0);
    else{this.g.act(Act.reset);this.xr.fresh=true}
  }
  replay(){
    this.arrival=ARRIVAL;this.stage=-1;this.step=0;this.time=0;this.events={};this.met=false;
    this.xr.pip.leave();this.xr.pip.say('');
  }
  end(done=true){
    this.step=-1;this.arrival=0;this.xr.grow=1;this.ghosts.hide(0);this.ghosts.hide(1);
    learn('tour');this.known.tour=true;this.quiet=12;
    this.xr.pip.say('');this.xr.pip.trail(null);this.xr.pip.stand=null;
    if(!done)this.g.hud.message('Tour skipped. Replay it from the wrist menu.',3.4);
    if(!this.xr.pip.on)this.xr.pip.appear(this.xr.beside());
  }
  locks(what){
    if(this.arrival>0)return true;
    if(!this.active)return false;
    if(!unlockAll.includes(what))return false;
    return !steps.slice(0,this.step+1).some(s=>s.unlock?.includes(what));
  }
  blocks(id){
    const only=this.active&&this.now.only;
    return !!only&&!only(this).includes(id);
  }
  wants(what){return this.active&&this.now.wants===what}
  event(name,value=true){this.events[name]=value;this.heard=true}
  // Questions that steps ask about the game.
  items(id){return this.sim.level.nodes.filter(n=>n.kind===K.resource&&n.sub===id&&isVisible(this.b,n)).map(n=>n.id)}
  controls(){return this.sim.level.nodes.filter(n=>n.kind===K.control).map(n=>n.id)}
  place(id){return id===undefined?null:Array.from(this.sim.target(id))}
  distance(p){const b=this.b;return Math.hypot(p[0]-b[O.x],p[2]-b[O.z])/b[O.factor]}
  near(id){
    const all=this.items(id).map(n=>this.place(n)).sort((a,c)=>this.distance(a)-this.distance(c));
    return all[0]&&this.distance(all[0])<4.2?all[0]:null;
  }
  holding(item){return this.xr.grasp.hands.some(h=>h.hold?.type==='item'&&h.hold.item===item)}
  qty(id){return this.b[L.inventory+id]}
  gear(id){return has(this.b[O.gear],id)}
  solved(){return has(this.b[O.cleared],this.b[O.zone])}
  at(p,r){return this.distance(p)<r&&!this.b[O.moving]}
  kind(k,r){return this.sim.level.nodes.some(n=>n.kind===k&&isVisible(this.b,n)&&this.distance(this.sim.target(n.id))<r)}
  critter(r){return this.sim.level.nodes.some(n=>n.kind===K.critter&&isVisible(this.b,n)&&n.sub<Species.mouse&&!has(this.b[O.tamed],n.sub)&&this.distance(this.sim.target(n.id))<r)}
  ledge(){
    const b=this.b,s=b[O.factor];
    return this.sim.level.nodes.some(n=>{
      if(n.kind!==K.solid)return false;
      const p=this.sim.target(n.id),top=p[1]+n.half[1]-b[O.y];
      return top>.8*s&&top<2.6*s&&Math.abs(p[0]-b[O.x])<n.half[0]+1.2*s&&Math.abs(p[2]-b[O.z])<n.half[2]+1.2*s;
    });
  }
  speak(text){
    const hands=this.xr.tracked,grab=hands?'pinch':'squeeze';
    if(!hands&&this.g.prefs.locomotion!=='smooth')text=text.replace('and walk to my light',', aim at my light and let go').replace('forward ,','forward,').replace('Walk over to my light','Blink onto my light').replace('Walk right up to it','Blink right up to it');
    return text.replaceAll('{off}',this.xr.primary?'left':'right').replaceAll('{grab}',grab).replaceAll('{Grab}',grab[0].toUpperCase()+grab.slice(1));
  }
  // Shrinking happens in three blinks: garden table, flowerpot, ant.
  arrive(dt){
    const {xr,g}=this;
    this.arrival=Math.max(0,this.arrival-dt);
    const stage=this.arrival>3.7?0:this.arrival>2.1?1:this.arrival>.75?2:3;
    if(stage!==this.stage){
      this.stage=stage;xr.grow=[10,4.6,2.1,1][stage];xr.fade=.2;xr.lastHead=null;
      g.audio.play('shift',.34);
      for(const side of [0,1])xr.input.pulse(side,.25+.15*stage,120);
    }
    xr.caption(['Scale fault','Shrinking…','Still shrinking…','Six millimetres'][stage]);
    if(!this.arrival){xr.grow=1;xr.fade=.16;this.greet()}
  }
  greet(){
    const {xr}=this,s=xr.space.scale;
    // A cotton reel brings the key to an easy height, seated or standing.
    const spot=add(xr.head.p,rotate(qy(xr.torso),[.03,0,-.7]));
    const p=xr.space.position(spot),ground=floorAt(this.sim,p[0],p[2],this.b[O.y]+.4);
    const y=Math.max(ground+.22*s,p[1]-(.34+.69)*s);
    xr.pip.appear([p[0],y,p[2]],{p:[p[0],ground,p[2]],h:y-ground,d:.42*s});
  }
  update(dt){
    const {xr,g}=this,{pip}=xr;
    this.clock+=dt;
    if(this.arrival>0){this.arrive(dt);this.events={};return}
    if(!this.active){this.notes(dt);this.events={};return}
    const step=this.now;
    if(!this.met){
      if(step.skip?.(this)){this.next();return}
      this.met=true;this.time=0;this.spoken=false;
      if(step.pip)pip.hop([step.pip[0],floorAt(this.sim,step.pip[0],step.pip[2],1),step.pip[2]]);
      else if(step.spot)pip.hop([step.spot[0]+.95,floorAt(this.sim,step.spot[0]+.95,step.spot[2]-.95,1),step.spot[2]-.95]);
      else if(step.id==='turn')pip.hop([1.55,0,15.7]);
      else if(step.id==='fit')pip.hop([-.75,0,16.9]);
      else if(step.id==='tug')pip.hop([.1,0,16.7]);
      else if(step.id==='gather')pip.hop([-.7,0,12.35]);
      else if(step.id==='craft')pip.hop([.9,0,13.6]);
      else if(step.id==='valve')pip.hop([.05,0,9.35]);
    }
    this.time+=dt;
    if(step.id==='wake')this.wake(dt);
    if(step.fit)this.fit(dt);
    if(step.until?.(this.events,this)||step.time&&this.time>step.time){step.after?.(this);this.next();this.events={};return}
    const back=step.back?.(this);
    if(back&&this.time>.6){this.step=steps.findIndex(s=>s.id===back);this.met=false;this.events={};return}
    this.events={};
    const target=step.look?.(this);
    pip.trail(step.spot||null);
    if(target&&step.id!=='valve')this.beacon(target);
    this.show(step.demo,dt,target);
  }
  wake(dt){
    const {xr}=this,{pip}=xr;
    const key=xr.space.inverse(pip.key);
    if(this.time>.5)for(const h of xr.grasp.hands){
      if(!h.on)continue;
      const near=Math.min(length(sub(h.tip,key)),length(sub(h.palm,key)));
      if(near<.105){pip.tap();xr.grasp.pulse(h,.9,90);this.next();return}
    }
    // Come closer if the key is out of reach.
    if(this.time>9&&this.time%6<dt&&pip.stand){
      const p=xr.space.position(add(xr.head.p,rotate(qy(xr.torso),[.02,0,-.5])));
      pip.p=[p[0],pip.p[1],p[2]];pip.stand.p=[p[0],pip.stand.p[1],p[2]];
    }
  }
  // Both arms out and both hands closed measures the player's own reach.
  fit(dt){
    const {xr,g}=this,hands=xr.grasp.hands;
    const out=hands.every(h=>h.on&&h.grab&&h.input.extent>.33&&h.hold?.type!=='press');
    this.span=out?(this.span||0)+dt:0;
    if(this.span<.35||this.measured)return;
    this.measured=true;
    const arm=(hands[0].input.extent+hands[1].input.extent)/2;
    g.prefs.arms=clamp(Math.round((1+Math.max(0,.6-arm)*2.4)*10)/10,1,2);
    g.settings();xr.calibrate();
    for(const h of hands)xr.grasp.pulse(h,.9,160);
    g.audio.ding?.();g.hud.message('Measured. That’s you, six millimetres tall.',2.6);
  }
  adjust(key){
    const [cmd,name]=key.split('/'),{g}=this;
    if(cmd==='fitted'){this.event('fitted');return}
    const [lo,hi,step]={height:[.9,2.3,.05],arms:[1,2,.1]}[name];
    g.prefs[name]=Number(clamp(g.prefs[name]+(cmd==='more'?step:-step),lo,hi).toFixed(2));
    g.settings();g.audio.play('click',.3);
  }
  next(){
    const {xr,g}=this;
    this.met=false;this.measured=false;this.time=0;this.ghosts.hide(0);this.ghosts.hide(1);xr.pip.trail(null);
    if(this.step>=0&&this.now.id!=='free'){g.audio.ding?.();xr.pip.squash=.8}
    this.step++;
    if(this.step>=steps.length)this.end();
  }
  notes(dt){
    const {xr,g}=this;
    this.quiet-=dt;
    if(this.tip){
      this.tip.time-=dt;
      if(this.tip.time<=0||this.tip.gone?.())this.tip=null;
      return;
    }
    if(this.quiet>0||g.hud.guide||g.hud.radioTime>0||xr.bench.on||!g.prefs.labels)return;
    for(const [id,when,text] of tips){
      if(this.known[id]||!when(this))continue;
      learn(id);this.known[id]=true;this.quiet=16;
      this.tip={text:this.speak(text),time:9};return;
    }
  }
  // What is on Pip's card right now.
  message(){
    const {g,xr}=this;
    if(this.arrival>0)return null;
    if(this.active){
      const s=this.now,hands=Number(xr.tracked);
      return {text:this.speak(s.text[hands]),step:[this.step+1,steps.length-1],pad:s.pad[hands],skip:s.id!=='free',fit:s.fit?[g.prefs.height.toFixed(2)+' m',g.prefs.arms.toFixed(1)+'×']:null};
    }
    if(g.hud.guide)return {text:g.hud.guide,sender:'Pip'};
    if(g.hud.radioTime>0&&g.prefs.captions)return {text:g.hud.radio,sender:g.hud.caller};
    return this.tip?{text:this.tip.text}:null;
  }
  beacon(target){
    const {xr}=this,p=xr.space.inverse(add(target,[0,.72+.05*Math.sin(this.clock*4),0]));
    xr.overlay.band(xr.space.inverse(add(target,[0,-.22,0])),[0,0,0,1],1.15+.05*Math.sin(this.clock*4),0xffc448,1);
    xr.overlay.ball(p,.05,0xffd25c,[0,0,0,1],1);
    xr.overlay.line(add(p,[0,-.045,0]),add(p,[0,-.12,0]),.014,0xffd25c,1);
  }
  // Translucent hands act out the move beside the player's own.
  show(name,dt,target){
    const {xr,ghosts}=this,{head}=xr;
    const wait=this.time-1.3,busy=xr.grasp.hands.some(h=>h.hold);
    if(!name||wait<0||busy&&name!=='wheel'||this.xr.bench.on){ghosts.hide(0);ghosts.hide(1);return}
    const main=xr.primary,off=1-main,m=main?1:-1,q=qy(xr.torso),cycle=(wait%3.4)/3.4;
    const at=v=>add(head.p,rotate(q,[v[0]*m,v[1],v[2]]));
    const hand=(side,p,turn,curl)=>ghosts.pose(side,{p,q:qmul(q,turn)},poses[curl],dt);
    const home=[.2,-.34,-.33],u=smooth(cycle/.38),v=smooth((cycle-.5)/.32);
    if(name==='tap'){
      const key=xr.space.inverse(xr.pip.key),dip=Math.max(0,Math.sin(this.time*3.4))**2;
      const s=main?1:-1,p=add(key,add(mul(rotate(q,[s*.03,.02,.155]),1),[0,.075+.075*(1-dip),0]));
      hand(main,p,flatHand(-.5,m*.12),'point');ghosts.hide(off);return;
    }
    if(name==='arms'){
      const t=smooth(cycle/.4),far=-.36-.22*t;
      for(const side of [0,1])hand(side,at([(side===main?1:-1)*.27,-.32+.05*t,far]),flatHand(0),cycle>.5?'fist':'open');
      return;
    }
    if(name==='tug'){
      const aim=target?norm(sub(xr.space.inverse(target),at(home))):[0,-.3,-1];
      const yaw=Math.atan2(-aim[0],-aim[2])-xr.torso,pitch=Math.asin(clamp(aim[1],-1,1));
      const reach=add(at([.17,-.3,-.44]),mul(aim,.09*u-.26*v));
      hand(main,reach,flatHand(pitch*.6,yaw,m*-.25),cycle<.4?'point':'pinch');ghosts.hide(off);return;
    }
    if(name==='eat'){
      const p=mix(at([.2,-.34,-.34]),at([.05,-.16,-.2]),smooth(cycle/.55));
      hand(main,p,flatHand(.35+.5*smooth(cycle/.55),m*.5,m*.5),'hold');ghosts.hide(off);return;
    }
    if(name==='stow'||name==='pack'){
      const t=name==='stow'?smooth(cycle/.6):1-smooth((cycle-.25)/.5);
      const low=at([.2,-.3,-.38]),high=at([.27,.02,-.06]);
      const p=mix(low,high,t);p[1]+=.07*Math.sin(t*pi);
      const back=t*2.1;
      hand(main,p,flatHand(back,m*.1,m*-.2),name==='stow'?cycle>.66?'open':'hold':cycle<.22||cycle>.8?'open':'fist');ghosts.hide(off);return;
    }
    if(name==='step'){
      const side=xr.tracked?main:off,sign=side?1:-1;
      hand(side,add(head.p,rotate(q,[sign*.2,-.34,-.4])),flatHand(xr.tracked?-.25:.1,0,sign*-.2),xr.tracked?cycle<.65?'pinch':'open':'rest');ghosts.hide(1-side);return;
    }
    if(name==='swivel'){
      const slide=.13*Math.sin(cycle*tau);
      if(xr.tracked)hand(main,at([.16+slide,-.16,-.42]),flatHand(.25,0,m*-.3),'pinch');
      else hand(main,at([.2,-.34,-.38]),flatHand(.1,slide*2,m*-.2),'rest');
      ghosts.hide(off);return;
    }
    if(name==='wheel'&&target){
      // Shown on the wheel itself, a third of a turn at a time.
      const n=this.sim.level.nodes[this.controls()[0]],w=xr.space.inverse(target),turn=-xr.space.yaw+(n.angle||0);
      const a=.95-1.9*smooth(cycle/.75),r=.56/1;
      const face=qy(turn),p=add(w,rotate(face,[Math.cos(a+.6)*r,Math.sin(a+.6)*r,.5]));
      if(busy){ghosts.hide(0);ghosts.hide(1);return}
      ghosts.pose(main,{p:add(p,rotate(face,[0,-.02,.1])),q:qmul(face,qmul(qz(a-.5),qx(.2)))},poses.wheel,dt);ghosts.hide(off);return;
    }
    if(name==='watch'){
      const side=off,sign=side?1:-1,t=smooth(cycle/.35);
      hand(side,add(head.p,rotate(q,mix([sign*.2,-.36,-.36],[sign*.1,-.17,-.4],t))),flatHand(.35*t,sign*1.15*t*1,sign*-.15*t),'rest');ghosts.hide(main);return;
    }
    ghosts.hide(0);ghosts.hide(1);
  }
}
const ARRIVAL=5.4;
export const forgetTour=()=>forget('tour');
