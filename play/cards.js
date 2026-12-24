import * as A from '../bxr/abi.js';
import { Ink, font, condensed } from './slate.js';

// Short printed notes that live beside the thing they describe. Each owns a
// small texture and is only repainted when its words change.
export const Note={tag:0,wrist:1,speech:2,bench:3,toast:4};
const size=[[680,150],[720,500],[1000,380],[1000,430],[860,112]];
export const cream='#fff8e4',gold='#ffd367',fog='#becdc2',green='#12251d',tile='#20392e',mint='#7bf0cf',red='#ff6b59';
export class Cards {
  constructor(renderer,overlay,images){
    this.renderer=renderer;this.overlay=overlay;
    this.ink=size.map(([w,h])=>new Ink(w,h));
    for(const ink of this.ink){ink.images=images;ink.key='';ink.fresh=-1}
    document.fonts.ready.then(()=>{for(const ink of this.ink)ink.key=''});
  }
  paint(i,key,draw,border='#ccd99483'){
    const ink=this.ink[i];
    if(ink.key===key&&ink.fresh===this.overlay.fresh)return ink;
    ink.key=key;ink.fresh=this.overlay.fresh;ink.targets.length=0;
    const {ctx:c,canvas:{width:w,height:h}}=ink;
    c.clearRect(0,0,w,h);c.textBaseline='middle';
    if(border){
      const shade=c.createLinearGradient(0,0,0,h);
      shade.addColorStop(0,'#1c3a2ffa');shade.addColorStop(1,'#0a1a14fa');
      ink.box(3,3,w-6,h-6,shade,Math.min(34,h*.32),border);
    }
    draw(ink,w,h);
    this.renderer.setTexture(A.TEX_AHEAD+1+i,ink.canvas);
    return ink;
  }
}
export { font, condensed };
