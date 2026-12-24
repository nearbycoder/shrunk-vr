import { Out as O, Gear, Size } from '../schema.js';
import { sizes, has } from '../content.js';
import { statusText, task, unlockText, infinite } from '../ui/guide.js';
import { S, M, qx, qy, pi, tau, brass, ivory, ink, red, light, zero, identity } from '../levels/kit.js';
import { add, sub, mul, norm, rotate, qmul, clamp } from '../engine/view.js';
import { dot, panelHit } from './space.js';
import { Slot } from './props.js';
import { Note, gold, fog, cream, tile, mint, green } from './cards.js';

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),length=v=>Math.hypot(...v);
const notch=.62;
// A scale dial is buckled to the back of the other glove. Turn the wrist over
// to read it, or take hold of the rim and twist to change size.
export class Wrist {
  constructor(xr){
    this.xr=xr;this.g=xr.g;this.turn=0;this.open=0;this.gazed=0;this.pick=-1;this.poked='';
    xr.props.model(Slot.dial,2,'dial',(k,at)=>{
      k.bind(at(0),()=>{
        k.soft([0,-.004,0],[.034,.012,.074],0x5b2c1c,M.linen);
        k.bezel(zero,.056,.014,0xb06c2c,M.metal);
        k.rod([0,.0075,0],.045,.002,0xfff0cd,M.lacquer);
        for(let i=0;i<5;i++){
          const a=(i-2)*notch;
          k.soft([Math.sin(a)*.0165,.0092,-Math.cos(a)*.0165],[.0022,.001,.006],i===1?red:0x1c2b32,M.clay,qy(-a));
        }
        k.part(S.dome,M.glass,0xc9fff2,[0,.0085,0],[.045,.016,.045]);
        k.ball([0,.0105,0],.006,brass,M.metal);
      });
      k.bind(at(1),()=>{
        k.part(S.ring,M.metal,brass,[0,.0045,0],[.064,.05,.064]);
        for(let i=0;i<20;i++){const a=i*tau/20;k.soft([Math.sin(a)*.0305,.0045,Math.cos(a)*.0305],[.0034,.0085,.0042],0x8a4f1f,M.metal,qy(a))}
        k.soft([0,.0105,-.0098],[.0026,.0016,.017],red,M.glow);
      });
    });
  }
  get side(){return 1-this.xr.primary}
  get hand(){return this.xr.grasp.hands[this.side]}
  place(h=this.hand){
    if(!h.on||!h.wrist)return null;
    return {p:add(h.wrist.p,rotate(h.wrist.q,[0,.0345,.032])),q:h.wrist.q};
  }
  over(h){
    if(h.side===this.side||this.xr.lessons?.locks('dial'))return null;
    const at=this.place();
    return at&&length(sub(h.at,at.p))<.062?{kind:'ring'}:null;
  }
  angle(h){
    const {q}=this.place(),x=rotate(h.wrist.q,[1,0,0]);
    return Math.atan2(dot(x,rotate(q,[0,0,-1])),dot(x,rotate(q,[1,0,0])));
  }
  grab(h){
    if(!this.over(h))return false;
    this.xr.grasp.start(h,'ring',{last:this.angle(h),turned:0,pose:'pinch'});
    this.pick=this.g.b[O.size];this.xr.grasp.pulse(h,.45,34);this.g.audio.play('click',.3);
    return true;
  }
  twist(h,o){
    if(!this.place())return;
    const now=this.angle(h);
    o.turned-=wrap(now-o.last);o.last=now;this.turn=clamp(o.turned,-3.2,3.2);
    const from=this.g.b[O.size],pick=clamp(from+Math.round(o.turned/notch),0,Size.human);
    if(pick!==this.pick){
      this.pick=pick;
      const ok=has(this.g.b[O.unlocked],pick);
      for(const side of [0,1])this.xr.input.pulse(side,ok?.7:.25,ok?45:120);
      this.g.audio.play('click',.5);
    }
  }
  release(h,o){
    const {g}=this,pick=this.pick;this.pick=-1;
    if(pick<0||pick===g.b[O.size]){if(o.t<.3)this.open=2.5;return}
    this.xr.lessons?.event('dial',pick);
    g.shift(pick);
  }
  buttons(){return [['map','map','Map'],['journal','book','Journal'],['home','gear','Menu']]}
  draw(dt){
    const {xr,g}=this,{props,head}=xr,b=g.b,at=this.place();
    if(!at||xr.lessons?.arriving){props.hide(Slot.dial,2);this.glance=false;return}
    const twisting=this.pick>=0;
    if(!twisting)this.turn*=Math.exp(-dt*9);
    const base=(b[O.size]-2)*notch;
    props.set(Slot.dial,at.p,at.q);
    props.set(Slot.dial+1,at.p,qmul(at.q,qy(-(base+this.turn))));
    // Glancing means the dial faces the eyes and sits near the middle of view.
    const to=sub(head.p,at.p),near=length(to),up=rotate(at.q,[0,1,0]),toward=mul(to,1/near);
    const facing=dot(up,toward),ahead=dot(mul(toward,-1),head.d);
    const look=facing>.7&&ahead>.77&&near<.62&&!this.hand.hold&&!xr.lessons?.locks('wrist')&&!xr.bench.on;
    this.gazed=look?this.gazed+dt:0;
    if(this.gazed>.18)this.open=.35;
    this.open=Math.max(0,this.open-dt);
    this.glance=this.open>0&&!g.busy;
    if(twisting){this.label(at);return}
    if(!this.glance){this.poked='';return}
    this.gazing=(this.gazing||0)+dt;
    if(this.gazing>.9)xr.lessons?.event('watch');
    const size=sizes[b[O.size]],line=task(g.sim,g.hud.pinned);
    const place=add(at.p,add(mul(toward,.05),[0,.135,0]));
    const face=norm(sub(head.p,place)),yaw=Math.atan2(face[0],face[2]),pitch=-Math.asin(clamp(face[1],-1,1));
    const card={p:place,q:qmul(qy(yaw),qx(pitch)),w:.245,h:.17};
    const other=xr.grasp.hands[1-this.side];
    const poke=other.on?this.press(card,other):'';
    const key=[line,size.id,Math.ceil(b[O.hp]),Math.ceil(b[O.food]),Math.round(b[O.stamina]/4),statusText(b,g.sim.level),poke].join('|');
    const view=xr.cards.paint(Note.wrist,key,(v,w)=>{
      v.prose(line,36,58,w-72,2,39,cream);
      v.box(36,146,w-72,2,'#a5b19d40',1);
      [['heart',b[O.hp],'#ff6b59'],['seed',b[O.food],gold],['spark',b[O.stamina],mint]].forEach(([art,n,color],i)=>{
        const y=186+i*48;
        v.icon(art,58,y,32,color);
        v.box(88,y-9,320,18,'#ffffff1f',9);v.box(88,y-9,Math.max(18,320*clamp(n/100,0,1)),18,color,9);
      });
      v.text(size.name,440,190,36,gold,800);v.text(size.height,440,234,30,fog,700);
      v.text(statusText(b,g.sim.level)+(b[O.mode]<2?' parts':''),440,281,30,fog,700);
      this.buttons().forEach(([id,art,label],i)=>{
        const x=36+i*220;
        v.area(id,x,336,206,126);
        v.box(x,336,206,126,poke===id?gold:tile,22,poke===id?cream:'#d2f0c74a');
        v.icon(art,x+103,382,46,poke===id?green:gold);
        v.text(label,x+103,434,28,poke===id?green:cream,800,undefined,'center');
      });
    });
    this.view=view;this.card=card;
    xr.overlay.card(Note.wrist,card.p,card.q,card.w,card.h);
  }
  // The other hand presses these with a fingertip, or points and selects.
  press(card,h){
    if(!this.view)return '';
    const tip=sub(h.tip,card.p),q=[-card.q[0],-card.q[1],-card.q[2],card.q[3]],p=rotate(q,tip);
    const inside=Math.abs(p[0])<card.w*.5&&Math.abs(p[1])<card.h*.5;
    let key=inside&&p[2]<.045&&p[2]>-.05?this.view.hit({u:p[0]/card.w+.5,v:.5-p[1]/card.h}):'';
    const pushed=key&&p[2]<.012;
    if(!key){
      const hit=panelHit(h.aim,card);
      key=hit&&hit.t<1.2?this.view.hit(hit):'';
      if(key&&h.pressed&&!h.hold){this.go(key,h);return key}
    }else if(pushed&&this.poked!==key){this.poked=key;this.go(key,h);return key}
    if(!pushed)this.poked='';
    return key;
  }
  go(key,h){
    this.xr.grasp.pulse(h,.7,50);this.g.audio.play('click',.4);
    this.xr.open(key);this.open=0;
  }
  label(at){
    const {xr,g}=this,s=sizes[this.pick],ok=has(g.b[O.unlocked],this.pick),same=this.pick===g.b[O.size];
    xr.note({at:add(at.p,[0,.12,0]),title:s.name+'  ·  '+s.height,text:same?'Twist to change size':ok?'Let go to change':unlockText[this.pick],bad:!ok},.3);
  }
}
