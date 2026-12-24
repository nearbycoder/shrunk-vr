import test from 'node:test';
import assert from 'node:assert/strict';
import { player } from '../player.mjs';
import { Mode, Kind as K, Out as O, Layout as L, Act } from '../../dist/site/schema.js';

for(const zone of [0,2,3,8,9])for(const comfort of [false,true]){
  test('Ride out and back in room '+zone+' with comfort '+comfort,async t=>{
    const p=await player(Mode.puzzle,zone,{comfort});
    t.after(()=>p.close());
    p.solve();
    const ride=p.find(K.ride),spare=p.nodes.find(n=>n.kind===K.ride&&n!==ride);
    const spareAt=spare?p.at(spare):null;
    p.walk(ride.pos[0],ride.pos[2]+2.21).use(ride);
    assert.equal(p.note,'riding');
    if(!comfort){
      p.wait(ride.amount/2);
      const pos=p.at(ride);
      assert.ok(Math.abs(p.here[2]-pos[2])<1.6,'Stay with the vehicle');
      assert.ok(Math.abs(p.here[1]-pos[1])<1.26);
      if(spare)assert.deepEqual(p.at(spare),spareAt);
      p.wait(ride.amount/2+.19);
    } else p.wait(.5);
    assert.equal(p.b[O.moving],0);
    assert.ok(Math.hypot(p.here[0]-ride.goal[0],p.here[2]-ride.goal[2])<.25);
    const dock=p.at(ride);
    if(zone===2){
      assert.ok(dock[1]>ride.goal[1]&&dock[2]>.43,'The lift must clear the couch lip before the player steps off');
    }else if(zone===3||zone===9)assert.ok(dock[2]+2.7<ride.goal[2],'The landing must be behind the train');
    else assert.ok(dock[2]<-4,'The ferry must dock on the far side');
    p.use(ride).wait(comfort?.58:ride.amount+.27);
    assert.ok(Math.hypot(p.here[0]-ride.pos[0],p.here[2]-ride.pos[2])<2.4,p.note);
    assert.equal(p.b[O.respawns],0);
    assert.ok(Math.abs(p.at(ride)[2]-ride.pos[2])<.001);
  });
}
test('The sprinkler drives the paddle only with a sustained stream',async t=>{
  const p=await player(Mode.puzzle,0);
  t.after(()=>p.close());
  const valve=p.find(K.control),paddle=p.find(K.waymark);
  const angle=()=>p.b[L.objects+paddle.id*L.objectStride+4];
  p.walk(0,11.4).use(valve).wait(.72);
  assert.equal(angle(),0);
  p.use(valve).wait(.65);
  assert.ok(angle()>.41);
  const work=p.b[O.work];
  assert.ok(work>0&&work<.5);
  p.use(valve).wait(1.46);
  assert.equal(p.b[O.work],0);
  assert.equal(p.b[O.cleared],0);
  p.action(Act.use,valve.id,1).wait(1.64);
  assert.equal(p.b[O.cleared],1);
});
