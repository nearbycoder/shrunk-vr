import * as A from '../bxr/abi.js';
import { FAVOUR, favour } from '../ui/neighbours.js';
import { Mode, Act, Gear, Item, Out as O, Layout as L, Species, ModeFlag as F, Kind as K } from '../schema.js';
import { gear, structures, sizes, rooms, items, modes, species, endings, has, count } from '../content.js';
import { task, context, statusText, recipe, toolAction, notice, signal, unlockText, infinite, shortcut } from '../ui/guide.js';
import { paths } from '../ui/icons.js';
import { optionList, settingLabel } from './options.js';
import { clamp } from '../engine/view.js';

const cream='#fff8e4',gold='#ffd367',fog='#becdc2',green='#12251d',tile='#20392e',dim='#849b8d',red='#e73e2e';
export const font='Manrope,sans-serif',condensed='"Barlow Condensed",sans-serif',mono='"IBM Plex Mono",monospace';
const groupNames={contact:'Neighbours',home:'Field pack',gear:'Craft',build:'Build',items:'Supplies',scale:'Scale dial',map:'Map',journal:'Journal',settings:'Comfort',help:'Controls',wildlife:'Wildlife',ending:'A choice',result:'Journey'};
const nav=[
  ['gear','hammer'],['build','tent'],['items','pack'],['scale','ruler'],['map','map'],
  ['journal','book'],['wildlife','bug'],['settings','gear'],['help','info']
];
const ss=[
  ['Fit',['height','arms','reach','primary','dwell']],
  ['Movement',['locomotion','pace','snap','travel','vignette']],
  ['Game',['spiders','assistance','guidance','labels','captions','quality','showFPS']],
  ['Audio',['sound','voice','music','effects','volume']]
];
const cached=new Map();
export class Ink {
  constructor(w,h){
    this.canvas=document.createElement('canvas');
    this.canvas.width=w;this.canvas.height=h;
    this.ctx=this.canvas.getContext('2d');this.targets=[];
  }
  start(){
    this.targets.length=0;
    const {ctx:c,canvas}=this,w=canvas.width,h=canvas.height;
    c.clearRect(0,0,w,h);c.textBaseline='middle';
    const background=c.createLinearGradient(0,0,w,h);
    background.addColorStop(0,'#1a352afc');background.addColorStop(1,'#091813fb');
    this.box(2,2,w-4,h-4,background,31,'#ccd99483');
  }
  box(x,y,w,h,color,r=15,border=null){
    const c=this.ctx;
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
    if(border){c.strokeStyle=border;c.lineWidth=2.3;c.stroke()}
  }
  text(content,x,y,size=28,color=cream,weight=750,face=font,align='left',width=1500){
    const c=this.ctx;
    c.font=weight+' '+size+'px '+face;c.fillStyle=color;c.textAlign=align;
    c.fillText(String(content),x,y,width);
  }
  prose(content,x,y,width,rows=4,size=28,col=fog){
    const c=this.ctx;
    c.font='650 '+size+'px '+font;
    const lines=[];let line='';
    for(const word of String(content||'').split(' ')){
      if(line&&c.measureText(line+' '+word).width>width){
        lines.push(line);line='';
      }
      line+=(line?' ':'')+word;
    }
    if(line)lines.push(line);
    lines.slice(0,rows).forEach((line,i)=>this.text(line+(i===rows-1&&lines.length>rows?'…':''),x,y+size*1.32*i,size,col,650,font,'left',width));
  }
  icon(key,x,y,size=36,col=gold){
    if(!cached.has(key))cached.set(key,new Path2D(paths[key]||paths.star));
    const c=this.ctx;
    c.save();c.translate(x-size/2,y-size/2);c.scale(size/24,size/24);
    c.lineWidth=1.9;c.lineCap='round';c.lineJoin='round';c.strokeStyle=c.fillStyle=col;
    if(['heart','play','spark','pause'].includes(key))c.fill(cached.get(key),'evenodd');else c.stroke(cached.get(key));
    c.restore();
  }
  art(type,id,x,y,d){
    const img=this.images[type];if(!img?.naturalWidth)return;
    const photo=type==='portraits',n=photo?3:4,cell=img.naturalWidth/n,c=this.ctx,trim=photo?5:0;
    if(photo){
      c.save();c.beginPath();c.arc(x,y,d/2,0,Math.PI*2);c.clip();
    }
    c.drawImage(img,id%n*cell+trim,Math.floor(id/n)*cell+trim,cell-2*trim,cell-2*trim,x-d/2,y-d/2,d,d);
    if(photo){c.restore();c.strokeStyle='#ffde967a';c.lineWidth=3;c.stroke()}
  }
  area(key,x,y,w,h){
    if(key)this.targets.push({key,x,y,w,h});
    return key===this.hover;
  }
  choice(key,x,y,w,h,text,glyph='',active=false,size=28){
    const hover=this.area(key,x,y,w,h);
    const on=!!key,color=active?green:on?cream:dim;
    this.box(x,y,w,h,active?gold:hover?'#385944':tile,14,hover?cream:'#d2f0c723');
    if(glyph)this.icon(glyph,text?x+35:x+w/2,y+h/2,Math.min(h*.52,35),on?active?green:gold:dim);
    if(text)this.text(text,text&&glyph?x+66:x+w/2,y+h/2,size,color,800,font,glyph?'left':'center',w-(glyph?85:28));
  }
  hit(point){
    if(!point)return '';
    const x=point.u*this.canvas.width,y=point.v*this.canvas.height;
    return this.targets.find(t=>x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h)?.key||'';
  }
}

export class Slate {
  constructor(xr){
    this.xr=xr;this.g=xr.g;
    this.panel=new Ink(1312,916);
    this.strip=new Ink(1160,194);
    this.page='';this.selection={gear:0,build:0,items:Item.seed,scale:1,wildlife:0,settings:0};
    this.cache='';this.images={};
    for(const name of ['item','gear','animal','build','core','portraits']){
      const img=this.images[name]=new Image();
      img.onload=()=>this.dirty=true;
      img.src='../art/'+name+'.webp';
    }
    this.panel.images=this.strip.images=this.images;
    this.dirty=true;this.note='';this.hint=false;
    document.fonts.ready.then(()=>this.dirty=true);
  }
  get big(){return !!this.page}
  get view(){return this.big?this.panel:this.strip}
  open(page='home'){
    this.page=page==='pause'?'home':page;
    this.xr.slatePose=null;
    this.dirty=true;this.note='';this.hint=false;
    this.g.paused=this.big;
    if(page==='scale')this.selection.scale=this.g.b[O.size];
    if(page==='wildlife'&&!this.g.prefs.spiders&&this.selection.wildlife===Species.spider)this.selection.wildlife=0;
    if(this.big)this.g.save(true);
    this.g.input.clear();
  }
  close(){this.open('')}
  back(){this.page&&this.page!=='home'?this.open('home'):this.big?this.close():this.open()}
  paint(hover=''){
    const {g,xr}=this,sim=g.sim,b=sim.state,v=this.view;
    const info=xr.aiming||xr.teleport?xr.landingHint:g.placing>=0?structures[g.placing].name+(b[O.canPlace]?' · Confirm':' · Blocked'):
      xr.placing?'Aim at a surface, then select':g.prefs.labels?context(sim,true)?.text||'':'';
    const headline=g.busy?'Travelling…':g.hud.guide?'Pip · '+g.hud.guide:g.hud.messageTime>0?g.hud.toast:
      g.hud.radioTime>0&&g.prefs.captions?g.hud.radio:task(sim,g.hud.pinned);
    const stats=[Math.ceil(b[O.hp]),Math.ceil(b[O.food]),sizes[b[O.size]].height,g.prefs.showFPS?Math.round(xr.quality.fps):0].join('/');
    const key=Number(!!xr.offer)+':'+Number(!!xr.looking)+':'+this.page+';'+hover+';'+info+';'+headline+';'+stats+';'+statusText(b,sim.level)+';'+b[O.saved]+';'+g.placing;
    if(this.cache===key&&!this.dirty&&!xr.renderer.overlayWanted)return;
    this.cache=key;this.dirty=false;v.hover=hover;v.start();
    if(!this.big){
      const radio=headline===g.hud.radio;
      if(xr.offer){
        v.choice('enableAim',28,23,275,60,'Enable aim','target',true,25);
        v.prose('No hand detected. Look at Enable aim to select with your head.',324,38,410,2,21,cream);
      }else{
        if(radio)v.art('portraits',g.hud.face,64,56,77);
        const width=xr.looking&&!xr.ar?560:723;
        v.prose(headline,radio?119:30,38,radio?width-89:width,2,radio?24:26,cream);
        if(xr.looking&&!xr.ar){
          v.choice('pivotLeft',598,24,68,62,'','left');
          v.choice('pivotRight',678,24,68,62,'','right');
        }
      }
      v.text(info||sim.room.place,31,116,31,gold,800,font,'left',720);
      v.icon('heart',40,163,21,'#ff6b59');v.text(Math.ceil(b[O.hp]),62,163,22);
      v.icon('seed',138,163,22);v.text(Math.ceil(b[O.food]),158,163,22);
      v.text(sizes[b[O.size]].height+'   /   '+statusText(b,sim.level),243,163,22,fog,500,mono);
      if(g.prefs.showFPS)v.text(xr.quality.fps.toFixed(0)+' FPS',690,163,20,fog,500,mono,'right');
      const placing=g.placing>=0;
      v.choice(placing?'cancel':'home',771,26,175,66,placing?'Cancel':'Pack',placing?'close':'pack',false,24);
      v.choice(placing?'turn':xr.ar?'moveTable':'teleport',957,26,174,66,placing?'Turn':xr.ar?'Move':'Blink',placing?'rotate':'target',xr.teleport,24);
      v.choice(placing?'use':'photo',771,103,175,66,placing?'Place':'Photo',placing?'hammer':'camera',placing,24);
      v.choice('other',957,103,174,66,b[O.held]>=0?'Throw':'Alt','rotate',false,24);
      xr.renderer.setTexture(A.TEX_CARDS,v.canvas);return;
    }
    if(this.page!=='home')v.choice('home',32,25,88,73,'','left');
    else v.icon('compass',70,62,52);
    v.text(groupNames[this.page]?.toUpperCase(),144,62,48,cream,700,condensed);
    if(xr.offer)v.choice('enableAim',834,25,314,73,'Enable aim','target',true,27);
    else v.text(sim.room.place,1120,61,25,gold,700,font,'right',428);
    v.choice('close',1190,25,88,73,'','close');
    v.box(33,122,1246,2,'#a5b19d40',1);
    this.content(v);
    if(this.note){
      v.box(89,797,1134,85,cream,22);
      v.text(this.note,656,840,30,green,800,font,'center',1050);

    }
    xr.renderer.setTexture(A.TEX_OVERLAY,v.canvas);
  }
  content(v){
    const {xr,g,page}=this,{sim}=g,b=g.b,r=sim.room,id=this.selection[page];
    const recall=sim.level.nodes.some(n=>n.kind===K.loose);
    const action=recall?['recall','rotate',r.id===6?'Reset seeds':'Recall marble']:['track','compass','Track objective'];
    if(page==='home'&&xr.direct){
      v.text(task(sim,g.hud.pinned),42,176,31,cream,700,font,'left',1200);
      [['map','map','Map'],['journal','book','Journal'],['wildlife','bug','Wildlife'],['settings','gear','Comfort'],['help','info','How to play'],['lessons','leaf','Replay the tour'],
        ['camp','radio','Back to camp'],['recenter','target','Re-centre'],action].forEach(([name,glyph,label],i)=>
        v.choice(name,42+i%3*414,226+Math.floor(i/3)*158,395,140,label,glyph,false,34));
      v.choice('close',42,712,809,112,'Keep playing','arrow',true,36);
      v.choice('exit',870,712,395,112,'Leave VR','arrowBack',false,34);
      v.text('Press with a fingertip, or point and select. Your tools are in the pack on your back.',44,868,27,fog);return;
    }
    if(page==='home'){
      v.text(task(sim,g.hud.pinned),42,175,30,cream,700,font,'left',1200);
      nav.forEach(([name,glyph],i)=>v.choice(name,42+i%3*414,222+Math.floor(i/3)*115,395,99,groupNames[name],glyph,false,32));
      v.choice('camp',42,590,283,84,'Camp','radio');
      v.choice('recenter',342,590,290,84,'Re-centre','target');
      v.choice(action[0],649,590,328,84,action[2],action[1]);
      v.choice('exit',994,590,272,84,'Exit XR','arrowBack');
      if(xr.ar){
        v.choice('moveTable',42,699,325,83,'Move table','hand');
        v.choice('smaller',384,699,177,83,'Smaller');
        v.choice('larger',578,699,177,83,'Larger');
        v.choice('island',772,699,494,83,xr.island?'Show the whole world':'Creatures on my desk','bug',xr.island);
      }else{
        v.choice('grapple',42,698,284,84,b[O.length]?'Release':'Grapple','hook');
        v.choice('jump',342,698,290,84,'Jump','jump');
        v.choice('structure',649,698,328,84,'Use structure','tent');
        v.choice('eat',994,698,272,84,'Eat seed','seed');
      }
      v.text(xr.looking?'Look at a button until the ring fills. Look away to repeat.':
        'Select with a trigger or pinch. Use your other hand to toggle the pack.',44,848,26,fog);return;
    }
    if(['gear','items','build','wildlife'].includes(page)){this.grid(v,id);return}
    if(page==='scale'){
      sizes.forEach((s,i)=>v.choice('pick/'+i,44,164+i*110,526,92,s.name+'    '+s.height,has(b[O.unlocked],i)?'ruler':'lock',i===id));
      v.art('gear',Gear.dial,932,320,287);
      const size=sizes[id],ok=has(b[O.unlocked],id);
      v.text(size.name,632,520,44,cream,700,condensed);
      v.prose(ok?size.description:unlockText[id],632,585,560,4);
      v.choice(ok?'shift':'',632,762,586,86,ok?'Change size':'Locked','scale',ok);
      return;
    }
    if(page==='map'){
      rooms.forEach((room,i)=>{
        const seen=has(b[O.visited],i),post=room.side&&shortcut(b,room);
        const x=42+i%2*621,y=152+Math.floor(i/2)*91;
        v.choice(seen?'visit/'+i:'',x,y,post?430:602,77,seen||!room.side?room.name:'Hidden passage',seen?has(b[room.side?O.secrets:O.cores],i)?'spark':'arrow':'lock',i===r.id);
        if(post)v.choice('shortcut/'+post.parent,x+442,y,160,77,'Hatch','map');
      });
      v.text('Choose a room for its entrance. Hatch takes you to its post tunnel on the main trail.',52,718,26,fog,650,font,'left',1180);
      v.choice('camp',48,765,566,90,'Return to camp','radio');
      v.choice('track',635,765,575,90,'Track objective','compass');return;
    }
    if(page==='contact'){
      const f=favour(sim);if(!f)return;
      v.art('portraits',r.id,250,389,366);
      v.text(r.friend,250,629,71,cream,700,condensed,'center',395);
      v.text(f.trade,250,699,28,gold,700,font,'center',390);
      v.prose('“'+(this.hint?f.memory:f.body)+'”',483,206,775,5,32,cream);
      if(f.done)v.icon('check',536,490,65);
      else v.art('item',f.item,536,490,110);
      v.text(f.done?'Favour complete':r.favor,610,476,31,gold,800,font,'left',606);
      v.text(f.done?'Thank you, Sol.':(f.free?'Unlimited':f.qty+' / '+f.need)+' in your pack',610,523,25,fog);
      v.text(f.keepsake,485,613,32,gold,800);
      v.prose(f.perk,485,667,765,2,26,cream);
      v.choice('hint',57,776,533,88,this.hint?'Back to the request':'Tell me about this place','book');
      v.choice(f.done?'close':f.ready?'give/'+f.id:'pin/'+FAVOUR,612,776,626,88,f.action,f.done?'arrow':f.ready?'heart':'target',true);return;
    }
    if(page==='journal'){
      v.text(task(sim,g.hud.pinned),49,190,40,gold,700,condensed);
      v.prose(this.hint?r.hint:signal(sim),49,263,1195,5,33,cream);
      const part=has(b[O.cores],r.id);
      if(part)v.art('core',r.id,1137,490,216);
      v.prose(has(b[O.secrets],r.id)?r.secret:part?r.story:r.intro,49,464,part?921:1196,4);
      if(r.side){
        const read=has(b[O.secrets],r.id);
        v.text(read?r.reward+' · '+r.benefit:r.puzzle,58,657,29,gold,700,font,'left',1190);
        v.choice('hint',49,747,519,94,this.hint?'Read message':'Puzzle hint','puzzle',true);
        if(shortcut(b,r))v.choice('shortcut/'+r.parent,594,747,565,94,'Hatch · '+rooms[r.parent].place,'map',true);
        else v.choice('visit/'+r.parent,594,747,565,94,'Return to the main trail','map');
        return;
      }
      v.art('portraits',r.id,95,666,86);
      v.text(r.friend+'   /   '+(has(b[O.errands],r.id)?'Favour complete':r.favor),166,666,27,gold,700,font,'left',750);
      v.choice('pin/'+FAVOUR,940,628,290,74,'Track','target');
      v.choice('hint',49,747,519,94,this.hint?'Read message':'Puzzle hint','puzzle',true);
      const post=shortcut(b,r);
      if(post)v.choice('shortcut/'+r.id,594,747,565,94,'Hatch · '+post.place,'map');
      else v.choice(action[0],594,747,565,94,action[2],action[1]);
      return;
    }
    if(page==='settings'){this.preferences(v);return}
    if(page==='help'){
      const guide=xr.looking?[
        'Rest the ring on an object or button to select it. Look away before you repeat the same action.',
        xr.ar?'Look toward a clear surface to set down the model. Move repositions it. Change its size in the pack.':
          'Use the arrow buttons to turn. Choose Blink, then look steadily at a clear place to move.',
        'Open Pack for the scale dial, journal and tools. Use Alt to turn a knob backward or throw a held object.',
        'Choose Build for a preview. Turn rotates it. Look at a clear location to place your structure.'
      ]:xr.ar?[
        'Select a horizontal surface. If there is no detected surface, a floating tray appears in front of you.',
        'Point at a pickup, dial or creature and select it. Hold a grip to lift and move a marble.',
        'Use Build to preview construction. Point at the board and select to place it. Use the other grip to rotate it.',
        'In the pack, move or resize the table. Creatures on my desk hides the terrain.'
      ]:[
        xr.tracked?'Pinch towards the ground, aim the arc and let go to move. Pinch in the air and slide your hand sideways to turn.':
          (xr.g.prefs.locomotion==='smooth'?'Walk with the left stick. ':'Push the left stick, aim the arc and let go to move. ')+'Flick the right stick to turn, or push it forward to blink. A jumps, glides and hops off a ride.',
        (xr.tracked?'Pinch':'Squeeze')+' to take hold of anything: pull in supplies, turn wheels, throw marbles, and climb ledges hand over hand.',
        'Reach over your shoulder for your pack. Set supplies on the round pad to make things. Let go of a supply over your shoulder to stow it.',
        'Eat a seed by bringing it to your mouth. Hold one out to a creature. Turn over your '+(xr.primary?'left':'right')+' wrist for directions and the scale dial.'
      ];
      guide.forEach((line,i)=>{v.text('0'+(i+1),55,194+i*143,36,gold,700,condensed);v.prose(line,139,194+i*143,1075,3,29,cream)});
      v.choice('settings',49,759,550,86,'Comfort settings','gear');
      v.choice('recenter',639,759,579,86,'Calibrate seated height','target',true);return;
    }
    if(page==='ending'){
      const enough=count(b[O.secrets])>=3;
      v.prose('Nix puts her hand on the switch. “One charge. It can take you home or keep our town lit. I wish we could do both.”',62,209,1130,4,36);
      ['Go home','Stay in the borough',enough?'Open a door both ways':'Find three field notes to keep both worlds'].forEach((name,i)=>
        v.choice(i!==2||enough?'end/'+(F.restore+i):'',61,431+i*132,1170,106,name,['home','leaf',enough?'spark':'lock'][i],false,32));
      return;
    }
    if(page==='result'){
      const [label,copy]=endings[b[O.end]-F.restore]??[b[O.end]===F.expired?'Challenge over':'Challenge complete',modes[b[O.mode]].goal];
      v.text(label,58,245,60,gold,700,condensed,'left',1170);
      v.prose(copy,58,368,1100,5,34,cream);
      v.choice('close',55,702,549,105,'Keep exploring','compass',true);
      v.choice('exit',636,702,550,105,'Exit XR','arrowBack');
    }
  }
  grid(v,id){
    const {g,page}=this,b=g.b;
    const animal=page==='wildlife',supply=page==='items',build=page==='build';
    const type=animal?'animal':supply?'item':page;
    const all=animal?species:supply?items.map((name,id)=>({name,id})):build?structures:gear;
    const focus=all[id];
    const free=infinite(b);
    const list=all.filter(x=>!animal||g.prefs.spiders||x.id!==Species.spider);
    list.forEach((spec,i)=>{
      const x=36+(i%4)*188,y=147+Math.floor(i/4)*181;
      const selected=id===spec.id,key='pick/'+spec.id;
      const hover=v.area(key,x,y,174,167);
      v.box(x,y,174,167,selected?'#394932':hover?'#395844':tile,16,selected?gold:hover?cream:'#b4d4c53e');
      v.art(type,spec.id,x+87,y+67,126);
      v.text(spec.name,x+87,y+140,22,selected?gold:cream,750,font,'center',158);
      if(supply)v.text(free?'∞':b[L.inventory+spec.id],x+152,y+24,24,gold,800,font,'right');
      if(animal&&has(b[O.photos],spec.id))v.icon('camera',x+149,y+26,26);
      if(!animal&&!supply&&!build&&has(b[O.gear],spec.id))v.icon('check',x+150,y+23,22,'#aff7b0');
    });
    const x=811,w=457;
    v.art(type,id,1034,265,222);
    v.text(animal?focus.nickname:focus.name,x,421,42,gold,700,condensed,'left',w);
    if(animal){
      v.prose(focus.description,x,484,w,5);
      v.text(has(b[O.tamed],id)?'Friend':has(b[O.seen],id)?'Spotted':'Not seen',x,685,29,cream);
      v.choice('photo',x,751,w,87,'Take a photo','camera',true);
    }else if(supply){
      v.text((free?'Unlimited':b[L.inventory+id]+' in pack'),x,483,30);
      v.prose('Collect supplies in the world and combine them in Craft or Build.',x,544,w,4);
      if(id===Item.seed)v.choice('eat',x,681,w,76,'Eat a seed','seed');
      v.choice(has(b[O.gear],Gear.drone)?'probe':'',x,771,w,75,'Find with drone','target');
    }else{
      const {rank,bill,ready,reason,maxed}=recipe(b,focus);
      const use=build?null:toolAction(id,b);
      v.prose(focus.description,x,474,w,4,24);
      if(!maxed){
        bill.forEach((item,i)=>{
          v.text(item.name,x,606+i*41,23,fog);
          v.text((free?'∞':item.qty)+' / '+item.need,x+w-6,606+i*41,23,item.ready?'#b9efbb':'#ff907c',750,font,'right');
        });
        v.choice(ready?'make':'',x,727,w,72,reason,build?'tent':'hammer',ready,24);
      }else v.text('Equipped   /   Rank '+rank,x,661,26,cream);
      if(use)v.choice('tool',x,813,w,72,use[0],'hand',false,25);
      else if(build&&b[O.targetBuild]>=0)v.choice('recycle',x,813,w,72,'Recycle nearby','rotate',false,25);
      else if(ready&&!build&&!xr.looking)v.text('Or bring both grips together',x,849,23,gold,700,font,'left',w);
    }
  }
  preferences(v){
    const {g}=this,id=this.selection.settings;
    ss.forEach(([label],i)=>v.choice('pick/'+i,40+i*308,145,292,76,label,'',i===id,27));
    const controls=ss[id][1];
    controls.forEach((key,i)=>{
      const entry=optionList.find(e=>e[0]===key);
      const val=g.prefs[key],y=241+i*87;
      const lock=key==='assistance'&&[Mode.daily,Mode.survival,Mode.escape].includes(g.b[O.mode]);
      v.text(entry[1],58,y+36,28,lock?dim:cream);
      if(entry[3]){
        v.choice('less/'+key,730,y,100,75,'','minus');
        v.text(settingLabel(key,val),987,y+38,28,gold,800,font,'center',261);
        v.choice('more/'+key,1140,y,100,75,'','plus');
      }else v.choice(lock?'':'more/'+key,810,y,430,74,lock?'Unavailable':val?'On':'Off','',val&&!lock);
    });
    if(id===0)v.choice('recenter',42,720,1198,96,'Sit or stand comfortably, then press here to re-centre','target',true,30);
  }
  inform(text){
    this.note=text;this.dirty=true;
    clearTimeout(this.noteTimer);
    this.noteTimer=setTimeout(()=>{this.note='';this.dirty=true},2300);
  }
  handle(key){
    if(!key)return;
    const {g,xr}=this,{page}=this;
    const split=key.split('/'),cmd=split[0],param=split[1],arg=Number(param),id=this.selection[page];
    this.note='';this.dirty=true;
    xr.input.pulse(xr.primary,.28,32);
    g.audio.play('click',.29);
    if(Object.hasOwn(groupNames,cmd)){this.open(cmd);return}
    if(cmd==='enableAim'){
      g.prefs.dwell=true;g.settings();g.hud.message('Look steadily to select. Look away to repeat.',5);return;
    }
    if(cmd==='pivotLeft'||cmd==='pivotRight'){
      xr.turn+=(cmd==='pivotLeft'?1:-1)*(g.prefs.snap||30)*Math.PI/180;xr.fade=.13;return;
    }
    if(cmd==='pick'){this.selection[page]=arg;return}
    if(cmd==='hint'){this.hint=!this.hint;return}
    if(cmd==='more'||cmd==='less'){
      const meta=optionList.find(x=>x[0]===param)[3];
      const value=g.prefs[param],dir=cmd==='less'?-1:1;
      if(!meta)g.prefs[param]=!value;
      else if(Array.isArray(meta))g.prefs[param]=meta[(meta.indexOf(value)+dir+meta.length)%meta.length];
      else g.prefs[param]=Number(clamp(value+meta.step*dir,meta.min,meta.max).toFixed(2));
      if(param==='sound')g.audio.activate();
      g.settings();xr.configure();
      return;
    }
    if(cmd==='give'){g.act(Act.help,arg);this.hint=false;return}
    if(cmd==='make'&&page==='gear'){
      if(!recipe(g.b,gear[id]).ready)return;
      g.act(Act.craft,id);this.inform(notice(g.sim));return;
    }
    if(['larger','smaller','island'].includes(cmd)){
      if(cmd==='island')xr.island=!xr.island;
      else xr.table.scale=clamp(xr.table.scale*(cmd==='larger'?.8:1.25),37,225);
      return;
    }
    if(cmd==='turn'){g.do('turn');return}
    this.close();
    switch(cmd){
      case 'close':return;
      case 'make':g.startBuild(id);return;
      case 'tool':g.act(toolAction(id,g.b)?.[1]);return;
      case 'shift':g.shift(id);return;
      case 'probe':g.act(Act.probe,id);return;
      case 'end':g.act(Act.end,arg);return;
      case 'visit':g.act(Act.travel,arg);return;
      case 'shortcut':g.act(Act.travel,arg,1);return;
      case 'pin':g.act(Act.pin,arg);return;
      case 'track':g.act(Act.pin,-1);return;
      case 'camp':g.cancel();g.act(Act.reset);return;
      case 'recycle':g.act(Act.recycle);return;
      case 'recenter':xr.calibrate(true);return;
      case 'lessons':xr.lessons.restart();return;
      case 'moveTable':xr.table.reset();return;
      case 'teleport':xr.teleport=!xr.teleport;return;
      case 'exit':xr.xr.end();return;
      default:g.do(cmd);
    }
  }
}
