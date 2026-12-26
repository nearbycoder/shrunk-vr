import test from 'node:test';
import assert from 'node:assert/strict';
import { player } from '../player.mjs';
import { Act, Mode, Out as O, Control as C, Kind as K, Gear, Item, Layout as L, ModeFlag } from '../../dist/site/schema.js';
import { task, context, notice, shortcut } from '../../dist/site/ui/guide.js';

const start=async(t,...args)=>{
  const p=await player(...args);
  t.after(()=>p.close());
  return p;
};
const close=(point,goal)=>assert.ok(Math.hypot(...point.map((v,i)=>v-goal[i]))<.1,point+' vs '+goal);
const board=(p,n)=>p.walk(n.pos[0],n.pos[2]+2.21).use(n);

for(const zone of [0,2,3,8,9])test('Camp, interrupted save and both docks in room '+zone,async t=>{
  const p=await start(t,Mode.story,zone);
  const ride=p.find(K.ride),camp=p.find(K.checkpoint);
  p.walk(-3,18.5).use(camp).solve();
  board(p,ride).wait(ride.amount*.59);
  assert.ok(p.b[O.moving]>0);
  const q=await start(t,Mode.story,0,{save:p.s.save()});
  assert.match(notice(q.s),/interrupted.*Pip/);
  p.action(Act.reset);
  for(const r of [p,q]){
    r.wait(3);
    close(r.here,camp.goal);close(r.at(ride),ride.pos);
    assert.equal(r.b[O.hp],100);assert.equal(r.b[O.respawns],0);
    assert.equal(r.b[O.cleared],1<<zone);
    assert.equal(r.b[O.target],ride.id);
    board(r,ride).wait(ride.amount+.47);
    close(r.here,ride.goal);
  }
  const far=await start(t,Mode.story,0,{save:q.s.save()});
  close(far.here,ride.goal);
  const back=zone===0?far.nodes.find(n=>n.kind===K.ride&&n.goal[2]>0):ride;
  far.look(far.at(back));
  assert.match(context(far.s).detail,/sprinkler|lower stop/);
  far.use(back).wait(back.amount+.6);
  assert.ok(far.here[2]>6);
  assert.equal(far.b[O.respawns],0);
});

test('A misstep from the far shore washes back to that shore',async t=>{
  const p=await start(t,Mode.story),ride=p.find(K.ride);
  board(p.solve(),ride).wait(ride.amount+.5);
  p.s.yaw=Math.PI;p.c[C.forward]=1;
  for(let i=0;i<100&&p.note!=='slip';i++)p.next();
  assert.equal(p.note,'slip');
  p.c[C.forward]=0;p.wait(2);
  assert.ok(p.here[2]<-4.8);
  assert.equal(p.b[O.target],p.find(K.core).id);
});

test('The basin limits repeated warnings and the beater returns you to Pip',async t=>{
  const p=await start(t,Mode.story,1),camp=p.find(K.checkpoint);
  p.walk(-3,18.5).use(camp).walk(0,6.71);
  const tick=p.b[O.notify];
  p.s.yaw=0;p.c[C.forward]=1;p.wait(4.25);p.c[C.forward]=0;
  assert.equal(p.note,'slip');
  assert.ok(p.b[O.notify]-tick<=2);
  p.action(Act.reset).walk(5.91,8.73).walk(5.89,6.23);
  for(let i=0;i<2000&&!p.b[O.respawns];i++)p.next();
  assert.equal(p.b[O.respawns],1);assert.equal(p.b[O.hp],100);
  assert.match(notice(p.s),/Rescued at Pip/);
  close(p.here,camp.goal);
  const q=await start(t,Mode.story,0,{save:p.s.save()});
  q.solve().action(Act.reset);close(q.here,camp.goal);
  assert.equal(q.b[O.cleared],2);
});

test('A read letter earns its own hatch, while the map keeps the normal entrance',async t=>{
  const p=await start(t,Mode.relax,9);
  const post=()=>shortcut(p.b,p.s.room);
  p.solve().walk(2.77,7.129).use(p.find(K.ride)).wait(5.14).walk(-1.222,-11.51);
  assert.equal(post(),null);
  p.action(Act.travel,3,1);
  assert.equal(p.b[O.nextZone],-1);
  p.use(p.find(K.secret));
  assert.equal(post().reward,'Express pass');
  const q=await start(t,Mode.relax,0,{save:p.s.save()});
  assert.equal(q.b[O.target],q.find(K.ride).id);
  assert.match(task(q.s),/post train back/i);
  q.action(Act.travel,2,1);assert.equal(q.b[O.nextZone],-1);
  q.action(Act.travel,3,1);assert.equal(q.b[O.nextZone],3);
  await q.s.load(3);q.wait(.4);
  close(q.here,q.find(K.exit,9).goal);
  assert.equal(shortcut(q.b,q.s.room).reward,'Express pass');
  q.action(Act.travel,3);await q.s.load(3);q.wait(.4);
  close(q.here,[0,0,19]);
  assert.equal(q.b[O.cores],0);
});

test('An expedition compass skips refills but you can still take their supplies',async t=>{
  const seed=8436,p=await start(t,Mode.expedition,0,{seed,fps:25});
  p.walk(0,15.21).use(p.find(K.resource,Item.leaf)).use(p.find(K.resource,Item.string)).action(Act.craft,Gear.raft);
  const [tin,...others]=p.nodes.filter(n=>n.kind===K.cache);
  const visit=(r,n)=>r.walk(0,6.198).walk(n.pos[0],n.pos[2],3.31).look(r.at(n));
  visit(p,tin);
  assert.match(context(p.s).detail,/New cache/);
  p.action(Act.pin,tin.id).use(tin);
  assert.match(notice(p.s),/New cache.*1 \/ 3/);
  p.wait(161.4);
  assert.notEqual(p.b[O.target],tin.id);
  const q=await start(t,Mode.expedition,0,{seed,save:p.s.save()});
  q.look(q.at(tin));assert.ok(q.visible(tin));
  assert.ok(others.some(n=>n.id===q.b[O.target]));
  assert.match(context(q.s).detail,/Already counted/);
  const chips=q.b[L.inventory+Item.chip];
  q.use(tin);assert.equal(q.b[O.amount],1);
  assert.ok(q.b[L.inventory+Item.chip]>chips);
  for(const box of others)visit(q,box).use(box);
  assert.equal(q.b[O.end],ModeFlag.success);
});
