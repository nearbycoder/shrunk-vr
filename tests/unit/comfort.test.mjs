import test from 'node:test';
import assert from 'node:assert/strict';
import { player } from '../player.mjs';
import { Act, Build, Control as C, Gear, Item, Kind as K, Layout as L, Mode, Msg, Out as O, Size, Species } from '../../dist/site/schema.js';
import { screenLanding } from '../../dist/site/play/space.js';

const blink=(p,to)=>{
  p.c.set(to,C.targetX);p.action(Act.teleport);
};
const finish=p=>{
  assert.ok(p.b[O.moving]>0);
  let peak=0,changes=0;
  for(let i=0;i<12*p.fps&&p.b[O.moving];i++){
    const last=p.here,dark=p.b[O.blink];
    p.next();
    const speed=Math.hypot(...p.here.map((x,j)=>x-last[j]))*p.fps;
    peak=Math.max(speed,peak);
    if(speed<.1)continue;
    changes++;
    if(p.c[C.comfort]===2){
      assert.ok(Math.min(dark,p.b[O.blink])*5>=1,'Fully covered before and after the jump at '+p.fps+' Hz');
    }
  }
  assert.equal(p.b[O.moving],0);
  if(p.c[C.comfort]===2)assert.equal(changes,1);
  return peak;
};

test('The landing preview matches both banks, a raft and a blocked path without advancing the game',async t=>{
  const p=await player();t.after(()=>p.close());
  p.walk(0,8.7);
  for(const z of [2.3,4.68]){
    const at=[0,0,z],before=p.s.save();
    assert.equal(p.s.blinkError(at),Msg.slip);
    assert.deepEqual(p.s.save(),before);
    blink(p,at);assert.equal(p.note,'slip');assert.equal(p.b[O.moving],0);
  }
  const shore=[0,0,5.1];
  assert.equal(p.s.blinkError(shore),Msg.none);
  blink(p,shore);p.wait(.75);assert.ok(Math.abs(p.here[2]-5.1)<.001);
  p.walk(0,15.1).use(p.find(K.resource,Item.leaf)).use(p.find(K.resource,Item.string));
  p.action(Act.craft,Gear.raft).walk(0,8.7);
  assert.equal(p.s.blinkError([0,0,2.3]),Msg.none);
  blink(p,[0,0,2.3]);p.wait(.75);
  assert.ok(Math.abs(p.here[2]-2.3)<.01);
  p.action(Act.reset).walk(5.5,18.2).walk(9.5,14.31,.09);
  const beyond=[9.5,0,10];
  assert.equal(p.s.blinkError(beyond),Msg.blocked);
  blink(p,beyond);assert.equal(p.note,'blocked');assert.equal(p.b[O.moving],0);
});

test('Screen blink uses the top of a built workbench',async t=>{
  const p=await player(Mode.creative);t.after(()=>p.close());
  p.action(Act.build,Build.bench);
  const z=p.b[L.builds+4];
  p.look([0,0,z]);blink(p,screenLanding(p.s));p.wait(.6);
  assert.ok(Math.abs(p.here[2]-z)<.001&&Math.abs(p.here[1]-.9)<.001);
});

test('The sprinkler keeps the eyes clear and a microscopic camp has room for a returning ant',async t=>{
  const p=await player(Mode.creative);t.after(()=>p.close());
  p.walk(-1.66,10.2);
  const valve=p.find(K.control);
  const approach=()=>{
    p.s.yaw=0;p.c[C.forward]=1;p.wait(.8);p.c[C.forward]=0;p.wait(.3);
    return p.here[2]-valve.pos[2];
  };
  assert.ok(approach()>1.25);
  p.action(Act.shift,Size.micro);
  const gap=approach();
  assert.ok(gap>1&&gap<1.1);
  p.action(Act.rest).action(Act.reset);
  assert.equal(p.b[O.size],Size.ant);
  assert.ok(p.here[2]-valve.pos[2]>1.25);
  p.s.yaw=Math.PI;p.c[C.forward]=1;p.wait(.75);
  assert.ok(p.here[2]>12);
});

test('Blink stops in front of the plunger but walking through the station still works',async t=>{
  const p=await player(Mode.relax,3);t.after(()=>p.close());
  const plunger=p.find(K.control,2);
  assert.equal(p.s.blinkError([0,0,11.7]),Msg.unlandable);
  blink(p,screenLanding(p.s));p.wait(.5);
  assert.ok(p.here[2]>plunger.pos[2]+1&&p.here[2]<13);
  p.use(plunger).walk(0,9.6);
  assert.ok(p.here[2]<10);
});

test('Blink covers the whole grapple transfer even when frames arrive slowly',async t=>{
  for(const fps of [15,20,24,30,72,90]){
    const p=await player(Mode.creative,0,{fps,comfort:2});t.after(()=>p.close());
    p.c[C.xr]=1;
    p.walk(1.9,7.5).look(p.find(K.anchor).pos).action(Act.aimHook);
    finish(p);assert.ok(p.here[2]<-6);assert.equal(p.b[O.blink],0);
  }
});

test('Blink covers the final pull onto a ledge',async t=>{
  const p=await player();t.after(()=>p.close());
  p.walk(5.5,18.2).walk(9.5,14.31,.09);
  p.c[C.xr]=1;p.c[C.comfort]=2;p.c[C.hang]=1;
  p.c.set([9.5,1.17,13.8],C.gripX);
  for(let i=0;i<8&&!p.b[O.moving];i++){p.c.set([0,.06,0],C.pullX);p.next()}
  p.c[C.hang]=0;finish(p);
  assert.ok(p.here[1]>1.2);
});

test('Gentle lift steps and miniature train rides keep their destinations at a lower peak speed',async t=>{
  for(const zone of [2,3])for(const comfort of [0,1,2]){
    const p=await player(Mode.creative,zone,{fps:90,comfort});t.after(()=>p.close());
    p.c[C.xr]=1;
    const ride=p.find(K.ride);
    p.walk(ride.pos[0],ride.pos[2]+2.21);
    if(zone===3)p.action(Act.shift,Size.micro).wait(.5);
    p.use(ride);
    const peak=finish(p);
    assert.ok(Math.hypot(...p.here.map((x,i)=>x-ride.goal[i]))<.01);
    if(comfort===1)assert.ok(peak<(zone===2?6.3:5),'Peak speed '+peak);
    if(comfort===0)assert.ok(peak>(zone===2?15:9),'Original ride timing');
  }
});

test('The sleeping moth stays clear of the Ticket Town cab',async t=>{
  const p=await player(Mode.relax,9);t.after(()=>p.close());
  p.action(Act.changeTime,-1,147).solve();
  const ride=p.find(K.ride),moth=p.find(K.critter,Species.moth);
  p.walk(ride.pos[0],ride.pos[2]+2.21).use(ride);
  assert.ok(p.b[O.moving]>0);
  for(let i=0;i<8*p.fps&&p.b[O.moving];i++){
    p.next();
    const [x,y,z]=p.at(moth).map((v,i)=>v-p.eye[i]);
    if(Math.abs(y)<2)assert.ok(Math.hypot(x,z)>moth.half[0]+.5);
  }
  assert.equal(p.b[O.moving],0);
  assert.ok(p.here[2]<-10);
});

test('A long player-built rail eases into its destination in Gentle mode',async t=>{
  const p=await player(Mode.creative,0,{fps:90,comfort:1});t.after(()=>p.close());
  p.c[C.xr]=1;p.action(Act.build,Build.rail).action(Act.rideRail);
  assert.ok(finish(p)<10.01);
  assert.ok(Math.abs(p.here[2]-4.53)<.01);
});
