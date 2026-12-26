import { FAVOUR, favour, face, placeFace } from '../ui/neighbours.js';
import { icons, icon } from '../ui/icons.js';
import { thumb } from '../ui/thumb.js';
import { Out as O, Layout as L, Gear, Kind as K, Mode, Msg } from '../schema.js';
import { sizes, modes, chapters, has, structures } from '../content.js';
import { context, statusText, millimetres, task, signal, notice, isVisible, story, shortcut } from '../ui/guide.js';
import { project, clamp } from '../engine/view.js';

const $=id=>document.getElementById(id);
const put=(e,s)=>{if(e.textContent!==s)e.textContent=s};
const set=(e,s)=>{if(e._last!==s){e.innerHTML=s;e._last=s}};
const show=(e,value)=>{if(e.hidden===!!value)e.hidden=!value};
const template=(cmd,name,glyph,key='',art=null,on=false)=>
  '<button class="hud-button'+(on?' on':'')+'" data-do="'+cmd+'" aria-label="'+name+'" title="'+name+(key?' · '+key:'')+'">'+(art===null?icon(glyph,23):thumb('gear',art))+(key?'<kbd>'+key+'</kbd>':'')+'</button>';
const cues=[
  [Gear.hook,'grapple','Grapple','G'],[Gear.lamp,'lamp','Firefly lamp','L'],[Gear.rover,'rover','Cap rover','V']
];
const pictures={ [Msg.core]:'core',[Msg.got]:'item',[Msg.made]:'gear',[Msg.constructed]:'build',[Msg.removed]:'build',[Msg.image]:'animal',[Msg.fed]:'animal',[Msg.bond]:'animal' };
export class HUD {
  constructor(g){
    this.g=g;
    icons();
    this.layer=$('hud');
    this.target=$('target');
    this.targetLabel=this.target.querySelector('b');
    this.gauge=['health','food','stamina'].map($);
    this.resample=0;
    this.messageTime=0;this.radioTime=0;this.helpTime=0;this.frames=0;this.elapsed=0;
    this.actions='';this.pinned=-1;
    this.prefs();
  }
  prefs(){
    const {prefs}=this.g;
    set($('audio-icon'),icon(prefs.sound?'sound':'muted',20));
    show($('frame-rate'),prefs.showFPS);
    this.actions='';this.resample=0;
  }
  message(text,time=2.1,art=''){
    this.toast=text;this.messageTime=time;
    const e=$('toast');
    set(e,art+'<span></span>');
    put(e.lastElementChild,text);
    e.hidden=!text;
  }
  say(text,sender='Pip',seconds=0){
    this.radio=text;this.caller=sender;
    this.radioTime=seconds||Math.max(5,2+text.length*.048);
    this.face=face(sender);
    $('transmission').querySelector('.portrait').style.backgroundPosition=placeFace(this.face);
    put($('caller'),sender);
    put($('words'),text);
  }
  entry(resumed=false){
    const {sim}=this.g,b=sim.state;
    this.pinned=-1;
    this.actions='';this.resample=0;
    const post=shortcut(b,sim.room);
    if(resumed&&b[O.notice]===Msg.returning&&b[O.arg]===2)this.message(notice(sim),4);
    else if(post&&sim.room.side)this.say(signal(sim),post.reward);
    else if(!resumed||b[O.timer]<7)this.say(signal(sim),story(b)?[5,11].includes(sim.room.id)?'Nix':'Pip':modes[b[O.mode]].name);
    else if(post)this.message(post.reward+' · Postal shortcut in journal',4);
    else if(has(b[O.cleared],sim.room.id))this.message(sim.room.place+' · '+task(sim),4);
    else if(b[O.mode]===Mode.expedition)this.message(b[O.amount]+' / 3 caches found · Follow the compass',4);
    else this.message(sim.room.place+' · Welcome back');
    this.helpTime=b[O.timer]<35?18:0;
    this.hidden=false;
    this.layer.hidden=false;
    this.lastMission='';
    this.actions='';
  }
  notice(){
    const {sim}=this.g,b=sim.state,n=b[O.notice],r=sim.room;
    const type=pictures[n];
    if(n===Msg.scanned)this.pinned=b[O.arg];
    if(n===Msg.chat){this.messageTime=0;this.radioTime=0;return}
    if(n!==Msg.came&&!(n===Msg.move&&this.g.immersive?.direct))this.message(notice(sim),n===Msg.core?3.1:1.85,type?thumb(type,b[O.arg]):'');
    if(n===Msg.cache)this.pinned=-1;
    if(n===Msg.secret){
      this.say(r.secret,r.note);
      if(r.side)this.message(r.reward+' · '+(shortcut(b,r)?'Postal shortcut in journal':r.benefit),5.8);
    }
    if(n===Msg.core&&story(b))this.say(r.story,'Field journal');
    if(n===Msg.fixed)this.say(r.solved,[5,11].includes(sim.room.id)?'Nix':'Pip');
    if(n===Msg.give){this.pinned=-1;this.say(favour(sim).perk,r.friend)}
    if(n===Msg.core)this.pinned=-1;
    if(n===Msg.noSeed)this.say('Seeds glint like bits of honey on the ground. Collect one, then visit again to offer it to a creature.');
    this.resample=0;
  }
  toggle(){this.hidden=!this.hidden;this.layer.hidden=this.hidden}
  get guide(){return this.g.prefs.captions?this.g.audio.caption:''}
  muted(){this.radioTime=0;this.g.audio.dismiss()}
  actionsFor(){
    const g=this.g,b=g.sim.state,touch=g.input.touch;
    const key=[b[O.gear],b[O.lamp],b[O.riding],b[O.length]>0,touch,b[O.targetBuild],b[O.held]>=0,g.placing].join('/');
    if(key===this.actions)return;
    this.actions=key;
    let row='';
    for(const [id,cmd,name,label] of cues){
      if(!has(b[O.gear],id))continue;
      if(touch&&id===Gear.rover)continue;
      row+=template(cmd,name,null,label,id,id===Gear.lamp?b[O.lamp]:id===Gear.hook?b[O.length]:b[O.riding]===16);
    }
    if(b[O.targetBuild]>=0)row+=template('structure','Use structure','tent','Y');
    if(!touch)row+=template('map','World map','map','M');
    row+=template('photo','Take photograph','camera','P');
    row+=template('gear','Craft equipment','hammer','C');
    if(!touch)row+=template('help','Controls','info','H');
    set($('quick'),row);
  }
  compass(){
    const {sim,prefs,placing}=this.g,b=sim.state,i=b[O.target],n=sim.level.nodes[i];
    const a=this.target;
    const wanted=this.pinned===FAVOUR||this.pinned===i&&i>=0;
    if(!n||placing>=0||!prefs.guidance||!isVisible(b,n)||b[O.moving]>0||
      !wanted&&[Mode.creative,Mode.relax,Mode.engineering,Mode.survival].includes(b[O.mode])){
      a.hidden=true;return;
    }
    const p=sim.target(i);
    const w=innerWidth,h=innerHeight;
    const length=Math.hypot(p[0]-b[O.x],p[1]-b[O.y]-b[O.factor],p[2]-b[O.z]);
    if(length<1.3||(i===b[O.near]&&n.kind!==K.control)){
      a.hidden=true;return;
    }
    const [x,y,d]=project(sim.x.input,[p[0],p[1]+Math.max(.68,n.half[1]*1.51),p[2]],w,h);
    let px=x,py=y-22;
    const side=d<.05||x<41||x>w-41||y<48||y>h-70;
    if(side){
      const angle=d<.05?Math.atan2(p[1]<b[O.y]?1:-1,(x>w/2?-1:1)*8):Math.atan2(y-h/2,x-w/2);
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const r=Math.min((w/2-46)/Math.max(.0001,Math.abs(dx)),(h/2-82)/Math.max(.0001,Math.abs(dy)));
      px=w/2+dx*r;py=h/2+dy*r;
      a.style.setProperty('--angle',angle+'rad');
    }
    a.classList.toggle('side',side);
    a.style.transform='translate3d('+Math.round(px-42)+'px,'+Math.round(py-10)+'px,0)';
    show(this.targetLabel,length>4.1||side);
    put(this.targetLabel,millimetres(length));
    a.hidden=false;
  }
  prompt(){
    const g=this.g,{sim,prefs}=g,b=sim.state;
    const p=b[O.moving]>0?null:context(sim);
    const e=$('context');
    $('crosshair').classList.toggle('ready',!!p&&!p.disabled);
    show(e,!!p&&prefs.labels&&(!p.disabled||b[O.target]===b[O.near]));
    show($('other'),!!p?.alt);
    set($('other'),icon(b[O.held]>=0?'send':'rotate',23));
    if(!p)return;
    set(e,'<button data-do="use" '+(p.disabled?'disabled':'')+'>'+(p.disabled?'':g.input.touch?icon(p.glyph,20):'<kbd>E</kbd>')+
      '<span>'+p.text+(p.detail?'<small>'+p.detail+'</small>':'')+'</span></button>'+
      (p.alt?'<button data-do="other"><kbd>Z</kbd>'+p.alt+'</button>':''));
  }
  blueprint(){
    const {placing,sim,input}=this.g;
    const panel=$('construction');
    this.layer.classList.toggle('placing',placing>=0);
    show(panel,placing>=0);
    if(placing<0)return;
    const ok=sim.state[O.canPlace];
    set(panel,thumb('build',placing)+structures[placing].name+
      '<button class="round" data-do="turn" aria-label="Rotate"><i></i>'+icon('rotate',18)+'</button>'+
      '<button class="button primary" data-do="use" '+(ok?'':'disabled')+'>'+(ok?(input.touch?'Place':'Place · E'):'Blocked')+'</button>'+
      '<button class="round" data-do="cancel" aria-label="Cancel">'+icon('close',17)+'</button>');
  }
  info(){
    const g=this.g,{sim}=g,b=sim.state;
    if(this.pinned>=0&&this.pinned!==FAVOUR&&(!sim.level.nodes[this.pinned]||!isVisible(b,sim.level.nodes[this.pinned])))this.pinned=-1;
    put($('location'),story(b)?sim.room.place:modes[b[O.mode]].name);
    put($('progress'),statusText(b,sim.level));
    put($('mission'),task(sim,this.pinned));
    const progress=b[O.work];
    show($('task-meter'),progress>0&&progress<1);
    if(progress>0&&progress<1)$('task-meter').style.transform='scaleX('+progress+')';
    const size=sizes[b[O.size]];
    set($('height'),'<b>'+size.name+'</b>'+size.height);
    for(let i=0;i<3;i++)this.gauge[i].style.transform='scaleX('+clamp(b[O.hp+i]/100,0,1)+')';
    this.actionsFor();this.prompt();this.blueprint();
    const hints=g.input.touch?'Drag left to walk · Drag right to look':
      '<kbd>WASD</kbd> Move <kbd>Drag</kbd> Look <kbd>E</kbd> Use <kbd>Tab</kbd> Pack';
    set($('tips'),hints);
  }
  update(dt){
    const g=this.g,{sim,prefs}=g,b=sim.state;
    this.messageTime-=dt;this.helpTime-=dt;this.resample-=dt;
    if(!this.guide)this.radioTime-=dt;
    // A corrected aim can land long before the last warning times out.
    if(this.messageTime>0&&b[O.moving]&&[Msg.slip,Msg.blocked,Msg.unlandable].includes(b[O.notice])&&this.toast===notice(sim))this.messageTime=0;
    if(g.immersive)return;
    $('hurt').style.opacity=b[O.danger]*.75;
    $('blink').style.opacity=clamp(b[O.blink]*5,0,1);
    if(this.layer.hidden)return;
    show($('toast'),this.messageTime>0);
    show($('spoken'),this.guide);
    if(this.guide)put($('spoken').lastElementChild,this.guide);
    show($('transmission'),!this.guide&&prefs.captions&&this.radioTime>0&&(!g.input.touch||b[O.near]<0));
    show($('tips'),!this.guide&&this.helpTime>0&&prefs.labels&&b[O.distance]<14&&innerHeight>475);
    this.compass();
    if(this.resample<=0){this.resample=.075;this.info()}
    if(prefs.showFPS){
      this.frames++;this.elapsed+=dt;
      if(this.elapsed>.59){
        const {draws,triangles}=g.stage.renderer.stats;
        put($('frame-rate'),Math.round(this.frames/this.elapsed)+' fps · '+draws+' draws · '+Math.round(triangles/1000)+'k triangles');
        this.frames=this.elapsed=0;
      }
    }
  }
}
