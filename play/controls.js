import { Control as C, Act, Out as O, Gear } from '../schema.js';
import { clamp, aimAt, rotate, rot } from '../engine/view.js';
import { has } from '../content.js';

const $=id=>document.getElementById(id);
const bindings={
  KeyE:'use',KeyF:'use',KeyZ:'other',KeyP:'photo',KeyG:'grapple',KeyL:'lamp',KeyR:'recall',KeyV:'rover',
  KeyQ:'scale',KeyT:'teleport',KeyX:'eat',KeyJ:'journal',KeyH:'help',KeyC:'gear',KeyB:'build',
  KeyI:'items',KeyM:'map',KeyN:'wildlife',KeyY:'structure',Tab:'pack',Escape:'pause',Space:'jump',
  Backquote:'camera',KeyU:'minimal',BracketLeft:'turnBack',BracketRight:'turn'
};
const move=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','ShiftLeft','ShiftRight','KeyK','KeyO']);
const digit=/^Digit[1-5]$/;
function stick(v){
  return Math.abs(v)<.15?0:Math.sign(v)*Math.min(1,(Math.abs(v)-.15)/.85);
}
export class Controls {
  constructor(g){
    this.game=g;
    this.keys=new Set();
    this.pad=$('pad');this.knob=this.pad.firstElementChild;
    this.axis=[0,0];
    this.touches=new Map();
    this.padButtons=[];
    this.touchDetected=matchMedia('(pointer:coarse)').matches;
    this.pref();
    const canvas=g.canvas;
    window.addEventListener('blur',()=>this.clear());
    window.addEventListener('keydown',e=>this.key(e));
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
    document.addEventListener('pointerlockchange',()=>{
      this.locked=document.pointerLockElement===canvas;
      $('game').classList.toggle('full',this.locked);
      this.clear();
    });
    document.addEventListener('mousemove',e=>{
      if(this.locked&&g.active)this.turn(e.movementX,e.movementY);
    });
    const activate=()=>g.audio.activate();
    document.addEventListener('pointerdown',activate,{passive:true,capture:true});
    document.addEventListener('pointerup',activate,{passive:true,capture:true});
    document.addEventListener('keydown',activate,{passive:true,capture:true});
    for(const target of [canvas,this.pad,$('jump')]){
      target.oncontextmenu=e=>e.preventDefault();
      target.onpointerdown=e=>this.start(e,target);
      target.onpointermove=e=>this.drag(e);
      target.onpointerup=e=>this.end(e);
      target.onpointercancel=target.onlostpointercapture=e=>this.end(e,true);
    }
    canvas.ondblclick=e=>e.preventDefault();
    canvas.onwheel=e=>{
      if(g.placing>=0&&g.active){e.preventDefault();g.do(e.deltaY>0?'turn':'turnBack')}
    };
    $('hud').onclick=e=>{
      const b=e.target.closest('[data-do]');
      if(!b)return;
      g.do(b.dataset.do);
      if(g.active)canvas.focus({preventScroll:true});
    };
    $('gate').onclick=e=>{const b=e.target.closest('[data-do]');if(b)g.do(b.dataset.do)};
    $('curtain').onclick=()=>g.skip();
  }
  pref(){
    const opt=this.game.prefs.touch;
    this.touch=opt==='on'||(opt!=='off'&&this.touchDetected);
    $('hud').classList.toggle('touch',this.touch);
  }
  clear(){
    this.keys.clear();
    this.centre();
    this.touches.clear();
    this.jumping=false;this.pulling=false;
    const c=this.game.sim.controls;
    c[C.strafe]=c[C.forward]=c[C.run]=c[C.climb]=c[C.held]=c[C.grip]=c[C.glide]=0;
  }
  unlock(){
    this.clear();
    if(document.pointerLockElement)document.exitPointerLock?.();
  }
  async lock(){
    const canvas=this.game.canvas;
    try{
      if(!canvas.requestPointerLock)throw Error();
      await canvas.requestPointerLock();
    }catch{this.game.hud.message('Drag to look around')}
  }
  key(e){
    const g=this.game;
    if(e.metaKey||e.altKey||e.ctrlKey||g.immersive||g.busy)return;
    const key=e.code;
    if(g.intro){if(!e.repeat){e.preventDefault();g.skip()}return}
    if($('launcher').open)return;
    if(g.paused){
      if(key==='Escape'&&!e.repeat){e.preventDefault();g.menu.back()}
      else if(g.menu.isPack&&!e.repeat&&!e.target.matches('input,select,textarea')){
        const tab=bindings[key];
        if(['pack','journal','items','gear','build','wildlife','map','scale'].includes(tab)){
          if(key==='Tab'&&e.shiftKey)return;
          e.preventDefault();g.do(tab);
        }
      }
      return;
    }
    if(!g.active)return;
    if(e.target.closest('button')&&(key==='Enter'||key==='Space')&&e.target.matches(':focus-visible'))return;
    if(!move.has(key)&&!bindings[key]&&!digit.test(key))return;
    e.preventDefault();if(e.repeat)return;
    this.keys.add(key);
    if(digit.test(key)){g.shift(Number(key[5])-1);return}
    const cmd=bindings[key];
    if(cmd)g.do(cmd);
  }
  centre(){
    this.walking=null;this.axis=[0,0];this.knob.style.transform='';
    this.pad.style.left=this.pad.style.top=this.pad.style.bottom='';
  }
  start(e,target){
    const g=this.game;
    if(!g.active)return;
    e.preventDefault();
    g.canvas.focus({preventScroll:true});
    const touch=e.pointerType==='touch';
    if(touch&&!this.touchDetected){this.touchDetected=true;this.pref()}
    if(this.locked){
      if(e.button===0||e.button===2)g.do(e.button===2?'other':'use');
      return;
    }
    target.setPointerCapture(e.pointerId);
    let role='look';
    if(target===$('jump')){
      this.jumping=true;role='jump';g.do('jump');
    }else if(target===this.pad||(touch&&this.touch&&e.clientX<innerWidth*.43&&this.walking==null)){
      if(this.walking!==null&&this.walking!==undefined)return;
      role='walk';this.walking=e.pointerId;
      const r=this.pad.offsetWidth/2;
      this.pad.style.top=(e.clientY-r)+'px';this.pad.style.left=(e.clientX-r)+'px';this.pad.style.bottom='auto';
    }else if(e.button===2){
      if(has(g.sim.state[O.gear],Gear.magnet))this.pulling=true;
      role='alternate';
    }
    this.touches.set(e.pointerId,{role,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,distance:0,t:e.timeStamp,touch});
  }
  turn(dx,dy,touch=false){
    const {sim,prefs}=this.game;
    const k=(this.locked?.00275:(touch?2.94:2.24)/Math.max(360,innerHeight))*prefs.sensitivity;
    sim.yaw-=dx*k;
    sim.pitch=clamp(sim.pitch+(prefs.invert?1:-1)*dy*k,-1.55,1.55);
  }
  drag(e){
    const p=this.touches.get(e.pointerId);
    if(!p||!this.game.active)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.distance+=Math.hypot(dx,dy);p.x=e.clientX;p.y=e.clientY;
    if(p.role==='walk'){
      const x=p.x-p.ox,y=p.y-p.oy,r=this.pad.offsetWidth*.33;
      const scale=Math.max(1,Math.hypot(x,y)/r);
      this.axis=[x/r/scale,-y/r/scale];
      this.knob.style.transform='translate('+x/scale+'px,'+y/scale+'px)';
    }else if(p.role!=='jump'&&p.distance>3)this.turn(dx,dy,p.touch);
  }
  end(e,cancel=false){
    const p=this.touches.get(e.pointerId),g=this.game;
    if(!p)return;
    this.touches.delete(e.pointerId);
    if(p.role==='walk')this.centre();
    if(p.role==='jump')this.jumping=false;
    this.pulling=false;
    if(cancel||!g.active||p.role==='jump'||p.distance>9||e.timeStamp-p.t>395)return;
    if(p.role==='walk'&&e.currentTarget===this.pad)return;
    // A tap is also an aim gesture. Convert the touched pixel to a viewing ray,
    // then let Blood determine whether the object on it is in reach.
    if(g.placing<0){
      const {sim,canvas,prefs}=g;
      const {width,height}=canvas.getBoundingClientRect(),k=2*Math.tan(prefs.fov*Math.PI/360)/height;
      const direction=rotate(rot(sim.pitch,sim.yaw),[(p.x-width/2)*k,(height/2-p.y)*k,-1]);
      [sim.yaw,sim.pitch]=aimAt([0,0,0],direction);
      sim.tick(0);
    }
    g.do(p.role==='alternate'?'other':'use');
  }
  step(dt){
    const g=this.game,{sim,prefs}=g,c=sim.controls;
    const down=k=>+this.keys.has(k);
    let forward=down('KeyW')-down('KeyS')+down('ArrowUp')-down('ArrowDown')+this.axis[1];
    let side=down('KeyD')-down('KeyA')+this.axis[0];
    let turn=down('ArrowRight')-down('ArrowLeft'),tilt=down('KeyK')-down('KeyO');
    let run=down('ShiftLeft')||down('ShiftRight')||Math.hypot(...this.axis)>.975;
    let glide=down('Space')||this.jumping,pull=this.pulling;
    const pad=navigator.getGamepads?.()[0];
    if(pad&&pad.mapping==='standard'){
      side+=stick(pad.axes[0]);forward-=stick(pad.axes[1]);
      turn+=stick(pad.axes[2]);tilt+=stick(pad.axes[3]);
      const pressed=pad.buttons.map(b=>b.pressed);
      for(const [i,action] of Object.entries({0:'jump',1:'other',2:'use',3:'pack',4:'grapple',5:'photo',9:'pause',12:'scale',14:'turnBack',15:'turn'})){
        if(pressed[i]&&!this.padButtons[i])g.do(action);
      }
      run||=pressed[10];glide||=pressed[0];pull||=pressed[7];
      this.padButtons=pressed;
    }
    sim.yaw-=turn*dt*2.35*prefs.sensitivity;
    sim.pitch=clamp(sim.pitch+tilt*dt*(prefs.invert?1.86:-1.86)*prefs.sensitivity,-1.55,1.55);
    c[C.strafe]=clamp(side,-1,1);c[C.forward]=clamp(forward,-1,1);
    c[C.run]=Number(run);c[C.glide]=Number(glide);c[C.held]=Number(pull);
    c[C.grip]=c[C.climb]=0;
  }
}
