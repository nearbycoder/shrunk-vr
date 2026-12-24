import test from 'node:test';
import assert from 'node:assert/strict';
import { player } from '../player.mjs';
import { Out as O, Kind as K, Layout as L, Act, Mode, Size, Gear, Item } from '../../dist/site/schema.js';
import { has } from '../../dist/site/content.js';
import { phase } from '../../dist/site/ui/guide.js';

function solved(p,method=1){
  const zone=p.b[O.zone];
  assert.ok(has(p.b[O.cleared],zone),'Unsolved '+zone+' after '+p.note+' ('+p.b[O.progress]+')');
  assert.equal(p.b[O.method],method);
}
function readLetter(p){
  const zone=p.b[O.zone],n=p.find(K.secret);
  const cores=p.b[O.cores];
  assert.ok(p.visible(n));
  p.use(n);
  assert.ok(has(p.b[O.secrets],zone),'Letter still sealed '+p.note);
  assert.equal(p.b[O.cores],cores,'Letters must not inflate the machine count');
  assert.ok(!p.visible(n));
}
function weigh(p,i){
  const seed=p.find(K.loose,i),plate=p.find(K.pad,i);
  p.walk(seed.pos[0],seed.pos[2]+1.964).use(seed);
  assert.equal(p.b[O.held],seed.id);
  p.walk(plate.pos[0],plate.pos[2]+2.453).look(plate.pos).wait(.45).action(Act.release).wait(.96);
  assert.equal(phase(p.b,plate),1,'Pan empty, seed at '+p.at(seed));
}
test('A seed stays in its catch on reload and the library opens after both are weighed',async()=>{
  const p=await player(Mode.story,6);
  weigh(p,0);
  const q=await player(Mode.story,0,{save:p.s.save()});
  assert.equal(q.b[O.zone],6);
  assert.equal(q.b[O.progress],1);
  q.action(Act.recall).wait(.3);
  assert.equal(phase(q.b,q.find(K.pad,0)),1);
  weigh(q,1);solved(q);
  q.walk(0,4.239).walk(0,-7.25);readLetter(q);
  assert.equal(q.b[O.respawns],0);
});
test('Light follows the actual mirrors, survives a reload and thaws the letter',async()=>{
  const p=await player(Mode.story,7);
  const ray=i=>p.find(K.beam,i);
  assert.equal(p.b[O.progress],1);
  assert.ok(!p.visible(ray(2)));
  p.walk(-5.6,12.685).use(p.find(K.control,0)).wait(.7);
  assert.equal(p.b[O.progress],2);
  assert.ok(p.visible(ray(2)));
  assert.ok(Math.abs(phase(p.b,ray(1))-12)<.066);
  p.walk(4,10.671).use(p.find(K.control,1),2).wait(.713);
  assert.equal(p.b[O.progress],3);
  assert.equal(phase(p.b,p.find(K.receiver)),0);
  const q=await player(Mode.story,7,{save:p.s.save()});
  q.walk(5,-3.676).look(q.find(K.control,2).pos).action(Act.use,-1,1).wait(1.347);
  assert.equal(phase(q.b,q.find(K.receiver)),1);
  solved(q);
  q.walk(-5.73,-4.041);readLetter(q);
});
test('Two cords and a button are consumed exactly once, even when a socket is retried',async()=>{
  const p=await player(Mode.story,8);
  p.walk(0,11.687).use(p.find(K.control,1));
  assert.equal(p.note,'need');
  p.solve();
  assert.equal(p.b[L.inventory+Item.string],0);
  assert.equal(p.b[L.inventory+Item.button],0);
  const n=p.find(K.ride);
  p.walk(0,7.495).use(n).wait(5.113);solved(p);readLetter(p);
});
test('Semaphore combinations persist, can be undone and control the mail train',async()=>{
  const p=await player(Mode.story,9,{comfort:true});
  p.walk(0,13.84);
  const lamps=p=>[0,1,2].map(i=>phase(p.b,p.find(K.receiver,i)));
  assert.deepEqual(lamps(p),[0,1,0]);
  p.use(p.find(K.control,1)).wait(.856);
  assert.deepEqual(lamps(p),[1,0,1]);
  p.walk(2.77,7.169).use(p.find(K.ride));
  assert.equal(p.note,'lever');
  const q=await player(Mode.story,9,{save:p.s.save(),comfort:true});
  assert.deepEqual(lamps(q),[1,0,1]);
  q.walk(0,13.847).use(q.find(K.control,1)).use(q.find(K.control,2)).use(q.find(K.control,0)).wait(.81);
  assert.deepEqual(lamps(q),[1,1,1]);
  solved(q);
  q.walk(2.77,7.129).use(q.find(K.ride)).wait(.7);
  q.walk(-1.222,-11.51);readLetter(q);
});
for(const comfort of [true,false])test('Reach all three hanging gardens and the lookout with comfort '+comfort,async()=>{
  const p=await player(Mode.story,10,{comfort});
  assert.equal(p.visible(p.find(K.updraft,3)),false);
  for(const i of [0,1,2,3]){
    const n=comfort&&i!==3?p.nodes.filter(n=>n.kind===K.ladder)[i]:p.find(K.updraft,i);
    p.walk(n.pos[0],n.pos[2]+2.144).use(n).wait(1.924);
    assert.ok(Math.abs(p.here[1]-n.goal[1])<.05,'Missed platform '+i+' from '+p.here);
    if(i===3)break;
    p.use(p.find(K.control,i)).wait(.713);
    assert.equal(p.b[O.progress],i+1);
    p.walk(0,n.goal[2]).wait(1.24);
  }
  solved(p);readLetter(p);
  assert.ok(has(p.b[O.gear],Gear.lamp));
  assert.equal(p.b[O.respawns],0);
});
test('Orbital balances reject the wrong height and remember independent calibrations',async()=>{
  const p=await player(Mode.relax,11);
  const pad=i=>p.find(K.scalePad,i);
  const here=i=>p.walk(pad(i).pos[0],pad(i).pos[2]);
  here(1).wait(.71);
  assert.equal(p.b[O.progress],0);
  p.action(Act.shift,Size.insect).wait(.72);
  assert.equal(p.b[O.progress],1);
  here(2).use(pad(2)).wait(.72);
  assert.equal(p.b[O.size],Size.toy);
  assert.equal(p.b[O.progress],2);
  p.action(Act.shift,Size.ant);
  const q=await player(Mode.relax,0,{save:p.s.save()});
  assert.equal(q.b[O.progress],2);
  q.walk(pad(0).pos[0],pad(0).pos[2]).action(Act.shift,Size.micro).wait(1.17);
  solved(q);
  q.action(Act.shift,Size.ant).walk(0,.972);readLetter(q);
});
for(let zone=0;zone<6;zone++)test('Find, enter, leave and revisit the postal passage in room '+zone,async()=>{
  const p=await player(Mode.relax,zone,{comfort:true});
  const next=zone+6,gate=p.find(K.exit,next);
  const locked=await player(Mode.story,zone);
  locked.action(Act.travel,next);
  assert.equal(locked.b[O.nextZone],-1,'An undiscovered door allows travel');
  locked.close();
  switch(zone){
    case 0:p.walk(1.4,-10).walk(18.89,-13.829);break;
    case 1:p.walk(0,-10).walk(-5.88,-16.31);break;
    case 2:p.walk(17.16,18.51).walk(17.21,14.14);break;
    case 3:p.walk(.286,4.123).use(p.find(K.anchor)).wait(.588).walk(-7.353,-9.948);break;
    case 4:p.solve().walk(0,-12.4).walk(5.29,-16.137);break;
    case 5:p.walk(-8.167,12.02).use(p.find(K.ladder)).wait(.588).walk(-12.184,-.864).walk(-19.17,-2.823);break;
  }
  if(gate.param<1){
    p.use(gate);
    assert.equal(p.note,'tight');
    p.action(Act.shift,Size.micro);
  }
  p.use(gate);
  assert.equal(p.b[O.nextZone],next);
  await p.s.load(next);
  p.wait(.099);
  assert.equal(p.b[O.zone],next);
  p.walk(0,21.419).use(p.find(K.exit,zone));
  assert.equal(p.b[O.nextZone],zone);
  await p.s.load(zone);
  assert.ok(Math.hypot(...p.here.map((x,j)=>x-gate.goal[j]))<.07,'Wrong return address '+p.here+' / '+gate.goal);
  p.wait(.26).action(Act.travel,next);
  assert.equal(p.b[O.nextZone],next);
  p.close();
});
function exchange(to,from,slot=-1){
  const b=from.b,z=b[O.zone];
  to.s.send(6,[z,...from.here,from.s.yaw,b[O.factor],b[O.cleared],b[O.cores],b[O.secrets],slot,slot<0?0:b[L.systems+z*4+slot]]);
}
test('Two radios can each contribute a seed without stealing a held weight',async t=>{
  const a=await player(Mode.coop,6),b=await player(Mode.coop,6);
  t.after(()=>{a.close();b.close()});
  weigh(a,0);weigh(b,1);
  exchange(a,b,1);exchange(b,a,0);
  for(const p of [a,b]){
    p.wait(.78);solved(p);
    assert.equal(p.b[O.progress],2);
  }
  a.walk(0,4.2).walk(0,-7.25);readLetter(a);
  exchange(b,a);
  assert.equal(b.visible(b.find(K.secret)),false);
});
test('Shared repairs spend materials only on the contributing explorer',async t=>{
  const a=await player(Mode.coop,8),b=await player(Mode.coop,8);
  t.after(()=>{a.close();b.close()});
  a.walk(0,16.49);
  for(const n of a.nodes.filter(n=>n.kind===K.resource&&n.sub===Item.string))a.use(n);
  a.walk(0,11.649).use(a.find(K.control,0)).use(a.find(K.control,2));
  b.walk(0,13.398).use(b.find(K.resource,Item.button)).use(b.find(K.control,1));
  exchange(a,b,1);exchange(b,a,0);exchange(b,a,2);
  for(const p of [a,b]){
    p.wait(.789);solved(p);
    assert.equal(p.b[O.progress],3);
    assert.equal(p.b[L.inventory+Item.string]+p.b[L.inventory+Item.button],0);
  }
  const c=await player(Mode.coop,8);
  t.after(()=>c.close());
  exchange(c,a);
  for(let i=0;i<3;i++)exchange(c,a,i);
  c.wait(.113);solved(c,3);
  assert.equal(c.b[O.progress],3,'A player joining late should see the installed ropes');
});
