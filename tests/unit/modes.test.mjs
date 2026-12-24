import test from 'node:test';
import assert from 'node:assert/strict';
import { player } from '../player.mjs';
import { Mode, ModeFlag, Out as O, Act, Kind as K, Size, Item, Gear, Build, Layout as L, Control as C, Species } from '../../dist/site/schema.js';
import { dailySeed, chapters, has, gear, structures } from '../../dist/site/content.js';
import { validSave } from '../../dist/site/engine/simulation.js';

const start=async(t,...args)=>{
  const p=await player(...args);
  t.after(()=>p.close());
  return p;
};
const gather=(p,id)=>p.use(p.find(K.resource,id));
const oneOfEach=(p)=>[...new Set(p.nodes.filter(n=>n.kind===K.critter).map(n=>n.sub))];

test('Harvest, pay for a tool, refuse an upgrade away from a bench and persist the result',async t=>{
  const p=await start(t);
  const seed=p.find(K.resource,Item.seed);
  p.action(Act.craft,Gear.hook);
  assert.equal(p.note,'need');
  p.use(seed).walk(0,15.17);
  gather(p,Item.clip);gather(p,Item.string);
  p.action(Act.craft,Gear.hook);
  assert.equal(p.note,'made');
  p.action(Act.craft,Gear.hook);
  assert.equal(p.note,'shop');
  assert.equal(p.b[L.inventory+Item.clip],1);
  const snapshot=p.s.save();
  assert.ok(validSave(snapshot,Mode.story,1));
  assert.ok(!validSave(snapshot,Mode.survival,1));
  assert.ok(!validSave([...snapshot.slice(0,-1),Infinity],Mode.story,1));
  const q=await start(t,Mode.story,0,{save:snapshot});
  assert.equal(q.b[O.crafted],1);
  assert.equal(q.b[L.levels+Gear.hook],1);
  assert.equal(q.visible(seed),false);
  q.wait(39);
  assert.equal(q.visible(seed),true);
});

test('Crafting a raft allows a route across running water without a repair',async t=>{
  const p=await start(t);
  p.walk(0,15.05);gather(p,Item.leaf);gather(p,Item.string);
  p.action(Act.craft,Gear.raft).walk(0,-11.3).use(p.find(K.core));
  assert.equal(p.b[O.cores],1);
  assert.equal(p.b[O.method],2);
  assert.ok(has(p.b[O.unlocked],Size.insect));
  p.action(Act.shift,Size.insect);
  assert.equal(p.b[O.size],Size.insect);
  p.action(Act.shift,Size.toy);
  assert.equal(p.note,'locked');
});

test('Creative, scale-aware collision, individual structure use, refund and restore',async t=>{
  const p=await start(t,Mode.creative);
  p.action(Act.shift,Size.micro);
  assert.ok(p.b[O.factor]<.23);
  p.action(Act.shift,Size.toy);
  assert.ok(p.b[O.factor]>5);
  p.action(Act.shift,Size.human);
  assert.ok(p.b[O.factor]>250);
  p.action(Act.shift,Size.ant);
  p.action(Act.build,Build.tower);
  assert.equal(p.b[O.built],1);
  p.action(Act.rideRail).wait(1.71);
  assert.ok(p.here[1]>4.9);
  p.action(Act.recycle,0);
  assert.equal(p.b[O.built],0);
  p.wait(1.8);
  for(const r of structures)p.action(Act.build,r.id,r.id*.51);
  assert.equal(p.b[O.built],structures.length);
  assert.ok(p.s.constructed.length>1000);
  const q=await start(t,Mode.creative,0,{save:p.s.save()});
  assert.deepEqual(q.s.constructed,p.s.constructed);
  for(const entry of gear)assert.ok(has(p.b[O.gear],entry.id));
});

test('Engineering rewards five different kinds of construction',async t=>{
  const p=await start(t,Mode.engineering);
  for(const [i,id] of [Build.bridge,Build.shelter,Build.bench,Build.beacon,Build.beacon,Build.lamp].entries()){
    p.action(Act.build,id,i);
    if(i===4)assert.equal(p.b[O.amount],4);
  }
  assert.equal(p.b[O.end],ModeFlag.success);
});

test('Survival lasts a complete night and requires a shelter at dawn',async t=>{
  const p=await start(t,Mode.survival,0,{fps:30});
  p.walk(0,15.4);gather(p,Item.leaf);
  p.walk(2.5,11.2);gather(p,Item.cloth);gather(p,Item.toothpick);
  p.action(Act.build,Build.shelter).action(Act.rest);
  assert.equal(p.note,'rest');
  p.wait(181);
  assert.equal(p.b[O.end],ModeFlag.success);
  assert.ok(p.b[O.food]<33);
  const q=await start(t,Mode.survival,0,{fps:30});
  q.wait(181);
  assert.equal(q.b[O.end],ModeFlag.expired);
});

test('Escape challenge can be won or run out of time',async t=>{
  const p=await start(t,Mode.escape,3);
  p.solve().recover();
  assert.equal(p.b[O.end],ModeFlag.success);
  const q=await start(t,Mode.escape,1,{fps:25});
  q.wait(241);
  assert.equal(q.b[O.end],ModeFlag.expired);
  assert.equal(q.b[O.countdown],0);
});

test('Today’s daily room offers a fresh crafting and puzzle objective',async t=>{
  const p=await start(t,Mode.daily);
  assert.equal(p.b[O.zone],dailySeed()%chapters.length);
  assert.equal(p.b[O.challenge],dailySeed()%5);
  assert.ok(!validSave(p.s.save(),Mode.daily,dailySeed()+1));
  p.walk(-1.29,15.39);
  for(const id of [Item.clip,Item.string,Item.seed,Item.wood]){
    const n=p.find(K.resource,id);
    if(Math.hypot(n.pos[0]-p.here[0],n.pos[2]-p.here[2])>3.7)p.walk(n.pos[0],n.pos[2]+1.37);
    p.use(n);
  }
  p.action(Act.craft,Gear.hook);
  assert.equal(p.b[O.crafted],1);
  p.solve();
  assert.equal(p.b[O.end],ModeFlag.success);
});

test('Different expedition seeds create three caches and a repeatable layout',async t=>{
  const p=await start(t,Mode.expedition,0,{seed:8436});
  const boxes=p.nodes.filter(n=>n.kind===K.cache);
  assert.equal(boxes.length,3);
  const same=await start(t,Mode.expedition,0,{seed:8436});
  const other=await start(t,Mode.expedition,0,{seed:8437});
  assert.deepEqual(p.s.level.parts,same.s.level.parts);
  assert.notDeepEqual(boxes,other.nodes.filter(n=>n.kind===K.cache));
  p.walk(0,15.21);gather(p,Item.leaf);gather(p,Item.string);
  p.action(Act.craft,Gear.raft);
  for(const n of boxes){
    p.walk(0,6.198).walk(n.pos[0],n.pos[2],3.31).use(n);
  }
  assert.equal(p.b[O.end],ModeFlag.success);
});

test('Relaxation allows feeding, flying and dismounting without danger',async t=>{
  const p=await start(t,Mode.relax);
  const n=p.find(K.critter,Species.ladybug);
  p.walk(2.51,14.55).use(n);
  assert.ok(has(p.b[O.tamed],Species.ladybug));
  p.use(n);
  p.s.pitch=.15;
  p.wait(1.33);
  assert.equal(p.b[O.riding],Species.ladybug);
  assert.ok(p.here[1]>1.9);
  p.action(Act.ride).wait(1.4);
  assert.equal(p.b[O.riding],-1);
  assert.equal(p.b[O.hp],100);
});

test('Safari catalogues all fourteen species, or thirteen with spiders off',async t=>{
  for(const setting of [0,1]){
    const p=await start(t,Mode.safari);
    p.c[C.arachno]=setting;
    for(const i of [0,1,2,3,4,5]){
      if(i){p.action(Act.travel,i);await p.s.load(i);p.wait(.3)}
      for(const id of oneOfEach(p)){
        const n=p.find(K.critter,id);
        if(i===0&&id===Species.snail)p.walk(0,-6.73);
        if(i===4&&id===Species.spider)p.solve().walk(0,-5.21);
        if(setting&&id===Species.spider){assert.equal(p.visible(n),false);continue}
        for(let j=0;j<4&&!has(p.b[O.photos],id);j++)p.look(p.at(n)).action(Act.photo).wait(.5);
      }
    }
    const missing=Object.keys(Species).filter(id=>!has(p.b[O.photos],Species[id]));
    assert.equal(p.b[O.amount],14-setting,missing.join(', '));
    assert.equal(p.b[O.end],ModeFlag.success);
  }
});

test('Only co-op accepts bounded, shared discoveries and live controls',async t=>{
  const p=await start(t,Mode.coop);
  const q=await start(t);
  const turn=[0,-3,0,8,.2,1,0,0,0,0,2];
  p.s.send(6,turn);p.wait(1.72);
  assert.equal(p.b[O.cleared],1);
  const sync=turn.slice();sync[6]=1;sync[7]=1;sync[8]=1;
  p.s.send(6,sync);
  q.s.send(6,sync);
  assert.equal(p.b[O.cores],1);
  assert.equal(p.visible(p.find(K.core)),false);
  assert.equal(q.b[O.cores],0);
  assert.equal(q.b[L.systems],0);
  sync[6]=65535;sync[4]=NaN;
  p.s.send(6,sync);
  assert.equal(p.b[O.cleared],1);
});
