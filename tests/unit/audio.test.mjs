import test from 'node:test';
import assert from 'node:assert/strict';
import { player } from '../player.mjs';
import { Out as O, Kind as K, Act, Item, Mode, Species, Msg } from '../../dist/site/schema.js';
import { postCue, lines, foley } from '../../dist/site/play/cues.js';
import { Soundscape } from '../../dist/site/play/sound.js';
import { defaults } from '../../dist/site/engine/save.js';

test('Only the sprinkler powers the ferry, and Blink has its own short leaf sound',async t=>{
  for(const comfort of [false,true]){
    const p=await player(Mode.story,0,{comfort});t.after(()=>p.close());
    const wheel=p.find(K.control),ferry=p.find(K.ride);
    p.walk(1.24,6.43).use(ferry);
    assert.equal(p.note,'lever');assert.equal(postCue(p.s),undefined);
    p.walk(0,11.4).use(wheel);
    assert.deepEqual(postCue(p.s),{effect:'ratchet'});
    p.use(wheel).wait(.42);
    assert.deepEqual(postCue(p.s),{effect:'ratchet'});
    p.wait(1.2);
    assert.deepEqual(postCue(p.s),{effect:'latch',line:'ferry'});
    p.use(wheel);
    assert.equal(p.note,'powered');assert.equal(postCue(p.s),undefined);
    p.walk(1.24,6.43).use(ferry);
    assert.deepEqual(postCue(p.s),{effect:comfort?'brush':'leaf'});
    p.wait(ferry.amount+.5).walk(-.4,-11.25).use(p.find(K.core));
    assert.deepEqual(postCue(p.s),{line:'lens'});
  }
  const other=await player(Mode.story,1);t.after(()=>other.close());
  other.solve();
  assert.equal(postCue(other.s),undefined);
  // Receiving any new progress from a partner also generates a fixed notice.
  assert.equal(postCue({state:{[O.zone]:0,[O.notice]:Msg.fixed,[O.qty]:3}}),undefined);
  assert.ok(foley.brush.length<foley.leaf.length);
});

test('Stamp the accepted delivery and the earned shortcut, never a conversation or a duplicate',async t=>{
  const p=await player(Mode.relax,2);t.after(()=>p.close());
  const npc=p.find(K.friend),thread=p.find(K.resource,Item.string);
  p.walk(-5.86,18.56).use(npc);
  assert.equal(postCue(p.s),undefined);
  p.action(Act.help,npc.id);
  assert.equal(p.note,'need');assert.equal(postCue(p.s),undefined);
  p.walk(thread.pos[0],thread.pos[2]+1.45).use(thread).walk(-5.87,18.54).use(npc).action(Act.help,npc.id);
  assert.deepEqual(postCue(p.s),{effect:'stamp',line:'delivery'});
  p.action(Act.help,npc.id);
  assert.equal(p.note,'found');assert.equal(postCue(p.s),undefined);

  for(const mode of [Mode.creative,Mode.story]){
    const q=await player(mode,8,{comfort:true});t.after(()=>q.close());
    q.solve().walk(0,7.495).use(q.find(K.ride)).wait(1).use(q.find(K.secret));
    // Starting directly in the side room need not have unlocked its parent.
    assert.deepEqual(postCue(q.s),{effect:'stamp',line:mode===Mode.creative?'letter':null});
  }
});

test('Befriending Pipkin is distinct from riding her',async t=>{
  const p=await player(Mode.relax);t.after(()=>p.close());
  const bug=p.find(K.critter,Species.ladybug);
  p.walk(4.68,14.55).look(p.at(bug)).action(Act.use,bug.id);
  assert.deepEqual(postCue(p.s),{line:'pipkin'});
  p.action(Act.use,bug.id);
  assert.equal(p.note,'riding');assert.equal(postCue(p.s),undefined);
});

test('Without an audio device, one climbing caption follows a sustained hold, never a tap or a repeat',async t=>{
  const p=await player(Mode.story);t.after(()=>p.close());
  const a=new Soundscape({...defaults,sound:false});
  const hold=(seconds,value=1)=>{
    const state={[O.hang]:value};
    for(let i=0;i<Math.round(seconds*60);i++)a.frame({state},1/60);
  };
  hold(.3);hold(.1,0);hold(.3);assert.equal(a.caption,'');
  hold(.15);assert.equal(a.caption,lines.climb.text);
  a.speak('hello');assert.equal(a.caption,lines.climb.text);
  hold(4);hold(.1,0);hold(2);assert.equal(a.caption,'');
  a.welcome=true;a.activate();a.frame(p.s,.01);assert.equal(a.caption,lines.hello.text);
  a.volume(true);assert.equal(a.caption,'');
  a.volume(false);a.frame(p.s,.01);assert.equal(a.caption,'');
  assert.equal(a.ctx,undefined);
});
