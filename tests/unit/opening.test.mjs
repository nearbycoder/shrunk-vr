import test from 'node:test';
import assert from 'node:assert/strict';
import { player } from '../player.mjs';
import { Mode, Act, Kind as K, Gear, Item, Size, Control as C, Out as O } from '../../dist/site/schema.js';
import { context, task } from '../../dist/site/ui/guide.js';

for(const [size,fps] of [[Size.micro,90],[Size.ant,60],[Size.insect,30]]){
  test('Step off the pencil without wedging a shoulder at '+fps+' Hz',async t=>{
    const p=await player(Mode.puzzle,0,{fps});t.after(()=>p.close());
    const pencil=p.nodes.find(n=>n.kind===K.solid&&n.pos[0]===12.1);
    p.walk(5.5,18.2).walk(9.5,14.31,.09);
    p.c[C.xr]=1;
    p.c[C.hang]=1;p.c.set([9.5,1.17,13.8],C.gripX);
    for(let i=0;i<8;i++){p.c.set([0,.06,0],C.pullX);p.next()}
    p.c[C.hang]=0;p.wait(.88);
    assert.ok(p.here[1]>1.2);
    p.action(Act.shift,size);
    assert.equal(p.b[O.size],size);
    // Stop in the narrow band that used to be unsupported but still solid.
    const scale=p.b[O.factor],edge=pencil.pos[2]+pencil.half[2]+.242*scale;
    for(let i=0;i<50&&p.here[2]<edge-.0001;i++){
      p.c[C.posZ]=Math.min(.12*scale,edge-p.here[2]);p.next();
    }
    p.c[C.posZ]=0;p.wait(.8);
    assert.ok(Math.abs(p.here[2]-edge)<.001);
    assert.ok(p.here[1]>1.2,'Feet stay supported until the shoulders clear the edge');
    p.s.yaw=Math.PI;p.c[C.forward]=1;p.wait(1);
    assert.ok(p.here[2]>edge+1,'Able to walk away at size '+size);
    assert.equal(p.here[1],0);
    p.c[C.forward]=0;p.wait(.4);
    p.s.yaw=0;p.c[C.forward]=1;p.wait(2);
    assert.ok(p.here[2]>pencil.pos[2]+pencil.half[2],'Cannot walk through the side');
  });
}

test('The leaf ferry explains its power and destination on either bank',async t=>{
  const p=await player();t.after(()=>p.close());
  const ferry=p.find(K.ride);
  p.walk(1.24,6.5).look(p.at(ferry));
  assert.match(context(p.s).detail,/sprinkler.*raft/i);
  p.use(ferry);assert.equal(p.note,'lever');
  p.solve().walk(1.24,6.5).look(p.at(ferry));
  assert.match(context(p.s).detail,/sun lens/i);
  p.use(ferry).wait(4).look(p.at(ferry));
  assert.match(context(p.s).detail,/sprinkler/i);
  assert.equal(p.b[O.target],p.find(K.core).id);
  p.action(Act.reset).wait(3);
  assert.equal(p.b[O.target],ferry.id,'The boat returns when its passenger returns to camp');
  assert.ok(p.at(ferry)[2]>4);
});

test('A hidden passage also leads straight to the lens without a repair',async t=>{
  const p=await player();t.after(()=>p.close());
  p.walk(5.8,18).walk(5.8,10).walk(12.3,10).use(p.find(K.passage)).wait(.6);
  assert.ok(p.here[2]<-10);
  assert.equal(p.b[O.cleared],0);
  assert.equal(p.b[O.target],p.find(K.core).id);
  assert.match(task(p.s),/sun lens/i);
});

test('A working raft changes directions without skipping the puzzle requirement',async t=>{
  for(const mode of [Mode.story,Mode.puzzle]){
    const p=await player(mode);t.after(()=>p.close());
    p.walk(0,15.1).use(p.find(K.resource,Item.leaf)).use(p.find(K.resource,Item.string));
    p.action(Act.craft,Gear.raft).walk(0,6.5);
    const ferry=p.find(K.ride),required=mode===Mode.puzzle;
    assert.equal(p.b[O.target],required?p.find(K.control).id:ferry.id);
    p.use(ferry).wait(4);
    assert.equal(p.b[O.cleared],0);
    assert.equal(p.b[O.target],p.find(required?K.control:K.core).id);
    assert.match(task(p.s),required?/sprinkler/i:/sun lens/i);
  }
});
