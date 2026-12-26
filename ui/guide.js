// Shared words and read-only decisions for the HUD, the pack and the XR slate.
// Blood remains authoritative for reach, costs, physics, unlocks and outcomes.
import { FAVOUR, favour, neighbours } from './neighbours.js';
import { Out as O, Layout as L, Mode, Kind as K, Item, Gear, Size, Species, Build, Msg, Act } from '../schema.js';
import { chapters, rooms, has, count, sizes, items, structures, gear, species, modes, objective } from '../content.js';
export const infinite=b=>b[O.mode]===Mode.creative||b[O.mode]===Mode.engineering;
export const story=b=>b[O.mode]===Mode.story||b[O.mode]===Mode.coop;
export const calm=b=>infinite(b)||[Mode.safari,Mode.relax,Mode.puzzle].includes(b[O.mode]);
export const timeText=s=>Math.floor(s/60)+':'+String(Math.max(0,Math.floor(s)%60)).padStart(2,'0');
export const millimetres=n=>n<26.67?Math.round(n*3.75)+' mm':(n*.375).toFixed(1)+' cm';
export const point=(b,id)=>L.objects+id*L.objectStride;
export const isVisible=(b,n)=>b[point(b,n.id)+3]>0;
export const phase=(b,n)=>b[point(b,n.id)+4];
export const player=b=>[b[O.x],b[O.y],b[O.z]];
export const atBuild=(b,i)=>L.builds+L.buildStride*i;
export const builtBy=(b,i)=>structures[b[atBuild(b,i)+1]];
export const isMount=id=>[Species.ladybug,Species.beetle,Species.hopper,Species.dragonfly,Species.butterfly,Species.snail].includes(id);
export const statusText=(b,level)=>{
  if(b[O.mode]===Mode.escape)return timeText(Math.ceil(b[O.countdown]));
  if(b[O.mode]===Mode.survival)return timeText(b[O.amount])+' / 3:00';
  if(infinite(b)&&b[O.mode]===Mode.creative)return b[O.built]+' built';
  if(b[O.mode]===Mode.relax)return count(b[O.secrets])+' / '+rooms.length+' notes';
  return Math.min(b[O.amount],b[O.goal])+' / '+b[O.goal];
};
export function recipe(b,spec){
  const free=infinite(b),build=!!spec.build;
  const rank=build?0:b[L.levels+spec.effect];
  const maxed=!build&&rank>=spec.max;
  const locked=!rank&&!free&&spec.rank>count(b[O.cores])&&![Mode.survival,Mode.expedition].includes(b[O.mode]);
  const bill=Object.entries(spec.cost).map(([key,n])=>{
    const id=Item[key],need=n*(rank+1),qty=b[L.inventory+id];
    return {id,name:items[id],qty,need,ready:free||qty>=need};
  });
  let bench=b[O.zone]===5||free||has(b[O.errands],5);
  for(let i=0;i<b[O.built]&&!bench;i++){
    const k=atBuild(b,i);
    if(b[k]===b[O.zone]&&b[k+1]===Build.bench)bench=Math.hypot(b[k+2]-b[O.x],b[k+3]-b[O.y],b[k+4]-b[O.z])<4.5;
  }
  const shop=rank>0&&!bench;
  const canPlace=!build||b[O.size]!==Size.human&&b[O.built]<L.buildSlots;
  const ready=!maxed&&!locked&&!shop&&canPlace&&bill.every(p=>p.ready);
  const reason=maxed?'Fully upgraded':locked?'Find '+spec.rank+' machine part first':shop?'Use a workbench to upgrade':
    !canPlace?b[O.size]===Size.human?'Shrink before building':'No space left':!ready?'Gather materials':build?'Place in world':rank?'Upgrade to rank '+(rank+1):'Craft equipment';
  return {free,rank,maxed,locked,bill,shop,ready,reason};
}
export function toolAction(id,b){
  if(!has(b[O.gear],id))return null;
  if(id===Gear.lamp)return [b[O.lamp]?'Switch off':'Switch on',Act.grow];
  if(id===Gear.rover)return [b[O.riding]>=0?'Dismount':'Drive rover',Act.ride];
  if(id===Gear.drone)return ['Scan nearby',Act.probe];
  if(id===Gear.hook)return [b[O.length]?'Release':'Grapple',Act.aimHook];
  if(id===Gear.lens)return ['Take photo',Act.photo];
  return null;
}
export function shortcut(b,r){
  const side=r.side?r:rooms[r.id+chapters.length];
  return side&&has(b[O.secrets],side.id)&&has(b[O.visited],side.id)&&has(b[O.visited],side.parent)?side:null;
}
export const searched=(b,n)=>b[L.savedCrops+b[O.zone]*L.cropsPerZone+n.tag%L.cropsPerZone]>0;
export function rideRoute(b,n){
  if(n.sub!==0){
    const room=rooms[b[O.zone]];
    if(!infinite(b)&&!has(b[O.cleared],room.id))return {locked:true,detail:room.puzzle};
    const destination=room.id===8?'sewing loft':room.id===9?'clock tower':room.core.toLowerCase();
    return {locked:false,detail:phase(b,n)>.5?'lower stop':destination};
  }
  // The two leaf ferries face opposite ways and both make return trips.
  if(!infinite(b)&&!has(b[O.cleared],0)&&!has(b[O.gear],Gear.raft)){
    return {locked:true,detail:'Aim the sprinkler or craft a raft'};
  }
  const outbound=(n.goal[2]<n.pos[2])!==(phase(b,n)>.5);
  return {locked:false,detail:outbound?'Sun lens':'sprinkler'};
}
export function context(sim,forXR=false){
  const b=sim.state,id=b[O.near],n=sim.level.nodes[id],t=b[O.targetBuild],z=b[O.zone];
  if(b[O.held]>=0)return {text:z===6?'Drop seed':'Drop marble',alt:'Throw',glyph:'drop'};
  if(b[O.riding]>=0)return {text:'Dismount',glyph:'jump'};
  if(b[O.length]>0)return {text:'Release grapple',glyph:'hook',action:Act.release};
  if(!n)return t>=0?{text:'Use '+builtBy(b,t).name,glyph:'hammer',action:Act.rideRail}:null;
  let verb='Use',alt='',detail='',glyph='hand',label=n.name;
  switch(n.kind){
    case K.resource:verb='Collect';glyph='pack';label=label.toLowerCase();break;
    case K.cache:
      verb='Open';glyph='box';
      if(b[O.mode]===Mode.expedition)detail=searched(b,n)?'Refill · Already counted':'New cache';
      break;
    case K.loose:verb='Pick up';break;
    case K.core:verb='Recover';glyph='spark';break;
    case K.secret:verb=sim.room.side&&!has(b[O.cleared],z)?'Sealed ·':'Read';glyph='book';break;
    case K.scalePad:verb='Calibrate';detail='Stand here at '+sizes[n.param].height;glyph='scale';break;
    case K.critter:
      label=species[n.sub].nickname;
      if(has(b[O.tamed],n.sub))verb=isMount(n.sub)&&b[O.size]<=Size.insect?'Ride':b[O.companion]===n.sub?'Dismiss':'Call';
      else{verb='Feed';detail=calm(b)?'Offer a snack':'Give 1 seed'}
      glyph='bug';break;
    case K.control:{
      const step=phase(b,n);
      const press=z===3&&n.sub===2;
      if(z===8||z===10){
        const set=phase(b,n)>.5;
        if(set)return {text:label+(z===8?' in place':' lit'),glyph:'check',disabled:true};
        verb=z===8?'Fit':'Light';detail=z===8?(n.sub===1?'1 button':'1 string'):'';glyph=z===8?'hammer':'sun';break;
      }
      const fixed=has(b[O.cleared],z);
      if(fixed&&t>=0)return {text:'Use '+builtBy(b,t).name,glyph:'hammer',action:Act.rideRail};
      if(fixed)return {text:label+' repaired',glyph:'spark',disabled:true};
      verb=press?'Launch':n.amount===2?'Toggle':'Turn';
      if(press)label='marble';
      if(n.amount>2){alt='Reverse';detail='Position '+step+' / '+(n.amount-1)}
      else if(!press)detail=step?'On':'Off';
      glyph=press?'jump':'rotate';break;
    }
    case K.exit:{
      if(n.flags&8){verb=sim.room.side?'Return to':'Enter';glyph='compass';detail=n.param&&b[O.factor]>n.param?'Try a smaller size':'';break}
      const open=phase(b,n)>.5;
      verb=open?'Travel to':'Locked ·';glyph=open?'map':'lock';
      if(!open)detail='Find the '+sim.room.core.toLowerCase();break;
    }
    case K.anchor:verb='Catch';glyph='hook';break;
    case K.ride:{
      const route=rideRoute(b,n);
      verb=route.locked?n.sub===0?'Moored ·':'Stopped ·':'Board';
      glyph=route.locked?'lock':'arrow';
      detail=route.locked?route.detail:'To the '+route.detail;
      break;
    }
    case K.updraft:verb='Ride';glyph='up';break;
    case K.ladder:verb='Climb';glyph='up';break;
    case K.passage:verb='Enter';glyph='arrow';break;
    case K.friend:
      if(has(b[O.errands],z))verb='Visit';
      else {verb='Help';detail=chapters[z].favor}
      glyph='people';break;
    case K.checkpoint:verb='Rest at';glyph='radio';detail=b[O.checkpoint]===id+1?'Current checkpoint':'Set checkpoint';break;
    case K.finish:verb='Start';glyph='scale';break;
  }
  return {text:verb+' '+label,alt,detail,glyph};
}
export function task(sim,pinned=-1){
  const b=sim.state;
  if(pinned===FAVOUR){
    const f=favour(sim);
    if(f)return f.ready||f.done?'Visit '+sim.room.friend:sim.room.friend+' · '+f.label+' ('+f.qty+' in pack)';
  }
  if(pinned>=0&&b[O.target]===pinned)return 'Find '+sim.level.nodes[pinned].name;
  if(sim.room.side&&b[O.held]>=0)return 'Set a seed in an empty striped pan';
  if(b[O.held]>=0&&sim.level.nodes[b[O.target]]?.kind===K.pad)return 'Drop the marble into the striped cup';
  if(b[O.mode]===Mode.escape)return 'Recover the '+sim.room.core.toLowerCase();
  return objective(b,sim.level.nodes);
}
export function signal(sim){
  const b=sim.state,r=sim.room;
  if(r.side){
    if(has(b[O.secrets],r.id))return shortcut(b,r)?'Your letter opens the postal hatch in '+chapters[r.parent].place+'. Take the shortcut from your journal.':r.benefit;
    return has(b[O.cleared],r.id)?r.solved:r.radio;
  }
  if(story(b)||b[O.mode]===Mode.puzzle){
    if(has(b[O.cores],r.id))return r.story;
    return has(b[O.cleared],r.id)?r.solved:r.radio;
  }
  return modes[b[O.mode]].description;
}
export const powerNames=['Ferry ready','Water diverted','Lift restored','Train running','Both circuits live','Return socket charged'];
export const unlockText=['Find two parts or craft a dial','Your original size','Find one part or craft a dial','Find four parts or upgrade the dial','Finish the story'];
export const actionFor=(sim,alt=false)=>{
  const b=sim.state;
  if(alt&&b[O.held]>=0)return [Act.throw];
  if(b[O.length]>0)return [Act.release];
  if(context(sim)?.action===Act.rideRail)return [Act.rideRail];
  return [Act.use,-1,Number(alt)];
};
export function notice(sim){
  const b=sim.state,idx=b[O.notice],a=b[O.arg],q=b[O.qty],r=sim.room,n=sim.level.nodes;
  const item=items[a]??'Field note',animal=species[a]?.nickname;
  const dial=n.find(x=>x.kind===K.control&&x.sub===a);
  const camp=b[O.checkpoint]===1?'your camp':n[b[O.checkpoint]-1]?.name||'the entrance';
  const readings={
    [Msg.got]:'+'+q+'  '+item,
    [Msg.cache]:(a?'Tin refilled':'New cache')+' · '+q+' / 3 found',
    [Msg.need]:'Need '+q+' more · '+item,
    [Msg.made]:gear[a]?.name+' · Rank '+q,
    [Msg.duplicate]:'Already at maximum rank',
    [Msg.constructed]:structures[a]?.name+' built',
    [Msg.removed]:structures[a]?.name+' recycled',
    [Msg.locked]:'Recover the missing machine parts first',
    [Msg.came]:r.place,
    [Msg.size]:sizes[a]?.name+' · '+sizes[a]?.height,
    [Msg.tight]:'Try another size or find more space',
    [Msg.slip]:'Strong current · Find a raft or grow',
    [Msg.riding]:a===16?'Rover engaged':a>=20?'All aboard!':'Riding '+animal,
    [Msg.alight]:'Back on foot',
    [Msg.fed]:animal+' wants another seed',
    [Msg.image]:species[a]?.name+' photographed',
    [Msg.found]:r.friend+' remembers you',
    [Msg.core]:r.core+' recovered · '+q+' / '+chapters.length,
    [Msg.hit]:'−'+a+' health',
    [Msg.rescue]:'Rescued at '+camp,
    [Msg.hunger]:'Low energy · Eat a seed',
    [Msg.rest]:'Rested · New checkpoint',
    [Msg.eat]:'Seed eaten · Energy restored',
    [Msg.full]:'No room for more '+item.toLowerCase(),
    [Msg.ready]:'Parallax Engine ready',
    [Msg.move]:dial?.name+' · '+(dial?.amount===2?q?'On':'Off':q),
    [Msg.lever]:r.id===0?'Aim the red sprinkler at the yellow paddle':'Power up the machine first',
    [Msg.fixed]:q===3?'Repaired together':r.signal||powerNames[r.id],
    [Msg.dropped]:r.id===6?'Seed released':'Marble released',
    [Msg.secret]:'Note found · '+r.note,
    [Msg.returning]:a===2?'Crossing interrupted · Safe at '+camp:a===1?'Back at '+camp:
      r.id===6?'Loose seeds recalled':n.some(x=>x.kind===K.loose)?'Marble recalled':'Nothing to recall',
    [Msg.aim]:'Centre a creature in your view',
    [Msg.swing]:'Grapple caught · Use again to release',
    [Msg.out]:'Nothing nearby',
    [Msg.blocked]:'Path blocked',
    [Msg.noAnchor]:'Aim for a brass ring',
    [Msg.jumper]:'Launched!',
    [Msg.reach]:'Move closer and aim at an object',
    [Msg.inspect]:n[a]?.name,
    [Msg.powered]:'Already powered',
    [Msg.route]:'Secret passage',
    [Msg.noSeed]:'Collect a seed first',
    [Msg.wantTool]:'Craft '+gear[a]?.name+' first',
    [Msg.bond]:b[O.companion]===a?animal+' joined you':animal+' waves goodbye',
    [Msg.camp]:'Rest inside a leaf shelter',
    [Msg.shop]:'Move closer to a workbench',
    [Msg.challenge]:'Challenge complete!',
    [Msg.give]:'Received '+neighbours[r.id]?.keepsake,
    [Msg.chat]:r.friend,
    [Msg.saved]:'Checkpoint saved · '+camp,
    [Msg.tryAgain]:'The marble missed · Try another route',
    [Msg.unlandable]:'Choose a closer landing spot',
    [Msg.noRoom]:'Find more space to build',
    [Msg.book]:'Workbench ready',
    [Msg.gust]:'Riding the updraft',
    [Msg.orbit]:'Calibrate at '+sizes[a]?.height,
    [Msg.weight]:'Pan balanced · '+q+' / 2',
    [Msg.installed]:n[a]?.name+' · '+q+' / 3',
    [Msg.mirrored]:'Reflected · '+q+' / 3 mirrors',
    [Msg.seal]:r.puzzle+' first',
    [Msg.scanned]:'Signal · '+n[a]?.name,
    [Msg.charge]:'Pinwheel recharging',
    [Msg.dropOff]:r.id===6?'Seed held · Aim at a striped pan':'Marble held · Aim at the cup',
    [Msg.petted]:animal+(q?' leans in for more':' is getting used to you'),
    [Msg.tired]:'Out of breath · Rest on a ledge',
    [Msg.beacon]:'Build a partner to connect this route'
  };
  return readings[idx]||'';
}
