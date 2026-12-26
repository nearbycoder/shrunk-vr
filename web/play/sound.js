import { Out as O, Kind as K, Msg, Species, Control as C } from '../schema.js';
import { IN_HEAD } from '../bxr/abi.js';
import { lines, foley, postCue } from './cues.js';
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
    this.prefs=opts;this.bank=new Map();this.retry=new Map();
    this.loops=new Map();this.shots=new Set();this.lastSound=new Map();
    this.nextMusic=0;this.nextFly=4;this.level=null;this.audioTime=0;
    this.prev=-1;this.hang=0;this.said=new Set();this.caption='';
  }
  get enabled(){return this.prefs.sound&&this.prefs.volume>0&&!this.muted}
  get live(){return this.enabled&&this.ctx?.state==='running'}
  activate(){
    this.unlocked=true;
    if(!this.prefs.sound||!globalThis.AudioContext)return;
    if(!this.ctx){
      try{
        const ctx=this.ctx=new AudioContext({latencyHint:'interactive'});
        this.master=ctx.createGain();
        this.master.gain.value=0;
        this.master.connect(ctx.destination);
        this.buses={};
        for(const layer of ['music','effects','voice']){
          const bus=this.buses[layer]=ctx.createGain();
          bus.connect(this.master);
        }
      }catch{this.dispose();return}
      this.volume(this.muted);
    }else this.resume();
  }
  resume(){
    const {ctx}=this;
    if(!ctx||!this.enabled||ctx.state==='closed')return;
    if(!this.resuming&&(ctx.state==='suspended'||ctx.state==='interrupted')){
      this.resuming=ctx.resume().catch(()=>{}).finally(()=>{this.resuming=null});
    }
  }
  load(id){
    if(this.bank.has(id))return this.bank.get(id);
    if(performance.now()<this.retry.get(id))return null;
    const request=fetch(new URL('../sound/'+id+'.mp3',import.meta.url),{signal:AbortSignal.timeout?.(15000)})
      .then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()})
      .then(raw=>this.ctx.decodeAudioData(raw))
      .catch(()=>{
        // A failed decode or a lost connection mustn't strand a loop or
        // hammer the network on every frame. A new event can try again.
        this.bank.delete(id);this.retry.set(id,performance.now()+15000);
        return null;
      });
    this.bank.set(id,request);
    return request;
  }
  mix(){
    const {ctx,buses,prefs}=this,reading=!!this.loops.get('speech')?.source;
    for(const layer of ['music','effects','voice']){
      const gain=buses[layer].gain;
      const level=reading&&layer==='music' ? .34 : reading&&layer==='effects' ? .68 : 1;
      // A fade scheduled on a frozen clock would leak into the next scene.
      if(ctx.state!=='running')gain.setValueAtTime(prefs[layer]?level:0,ctx.currentTime);
      else gain.setTargetAtTime(prefs[layer]?level:0,ctx.currentTime,reading||!prefs[layer] ? .025 : .15);
    }
  }
  volume(muted=false){
    if(muted&&!this.muted)this.dismiss();
    this.muted=muted;
    const {ctx,prefs}=this;
    if(!ctx)return;
    clearTimeout(this.suspend);
    const target=this.enabled?Math.min(1,prefs.volume/100):0;
    this.master.gain.setTargetAtTime(target,ctx.currentTime,.012);
    if(!this.enabled||!prefs.voice){this.stop('speech',.035);this.hush()}
    if(!this.enabled||!prefs.effects){
      for(const t of this.shots)this.fade(t,.035);
    }
    if(!prefs.effects)for(const key of ['air','rain','water','cat'])this.stop(key,.06);
    if(!prefs.music){this.stop('score',.06);this.nextMusic=this.audioTime}
    this.mix();
    if(!this.enabled){
      // A pending decode has no position to resume. Re-evaluate the room
      // and the player's settings before using that buffer.
      for(const t of this.loops.values())if(!t.source)this.forget(t);
      // Leave a short fade before freezing the score and ambience in place.
      this.suspend=setTimeout(()=>{
        if(!this.enabled&&ctx.state==='running')ctx.suspend().catch(()=>{});
      },90);
      return;
    }
    this.resume();
    if(prefs.voice)this.load('pip');
    if(prefs.effects)for(const id of ['post-foley','click','craft','chime','pickup','land','shift','hook'])this.load(id);
  }
  forget(t){
    if(!t.key)this.shots.delete(t);
    else if(this.loops.get(t.key)===t){
      this.loops.delete(t.key);
      if(t.key==='speech')this.mix();
    }
  }
  fade(t,seconds){
    this.forget(t);
    if(!t.source)return;
    if(this.ctx.state!=='running'){
      t.source.disconnect();t.source.stop();
      return;
    }
    const now=this.ctx.currentTime;
    t.gain.gain.cancelScheduledValues(now);
    t.gain.gain.setTargetAtTime(0,now,seconds/4);
    t.source.stop(now+seconds);
  }
  stop(key,seconds=.65){
    const t=this.loops.get(key);
    if(t)this.fade(t,seconds);
  }
  async play(id,volume=.6,at=null,key='',repeat=true){
    const line=lines[id],detail=foley[id],cue=line||detail;
    const layer=line?'voice':key==='score'?'music':'effects';
    if(!this.ctx||!this.enabled||!this.prefs[layer])return;
    const ctx=this.ctx,t={id,key},start=performance.now();
    if(key){
      if(this.loops.get(key)?.id===id)return;
      this.stop(key);
      this.loops.set(key,t);
    }else{
      if(start-this.lastSound.get(id)<(detail?110:45))return;
      this.lastSound.set(id,start);
      if(detail)for(const old of this.shots)if(old.id===id)this.fade(old,.025);
      if(this.shots.size>=12)this.fade(this.shots.values().next().value,.025);
      this.shots.add(t);
    }
    const audio=await this.load(line?'pip':detail?'post-foley':id);
    if(this.resuming)await this.resuming;
    if(key?this.loops.get(key)!==t:!this.shots.has(t))return;
    if(!audio||!this.live||!this.prefs[layer]||((!key||line)&&performance.now()-start>400)){
      this.forget(t);return;
    }
    const source=t.source=ctx.createBufferSource();
    const gain=t.gain=ctx.createGain();
    source.buffer=audio;source.loop=!!key&&repeat;
    gain.gain.value=key&&!line?0:volume;
    if(key&&!line)gain.gain.setTargetAtTime(volume,ctx.currentTime,.24);
    if(at){
      const p=t.panner=ctx.createPanner();
      p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=3.8;p.maxDistance=36;p.rolloffFactor=1.17;
      p.setPosition(...at);
      source.connect(p);p.connect(gain);
    }else source.connect(gain);
    gain.connect(this.buses[layer]);
    source.onended=()=>{
      source.disconnect();gain.disconnect();t.panner?.disconnect();
      // The opening cue only plays once. Release its stereo PCM afterwards.
      if(id==='leaf-post')this.bank.delete(id);
      this.forget(t);
    };
    if(line)this.mix();
    if(cue)source.start(ctx.currentTime+(line ? .09 : 0),cue.at,cue.length);
    else source.start();
    if(key==='score'){this.nextMusic=this.audioTime+155;if(id==='leaf-post')this.playedPost=true}
  }
  // A sprint can power the ferry during the last breath of the greeting.
  // Allow a brief handoff, never a backlog or a delayed climbing tip.
  speak(id){
    if(this.said.has(id)||this.muted)return;
    if(this.caption&&(this.captionTime>1||id==='climb'))return;
    if(this.loops.get('speech')?.source){
      this.handoff={id,until:performance.now()+300};
      return;
    }
    this.said.add(id);this.hush();
    this.caption=lines[id].text;this.captionTime=lines[id].length+.75;
    this.play(id,.65,null,'speech',false);
  }
  dismiss(){
    this.caption='';this.handoff=null;this.stop('speech',.04);this.hush();
  }
  notice(sim){
    const b=sim.state,m=b[O.notice],id=sounds.get(m),post=postCue(sim);
    if(post?.line)this.speak(post.line);
    if(post?.effect){
      const wheel=post.effect==='ratchet'||post.effect==='latch';
      const at=wheel&&sim.controls[C.xr]<2?sim.level.nodes.find(n=>n.kind===K.control)?.pos:null;
      this.play(post.effect,wheel ? .82 : .72,at);
      return;
    }
    if(!id)return;
    if(m===Msg.riding&&b[O.arg]===23)this.play('rail',.63);
    const at=[Msg.move,Msg.fed,Msg.core,Msg.got].includes(m)?sim.target(b[O.near]):null;
    this.play(id,m===Msg.size ? .42 : post?.line ? .3 : .56,at?Array.from(at):null);
  }
  frame(sim,dt,arriving=false){
    if(!dt||this.muted)return;
    const b=sim.state;
    if(this.caption&&(this.captionTime-=dt)<=0)this.caption='';
    if(this.handoff&&!this.loops.get('speech')?.source){
      const {id,until}=this.handoff;this.handoff=null;
      if(performance.now()<until)this.speak(id);
    }
    if(this.welcome&&this.unlocked&&!arriving){
      this.welcome=false;
      if(!b[O.zone]&&!(b[O.cleared]&1)&&b[O.timer]<30)this.speak('hello');
    }
    this.hang=b[O.hang]?this.hang+dt:0;
    if(this.hang>=.4&&this.hang-dt<.4&&this.prefs.guidance)this.speak('climb');
    const ctx=this.ctx;
    if(!this.live)return;
    const x=sim.x.input,ear=ctx.listener;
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
    if(this.prefs.music&&this.audioTime>=this.nextMusic&&!this.loops.has('score')){
      const score=!this.playedPost&&room===0?'leaf-post':room>=3||night?'borough':'theme';
      this.play(score,score==='leaf-post' ? .38 : .24,null,'score',false);
    }
    if(!this.prefs.effects)return;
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
  }
  // Small synthesised cues for things that have no recording: Pip's chirpy
  // clockwork voice, a bite of seed and the bell of a finished step.
  transient(source,gain){
    const t={source,gain};
    this.shots.add(t);
    source.onended=()=>{source.disconnect();gain.disconnect();this.shots.delete(t)};
  }
  tone(freq,at,seconds,volume,type='triangle',to=freq,out=this.buses.effects){
    const {ctx}=this,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),at+seconds);
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+seconds);
    if(out===this.buses.effects)this.transient(o,g);
    o.connect(g);g.connect(out);o.start(at);o.stop(at+seconds+.02);
  }
  hush(){
    clearTimeout(this.chirpEnd);
    this.chirper?.disconnect();this.chirper=null;
  }
  chirp(text,position){
    if(!this.live||!this.prefs.voice||this.caption||this.hang)return;
    this.hush();
    const {ctx}=this,p=ctx.createPanner(),start=ctx.currentTime+.03;
    p.panningModel='HRTF';p.refDistance=3;p.rolloffFactor=.8;p.setPosition(...position);p.connect(this.buses.voice);this.chirper=p;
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
    this.chirpEnd=setTimeout(()=>this.hush(),(at-ctx.currentTime+.5)*1000);
  }
  ding(){
    if(!this.live||!this.prefs.effects)return;
    const t=this.ctx.currentTime;
    [784,1175,1568].forEach((f,i)=>this.tone(f,t+i*.085,.55,.11,'sine'));
  }
  crunch(){
    if(!this.live||!this.prefs.effects)return;
    const {ctx}=this,t=ctx.currentTime;
    for(let n=0;n<3;n++){
      const size=Math.floor(ctx.sampleRate*.07),buffer=ctx.createBuffer(1,size,ctx.sampleRate),d=buffer.getChannelData(0);
      for(let i=0;i<size;i++)d[i]=(Math.random()*2-1)*(1-i/size)**2*(i%7<3?1:.35);
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      source.buffer=buffer;filter.type='bandpass';filter.frequency.value=1500-n*240;filter.Q.value=.8;gain.gain.value=.5;
      this.transient(source,gain);
      source.connect(filter);filter.connect(gain);gain.connect(this.buses.effects);source.start(t+n*.135);
    }
  }
  dispose(){
    clearTimeout(this.suspend);this.hush();
    this.shots.clear();this.loops.clear();this.bank.clear();
    this.ctx?.close().catch(()=>{});this.ctx=null;
  }
}
