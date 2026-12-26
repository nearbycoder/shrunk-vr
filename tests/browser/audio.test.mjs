import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { session, button, hud, ready, moveToSprinkler, waitFor } from './browsers.mjs';
import { wear } from './arms.mjs';
import { player } from '../player.mjs';
import { Mode, Kind as K } from '../../dist/site/schema.js';
import { encode, keyFor } from '../../dist/site/engine/save.js';
import { lines, foley } from '../../dist/site/play/cues.js';

// Observe the sources the browser really schedules, including exact sprite
// regions. Keep the real context, buffers, output and clock throughout.
const listen=p=>p.addInitScript(()=>{
  window.starts=[];
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(at,offset,length){
    const a=window.game?.audio;
    if(a){
      const track=[...a.shots,...a.loops.values()].find(t=>t.source===this);
      if(track)starts.push({id:track.id,loop:this.loop,at:at||this.context.currentTime,offset,length});
    }
    return start.apply(this,arguments);
  };
});
const heard=(p,id)=>p.waitForFunction(id=>starts.some(s=>s.id===id),id);
const quiet=p=>p.waitForFunction(()=>game.audio.ctx.state==='suspended');
const peaks=p=>p.evaluate(async()=>{
  const a=game.audio,buses={...a.buses,master:a.master},levels={};
  const taps=Object.entries(buses).map(([key,node])=>{
    const tap=a.ctx.createAnalyser();
    node.connect(tap);levels[key]=0;
    return {key,node,tap};
  });
  const samples=new Float32Array(2048);
  for(let i=0;i<16;i++){
    await new Promise(resolve=>setTimeout(resolve,25));
    for(const {key,tap} of taps){
      tap.getFloatTimeDomainData(samples);
      for(const x of samples)levels[key]=Math.max(levels[key],Math.abs(x));
    }
  }
  for(const {node,tap} of taps)node.disconnect(tap);
  return levels;
});

test('A first gesture unlocks a measured mix and every shipped MP3 decodes',async t=>{
  const {open,play}=await session(t),p=await open();
  await listen(p);await play(p);
  assert.ok(await p.evaluate(()=>!game.audio.ctx&&!performance.getEntriesByType('resource').some(r=>r.name.endsWith('.mp3'))));
  await p.keyboard.press('ArrowUp');
  await heard(p,'hello');await heard(p,'leaf-post');
  assert.equal(await p.locator('#spoken span').innerText(),lines.hello.text);
  const under=await peaks(p);
  assert.ok(under.voice>.01&&under.effects>0&&under.music>0&&under.master>.01&&under.master<1,JSON.stringify(under));
  assert.ok(await p.evaluate(()=>game.audio.buses.music.gain.value<.4));
  const folder=new URL('../../dist/site/sound/',import.meta.url);
  const ids=readdirSync(folder).filter(n=>n.endsWith('.mp3')).map(n=>n.slice(0,-4));
  const added=['pip','post-foley','leaf-post'];
  assert.ok(added.reduce((n,k)=>n+statSync(new URL(k+'.mp3',folder)).size,0)<1024*1024);
  const decoded=await p.evaluate(async ids=>{
    const result={};
    for(const id of ids){
      const b=await game.audio.load(id);
      result[id]=b&&{duration:b.duration,channels:b.numberOfChannels};
    }
    return result;
  },ids);
  for(const id of ids)assert.ok(decoded[id]?.duration>0,id);
  assert.equal(decoded['leaf-post'].channels,2);
  assert.ok(Math.abs(decoded['leaf-post'].duration-47)<.1);
  for(const [file,cues] of [['pip',lines],['post-foley',foley]]){
    assert.equal(decoded[file].channels,1);
    let end=0;
    for(const c of Object.values(cues)){
      assert.ok(c.at-end>=.1&&c.at+c.length<decoded[file].duration);
      end=c.at+c.length;
    }
  }
  await p.waitForFunction(()=>game.audio.buses.music.gain.value>.95&&!game.audio.loops.has('speech'));
  const between=await peaks(p);
  assert.ok(!between.voice&&between.music>.001&&between.effects>0&&between.master<1,JSON.stringify(between));
  assert.equal(await p.evaluate(()=>starts.filter(s=>s.id==='leaf-post'&&!s.loop).length),1);
});

test('The wheel, powered latch and short crossing sound in order, with no overlapping speech',async t=>{
  const {open,play}=await session(t),p=await open();
  await listen(p);await play(p);
  await p.keyboard.down('Shift');await moveToSprinkler(p);await p.keyboard.up('Shift');
  await p.keyboard.press('e');await p.keyboard.press('e');
  await waitFor(p,'cleared',1);await heard(p,'ferry');
  assert.equal(await p.locator('#spoken span').innerText(),lines.ferry.text);
  await p.keyboard.down('w');await p.waitForFunction(()=>game.b[schema.Out.z]<7.48);await p.keyboard.up('w');
  await p.waitForTimeout(210);await p.keyboard.press('e');await heard(p,'brush');
  await p.waitForFunction(()=>game.b[schema.Out.z]<-6&&!game.b[schema.Out.moving]);
  const scheduled=await p.evaluate(()=>starts.filter(s=>s.offset!==undefined));
  const order=scheduled.map(s=>s.id);
  assert.equal(order[0],'hello');
  assert.ok(order.includes('ratchet')&&order.indexOf('ratchet')<order.indexOf('latch'));
  for(const id of ['hello','ferry','latch','brush'])assert.equal(order.filter(n=>n===id).length,1,id);
  assert.ok(order.indexOf('brush')>order.indexOf('latch')&&!order.includes('leaf'));
  for(const {id,offset,length,loop} of scheduled){
    const c=lines[id]||foley[id];
    assert.deepEqual([offset,length,loop],[c.at,c.length,false]);
  }
  assert.ok(scheduled.find(s=>s.id==='ferry').at>=scheduled[0].at+lines.hello.length);
});

test('An accepted delivery waits for the thank-you card and never replays on reload',async t=>{
  const s=await player(Mode.creative,2);t.after(()=>s.close());
  const f=s.find(K.friend);
  s.walk(-5.87,18.54).look(s.at(f));
  const {open,play}=await session(t),p=await open();
  await listen(p);
  await p.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,v)},[keyFor(Mode.creative),encode(s.s.save())]);
  await play(p,'creative',2);
  await p.keyboard.press('e');await button(p,'give/'+f.id);await quiet(p);
  assert.ok(await p.evaluate(()=>!game.hud.guide&&!starts.some(s=>s.id==='stamp')));
  await p.getByRole('button',{name:'Back to the trail'}).click();await heard(p,'delivery');await heard(p,'stamp');
  assert.equal(await p.locator('#spoken span').innerText(),lines.delivery.text);
  await p.reload();await ready(p);
  assert.ok(await p.evaluate(()=>!game.audio.ctx&&!!game.b[schema.Out.errands]));
  await p.keyboard.press('ArrowUp');await heard(p,'home');
  assert.ok(await p.evaluate(()=>!game.hud.guide&&!starts.some(s=>s.offset!==undefined)));
});

test('Focus loss, pause, mode selection and master mute silence every channel without restarting the mix',async t=>{
  const {open,play}=await session(t),p=await open();
  await listen(p);await play(p);await p.keyboard.press('ArrowUp');await heard(p,'hello');await heard(p,'leaf-post');
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await quiet(p);
  assert.ok(await p.evaluate(()=>!game.hud.guide&&!game.audio.loops.has('speech')));
  await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await p.waitForFunction(()=>game.audio.live);
  await hud(p,'pause');await quiet(p);await button(p,'modes');await quiet(p);
  await p.locator('#start-sound').uncheck();
  await p.locator('#launcher .dismiss').click();await button(p,'close');
  await quiet(p);
  assert.ok(await p.evaluate(()=>!game.paused&&!game.prefs.sound));
  assert.equal((await peaks(p)).master,0);
  await hud(p,'sound');
  await p.waitForFunction(()=>game.audio.live&&game.audio.master.gain.value>.7);
  assert.ok((await peaks(p)).master>0);
  for(const id of ['leaf-post','hello'])assert.equal(await p.evaluate(id=>starts.filter(s=>s.id===id).length,id),1);
});

test('A touch gesture gives a muted player captions and the saved layer choices survive reload',async t=>{
  const {open,play}=await session(t);
  const p=await open({options:{viewport:{width:320,height:568},hasTouch:true,isMobile:true}});
  await p.addInitScript(()=>{
    const key='shrunk-v1.preferences';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({sound:false,music:true,volume:55}));
  });
  await listen(p);await play(p);await p.touchscreen.tap(85,292);
  await p.locator('#spoken').waitFor({state:'visible'});
  assert.equal(await p.locator('#spoken span').innerText(),lines.hello.text);
  assert.ok(await p.evaluate(()=>!game.audio.ctx&&game.prefs.voice&&game.prefs.effects));
  const box=await p.locator('#spoken').boundingBox(),jump=await p.locator('#jump').boundingBox();
  assert.ok(box.y+box.height<jump.y);
  await hud(p,'pause');await button(p,'settings');
  for(const id of ['voice','effects'])await p.locator('#setting-'+id).uncheck();
  await p.locator('#setting-sound').check();
  await button(p,'close');await heard(p,'leaf-post');
  const levels=await peaks(p);
  assert.ok(levels.music>0&&!levels.voice&&!levels.effects,JSON.stringify(levels));
  assert.ok(await p.evaluate(()=>Math.abs(game.audio.master.gain.value-.55)<.01));
  await p.reload();await ready(p);
  assert.ok(await p.evaluate(()=>game.prefs.sound&&!game.prefs.voice&&!game.prefs.effects&&!game.audio.ctx));
  await p.touchscreen.tap(85,292);await heard(p,'leaf-post');
  assert.deepEqual(await p.evaluate(()=>[...game.audio.bank.keys()]),['leaf-post']);
});

test('No device, a delayed voice and a missing score leave play intact, with a clean online retry',async t=>{
  const {open,play}=await session(t);
  const silent=await open();
  await silent.addInitScript(()=>{window.AudioContext=undefined});
  await play(silent);await silent.keyboard.press('w');
  await silent.locator('#spoken').waitFor({state:'visible'});
  assert.ok(await silent.evaluate(()=>!game.audio.ctx&&game.hud.guide&&game.active));
  await silent.close();

  const p=await open();await listen(p);
  await p.addInitScript(()=>{
    const request=window.fetch;
    let offline=true;
    const slow=new Promise(resolve=>window.reconnect=()=>{offline=false;resolve();dispatchEvent(new Event('online'))});
    window.attempts=0;
    window.fetch=async(url,...args)=>{
      if(String(url).endsWith('/pip.mp3'))await slow;
      if(String(url).endsWith('/leaf-post.mp3')){
        attempts++;
        if(offline)throw Error('Disconnected');
      }
      return request(url,...args);
    };
  });
  await play(p);await p.keyboard.press('ArrowUp');
  await p.waitForFunction(()=>game.audio.retry.has('leaf-post')&&game.audio.loops.has('speech'));
  await p.waitForTimeout(650);
  await moveToSprinkler(p);await p.keyboard.press('e');await p.keyboard.press('e');
  await waitFor(p,'cleared',1);await p.waitForTimeout(510);
  assert.equal(await p.locator('#spoken span').innerText(),lines.ferry.text);
  assert.equal(await p.evaluate(()=>attempts),1);
  await p.evaluate(()=>reconnect());await heard(p,'leaf-post');
  await p.waitForFunction(()=>!game.audio.loops.has('speech'));
  assert.equal(await p.evaluate(()=>attempts),2);
  assert.ok(await p.evaluate(()=>!starts.some(s=>s.id==='hello'||s.id==='ferry')));
  // A newly earned event can use the recovered voice bank.
  await p.keyboard.down('w');await p.waitForFunction(()=>game.b[schema.Out.z]<7.48);await p.keyboard.up('w');
  await p.waitForTimeout(210);await p.keyboard.press('e');
  await p.waitForFunction(()=>game.b[schema.Out.z]<-6&&!game.b[schema.Out.moving]);
  await p.keyboard.down('a');await p.waitForFunction(()=>game.b[schema.Out.x]<.12);await p.keyboard.up('a');
  await p.keyboard.down('w');await p.waitForFunction(()=>game.b[schema.Out.z]<-10.6);await p.keyboard.up('w');
  await p.waitForTimeout(210);await p.keyboard.press('e');await heard(p,'lens');
  assert.ok(await p.evaluate(()=>game.active&&game.audio.live));
});

test('XR overlays, wrist settings and returning to screen keep one score and respect the layer switches',async t=>{
  const a=await wear(t,{learned:true});
  await a.until(()=>game.audio.loops.get('score')?.source);
  await a.ev(()=>{window.score=game.audio.loops.get('score').source;headset.updateVisibilityState('visible-blurred')});
  await quiet(a.p);
  await a.ev(()=>headset.updateVisibilityState('visible'));await a.until(()=>game.audio.live);
  await a.tap('left','y-button');await quiet(a.p);await a.wait(150);
  await a.poke('settings');await a.poke('pick/3');
  await a.poke('more/voice');await a.poke('more/effects');await a.poke('less/volume');
  assert.ok(await a.ev(()=>game.paused&&!game.prefs.voice&&!game.prefs.effects&&game.prefs.music&&game.prefs.volume===70));
  await quiet(a.p);
  await a.tap('left','y-button');await a.tap('left','y-button');
  await a.until(()=>game.audio.live);
  await a.quit();
  const levels=await peaks(a.p);
  assert.ok(levels.music>0&&!levels.voice&&!levels.effects,JSON.stringify(levels));
  assert.ok(await a.ev(()=>game.audio.loops.get('score').source===score&&Math.abs(game.audio.master.gain.value-.7)<.01));
});

test('A hand pointed at Hem must clear the workshop tray before the stamp and spoken receipt',async t=>{
  const a=await wear(t,{mode:'creative',zone:2,learned:true});
  const friend=await a.find('Hem');
  await a.tp(-5.87,18.54);await a.face(friend);await a.tap('right','b-button');await a.look(-.5);await a.wait(640);
  const cup=await a.ev(async()=>(await import('./bench.js')).cups[schema.Item.string]);
  const side=cup[0]<0?'left':'right',x=cup[0]<0?-.2:.2;
  await a.palm(side,await a.bench([cup[0],.035,cup[1]]));await a.close(side);
  await a.set(side,[x,1.25,-.3]);await a.look(-.1);await a.face(friend);await a.aim(side,friend);
  const label=()=>a.ev(i=>{const g=game.immersive.grasp;return g.tag(g.hands[i])?.text},side==='left'?0:1);
  assert.match(await label(),/clear of the tray/);
  assert.ok(await a.ev(()=>!game.hud.guide&&!game.b[schema.Out.errands]));
  await a.set(side,[x,1.54,-.36]);await a.aim(side,friend);
  assert.equal(await label(),'Let go to give the string');
  await a.release(side);
  await a.until(()=>game.audio.loops.get('speech')?.source&&[...game.audio.shots].some(s=>s.id==='stamp'&&s.source));
  assert.equal(await a.out('errands'),1<<2);
  assert.equal(await a.ev(()=>game.immersive.pip.words),lines.delivery.text);
  await a.ev(()=>{window.receipt=game.audio.loops.get('speech').source});
  await a.quit();
  // An uninterrupted return to screen can finish the same line, once.
  assert.ok(await a.ev(()=>game.audio.loops.get('speech')?.source===receipt));
  await a.p.locator('#spoken').waitFor({state:'visible'});
  assert.equal(await a.p.locator('#spoken span').innerText(),lines.delivery.text);
  await a.until(()=>!game.audio.loops.has('speech')&&!game.hud.guide);
});
