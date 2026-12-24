import test from 'node:test';
import assert from 'node:assert/strict';
import { player } from '../player.mjs';
import { Mode, Act, Kind as K, Gear, Item, Control as C, Out as O, Layout as L } from '../../dist/site/schema.js';

const embodied=async(mode=Mode.story,zone=0,comfort=1)=>{
  const p=await player(mode,zone);
  p.c[C.xr]=1;p.c[C.comfort]=comfort;return p;
};
const qty=(p,item)=>p.b[L.inventory+item];

test('A supply rests in the palm until it is stowed or put back',async t=>{
  const p=await embodied();t.after(()=>p.close());
  const n=p.nodes.find(n=>n.kind===K.resource&&n.sub===Item.seed);
  p.look(p.at(n)).action(Act.take,n.id,1);
  assert.equal(p.b[O.palmR],n.id);assert.equal(p.b[O.palmL],-1);
  assert.equal(qty(p,Item.seed),0,'Holding is not yet having');
  p.action(Act.putBack,1);
  assert.equal(p.b[O.palmR],-1);assert.ok(p.visible(n));assert.equal(qty(p,Item.seed),0);
  p.look(p.at(n)).action(Act.take,n.id,0).action(Act.stow,0);
  assert.ok(qty(p,Item.seed)>0);assert.ok(!p.visible(n));
  const had=qty(p,Item.seed);
  p.action(Act.stow,0);
  assert.equal(qty(p,Item.seed),had,'An empty palm stows nothing');
});
test('A supply out of reach cannot be taken',async t=>{
  const p=await embodied();t.after(()=>p.close());
  const n=p.nodes.find(n=>n.kind===K.resource&&n.sub===Item.clip);
  p.action(Act.take,n.id,1);
  assert.equal(p.b[O.palmR],-1);
});
test('The sprinkler follows a turning hand and forgives a few degrees',async t=>{
  const p=await embodied();t.after(()=>p.close());
  p.walk(-1.3,10.4);
  const n=p.find(K.control);
  const hold=(to,time)=>{for(let i=0;i<time*60;i++){p.c[C.knob]=n.id+1;p.c[C.knobTo]=to;p.next()}};
  hold(1,.6);assert.equal(p.b[L.systems+n.sub],1);
  assert.equal(p.b[O.cleared],0);
  hold(2.3,3);assert.equal(p.b[O.cleared]&1,1,'Solved with the hand still on the wheel');
});
for(const [comfort,name] of [[1,'glides over in view'],[2,'blinks'],[0,'swings on the string']]){
  test('With travel comfort '+comfort+' the grapple '+name,async t=>{
    const p=await embodied(Mode.creative,0,comfort);t.after(()=>p.close());
    const ring=p.find(K.anchor);
    p.walk(1.9,7.5);p.look(p.at(ring)).action(Act.use,ring.id);
    if(!comfort){assert.ok(p.b[O.length]>0);return}
    assert.equal(p.b[O.length],0);
    let dark=0,high=0,step=0,last=p.here;
    for(let i=0;i<150;i++){
      p.next();dark=Math.max(dark,p.b[O.blink]);high=Math.max(high,p.here[1]);
      step=Math.max(step,Math.hypot(...p.here.map((v,j)=>v-last[j])));last=p.here;
    }
    assert.ok(p.here[2]<-6,'Landed across the river at '+p.here);
    if(comfort===1){assert.equal(dark,0);assert.ok(high>2);assert.ok(step<.6,'No jumps: '+step)}
    else assert.ok(dark>0);
  });
}
test('Creatures are solid in a headset',async t=>{
  const p=await embodied();t.after(()=>p.close());
  const bug=p.nodes.find(n=>n.name==='Pipkin');
  let near=9;
  p.c[C.forward]=1;
  for(let i=0;i<360;i++){
    const at=p.at(bug),[x,,z]=p.here;
    p.s.yaw=Math.atan2(x-at[0],z-at[2]);p.next();
    near=Math.min(near,Math.hypot(at[0]-p.here[0],at[2]-p.here[2])-bug.half[0]);
  }
  assert.ok(near>.1&&near<2,'Came within '+near);
});
