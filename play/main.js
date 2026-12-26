import { supportedModes } from '../bxr/xr/session.js';
import { Stage } from '../engine/stage.js';
import { preferences, startup, saveToDisk, updatePreferences, photo } from '../engine/save.js';
import { Mode, Msg, Act, Control as C, Out as O, Size, Gear, ModeFlag as F } from '../schema.js';
import { chapters, rooms, modes, has, sizes } from '../content.js';
import { aimAt, flatView, clamp } from '../engine/view.js';
import { actionFor, story, unlockText } from '../ui/guide.js';
import { FAVOUR, favour } from '../ui/neighbours.js';
import { launch } from '../ui/launch.js';
import { HUD } from './hud.js';
import { Controls } from './controls.js';
import { Soundscape } from './sound.js';
import { Pack } from './pack.js';
import { screenLanding } from './space.js';

const $=id=>document.getElementById(id);
const introTime=3.8;
const prefersStill=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(pointer:coarse)').matches;
function loading(zone,mode,resuming=false){
  const r=rooms[zone];
  const e=$('loading');
  e.hidden=false;
  e.classList.remove('finished');
  e.querySelector('.load-art').style.backgroundImage='url(../art/'+r.art+'.webp)';
  $('arrival').textContent=modes[mode].name+'  /  '+r.name;
  $('destination').textContent=r.place;
  $('load-message').textContent=resuming?'Finding your last trail…':mode===Mode.story||mode===Mode.coop?r.intro:modes[mode].description;
  const bar=$('load-track').firstElementChild;
  bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';
}
function reveal(){
  $('loading').classList.add('finished');
  setTimeout(()=>{if($('loading').classList.contains('finished'))$('loading').hidden=true},490);
}
function failure(e){
  console.error('Shrunk stopped',e);
  $('loading').hidden=false;$('loading').classList.remove('finished');
  $('arrival').textContent='Shrunk';
  $('destination').textContent='Signal lost';
  $('load-message').textContent=e.message||'Could not load the next area. Your last save is still on this device.';
  $('load-track').hidden=true;$('recovery').hidden=false;
}
class Adventure {
  constructor(stage,prefs){
    this.stage=stage;this.sim=stage.sim;this.canvas=stage.canvas;
    this.prefs=prefs;this.audio=new Soundscape(prefs);
    this.busy=true;this.paused=false;this.intro=0;this.placing=-1;
    this.immersive=null;this.xrSupport={vr:false,ar:false};
    this.hud=new HUD(this);this.input=new Controls(this);this.menu=new Pack(this);
    this.dirty=true;this.last=0;this.frames=0;this.measure=0;this.elapsedSave=0;
    this.pixelRatio=mobile?1.22:1.37;this.lod=1;this.lastEnd=0;
    this.stage.restored=()=>{this.dirty=true;this.last=0};
    this.loop=this.loop.bind(this);
    this.settings(false);
    this.lifeCycle();
  }
  get paused(){return this._paused}
  set paused(value){
    this._paused=value;
    this.syncAudio();
    // A direct handoff happens on the trail. On a thank-you card, the
    // receipt belongs to the return to play, never the paused dialogue.
    if(!value&&this.receipt!==undefined){
      if(!this.audio.muted&&this.b[O.notify]===this.receipt&&this.b[O.notice]===Msg.give)this.audio.notice(this.sim);
      this.receipt=undefined;
    }
  }
  syncAudio(){
    // A headset can own focus while its browser tab is hidden.
    const away=this.immersive?this.immersive.xr?.visible===false:document.hidden||this.blurred;
    this.audio.volume(!!(this.busy||this.paused||this.entering||away));
  }
  get active(){return !this.paused&&!this.busy&&!this.intro&&(!document.hidden||!!this.immersive)}
  get b(){return this.sim.state}
  async start({mode,zone,seed,save}){
    await this.sim.start(mode,seed,save,zone);
    if(mode===Mode.coop){
      const {Partner}=await import('./partner.js');
      this.partner=new Partner(this);
    }
    await this.warm();
    this.audio.welcome=!save&&story(this.b)&&!this.b[O.zone];
    this.lastEnd=this.b[O.end]===F.end?0:this.b[O.end];
    this.hud.entry(!!save);
    if(!this.b[O.intro]&&story(this.b)&&!prefersStill.matches){
      this.intro=introTime;
      $('curtain').hidden=false;
      $('curtain').innerHTML='<span class="small-label">Parallax Engine &nbsp; / &nbsp; Test 06</span><h2>Scale fault</h2><button class="button glass compact">Skip intro</button>';
      this.hud.layer.hidden=true;
    }else if(!this.b[O.intro])this.act(Act.store);
    this.lastSize=this.b[O.size];
    if(this.lastSize===Size.human)this.sim.pitch=-1.48;
    reveal();
    requestAnimationFrame(this.loop);
    this.findXR();
  }
  async warm(){
    this.lastNotice=this.b[O.notify];this.revision=this.b[O.saved]-1;
    this.settings(false);
    this.sim.tick(.0001);
    await this.stage.warm();
    this.busy=false;this.dirty=true;this.last=0;
    this.syncAudio();
  }
  lifeCycle(){
    const persist=()=>this.save(true);
    window.addEventListener('pagehide',e=>{
      persist();
      if(e.persisted)this.audio.volume(true);
      else this.audio.dispose();
    });
    window.addEventListener('pageshow',()=>this.syncAudio());
    window.addEventListener('blur',()=>{this.blurred=true;this.syncAudio()});
    window.addEventListener('focus',()=>{this.blurred=false;this.syncAudio()});
    window.addEventListener('online',()=>{this.audio.retry.clear();this.syncAudio()});
    window.addEventListener('resize',()=>{this.dirty=true;this.resize()});
    prefersStill.addEventListener('change',()=>{
      if(this.immersive)return;
      if(prefersStill.matches)this.skip();
      this.settings(false);
    });
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&!this.immersive){
        this.input.clear();
        if(this.active||(!this.busy&&!this.intro&&!this.paused))this.open('pause');
        persist();
      }else{this.last=0;this.dirty=true}
      this.syncAudio();
    });
    navigator.xr?.addEventListener('devicechange',()=>this.findXR());
    this.canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();
      if(this.active&&!this.immersive)this.open('pause');
      this.hud.message('Graphics interrupted. Restoring the scene…',5);
    });
  }
  async findXR(){
    const support=await supportedModes().catch(()=>({vr:false,ar:false}));
    this.xrSupport=support;
    for(const type of ['vr','ar'])document.querySelector('#hud [data-do="'+type+'"]').hidden=!support[type];
    if(support.vr||support.ar)this.xrModule=import('./xr.js');
    this.greet();
  }
  // In a headset's own browser, VR is the front door and the screen is the
  // side entrance. Desktop players see the usual button in the corner.
  async greet(){
    const {vr,ar}=this.xrSupport,gate=$('gate');
    if(!vr||this.greeted||this.immersive)return;
    let headset=/OculusBrowser|Quest|Pico|Wolvic|Android XR/i.test(navigator.userAgent);
    try{headset||=(await navigator.userAgentData?.getHighEntropyValues(['formFactors']))?.formFactors?.includes('XR')}catch{}
    if(!headset||this.immersive||this.entering)return;
    this.greeted=true;this.skip();this.paused=true;
    gate.querySelector('[data-do="ar"]').hidden=!ar;
    gate.hidden=false;gate.querySelector('[data-do="vr"]').focus();
  }
  openGate(){if(!$('gate').hidden){$('gate').hidden=true;this.paused=false;this.dirty=true}}
  async enter(type){
    if(this.busy||this.immersive||this.entering)return;
    this.entering=true;this.syncAudio();this.openGate();
    this.input.unlock();
    this.audio.activate();
    try{
      if(this.paused)this.menu.close();
      this.skip();
      const {Headset}=await(this.xrModule??import('./xr.js'));
      this.immersive=new Headset(this,type);
      await this.immersive.enter();
    }catch(e){
      this.immersive=null;this.dirty=true;
      this.hud.message(e.message||'Could not start the headset session',6);
      console.warn('WebXR',e.message);
    }finally{this.entering=false;this.syncAudio()}
  }
  backToScreen(){
    this.immersive=null;this.last=0;this.dirty=true;this.paused=false;
    this.hud.layer.hidden=false;this.hud.hidden=false;
    this.input.clear();this.settings(false);
    this.sim.controls[C.xr]=0;
    this.sim.pitch=this.b[O.size]===Size.human?-1.42:-.084;
    this.sim.yaw=this.b[O.yaw];
    this.hud.message('Back on screen');
  }
  settings(store=true){
    const opts=this.prefs,c=this.sim.controls;
    if(store)updatePreferences(opts);
    const preset={low:[.73,.63],balanced:[1,.87],high:[1.68,1.27]}[opts.quality];
    if(preset)[this.pixelRatio,this.lod]=preset;
    c[C.comfort]=Number(this.immersive?{free:0,gentle:1,blink:2}[opts.travel]??1:!opts.smoothFlat||prefersStill.matches);
    c[C.reach]=opts.reach;c[C.quality]=this.lod;
    c[C.safe]=Number(opts.assistance&&![Mode.survival,Mode.escape,Mode.daily].includes(this.b[O.mode]));
    c[C.arachno]=Number(!opts.spiders);
    this.syncAudio();
    this.input.pref();this.hud.prefs();
    this.dirty=true;this.resize();
  }
  resize(){
    if(this.immersive)return;
    const dpr=Math.min(devicePixelRatio,this.pixelRatio,(this.prefs.quality==='high'?3100:2150)/Math.max(innerWidth,innerHeight));
    this.stage.resize(innerWidth,innerHeight,dpr);
  }
  adapt(dt){
    if(this.prefs.quality!=='auto'||dt>.18)return;
    this.measure+=dt;this.frames++;
    if(this.measure<2.7)return;
    const fps=this.frames/this.measure;
    this.measure=0;this.frames=0;
    const scale=clamp(this.pixelRatio*(fps<38?.82:fps>57?1.06:1),.63,mobile?1.37:1.57);
    const quality=clamp(this.lod+(fps<38?-.11:fps>57?.06:0),.58,1.17);
    this.lod=quality;this.sim.controls[C.quality]=quality;
    if(Math.abs(scale-this.pixelRatio)>.02){this.pixelRatio=scale;this.resize()}
  }
  skip(){
    if(!this.intro)return;
    this.intro=0;$('curtain').hidden=true;
    this.hud.layer.hidden=false;
    this.act(Act.store);
    this.hud.entry();
    this.last=0;
  }
  introFrame(dt){
    const s=this.sim,b=this.b;
    this.intro-=dt;
    if(this.intro<=0){this.intro=.001;this.skip();return}
    const t=clamp(1-this.intro/introTime,0,1);
    const ease=1-t*t*t*(10-15*t+6*t*t);
    const h=1.6+ease*17;
    const z=b[O.z]+ease*3.43;
    const pitch=s.pitch*(1-ease)-.89*ease;
    s.tick(dt);
    flatView(s.x.input,b[O.x]-ease*1.8,h,z,s.yaw,pitch,this.canvas.width/this.canvas.height,this.prefs.fov+ease*8);
    s.frame(dt);this.stage.draw();
    $('curtain').querySelector('h2').textContent=t<.36?'Scale fault':t<.7?'Shrinking…':'Six millimetres';
  }
  save(force=false){
    if(this.busy||this.intro||!this.sim.room||this.b[O.nextZone]>=0)return;
    if(!force&&(this.elapsedSave<.58||this.elapsedSave<7.5&&this.b[O.saved]===this.revision))return;
    if(this.partner?.guest)return;
    if(!saveToDisk(this.sim.save())&&!this.warned){
      this.warned=true;this.hud.message('Storage full · Export your save from Pause',8);
    }
    this.elapsedSave=0;this.revision=this.b[O.saved];
  }
async travel(zone){
    if(this.busy)return;
    this.busy=true;this.syncAudio();this.input.clear();this.cancel();
    if(this.paused&&!this.immersive)this.menu.close();
    if(!this.immersive)loading(zone,this.b[O.mode]);
    try{
      const oldSize=this.b[O.size];
      const arriving=this.sim.load(zone);
      await Promise.all([arriving,new Promise(resolve=>setTimeout(resolve,prefersStill.matches?100:790))]);
      await this.warm();
      this.hud.entry();
      this.partner?.arrive();
      this.immersive?.arrive();
      this.lastSize=this.b[O.size];
      if(oldSize===Size.human)this.sim.pitch=-.05;
      this.save(true);
      reveal();
    }catch(e){failure(e)}
  }
  open(name){
    if(this.busy)return;
    if(this.immersive){this.immersive.open(name);return}
    this.input.unlock();this.menu.open(name);
  }
  changeMode(){
    this.save(true);
    this.menu.close();this.paused=true;
    launch($('launcher'),this.b[O.mode],this.b[O.zone],()=>{
      this.settings(false);this.open('pause');
    },this.prefs);
  }
  act(action,arg=-1,other=0){
    if(this.busy||!action)return;
    if(action===Act.pin)this.hud.pinned=arg;
    this.sim.command(action,arg,other);
    this.sim.tick(0,!this.immersive);
    this.dirty=true;
    this.observe();
  }
  startBuild(id){
    this.placing=id;
    this.sim.preview(id);
    this.sim.tick(0,!this.immersive);
    this.hud.resample=0;
  }
  cancel(){
    if(this.placing<0)return;
    this.placing=-1;this.sim.preview();
    this.hud.resample=0;
  }
  shift(id){
    if(!has(this.b[O.unlocked],id)){this.hud.message(unlockText[id]);return}
    this.cancel();this.act(Act.shift,id);
  }
  teleport(){
    this.sim.controls.set(screenLanding(this.sim),C.targetX);
    this.act(Act.teleport);
  }
  do(cmd){
    if(this.intro){this.skip();return}
    if(this.busy)return;
    const c=this.sim.controls,b=this.b;
    if(cmd==='cancel'||cmd==='pause'&&this.placing>=0&&!this.paused){this.cancel();return}
    if(this.placing>=0){
      if(cmd==='use'){
        const before=b[O.built];this.act(Act.build,this.placing,c[C.turn]);
        if(this.b[O.built]>before)this.cancel();
        return;
      }
      if(['other','turn','turnBack','recall'].includes(cmd)){
        c[C.turn]+=(cmd==='turnBack'?1:-1)*Math.PI/12;this.hud.resample=0;return;
      }
    }
    if(['gear','items','build','scale','journal','map','help','pause','wildlife','settings','link','pack'].includes(cmd)){
      if(this.paused&&!this.immersive&&(cmd==='pack'||this.menu.page===cmd)){this.menu.close();return}
      this.cancel();this.open(cmd==='pack'?this.menu.last:cmd);return;
    }
    switch(cmd){
      case 'use':case 'other':this.act(...actionFor(this.sim,cmd==='other'));break;
      case 'jump':if(b[O.riding]<0)this.act(Act.jump);break;
      case 'grapple':this.act(Act.aimHook);break;
      case 'photo':this.act(Act.photo);break;
      case 'rover':this.act(Act.ride);break;
      case 'lamp':this.act(Act.grow);break;
      case 'eat':this.act(Act.eat);break;
      case 'structure':this.act(Act.rideRail);break;
      case 'recall':this.act(Act.recall);break;
      case 'camera':if(this.input.locked)this.input.unlock();else this.input.lock();break;
      case 'minimal':this.hud.toggle();break;
      case 'silence':this.hud.muted();break;
      case 'sound':
        this.prefs.sound=!this.prefs.sound;
        this.audio.activate();this.settings();this.audio.play('click');break;
      case 'teleport':this.teleport();break;
      case 'vr':case 'ar':this.enter(cmd);break;
      case 'flat':this.openGate();break;
    }
  }
  observe(){
    const b=this.b;
    if(b[O.nextZone]>=0){this.travel(b[O.nextZone]);return}
    if(b[O.notify]!==this.lastNotice){
      this.lastNotice=b[O.notify];
      this.hud.notice();
      if(this.paused&&b[O.notice]===Msg.give)this.receipt=b[O.notify];
      else this.audio.notice(this.sim);
      if(b[O.notice]===Msg.image)this.shot=b[O.arg];
      if(b[O.notice]===Msg.book)this.open('gear');
      if(b[O.notice]===Msg.chat){
        // In VR a neighbour simply says it, face to face.
        if(this.immersive?.direct){
          const f=favour(this.sim),done=f.done;
          if(!done)this.hud.pinned=FAVOUR,this.sim.command(Act.pin,FAVOUR);
          this.hud.say(done?f.memory:f.body,this.sim.room.friend,done?9:14);
        }else this.open('contact');
      }
      if(b[O.notice]===Msg.ready&&this.lastEnd===b[O.end])this.open(b[O.end]===F.end?'ending':'result');
      if([Msg.move,Msg.jumper,Msg.installed,Msg.weight].includes(b[O.notice]))this.partner?.sync();
      if(this.paused&&b[O.notice]!==Msg.chat)this.menu.note?.(this.hud.toast);
    }
    if(b[O.size]!==this.lastSize){
      if(!this.immersive){
        if(b[O.size]===Size.human)this.sim.pitch=-1.48;
        else if(this.lastSize===Size.human)this.sim.pitch=-.19;
      }
      this.lastSize=b[O.size];
    }
    const end=b[O.end];
    if(end!==this.lastEnd&&end>=F.success){
      this.lastEnd=end;this.save(true);
      this.open(end===F.end?'ending':'result');
    }
  }
  // Called on the same frame as rendering so preserveDrawingBuffer can stay off.
  photograph(){
    if(this.shot===undefined||this.busy)return;
    const id=this.shot;this.shot=undefined;
    const out=document.createElement('canvas');
    out.width=Math.min(1600,this.canvas.width);
    out.height=Math.round(out.width*this.canvas.height/this.canvas.width);
    out.getContext('2d').drawImage(this.canvas,0,0,out.width,out.height);
    out.toBlob(blob=>{
      if(blob)photo(id,blob).catch(()=>this.hud.message('Sighting recorded · Photo storage unavailable'));
    },'image/jpeg',.94);
  }
  advance(dt){
    if(this.busy)return;
    this.sim.tick(dt,!this.immersive);
    this.observe();
    this.partner?.step(dt);
    this.elapsedSave+=dt;
    this.save();
  }
  loop(now){
    requestAnimationFrame(this.loop);
    const gap=this.last?(now-this.last)/1000:.016;
    this.last=now;
    if(this.busy||this.immersive||document.hidden||this.stage.renderer.lost)return;
    try{
      const dt=clamp(gap,0,.067);
      if(this.intro){this.introFrame(dt);return}
      if(this.active){
        this.input.step(dt);
        this.advance(dt);
        this.adapt(gap);
      }else if(!this.dirty&&this.shot===undefined)return;
      if(this.busy)return;
      this.sim.flat(this.canvas.width/this.canvas.height,this.paused?0:dt,this.prefs.fov);
      this.stage.draw();
      this.photograph();
      this.audio.frame(this.sim,this.paused?0:dt);
      this.hud.update(this.paused?0:dt);
      this.dirty=false;
    }catch(e){
      this.busy=true;this.syncAudio();failure(e);
    }
  }
}
async function start(){
  const config=startup(),opts=preferences();
  const zone=config.save?.[O.zone]??(config.mode===Mode.daily?config.seed%chapters.length:config.zone);
  loading(zone,config.mode,!!config.save);
  const stage=await Stage.create($('viewport'),{alpha:true,shadows:mobile?1024:1536});
  const game=new Adventure(stage,opts);
  await game.start(config);
  return game;
}
export const journey=start().catch(failure);
