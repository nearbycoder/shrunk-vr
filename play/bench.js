import { Act, Build, Item, Out as O, Layout as L } from '../schema.js';
import { gear, structures, items, has } from '../content.js';
import { infinite, recipe } from '../ui/guide.js';
import { S, M, qx, qy, qz, rot, pi, tau, brass, ivory, ink, red, light, zero, identity } from '../levels/kit.js';
import { pickup } from '../levels/props.js';
import { equipment, toolViews } from '../levels/tools.js';
import { structure } from '../levels/construction.js';
import { structureViews } from '../levels/showcase.js';
import { add, sub, mul, rotate, qmul, clamp } from '../engine/view.js';
import { Slot, loose } from './props.js';
import { Note, gold, fog, cream, green } from './cards.js';

const length=v=>Math.hypot(...v);
const smooth=t=>t*t*(3-2*t);
// The tray is a real object in tracked space: thirteen cups, a round pad and a
// belt of little models. Nothing on it is a button. Metres, tilted to the lap.
export const cups=[
  [-.292,-.038],[-.206,-.038],[-.292,.05],[-.206,.05],[-.292,.138],[-.206,.138],
  [.206,-.038],[.292,-.038],[.206,.05],[.292,.05],[.206,.138],[0,.146],[.292,.138]
];
const pad=[0,.016,.024],beltY=.112,beltZ=-.172,pitch=.112;
export const catalog=[...gear.map(spec=>({spec,build:false,id:spec.id})),...structures.map(spec=>({spec,build:true,id:spec.id}))];
const wanted=entry=>Object.keys(entry.spec.cost).map(name=>Item[name]);

function tray(k){
  k.soft([0,-.014,0],[.72,.034,.41],0x7b4324,M.timber);
  k.soft([0,.001,.012],[.676,.014,.352],0x1d5a55,M.felt);
  for(const z of [-.198,.198])k.line([-.33,.008,z],[.33,.008,z],.013,brass,M.metal);
  for(const x of [-.354,.354])k.line([x,.008,-.17],[x,.008,.17],.013,brass,M.metal);
  for(const x of [-.351,.351])for(const z of [-.195,.195])k.ball([x,.008,z],.026,0xc98c3f,M.metal);
  for(const [x,z] of cups){
    k.bezel([x,.007,z],.074,.012,0x5e3018,M.timber);
    k.ring([x,.0135,z],.0745,brass,M.metal,identity,true);
    k.rod([x,.0135,z],.062,.002,0x0f3431,M.felt);
    k.soft([x,.006,z+.0415],[.034,.012,.012],0x16302c,M.lacquer,qx(-.5));
  }
  k.bezel([0,.007,pad[2]],.172,.014,0x8d4c26,M.timber);
  k.ring([0,.0145,pad[2]],.171,brass,M.metal,identity,true);
  k.ring([0,.0146,pad[2]],.122,0xffc65a,M.glow,identity,true);
  k.rod([0,.0142,pad[2]],.152,.003,0x2b1d18,M.felt);
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    k.soft([.0705*Math.sin(a),.0165,pad[2]+.0705*Math.cos(a)],[.0022,.0015,i%6?.006:.012],i%6?0xc6a268:0xffe5ab,M.metal,qy(a));
  }
  // The belt runs over two turned rollers at the back of the tray.
  k.soft([0,.055,beltZ-.004],[.63,.008,.108],0x3a2a25,M.linen);
  k.soft([0,.03,beltZ-.004],[.62,.036,.07],0x6a3519,M.timber);
  for(const x of [-.318,.318]){
    k.bezel([x,.052,beltZ-.004],.05,.128,0xb66d2f,M.timber,qx(pi/2));
    k.bezel([x,.052,beltZ+.062],.034,.01,brass,M.metal,qx(pi/2));
  }
  for(let i=0;i<5;i++)k.bezel([(i-2)*pitch,.062,beltZ-.004],.078,.008,0x8f5d2f,M.metal);
  k.cord([[-.36,.0,-.1],[-.39,.03,-.06],[-.395,.03,.06],[-.36,0,.1]],.012,0x5b2c1c,M.linen);
  k.cord([[.36,.0,-.1],[.39,.03,-.06],[.395,.03,.06],[.36,0,.1]],.012,0x5b2c1c,M.linen);
}
function haunt(k,from,color=0x8ffbe4){
  for(let i=from;i<k.parts.length;i+=L.partStride){k.parts[i+1]=M.clay;k.parts[i+2]=color}
}
function figure(k,parent,entry,scale){
  if(entry.build){
    const [x,y,z,d]=structureViews[entry.id],s=scale*2.1/d;
    const length=entry.id===Build.bridge?12:entry.id===Build.rail?15:entry.id===Build.ramp?7:3;
    loose(k,parent,s,q=>structure(q,entry.id,zero,0,length,1.4),mul([x,-y,z],s),length>3?qy(1.25):qy(.4));
  }else{
    const [x,y,z,d]=toolViews[entry.id],s=scale*2.1/d;
    loose(k,parent,s,q=>equipment(q,entry.id),mul([-x,-y,-z],s));
  }
}

export class Bench {
  constructor(xr){
    this.xr=xr;this.g=xr.g;this.props=xr.props;
    this.on=false;this.t=0;this.scroll=0;this.offset=0;this.pick=null;
    this.placed=new Set();this.fuse=0;this.result=null;this.time=0;this.stock='';
    this.props.model(Slot.tray,1,'tray',(k,at)=>k.bind(at(0),()=>tray(k)));
    this.props.model(Slot.aid,4,'aid',(k,at)=>{
      for(let i=0;i<4;i++)k.bind(at(i),()=>k.ring(zero,1,0xffd15c,M.glow,identity,true));
    });
  }
  get grasp(){return this.xr.grasp}
  toggle(on=!this.on){
    if(on===this.on)return;
    this.on=on;
    const {xr,g}=this;
    g.audio.play(on?'craft':'click',on?.22:.3);
    if(on){
      const q=qy(xr.torso);
      this.pose={p:add(xr.head.p,rotate(q,[0,-.47,-.44])),q:qmul(q,qx(.3))};
      this.at=[g.b[O.x],g.b[O.z]];
      if(!this.pick)this.scroll=this.first();
      xr.lessons?.event('open');
    }else{
      this.pick=null;this.placed.clear();this.fuse=0;this.result=null;
      xr.lessons?.event('close');
    }
  }
  // Start the belt at something that can be made with what is in the pack.
  first(){
    const b=this.g.b,at=catalog.findIndex(({spec,build})=>recipe(b,spec).ready&&(build||!has(b[O.gear],spec.id)));
    return clamp(at<0?0:at-1,0,catalog.length-5);
  }
  local(p){return rotate([-this.pose.q[0],-this.pose.q[1],-this.pose.q[2],this.pose.q[3]],sub(p,this.pose.p))}
  world(p){return add(this.pose.p,rotate(this.pose.q,p))}
  qty(id){return infinite(this.g.b)?99:this.g.b[L.inventory+id]}
  over(h){
    if(!this.on||this.t<.7)return null;
    const p=this.local(h.at);
    if(Math.abs(p[0])>.46||Math.abs(p[2])>.34||p[1]<-.12||p[1]>.3)return null;
    if(this.result&&length(sub(p,[0,.13,pad[2]]))<.105)return {kind:'result'};
    let best={kind:'tray'},near=.066;
    cups.forEach(([x,z],id)=>{const d=length(sub(p,[x,.035,z]));if(d<near){near=d;best={kind:'cup',id}}});
    for(let i=0;i<5;i++){const d=length(sub(p,[(i-2)*pitch-this.offset,beltY,beltZ]));if(d<near){near=d;best={kind:'belt',id:this.scroll+i}}}
    if(this.placed.size&&best.kind==='tray'&&length(sub(p,add(pad,[0,.04,0])))<.085)best={kind:'pad'};
    return best;
  }
  grab(h){
    const part=this.over(h),{grasp,g}=this;
    if(!part)return false;
    if(part.kind==='cup'){
      const free=this.qty(part.id)-(this.placed.has(part.id)?1:0);
      if(free<1){grasp.pulse(h,.6,70);g.hud.message('No '+items[part.id].toLowerCase()+' in your pack yet.',2.2);return true}
      if(!this.xr.lessons?.locks('cup'))grasp.give(h,part.id);
      return true;
    }
    if(part.kind==='result'){this.collect(h);return true}
    if(part.kind==='pad'){
      const id=[...this.placed].pop();this.placed.delete(id);this.fuse=0;grasp.give(h,id);return true;
    }
    const from=this.local(h.at);
    grasp.start(h,part.kind==='belt'?'blueprint':'belt',{id:part.id,from,x:from[0],pose:'pinch'});
    grasp.pulse(h,.3,26);
    return true;
  }
  // A blueprint taps to choose, or drags the whole belt along.
  drag(h,o){
    const p=this.local(h.at),dx=p[0]-o.x;
    if(!o.dragging&&Math.abs(p[0]-o.from[0])<.028)return;
    if(!o.dragging&&(o.from[2]>-.09)){return}
    o.dragging=true;o.x=p[0];
    this.offset-=dx;
    while(this.offset>pitch*.5&&this.scroll<catalog.length-5){this.offset-=pitch;this.scroll++;this.grasp.pulse(h,.35,18);this.g.audio.play('click',.12)}
    while(this.offset<-pitch*.5&&this.scroll>0){this.offset+=pitch;this.scroll--;this.grasp.pulse(h,.35,18);this.g.audio.play('click',.12)}
    this.offset=clamp(this.offset,-.05,.05);
  }
  release(h,o){
    if(o.type==='blueprint'&&!o.dragging)this.choose(catalog[o.id]);
  }
  choose(entry){
    if(!entry)return;
    this.pick=entry;this.result=null;this.fuse=0;
    for(const id of [...this.placed])if(!wanted(entry).includes(id))this.placed.delete(id);
    this.g.audio.play('click',.35);
    this.xr.lessons?.event('blueprint',entry);
  }
  // Both the offer prompt and the drop must agree on the edges of the tray.
  trayPoint(h){
    if(!this.on||!this.pose)return null;
    const p=this.local(h.at);
    return Math.abs(p[0])<=.42&&Math.abs(p[2])<=.28&&p[1]>=-.14&&p[1]<=.3?p:null;
  }
  // A supply let go above the tray: on the pad it is an ingredient, in a cup
  // or on the felt it simply goes back into the pack.
  accept(h,o){
    const p=this.trayPoint(h);
    if(!p)return false;
    const {grasp,g}=this;
    if(!grasp.bank(h)){g.hud.message('Your pack is full of that.');return true}
    if(length(sub([p[0],0,p[2]],[pad[0],0,pad[2]]))>.135){
      g.audio.play('click',.2);
      if(o.source==='world')this.xr.lessons?.event('stow',o.item);
      return true;
    }
    if(this.pick&&!wanted(this.pick).includes(o.item)){
      grasp.pulse(h,.7,90);g.hud.message(this.pick.spec.name+' doesn’t use '+items[o.item].toLowerCase()+'.',2.4);return true;
    }
    this.placed.add(o.item);
    grasp.pulse(h,.6,50);g.audio.play('land',.25);
    if(!this.pick)this.guess();
    this.xr.lessons?.event('place',o.item);
    return true;
  }
  guess(){
    const b=this.g.b,have=[...this.placed];
    const fits=catalog.filter(e=>have.every(id=>wanted(e).includes(id))).map(e=>({e,r:recipe(b,e.spec),left:wanted(e).length-have.length}))
      .filter(({r})=>!r.maxed).sort((a,c)=>(c.r.ready-a.r.ready)||(a.left-c.left)||(a.r.rank-c.r.rank));
    if(fits.length){
      this.pick=fits[0].e;
      const at=catalog.indexOf(this.pick);
      if(at<this.scroll||at>this.scroll+4)this.scroll=clamp(at-2,0,catalog.length-5);
    }
  }
  finish(){
    const {g,pick}=this;
    if(pick.build)this.result=pick;
    else{
      const before=g.b[L.levels+pick.id];
      g.act(Act.craft,pick.id);
      if(g.b[L.levels+pick.id]>before)this.result=pick;
    }
    this.placed.clear();this.fuse=0;
    if(this.result){g.audio.ding?.();for(const side of [0,1])this.xr.input.pulse(side,.7,140);this.xr.lessons?.event('made',pick)}
  }
  collect(h){
    const {result,g,grasp}=this;
    this.result=null;this.pick=null;
    if(!result.build){grasp.start(h,'gear',{id:result.id,pose:'hold'});grasp.pulse(h,.6,60);return}
    g.startBuild(result.id);
    grasp.start(h,'plan',{id:result.id,pose:'hold'});grasp.pulse(h,.6,60);
    this.toggle(false);
  }
  collected(id){this.xr.lessons?.event('collected',id)}
  shelves(){
    const {props,g}=this,b=g.b;
    // Cups and counts are rebuilt only when the stock itself changes.
    const stock=Array.from({length:13},(_,id)=>Math.min(99,this.qty(id))).join();
    this.stock=stock;
    props.model(Slot.cups,1,'cups'+stock,(k,at)=>{
      stock.split(',').map(Number).forEach((n,id)=>{
        const [x,z]=cups[id],from=k.parts.length;
        loose(k,at(0),.056,q=>pickup(q,id,0,0),[x,.03,z],qy(.4));
        if(!n){haunt(k,from,0x5c7f78);return}
        const digits=String(n).split('').map(d=>d==='0'?17:Number(d)+5);
        k.bind(at(0),()=>digits.forEach((cell,i)=>k.decal([x+(i-(digits.length-1)/2)*.0115,.0142,z+.0455],.0165,.0165,cell,qx(-.52))));
      });
    });
    for(let i=0;i<5;i++){
      const entry=catalog[this.scroll+i],r=recipe(b,entry.spec),own=!entry.build&&has(b[O.gear],entry.id);
      const solid=r.ready||own;
      props.model(Slot.belt+i,1,(entry.build?'b':'g')+entry.id+solid,(k,at)=>{
        const from=k.parts.length;
        figure(k,at(0),entry,.078);
        if(!solid)haunt(k,from,0x7fc4b6);
        if(own)k.bind(at(0),()=>k.ball([.036,.034,.01],.012,0x6dffb0,M.glow));
      });
    }
  }
  draw(dt){
    const {props,xr,g}=this,b=g.b;
    this.time+=dt;
    if(this.on&&Math.hypot(b[O.x]-this.at[0],b[O.z]-this.at[1])>4.5*b[O.factor])this.toggle(false);
    this.t=clamp(this.t+(this.on?dt/.32:-dt/.2),0,1);
    if(!this.t){props.hide(Slot.tray,1);props.hide(Slot.cups);props.hide(Slot.belt,6);props.hide(Slot.pieces,6);props.hide(Slot.result);props.hide(Slot.aid,4);return}
    this.shelves();
    const u=smooth(this.t),from=add(xr.head.p,rotate(qy(xr.torso),[.15,-.2,.12]));
    const p=add(mul(from,1-u),mul(this.pose.p,u));p[1]+=.12*Math.sin(u*pi);
    const {q}=this.pose,scale=.2+.8*u,to=v=>add(p,rotate(q,mul(v,scale)));
    props.set(Slot.tray,p,q,scale);props.set(Slot.cups,p,q,scale);
    if(Math.abs(this.offset)<.001)this.offset=0;
    else if(!this.grasp.hands.some(h=>h.hold?.dragging))this.offset*=Math.exp(-dt*11);
    const hot=this.grasp.hands.map(h=>h.part).filter(Boolean);
    for(let i=0;i<5;i++){
      const entry=catalog[this.scroll+i],on=entry===this.pick,near=hot.some(part=>part.kind==='belt'&&part.id===this.scroll+i);
      const y=beltY+(on?.03:near?.014:0)+.003*Math.sin(this.time*1.7+i);
      const edge=1-clamp((Math.abs((i-2)*pitch-this.offset)-.23)/.05,0,1);
      props.set(Slot.belt+i,to([(i-2)*pitch-this.offset,y,beltZ]),qmul(q,qy(this.time*(on?1.4:.35)+i)),scale*(on?1.25:near?1.14:1)*Math.max(.05,edge));
    }
    const kinds=this.pick?wanted(this.pick):[...this.placed],bill=this.pick?recipe(b,this.pick.spec):null;
    const full=this.pick&&!this.result&&kinds.every(id=>this.placed.has(id));
    if(full&&bill.ready){
      this.fuse+=dt/.95;
      if(this.fuse>=1){this.finish();return}
    }else this.fuse=0;
    const spin=this.time*.6+this.fuse*this.fuse*9;
    for(let i=0;i<6;i++){
      const id=kinds[i],slot=Slot.pieces+i;
      if(id===undefined||this.result){props.hide(slot);continue}
      const there=this.placed.has(id),a=spin+i*tau/kinds.length,r=(kinds.length>1?.047:0)*(1-this.fuse);
      props.model(slot,1,(there?'on':'want')+id,(k,at)=>{const start=k.parts.length;loose(k,at(0),.062,q=>pickup(q,id,0,0));if(!there)haunt(k,start)});
      props.set(slot,to([Math.sin(a)*r,.05+this.fuse*.075,pad[2]+Math.cos(a)*r]),qmul(q,qy(-a)),scale*(1-.35*this.fuse));
    }
    if(this.result){
      const e=this.result;
      props.model(Slot.result,1,'result'+e.build+e.id,(k,at)=>figure(k,at(0),e,.15));
      props.set(Slot.result,to([0,.135+.006*Math.sin(this.time*2.4),pad[2]]),qmul(q,qy(this.time*1.1)),scale);
    }else props.hide(Slot.result);
    // Glowing rims point to the cups that are still needed.
    const missing=this.pick&&!this.result?kinds.filter(id=>!this.placed.has(id)&&this.qty(id)>0):[];
    for(let i=0;i<4;i++){
      if(missing[i]===undefined){props.hide(Slot.aid+i);continue}
      const [x,z]=cups[missing[i]];
      props.set(Slot.aid+i,to([x,.018+.004*Math.sin(this.time*5),z]),q,.082+.006*Math.sin(this.time*5));
    }
    if(this.t===1)this.label(to,q);
  }
  label(to,q){
    const {xr,g}=this,b=g.b,entry=this.result||this.pick,hot=this.grasp.hands.map(h=>h.part).find(p=>p?.kind==='cup'||p?.kind==='belt');
    const peek=!entry&&hot?.kind==='belt'?catalog[hot.id]:entry,supply=!entry&&hot?.kind==='cup'?hot.id:-1;
    const r=peek?recipe(b,peek.spec):null;
    const lesson=xr.lessons.active?xr.lessons.message()?.text:'';
    const key=[lesson,peek?.build,peek?.id,!!this.result,supply,supply>=0?this.qty(supply):'',r?.bill.map(p=>p.qty+'/'+p.need).join(),r?.reason,[...this.placed].join('+')].join();
    const card=xr.cards.paint(Note.bench,key,(v,w)=>{
      if(supply>=0){
        v.text(items[supply],50,98,62,gold,700,'"Barlow Condensed",sans-serif');
        v.text(infinite(b)?'As many as you like':this.qty(supply)+' in your pack',50,180,36,cream);
        v.prose(supply===Item.seed?'Eat it, or hold it out to something with six legs.':'Pick it up and set it on the round pad.',50,264,880,3,34,fog);return;
      }
      if(!peek){
        v.text('Field workshop',50,98,62,gold,700,'"Barlow Condensed",sans-serif');
        v.prose(lesson||'Pick a little model from the belt to see what it needs. Or drop supplies on the round pad and see what they make. Drag the belt for more.',50,186,890,4,35,cream);return;
      }
      v.text(peek.spec.name,50,82,60,gold,700,'"Barlow Condensed",sans-serif','left',600);
      v.text(this.result?peek.build?'Pick it up, then point at the ground':'Pick it up. It’s yours':r.reason,950,82,27,r.ready||this.result?'#aef7c9':'#ffb199',800,undefined,'right',350);
      v.prose(lesson&&entry?this.result?lesson:'Now set one of each on the round pad.':peek.spec.description,50,160,900,2,lesson?36:31,cream);
      if(this.result){v.prose(peek.spec.description,50,280,900,2,30,fog);return}
      if(r.maxed)return;
      r.bill.forEach((item,i)=>{
        const x=50+i*305,done=this.placed.has(item.id);
        v.box(x,250,287,130,done?'#3b6a4a':'#20392e',20,done?'#aef7c9':'#b4d4c53e');
        v.art('item',item.id,x+66,315,104);
        v.text(item.name,x+128,292,25,cream,750,undefined,'left',150);
        v.text((infinite(b)?'∞':item.qty)+' / '+item.need,x+128,338,31,item.ready?'#b9efbb':'#ff907c',800);
      });
    });
    void card;
    xr.overlay.card(Note.bench,to([0,.285,-.215]),qmul(q,qx(-.38)),.46,.198);
  }
}
