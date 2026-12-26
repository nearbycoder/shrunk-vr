import { Out as O, Mode, ModeFlag as F, Build, Act, Gear, Item, Kind as K, Layout as L, Species } from '../schema.js';
import { chapters, rooms, sizes, modes, gear, structures, species, items, count, has, endings, repo } from '../content.js';
import { toolAction, recipe, atBuild, infinite, story, task, signal, timeText, isVisible, isMount, unlockText, shortcut, searched } from '../ui/guide.js';
import { icon } from '../ui/icons.js';
import { favour, portrait, neighbours, FAVOUR } from '../ui/neighbours.js';
import { thumb } from '../ui/thumb.js';

export const pages=[
  ['gear','Craft','hammer'],['build','Build','tent'],['items','Supplies','pack'],['scale','Scale','scale'],
  ['map','Map','map'],['wildlife','Wildlife','bug'],['journal','Journal','book'],['link','Link','people']
];
export const button=(action,text,symbol='',cls='glass',disabled=false)=>
  '<button class="button compact '+cls+'" data-cmd="'+action+'" '+(disabled?'disabled':'')+'>'+(symbol?icon(symbol,18):'')+text+'</button>';
const row=(cmd,name,iconName,selected,meta='')=>
  '<button class="choice-row" data-cmd="'+cmd+'" aria-pressed="'+selected+'">'+icon(iconName,19)+
    '<span>'+name+'</span><small>'+meta+'</small>'+icon('right',14)+'</button>';
const foot=(html,extras='')=>'<div class="pack-footer">'+html+extras+'</div>';
const cap=s=>'<span class="small-label">'+s+'</span>';
const card=(head,text,glyph='')=>'<div class="excerpt"><b>'+(glyph?icon(glyph,17):'')+head+'</b><p>'+text+'</p></div>';
const asset=(type,id,detail='')=>'<div class="pack-asset">'+thumb(type,id)+detail+'</div>';
const mark=(type,id,title,cmd,sub,active,tag='',disabled=false)=>{
  return '<button type="button" class="tile '+(disabled?'dim':'')+'" data-cmd="'+cmd+'" aria-pressed="'+active+'">'+
    thumb(type,id)+'<span>'+title+'</span>'+(sub?'<small>'+sub+'</small>':'')+tag+'</button>';
};
export function tabs(m){
  const b=m.g.b;
  return '<nav class="tabs" aria-label="Field pack">'+pages.filter(([id])=>id!=='link'||b[O.mode]===Mode.coop)
    .map(([id,name,symbol])=>'<button data-cmd="'+id+'" aria-pressed="'+(m.page===id)+'">'+icon(symbol,18)+name+'</button>').join('')+'</nav>';
}
export function workshop(m){
  const {g,page}=m,b=g.b,build=page==='build',focus=m.chosen[page],list=build?structures:gear;
  const spec=list[focus];
  const report=recipe(b,spec);
  const tiles=list.map(s=>{
    const details=recipe(b,s);
    const level=details.rank;
    const equipped=level>0;
    let n=0;
    if(build)for(let i=0;i<b[O.built];i++)if(b[atBuild(b,i)+1]===s.id)n++;
    const flag=details.locked?'lock':details.ready?'plus':equipped?'check':'';
    const tag=flag?'<em class="tag '+flag+'">'+icon(flag,13)+'</em>':'';
    return mark(page,s.id,s.name,'select/'+s.id,equipped?'Rank '+level:n?n+' placed':'',s.id===focus,tag,details.locked);
  }).join('');
  const {free,maxed,rank,bill,ready,reason}=report;
  const cost=maxed?'':'<div class="materials">'+bill.map(x=>'<button title="'+x.name+'" data-cmd="supply/'+x.id+'" class="cost '+(x.ready?'available':'lacking')+'">'+thumb('item',x.id)+'<span>'+x.name+'</span><b>'+(free?'∞':x.qty)+' / '+x.need+'</b></button>').join('')+'</div>';
  const use=build?null:toolAction(focus,b);
  const shop='<div class="pack-detail">'+asset(page,focus,rank?'<span class="ribbon">Rank '+rank+'</span>':'')+
    '<h3>'+spec.name+'</h3><p>'+spec.description+'</p>'+cost+
    foot((!maxed?button('make/'+focus,reason,build?'tent':'hammer','primary',!ready):'')+
      (use?button('tool/'+focus,use[0],'hand'):maxed?'<span class="complete">'+icon('check',18)+' Equipped</span>':'')+
      (build&&b[O.targetBuild]>=0?button('recycle','Recycle nearby','rotate'):'')+
      (focus===Gear.dial&&!build&&rank?button('scale','Use dial','ruler'):''))
    +'</div>';
  return '<div class="tile-grid">'+tiles+'</div>'+shop;
}
export function supplies(m){
  const {g}=m,b=g.b,id=m.chosen.items;
  const free=infinite(b);
  const bag=items.map((name,i)=>mark('item',i,name,'select/'+i,free?'∞':String(b[L.inventory+i]),id===i)).join('');
  const uses=[...gear,...structures].filter(x=>Object.keys(x.cost).map(k=>Item[k]).includes(id));
  const usedIn=uses.map(x=>'<button class="chip" data-cmd="recipe/'+(x.build?'build':'gear')+'/'+x.id+'">'+x.name+icon('right',13)+'</button>').join('');
  return '<div class="tile-grid supplies">'+bag+'</div><div class="pack-detail">'+asset('item',id)+
    cap(free?'Unlimited':b[L.inventory+id]+' / '+(24+b[L.levels+Gear.satchel]*16)+' in pack')+'<h3>'+items[id]+'</h3>'+
    '<p>Used to make</p><div class="chips">'+usedIn+'</div>'+
    foot((id===Item.seed?button('eat','Eat a seed','seed','primary',!free&&!b[L.inventory+id]):'')+
      (has(b[O.gear],Gear.drone)?button('probe/'+id,'Find nearby','target'):button('recipe/gear/'+Gear.drone,'Build a scout drone','target')))+'</div>';
}
export function scale(m){
  const b=m.g.b,focus=m.chosen.scale,size=sizes[focus];
  const unlocked=has(b[O.unlocked],focus),current=b[O.size]===focus;
  return '<div class="list-page">'+cap('Choose a size')+'<div class="choices">'+sizes.map(s=>row('select/'+s.id,s.name,
    has(b[O.unlocked],s.id)?s.id===b[O.size]?'check':'ruler':'lock',focus===s.id,s.height)).join('')+'</div>'+
    '<p>Growing takes space. Step away from low roofs before turning the dial.</p></div>'+
    '<div class="pack-detail scale-view">'+asset('gear',Gear.dial)+'<h3>'+size.name+' <span>'+size.height+'</span></h3>'+
    '<p>'+size.description+'</p>'+(unlocked?'':card('Sealed',unlockText[focus],'lock'))+
    foot(button('shift/'+focus,current?'Current size':unlocked?'Change size':'Locked','scale','primary',!unlocked||current))+'</div>';
}
function chart(m){
  const {sim}=m.g,b=sim.state,nodes=sim.level.nodes,r=sim.level.radius;
  const xy=(x,z)=>'left:'+Math.min(98,Math.max(2,50+x*49/r))+'%;top:'+Math.min(98,Math.max(2,50+z*49/r))+'%;';
  const plots=[];
  let paths='';
  for(const n of nodes){
    if(!isVisible(b,n))continue;
    const [x,,z]=sim.target(n.id);
    if([K.solid,K.water,K.wall,K.moving,K.door].includes(n.kind)){
      const w=n.half[0]*2,h=n.half[2]*2;
      paths+='<rect x="'+(x-w/2)+'" y="'+(z-h/2)+'" width="'+w+'" height="'+h+'" rx=".4" fill="'+(n.kind===K.water?'#297880':'#a3c990')+'" opacity="'+(n.kind===K.water?.8:.24)+'"/>';
    }
    let sym='';
    if(n.kind===K.resource){
      if(!has(b[O.gear],Gear.drone))continue;
      paths+='<circle cx="'+x+'" cy="'+z+'" r=".48" fill="#ffd261"/>';
    }
    if(n.kind===K.critter&&b[O.mode]===Mode.safari&&!has(b[O.photos],n.sub))sym='bug';
    else if(n.kind===K.exit){
      if((n.flags&8)&&!sim.room.side&&!has(b[O.visited],n.sub)&&Math.hypot(x-b[O.x],z-b[O.z])>10)continue;
      sym=n.flags&8?'compass':'arrow';
    }else if(n.kind===K.scalePad)sym='scale';
    else if(n.kind===K.secret&&sim.room.side&&has(b[O.cleared],b[O.zone]))sym='book';
    else if(n.kind===K.friend)sym='people';
    else if(n.kind===K.core)sym='spark';
    else if(n.kind===K.checkpoint)sym='radio';
    else if(n.kind===K.finish)sym='scale';
    else if(n.kind===K.passage&&Math.hypot(x-b[O.x],z-b[O.z])<14)sym='link';
    else if(n.kind===K.control&&n.sub===0)sym='puzzle';
    else if(n.kind===K.ride)sym='jump';
    else if(n.kind===K.cache&&b[O.mode]===Mode.expedition)sym=searched(b,n)?'check':'box';
    if(!sym)continue;
    const title=n.kind===K.critter?species[n.sub].nickname:n.kind===K.cache?searched(b,n)?'refilled tin':'new cache':n.name;
    plots.push('<button title="Track '+title+'" aria-label="Track '+title+'" data-cmd="pin/'+n.id+'" class="map-pin '+(b[O.target]===n.id?'chosen':'')+'" style="'+xy(x,z)+'">'+icon(sym,16)+'</button>');
  }
  for(let i=0;i<b[O.built];i++){
    const j=atBuild(b,i);
    if(b[j]===b[O.zone])paths+='<rect x="'+(b[j+2]-1)+'" y="'+(b[j+4]-1)+'" width="2" height="2" rx=".35" fill="#f47958"/>';
  }
  return '<div class="chart"><svg aria-hidden="true" viewBox="'+[-r,-r,r*2,r*2].join(' ')+'">'+paths+'</svg>'+plots.join('')+
    '<span class="player" style="'+xy(b[O.x],b[O.z])+'rotate:'+(-b[O.yaw])+'rad"></span><b>N</b></div>';
}
export function map(m){
  const {sim}=m.g,b=sim.state;
  const list=rooms.filter(r=>!r.side||has(b[O.visited],r.id)).map(r=>{
    const here=r.id===b[O.zone],open=has(b[O.visited],r.id),core=has(b[r.side?O.secrets:O.cores],r.id);
    return '<button data-cmd="visit/'+r.id+'" class="waypoint" '+(open?'':'disabled')+' aria-current="'+here+'">'+
      '<img src="../art/'+r.art+'.webp" alt=""><span><b>'+r.name+'</b><small>'+(r.side&&core?r.reward:here?'You are here':open?r.place:'Not visited')+'</small></span>'+
      icon(!open?'lock':here?'compass':core?'spark':'arrow',19)+'</button>';
  }).join('');
  return '<div class="waypoints">'+list+'</div><div class="pack-detail map-details">'+chart(m)+
    '<p>Select a marker to follow it. Choose a visited room to return to its entrance.</p>'+
    foot(button('pin/-1','Follow objective','compass')+button('reset','Return to camp','radio'))+'</div>';
}
export function wildlife(m){
  const {g}=m,b=g.b,show=g.prefs.spiders;
  const speciesList=species.filter(n=>show||n.id!==Species.spider);
  if(!show&&m.chosen.wildlife===Species.spider)m.chosen.wildlife=0;
  const id=m.chosen.wildlife,s=species[id],seen=has(b[O.seen],id),picture=has(b[O.photos],id),bond=has(b[O.tamed],id);
  const tiles=speciesList.map(n=>{
    let pins='';
    const check=f=>has(b[f],n.id);
    if(check(O.photos))pins+='<em class="tag camera">'+icon('camera',13)+'</em>';
    if(check(O.tamed))pins+='<em class="tag friend">'+icon('heart',12)+'</em>';
    return mark('animal',n.id,n.name,'select/'+n.id,'',id===n.id,pins,!check(O.seen));
  }).join('');
  const local=g.sim.level.nodes.find(n=>n.kind===K.critter&&n.sub===id);
  return '<div class="tile-grid">'+tiles+'</div><div class="pack-detail" style="--creature:'+s.color+'">'+
    '<div class="album" data-album="'+id+'">'+asset('animal',id)+'</div>'+
    cap([seen?'Spotted':'Not seen',isMount(id)?'Rideable':'',picture?'Photo':'',bond?'Friend':''].filter(Boolean).join(' · '))+
    '<h3>'+s.nickname+'</h3><p>'+s.description+'</p>'+
    (!bond?'<p>Offer '+(id===Species.ladybug||has(b[O.secrets],6)||[Mode.relax,Mode.safari,Mode.creative,Mode.engineering,Mode.puzzle].includes(b[O.mode])||b[L.trust+id]?'a snack':'two seeds')+' to make a friend.</p>':'')+
    foot((local?button('pin/'+local.id,'Track '+s.name.toLowerCase(),'compass','primary'):
      '<span class="quiet-note">Lives in another room</span>')+
      (picture?'<button class="button compact glass" data-cmd="download-photo/'+id+'" hidden>'+icon('download',16)+'Photo</button>':''))+'</div>';
}
export function contact(m){
  const {sim}=m.g,r=sim.room,f=favour(sim);
  if(!f)return '<div class="solo">'+r.friend+'</div>';
  const ask=f.done?'Favour complete':r.favor;
  const key=f.done?'close':f.ready?'give/'+f.id:'pin/'+FAVOUR;
  return '<div class="conversation letter">'+
    '<div class="character">'+portrait(r.id,316)+'<div>'+cap(f.trade)+'<h2>'+r.friend+'</h2></div></div>'+
    '<div class="dialogue"><blockquote>“'+f.body+'”</blockquote>'+
    '<details class="hint"><summary>'+icon('book',19)+'Tell me about this place</summary><p>“'+f.memory+'”</p></details>'+
    '<div class="hand-in">'+(f.done?icon('check',35):thumb('item',f.item))+
    '<div><b>'+ask+'</b><p>'+(f.done?'Three chips, foil sheets and bands added where space allows.':(f.free?'Unlimited':f.qty+' / '+f.need)+' in your pack')+'</p></div></div>'+
    '<div class="keepsake">'+icon('spark',19)+'<div><b>'+f.keepsake+'</b><p>'+f.perk+'</p></div></div>'+
    foot(button(key,f.action,f.done?'arrow':f.ready?'heart':'target','primary')+(f.done?'':button('close','Maybe later')))+
    '</div></div>';
}
const entry=(id,name,words,action='')=>'<div class="entry-person excerpt">'+portrait(id,56)+'<div><b>'+name+'</b><p>'+words+'</p>'+action+'</div></div>';
export function journal(m){
  const {g}=m,b=g.b,{sim}=g,r=rooms[m.chosen.journal],mode=modes[b[O.mode]];
  const current=r.id===b[O.zone];
  const visits=rooms.filter(room=>has(b[O.visited],room.id));
  const status='<div class="totals">'+[
    [O.cores,'Parts'],[O.secrets,'Notes'],[O.errands,'Favours'],[O.photos,'Photos']
  ].map(([idx,label])=>'<div><b>'+count(b[idx])+'</b><span>'+label+'</span></div>').join('')+'</div>';
  const picker=visits.map(x=>row('select/'+x.id,x.place,has(b[x.side?O.secrets:O.cores],x.id)?'spark':'book',x.id===r.id)).join('');
  const collection=chapters.map(x=>{
    const owned=has(b[O.cores],x.id),seen=has(b[O.visited],x.id);
    const title=owned?x.core:seen?x.core+' · Missing':'Unknown part';
    return '<button class="socket" data-cmd="select/'+x.id+'" title="'+title+'" aria-label="'+title+'" '+(seen?'':'disabled')+'>'+
      (owned?thumb('core',x.id):'<span>0'+(x.id+1)+'</span>')+'</button>';
  }).join('');
  const f=neighbours[r.id]||r.neighbour,done=has(b[O.errands],r.id);
  const post=shortcut(b,r);
  const recall=current&&sim.level.nodes.some(n=>n.kind===K.loose);
  const complete=has(b[r.side?O.secrets:O.cores],r.id);
  const info=[
    entry(7,'Sol’s test log',r.intro),
    complete?'':entry(r.id===5||r.id===11?5:6,r.id===5||r.id===11?'Nix':'Pip',has(b[O.cleared],r.id)?r.solved:r.radio),
    has(b[O.cores],r.id)?'<div class="entry-person excerpt">'+thumb('core',r.id)+'<div><b>'+r.core+'</b><p>'+r.story+'</p></div></div>':'',
    has(b[O.secrets],r.id)?card(r.note,r.secret,'book'):'',
    f?entry(r.id,r.friend+' · '+f.trade,done?f.keepsake+' · '+f.perk:r.favor,
      !done&&current?button('pin/'+FAVOUR,'Track favour','target'):''):''
  ].join('');
  return '<div class="list-page journal-list">'+cap(mode.name)+'<h3>'+mode.goal+'</h3><p>'+mode.description+'</p>'+status+
    '<div class="sockets">'+collection+'</div><div class="choices">'+picker+'</div></div>'+
    '<div class="pack-detail journal-entry"><div class="entry-cover" style="background-image:url(../art/'+r.art+'.webp)"><h3>'+r.place+'</h3></div>'+
    (current?'<div class="highlight">'+icon('compass',18)+task(sim,g.hud.pinned)+'</div>':'')+
    (post?card(post.reward,post.benefit,'star')+foot(button('shortcut/'+post.parent,'Postal hatch · '+chapters[post.parent].place,'map','primary')):'')+
    (r.side&&complete&&!post?card(r.reward,r.benefit,'star'):'')+
    '<details class="hint"><summary>'+icon('puzzle',17)+'Show puzzle hint</summary><p>'+r.hint+'</p></details>'+info+
    foot((current?button('pin/-1','Track objective','target','primary'):button('visit/'+r.id,'Travel here','map','primary'))+(recall?button('recall',r.id===6?'Reset loose seeds':'Reset marble','rotate'):''))+'</div>';
}
export function xrButtons(g){
  return (g.xrSupport.vr?button('vr','Enter VR','headset'):'')+(g.xrSupport.ar?button('ar','Tabletop AR','box'):'');
}
export function pause(m){
  const {g}=m,b=g.b,r=g.sim.room;
  return '<div class="postcard" style="background-image:url(../art/'+r.art+'.webp)">'+
    '<div>'+cap(modes[b[O.mode]].name+' · '+timeText(b[O.timer]))+'<h2>'+r.place+'</h2><p>'+task(g.sim,g.hud.pinned)+'</p></div></div>'+
    '<div class="pause-menu">'+button('close','Resume','play','primary')+
      button('gear','Field pack','pack')+button('settings','Comfort & settings','gear')+
      button('help','How to play','info')+xrButtons(g)+
      button('save','Manage save','save')+button('reset','Return to camp','radio')+
      button('modes','Change mode','gamepad')+
      '<a href="../" class="text-button">'+icon('home',16)+' Save & leave</a></div>';
}
export function save(m){
  const {g}=m,b=g.b;
  return '<div class="solo"><h2>Save file</h2><p>Your progress in '+modes[b[O.mode]].name+' is saved on this device as you play. Export a copy to continue on a different device. Your photos and comfort settings stay here.</p>'+
    card(g.sim.room.name,'Day '+(1+b[O.day])+' · '+timeText(b[O.timer])+' played · '+b[O.built]+' structures · '+count(b[O.cores])+' parts'+
    (b[O.mode]===Mode.expedition?' · Seed '+b[O.seed]:''),'save')+
    foot(button('export','Export save','download','primary')+button('import','Import a save','save'))+
    '<input type="file" id="save-file" accept="application/json,.json" hidden>'+
    (m.importing?'<div class="excerpt"><b>Replace this save?</b><p>This will overwrite your local progress in '+modes[m.importing.words[O.mode]].name+' with the imported journey in '+rooms[m.importing.words[O.zone]].place+'.</p>'+
      foot(button('accept','Use this save','check','primary')+button('save','Cancel'))+'</div>':'')+'</div>';
}
export function ending(m){
  const n=count(m.g.b[O.secrets]);
  return '<div class="letter finale">'+portrait(5,98)+cap('Parallax Engine · All parts recovered')+'<h2>One charge left.</h2>'+
    '<p>Nix puts her hand on the switch. “The engine can take you home. It can keep our town lit. I wish we could do both.”</p>'+
    '<div class="final-choices">'+[
      ['Go home','Return to human size.'],['Stay small','Make a home in the borough.'],
      ['Keep both worlds',''+(n>=3?'Use your field notes to split the beam.':'Find '+(3-n)+' more hidden field note'+(n===2?'':'s')+'.')]
    ].map(([name,text],i)=>'<button data-cmd="end/'+(F.restore+i)+'" '+(i===2&&n<3?'disabled':'')+'>'+icon(['home','leaf',n>=3?'spark':'lock'][i],24)+'<b>'+name+'</b><span>'+text+'</span></button>').join('')+
    '</div>'+button('close','Keep exploring','compass')+'</div>';
}
export function result(m){
  const b=m.g.b,final=b[O.end],mode=modes[b[O.mode]],won=final!==F.expired;
  const [name,text]=endings[final-F.restore]??(won?[mode.goal,
    ['','You survived the long night. The morning light is already filtering through the roof.','','All six machines are running again.','All three tins in this patch have been recovered.','A full field album. Return to your wildlife page to look through your photographs.','A little settlement is taking shape. Where should the next bridge go?','Part recovered with time to spare.','','','Today’s field work is complete. A fresh brief arrives at midnight UTC.'][b[O.mode]]]:
    [b[O.mode]===Mode.survival?'A night cut short':'Out of time',b[O.mode]===Mode.survival?'Build a shelter early and head inside as darkness falls.':'Try a different path. A new room is just a dial turn away.']);
  return '<div class="letter finale">'+cap(final>=F.restore?'Shrunk · Ending '+(final-4)+' of 3':won?'Challenge complete':'Challenge over')+
    '<h2>'+name+'</h2><p>'+text+'</p><div class="totals"><div><b>'+timeText(b[O.timer])+'</b>Time</div><div><b>'+b[O.gathered]+'</b>Gathered</div><div><b>'+b[O.crafted]+'</b>Crafted</div><div><b>'+count(b[O.secrets])+'</b>Notes</div></div>'+
    foot(button(won?'close':'retry',won?'Keep exploring':'Try again',won?'compass':'rotate','primary')+
      button('modes','Change mode','gamepad')+button('credits','Credits','star'))+'</div>';
}
export function credits(){
  return '<div class="solo">'+cap('Made with Blood XR')+'<h2>Shrunk</h2><p>An adventure in one suburban home. Every world is constructed from a small kit of shapes, hand-placed details, field illustrations and recorded sounds.</p>'+
    card('Engine','The Blood language and Blood XR by nearbycoder and contributors.','gear')+
    card('Art & sound','Procedural 3D artwork and original vector design. Key illustrations and the surface atlas use OpenAI image generation. Pip’s voice, the original score including “The Leaf Post”, ambience and effects use Sound.','spark')+
    '<a class="text-button" target="_blank" rel="noopener" href="'+repo+'">'+icon('github')+' Source, licences and contributors '+icon('external',16)+'</a></div>';
}
