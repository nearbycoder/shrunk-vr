import test from 'node:test';
import assert from 'node:assert/strict';
import { player } from '../player.mjs';
import { Mode, Out as O, Act, Kind as K, Item, Layout as L } from '../../dist/site/schema.js';
import { favour, FAVOUR, neighbours } from '../../dist/site/ui/neighbours.js';

test('Talking is free, a tracked errand follows its supplies and its reward survives a reload',async t=>{
  const p=await player(Mode.relax,2);
  t.after(()=>p.close());
  const npc=p.find(K.friend),string=p.find(K.resource,Item.string);
  const slot=L.inventory+Item.string;
  assert.equal(npc.name,'Hem');
  p.action(Act.help,npc.id);
  assert.equal(p.note,'reach');
  p.walk(-5.86,18.56).use(npc);
  assert.equal(p.note,'chat');
  p.action(Act.help,npc.id);
  assert.equal(p.note,'need');
  p.action(Act.pin,FAVOUR);
  assert.equal(p.b[O.target],string.id);
  p.walk(string.pos[0],string.pos[2]+1.45).use(string);
  assert.equal(p.b[O.target],npc.id);
  const before=p.b[slot];
  assert.ok(favour(p.s).ready);
  p.walk(-5.87,18.54).use(npc);
  assert.equal(p.note,'chat');
  assert.equal(p.b[slot],before);
  p.action(Act.help,npc.id);
  assert.equal(p.note,'give');
  assert.equal(p.b[slot],before-2);
  const chips=p.b[L.inventory+Item.chip];
  p.action(Act.help,npc.id);
  assert.equal(p.note,'found');
  assert.equal(p.b[L.inventory+Item.chip],chips);
  const q=await player(Mode.relax,2,{save:p.s.save()});
  t.after(()=>q.close());
  assert.equal(favour(q.s).done,true);
  assert.equal(favour(q.s).keepsake,'Pleated pockets');
});

test('All six neighbours have matching orders, supplies and unique keepsakes',async t=>{
  const perks=new Set();
  for(let z=0;z<6;z++){
    const p=await player(Mode.story,z);
    t.after(()=>p.close());
    const f=favour(p.s);
    assert.ok(f&&!f.done&&f.keepsake);
    perks.add(f.keepsake);
    assert.equal(f.trade,neighbours[z].trade);
    assert.ok(p.find(K.resource,f.item));
    assert.ok(p.nodes.filter(n=>n.kind===K.resource&&n.sub===f.item).reduce((s,n)=>s+n.amount,0)>=f.need);
  }
  assert.equal(perks.size,6);
});
