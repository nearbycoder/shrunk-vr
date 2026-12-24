import { Out as O, Kind as K, Msg, Species } from '../schema.js';
import { IN_HEAD } from '../bxr/abi.js';
import { rotate } from '../engine/view.js';

const sounds=new Map([
  [Msg.got,'pickup'],[Msg.made,'craft'],[Msg.constructed,'craft'],[Msg.removed,'click'],
  [Msg.riding,'land'],[Msg.alight,'land'],[Msg.fed,'pickup'],[Msg.image,'click'],
  [Msg.core,'chime'],[Msg.hit,'land'],[Msg.rest,'chime'],[Msg.eat,'pickup'],[Msg.saved,'click'],
  [Msg.move,'click'],[Msg.fixed,'chime'],[Msg.dropped,'land'],[Msg.secret,'chime'],[Msg.size,'shift'],
  [Msg.swing,'hook'],[Msg.jumper,'hook'],[Msg.route,'shift'],[Msg.bond,'chime'],[Msg.give,'craft'],
  [Msg.challenge,'chime'],[Msg.dropOff,'pickup'],[Msg.scanned,'click']
]);
const clampBeats=word=>Math.max(1,Math.min(3,Math.round(word.length/3)));
// All loops and effects are authored recordings. The mixer spatialises them in the
// same ant-scale coordinates as the game, including the tracked XR viewer.
export class Soundscape {
  constructor(opts){
    this.prefs=opts;this.bank=new Map();this.loops=new Map();
    this.nextMusic=0;this.nextFly=4;this.level=null;this.audioTime=0;
    this.prev=-1;
  }
  activate(){
    if(!this.prefs.sound||!globalThis.AudioContext)return;
    if(!this.ctx){
      try{
        this.ctx=new AudioContext({latencyHint:'interactive'});
        this.master=this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.master.gain.value=this.prefs.volume/100;
        for(const id of ['click','craft','chime','pickup','land','shift','hook'])this.load(id);
      }catch{return}
    }
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
  }
  load(id){
    if(!this.bank.has(id))this.bank.set(id,fetch(new URL('../sound/'+id+'.mp3',import.meta.url))
      .then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()})
      .then(raw=>this.ctx.decodeAudioData(raw)).catch(()=>null));
    return this.bank.get(id);
  }
  volume(muted=false){
    this.muted=muted;
    if(this.master)this.master.gain.setTargetAtTime(muted||!this.prefs.sound?0:this.prefs.volume/100,this.ctx.currentTime,.027);
    if(!this.prefs.music)this.stop('score');
  }
  stop(key,seconds=.65){
    const t=this.loops.get(key);
    if(!t)return;
    this.loops.delete(key);
    const now=this.ctx.currentTime;
    if(t.source){
      t.gain.gain.setTargetAtTime(0,now,seconds/4);
      t.source.stop(now+seconds);
    }
  }
  async play(id,volume=.6,at=null,key='',repeat=true){
    if(!this.ctx||!this.prefs.sound)return;
    const ctx=this.ctx,t={id};
    if(key){
      if(this.loops.get(key)?.id===id)return;
      this.stop(key);
      this.loops.set(key,t);
    }
    const start=ctx.currentTime;
    const audio=await this.load(id);
    if(!audio||ctx.state==='closed'||(key&&this.loops.get(key)!==t)||(!key&&ctx.currentTime-start>.35))return;
    const source=t.source=ctx.createBufferSource();
    const gain=t.gain=ctx.createGain();
    source.buffer=audio;source.loop=!!key&&repeat;
    gain.gain.value=key?0:volume;
    if(key)gain.gain.setTargetAtTime(volume,ctx.currentTime,.24);
    if(at){
      const p=t.panner=ctx.createPanner();
      p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=3.8;p.maxDistance=36;p.rolloffFactor=1.17;
      p.setPosition(...at);
      source.connect(p);p.connect(gain);
    }else source.connect(gain);
    gain.connect(this.master);source.start();
    source.onended=()=>{
      source.disconnect();gain.disconnect();t.panner?.disconnect();
      if(key&&this.loops.get(key)===t)this.loops.delete(key);
    };
  }
  notice(sim){
    const b=sim.state,m=b[O.notice],id=sounds.get(m);
    if(!id)return;
    if(m===Msg.riding&&b[O.arg]===23)this.play('rail',.63);
    const at=[Msg.move,Msg.fed,Msg.core,Msg.got].includes(m)?sim.target(b[O.near]):null;
    this.play(id,m===Msg.size?.42:.56,at?Array.from(at):null);
  }
  frame(sim,dt){
    const ctx=this.ctx;
    if(!ctx||!dt||this.muted||!this.prefs.sound||ctx.state!=='running')return;
    const b=sim.state,x=sim.x.input,ear=ctx.listener;
    const origin=x.subarray(IN_HEAD,IN_HEAD+3);
    const orientation=x.subarray(IN_HEAD+3,IN_HEAD+7);
    ear.setPosition(...origin);
    ear.setOrientation(...rotate(orientation,[0,0,-1]),...rotate(orientation,[0,1,0]));
    if(this.prev!==b[O.ground]){
      if(this.prev===0&&this.fallSpeed<-4.5)this.play('land',.36);
      this.prev=b[O.ground];
    }
    this.fallSpeed=b[O.vy];
    this.audioTime+=dt;
    this.check=(this.check||0)-dt;
    if(this.check>0&&this.level===sim.level)return;
    this.check=.09;
    const room=b[O.zone],night=Math.sin(Math.PI*2*(b[O.clock]/420-.1))<-.25;
    if(this.level!==sim.level){
      this.level=sim.level;
      this.water=sim.level.nodes.find(n=>n.kind===K.water);
      this.cat=sim.level.nodes.find(n=>n.kind===K.critter&&n.sub===Species.cat);
      for(const key of ['water','cat'])this.stop(key);
    }
    const ambient=room===0?night?'night':'garden':room>=4?'lab':'home';
    this.play(ambient,.51,null,'air');
    if(!room&&b[O.weather]===5)this.play('rain',.41,null,'rain');
    else this.stop('rain');
    if(this.water){
      this.play('stream',.48,this.water.pos,'water');
      const p=this.water.pos;
      this.loops.get('water')?.panner?.setPosition(Math.min(p[0]+this.water.half[0],Math.max(p[0]-this.water.half[0],origin[0])),p[1],p[2]);
    }
    if(this.cat){
      const p=sim.target(this.cat.id);
      this.play('purr',.5,p,'cat');this.loops.get('cat')?.panner?.setPosition(...p);
    }
    if(this.audioTime>this.nextFly){
      const flying=sim.level.nodes.find(n=>{
        if(n.kind!==K.critter||![Species.dragonfly,Species.bee,Species.moth,Species.butterfly].includes(n.sub))return false;
        const p=sim.target(n.id);
        return Math.hypot(origin[0]-p[0],origin[1]-p[1],origin[2]-p[2])<9;
      });
      if(flying){
        this.play('wings',.39,Array.from(sim.target(flying.id)));
        this.nextFly=this.audioTime+9;
      }
    }
    if(this.prefs.music&&this.audioTime>=this.nextMusic&&!this.loops.has('score')){
      this.play(room>=3||night?'borough':'theme',.24,null,'score',false);
      this.nextMusic=this.audioTime+155;
    }
  }
  // Small synthesised cues for things that have no recording: Pip's chirpy
  // clockwork voice, a bite of seed and the bell of a finished step.
  tone(freq,at,seconds,volume,type='triangle',to=freq,out=this.master){
    const {ctx}=this,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),at+seconds);
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+seconds);
    o.connect(g);g.connect(out);o.start(at);o.stop(at+seconds+.02);
  }
  get live(){return !!this.ctx&&this.ctx.state==='running'&&this.prefs.sound&&!this.muted}
  chirp(text,position){
    if(!this.live)return;
    const {ctx}=this,p=ctx.createPanner(),start=ctx.currentTime+.03;
    p.panningModel='HRTF';p.refDistance=3;p.rolloffFactor=.8;p.setPosition(...position);p.connect(this.master);
    const words=text.split(/\s+/).slice(0,13);
    let at=start;
    for(const word of words){
      const beats=clampBeats(word);
      for(let i=0;i<beats;i++){
        const code=word.charCodeAt(i*2%word.length)%17,rise=/[?]$/.test(word)?1.45:/[!]$/.test(word)?1.2:.93;
        this.tone(640+code*31,at,.075,.085,'triangle',(640+code*31)*rise,p);
        this.tone(1290+code*62,at,.04,.018,'square',1290*rise,p);
        at+=.082;
      }
      at+=/[.,!?]$/.test(word)?.15:.042;
    }
    setTimeout(()=>p.disconnect(),(at-ctx.currentTime+.5)*1000);
  }
  ding(){
    if(!this.live)return;
    const t=this.ctx.currentTime;
    [784,1175,1568].forEach((f,i)=>this.tone(f,t+i*.085,.55,.11,'sine'));
  }
  crunch(){
    if(!this.live)return;
    const {ctx}=this,t=ctx.currentTime;
    for(let n=0;n<3;n++){
      const size=Math.floor(ctx.sampleRate*.07),buffer=ctx.createBuffer(1,size,ctx.sampleRate),d=buffer.getChannelData(0);
      for(let i=0;i<size;i++)d[i]=(Math.random()*2-1)*(1-i/size)**2*(i%7<3?1:.35);
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      source.buffer=buffer;filter.type='bandpass';filter.frequency.value=1500-n*240;filter.Q.value=.8;gain.gain.value=.5;
      source.connect(filter);filter.connect(gain);gain.connect(this.master);source.start(t+n*.135);
    }
  }
  dispose(){this.ctx?.close().catch(()=>{})}
}
