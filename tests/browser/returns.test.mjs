import test from 'node:test';
import assert from 'node:assert/strict';
import { session, button, data, hud, moveToSprinkler, ready, waitFor } from './browsers.mjs';
import { Arms, wear } from './arms.mjs';
import { player } from '../player.mjs';
import { Mode, Kind as K, Act, Size } from '../../dist/site/schema.js';
import { keyFor, encode } from '../../dist/site/engine/save.js';

test('A mid-ferry mode change preserves the sprinkler and resumes on land',async t=>{
  const {open,play}=await session(t);
  const p=await open({motion:'no-preference'});
  await play(p);
  await moveToSprinkler(p);await p.keyboard.press('e');await p.keyboard.press('e');
  await waitFor(p,'cleared',1);
  await p.keyboard.down('w');await p.waitForFunction(()=>game.b[schema.Out.z]<7.48);
  await p.keyboard.up('w');await p.waitForTimeout(210);
  await p.keyboard.press('e');
  await p.waitForFunction(()=>game.b[schema.Out.z]<-1);
  const change=async(mode,slot)=>{
    await p.keyboard.press('Escape');await button(p,'modes');
    await p.locator('[data-choice="'+slot+'"]').click();
    if(slot===Mode.relax)await p.locator('#zone-choice').selectOption('3');
    await p.locator('#begin').click();
    await p.waitForURL('**/?mode='+mode+'*');await ready(p);
  };
  await change('relax',Mode.relax);
  assert.deepEqual(await data(p,'zone','cleared'),{zone:3,cleared:0});
  await change('story',Mode.story);
  assert.match(await p.locator('#toast').textContent(),/Crossing interrupted/);
  assert.deepEqual(await data(p,'zone','z','cleared','moving','respawns'),{zone:0,z:19,cleared:1,moving:0,respawns:0});
  await p.reload();await ready(p);
  await p.waitForFunction(()=>document.getElementById('mission').textContent==='Ride the leaf ferry');
  assert.equal((await data(p,'z')).z,19);
});

test('With Pip walking beside you the camp lantern sets a usable checkpoint',async t=>{
  const a=await wear(t,{learned:true});
  const n=await a.ev(()=>game.sim.level.nodes.find(n=>n.kind===schema.Kind.checkpoint));
  await a.walk(n.pos[0],n.pos[2]+2.54);await a.aim('right',n.id);
  assert.ok(await a.ev(async()=>game.immersive.pip.on&&game.immersive.props.list[(await import('./props.js')).Slot.camp].on));
  assert.equal((await a.hovers())[1],n.name);
  await a.tap('right','squeeze');
  assert.equal(await a.out('checkpoint'),n.id+1);
  await a.walk(0,15);await a.tap('left','y-button');await a.wait(150);
  await a.poke('camp');
  assert.ok(Math.abs(await a.out('x')-n.goal[0])<.1);
  assert.ok(Math.abs(await a.out('z')-n.goal[2])<.1);
  assert.match(await a.ev(()=>game.hud.toast),/Back at Pip/);
  await a.quit();
});

test('A saved story letter opens the correct postal hatch from both journals',async t=>{
  // Play through the first two chapters to make an ordinary v1 save.
  const s=await player(Mode.story,0,{comfort:true});
  t.after(()=>s.close());
  s.action(Act.store);
  for(let i=0;i<2;i++){s.solve().recover();await s.portal()}
  const hatch=s.find(K.exit,8);
  s.walk(17.16,18.51).walk(17.21,14.14).action(Act.shift,Size.micro).use(hatch);
  await s.s.load(8);s.action(Act.shift,Size.ant).wait(.5);
  s.solve().walk(0,7.495).use(s.find(K.ride)).wait(1).use(s.find(K.secret));
  const {open,play}=await session(t);
  const p=await open({device:'quest3'});
  await p.addInitScript(([key,text])=>{if(!localStorage.getItem(key))localStorage.setItem(key,text)},[keyFor(Mode.story),encode(s.s.save())]);
  await play(p);await hud(p,'flat');
  await p.keyboard.press('j');
  const journal=p.locator('.journal-entry');
  assert.match(await journal.textContent(),/Silk suspension.*glider.*Postal hatch.*Corduroy Peaks/);
  assert.equal(await journal.locator('[data-cmd="recall"]').count(),0);
  await button(p,'shortcut/2');
  const returned=async()=>{
    await p.waitForFunction(()=>!game.busy&&game.b[schema.Out.zone]===2);
    const b=await data(p,'x','z','cores','secrets');
    assert.ok(Math.hypot(b.x-hatch.goal[0],b.z-hatch.goal[2])<.1);
    assert.equal(b.cores,3);assert.equal(b.secrets,1<<8);
  };
  await returned();
  await p.keyboard.press('m');await button(p,'visit/8');
  await p.waitForFunction(()=>!game.busy&&game.b[schema.Out.zone]===8);
  await hud(p,'vr');
  await p.waitForFunction(()=>game.immersive?.ticks>=6);
  const a=new Arms(p,false);
  await a.ev(async()=>{window.view=await import('../engine/view.js')});
  await a.rest();await a.tap('left','y-button');await a.wait(150);await a.poke('journal');
  await a.poke('shortcut/2');await returned();await a.quit();
});
