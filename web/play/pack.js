import { Act, Mode, Out as O, Item, Msg, ModeFlag as F } from '../schema.js';
import { defaults, downloadSave, saveToDisk, playURL, download, photo, decode } from '../engine/save.js';
import { has, species } from '../content.js';
import { toolAction, notice } from '../ui/guide.js';
import { icon } from '../ui/icons.js';
import { settings, help, settingLabel } from './options.js';
import { pages, tabs, workshop, supplies, wildlife, journal, map, scale, save, pause, ending, result, credits, contact } from './pages.js';

const draw={gear:workshop,build:workshop,items:supplies,scale,wildlife,journal,map,pause,help,settings,credits,save,ending,result,contact,
  link:m=>m.g.partner?.html()||''};
const headings={contact:'Neighbours',pause:'Paused',save:'Manage save',help:'How to play',settings:'Comfort & settings',credits:'Credits',ending:'The decision',result:'Journey'};
const tabsOnly=pages.map(([id])=>id);
export class Pack {
  constructor(g){
    this.g=g;this.panel=document.getElementById('panel');this.last='gear';this.page='';
    this.chosen={gear:0,build:0,items:Item.seed,scale:1,wildlife:0,journal:0};
    this.panel.addEventListener('click',e=>{
      const b=e.target.closest('[data-cmd]');
      if(e.target===this.panel)this.close();
      else if(b){this.g.audio.play('click',.32);this.handle(b.dataset.cmd)}
      else if(e.target.closest('a'))g.save(true);
    });
    this.panel.addEventListener('input',e=>{
      const el=e.target;
      if(!el.id.startsWith('setting-'))return;
      const id=el.id.slice(8),p=g.prefs;
      p[id]=el.type==='checkbox'?el.checked:typeof p[id]==='number'?Number(el.value):el.value;
      if(el.type==='range')el.nextElementSibling.textContent=settingLabel(id,p[id]);
      if(id==='sound')g.audio.activate();
      this.g.settings();
    });
    this.panel.addEventListener('cancel',e=>{e.preventDefault();this.back()});
  }
  get isPack(){return tabsOnly.includes(this.page)}
  open(page){
    if(!Object.hasOwn(draw,page))return;
    const g=this.g;
    if(!this.panel.open){
      g.input.unlock();g.paused=true;g.audio.volume(true);
      g.save(true);
    }
    this.previous=this.page;
    this.page=page;
    if(page==='save')this.importing=null;
    if(page==='scale')this.chosen.scale=g.b[O.size];
    if(page==='journal')this.chosen.journal=g.b[O.zone];
    if(this.isPack)this.last=page;
    this.draw();
    if(!this.panel.open)this.panel.showModal();
    this.panel.querySelector('.current,.close-pack')?.focus({preventScroll:true});
    const tab=this.panel.querySelector('.tabs button[aria-pressed=true]');
    if(tab)tab.scrollIntoView({block:'nearest',inline:'center'});
  }
  revoke(){
    if(this.imageURL)URL.revokeObjectURL(this.imageURL);
    this.imageURL=null;this.blob=null;
    clearTimeout(this.noteTimer);
  }
  close(){
    const g=this.g;
    this.revoke();
    this.panel.close();
    this.panel.replaceChildren();
    g.paused=false;this.page='';
    g.audio.volume(false);g.last=0;g.dirty=true;g.hud.resample=0;
    g.input.clear();
    g.canvas.focus({preventScroll:true});
    if(!g.busy)g.save(true);
  }
  back(){
    if(this.isPack||this.page==='pause'||['ending','result','contact'].includes(this.page))this.close();
    else if(this.page==='credits'&&this.previous==='result')this.open('result');
    else this.open('pause');
  }
  note(message){
    const line=this.panel.querySelector('.pack-toast');
    if(!line)return;
    line.textContent=message;line.hidden=false;
    clearTimeout(this.noteTimer);
    this.noteTimer=setTimeout(()=>line.hidden=true,3000);
  }
  draw(stay=false){
    const e=this.panel,focus=document.activeElement?.dataset?.cmd,p=this.page;
    const old=stay?Array.from(e.querySelectorAll('.tile-grid,.pack-detail,.pack-body,.tabs,.choices,.preferences'),n=>[n.scrollLeft,n.scrollTop]):[];
    this.revoke();
    e.dataset.page=p;
    const title=headings[p]||'Field pack';
    const back=!this.isPack&&['save','help','settings','credits'].includes(p);
    e.setAttribute('aria-label',title);
    e.innerHTML='<div class="pack-inner">'+
      '<header class="pack-head">'+(back?'<button data-cmd="back" class="quiet back" aria-label="Back">'+icon('left',23)+'</button>':'<img src="../brand/mark.svg" width="31" height="31" alt="">')+
      '<h2>'+title+'</h2>'+(this.isPack?'<button class="tool-link" data-cmd="pause">'+icon('pause',17)+'<span>Pause</span></button>':'')+
      '<button class="round close-pack" aria-label="Close" data-cmd="close">'+icon('close',19)+'</button></header>'+
      (this.isPack?tabs(this):'')+
      '<div class="pack-body">'+draw[p](this)+'</div><div class="pack-toast" role="status" aria-live="polite" hidden></div></div>';
    if(stay){
      e.querySelectorAll('.tile-grid,.pack-detail,.pack-body,.tabs,.choices,.preferences').forEach((el,i)=>{
        if(old[i])el.scrollTo(...old[i]);
      });
      if(focus)Array.from(e.querySelectorAll('[data-cmd]')).find(el=>el.dataset.cmd===focus)?.focus({preventScroll:true});
    }
    if(p==='wildlife'&&has(this.g.b[O.photos],this.chosen.wildlife))this.picture();
    if(p==='link')this.g.partner?.bind(this);
  }
  async picture(){
    const frame=this.panel.querySelector('.album');
    let blob;
    try{blob=await photo(this.chosen.wildlife)}catch{return}
    if(!blob||!frame?.isConnected)return;
    this.blob=blob;
    this.imageURL=URL.createObjectURL(blob);
    const img=new Image();img.src=this.imageURL;img.alt=species[this.chosen.wildlife].name+' in the field';
    frame.replaceChildren(img);
    this.panel.querySelector('[data-cmd^="download-photo"]').hidden=false;
  }
  async import(file){
    if(!file||file.size>100000){this.note('Choose a Shrunk save under 100 KB.');return}
    const d=decode(await file.text());
    if(!d){this.note('Save unreadable or daily challenge expired.');return}
    this.importing=d;this.draw();
  }
  handle(cmd){
    const [verb,arg,extra]=cmd.split('/'),id=Number(arg),g=this.g;
    if(Object.hasOwn(draw,verb)){this.open(verb);return}
    switch(verb){
      case 'back':this.back();return;
      case 'close':this.close();return;
      case 'modes':g.changeMode();return;
      case 'ar':case 'vr':g.enter(verb);return;
      case 'select':{
        this.chosen[this.page]=id;
        this.draw(true);
        const detail=this.panel.querySelector('.pack-detail');
        if(detail)detail.scrollTop=0;
        if(detail&&matchMedia('(max-width: 690px)').matches)detail.scrollIntoView({block:'nearest'});
        return;
      }
      case 'supply':this.chosen.items=id;this.open('items');return;
      case 'recipe':this.chosen[arg]=Number(extra);this.open(arg);return;
      case 'make':
        if(this.page==='gear'){
          g.act(Act.craft,id);
          this.draw(true);this.note(notice(g.sim));
        }else{this.close();g.startBuild(id)}
        return;
      case 'tool':{
        const tool=toolAction(id,g.b);
        if(tool){this.close();g.act(tool[1])}
        return;
      }
      case 'give':g.act(Act.help,id);this.draw();return;
      case 'shift':this.close();g.shift(id);return;
      case 'pin':this.close();g.act(Act.pin,id);return;
      case 'probe':this.close();g.act(Act.probe,id);return;
      case 'visit':this.close();g.act(Act.travel,id);return;
      case 'shortcut':this.close();g.act(Act.travel,id,1);return;
      case 'time':this.close();g.act(Act.changeTime,-1,id);return;
      case 'end':this.close();g.act(Act.end,id);return;
      case 'reset':case 'eat':case 'recall':case 'recycle':
        this.close();g.act(Act[verb]);return;
      case 'defaults':
        Object.assign(g.prefs,defaults);g.settings();this.draw(true);return;
      case 'export':downloadSave(g.sim.save());return;
      case 'import':{
        const input=this.panel.querySelector('#save-file');
        input.onchange=()=>this.import(input.files[0]);
        input.click();return;
      }
      case 'accept':{
        if(!saveToDisk(this.importing.words)){this.note('Could not save. Check available storage.');return}
        // Suppress the old journey’s pagehide write when replacing this slot.
        g.busy=true;
        location.href=playURL(this.importing.words[O.mode]);return;
      }
      case 'retry':location.href=playURL(g.b[O.mode],g.b[O.zone],true);return;
      case 'download-photo':if(this.blob)download(this.blob,'shrunk-'+species[id].name.toLowerCase()+'.jpg');return;
    }
  }
}
