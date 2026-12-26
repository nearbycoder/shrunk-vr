import test from 'node:test';
import assert from 'node:assert/strict';
import { wear } from './arms.mjs';

test('Walking • sticks, pace, running, blinking and creatures in the way',async t=>{
  const a=await wear(t,{learned:true});
  assert.equal(await a.ev(()=>game.immersive.lessons.active),false,'The tour is only for newcomers');
  const speed=async()=>{
    const z=await a.ev(()=>[game.b[schema.Out.z],game.b[schema.Out.timer]]);
    await a.wait(700);
    const e=await a.ev(()=>[game.b[schema.Out.z],game.b[schema.Out.timer]]);
    return (z[0]-e[0])/(e[1]-z[1]);
  };
  await a.stick('left',0,-1);await a.wait(200);
  const slow=await speed();
  assert.ok(slow>.8,'Walks forward at '+slow);
  await a.close('left','thumbstick');const fast=await speed();await a.release('left','thumbstick');
  assert.ok(fast>slow*1.2,'Clicking the stick runs: '+slow+' '+fast);
  await a.stick('left',0,0);
  await a.aim('right',[0,0,await a.out('z')-3]);
  const z=await a.out('z');
  await a.stick('right',0,-1);assert.ok(await a.ev(()=>game.immersive.aiming));
  await a.stick('right',0,0);
  await a.until(z=>game.b[schema.Out.z]<z-2&&game.b[schema.Out.moving]===0,z);
  // Nobody walks through a ladybug.
  const bug=await a.find('Pipkin');
  const p=await a.ev(id=>Array.from(game.sim.target(id)),bug);
  await a.tp(p[0]-3,p[2]+.2);await a.face(bug);
  await a.stick('left',0,-1);
  let near=9;
  for(let i=0;i<14;i++){
    await a.wait(150);
    near=Math.min(near,await a.ev(id=>{const q=game.sim.target(id),n=game.sim.level.nodes[id],b=game.b,O=schema.Out;return Math.hypot(q[0]-b[O.x],q[2]-b[O.z])-n.half[0]},bug));
  }
  await a.stick('left',0,0);
  assert.ok(near>.1,'Stopped short of the ladybug, by '+near);
  await a.quit();
});

test('Hands • feed and stroke a ladybug, picture, menu and comfort settings',async t=>{
  const a=await wear(t);
  await a.pull(await a.ev(()=>game.immersive.lessons.items(schema.Item.seed)[0]));await a.stow();
  const bug=await a.find('Pipkin');
  // Take the seed out of its cup, let the tray go, hold it out.
  await a.tap('right','b-button');await a.look(-.5);await a.wait(600);
  const cup=await a.ev(async()=>(await import('./bench.js')).cups[schema.Item.seed]),side=cup[0]<0?'left':'right';
  await a.palm(side,await a.bench([cup[0],.035,cup[1]]));await a.close(side);await a.wait(200);
  assert.equal((await a.holds())[side==='left'?0:1],'item');
  await a.set(side,[side==='left'?-.2:.2,1.25,-.3]);await a.look(-.1);
  const p=await a.ev(id=>Array.from(game.sim.target(id)),bug);
  await a.tp(p[0]-1.5,p[2]+1.2);await a.face(bug);
  await a.aim(side,bug);await a.release(side);
  await a.until(id=>game.b[schema.Out.tamed]&1<<game.sim.level.nodes[id].sub,bug);
  if(await a.ev(()=>game.immersive.bench.on))await a.tap('right','b-button');
  await a.rest();await a.wait(500);
  // The camera on the chest.
  const chest=await a.ev(()=>game.immersive.grasp.chest().p);
  await a.palm('right',chest);await a.close('right','squeeze');
  assert.equal((await a.holds())[1],'camera');
  await a.set('right',[.1,1.5,-.3]);await a.aim('right',bug);
  const album=await a.out('photos');
  await a.release('right','squeeze');await a.wait(500);
  assert.notEqual(await a.out('photos'),album,'The ladybug is in the album');
  await a.rest();
  // Menu pages answer to a fingertip.
  await a.tap('left','y-button');await a.wait(150);
  await a.poke('settings');
  await a.poke('more/height');await a.poke('more/arms');
  assert.deepEqual(await a.ev(()=>[game.prefs.height,game.prefs.arms]),[1.65,1.1]);
  await a.tap('left','y-button');await a.tap('left','y-button');
  assert.equal(await a.ev(()=>game.immersive.slate.big),false);
  await a.quit();
});

test('Hands • ferry across, recover the lens and climb a ledge',async t=>{
  const a=await wear(t);
  await a.tp(-.8,10);
  await a.ev(()=>{const n=game.sim.level.nodes.find(n=>n.kind===schema.Kind.control);for(let i=0;i<2;i++)game.act(schema.Act.use,n.id)});
  await a.until(()=>game.b[schema.Out.cleared]&1);
  await a.tp(1.2,6.2);await a.face([1.24,0,4]);
  await a.aim('right',await a.ev(()=>game.sim.level.nodes.find(n=>n.kind===schema.Kind.ride).id));await a.tap('right','squeeze');
  await a.until(()=>game.b[schema.Out.moving]>0);
  await a.until(()=>game.b[schema.Out.z]<-4&&!game.b[schema.Out.moving]);
  const core=await a.ev(()=>game.sim.level.nodes.find(n=>n.kind===schema.Kind.core).id);
  await a.tp(-.4,-11.9);await a.face(core);await a.wait(200);
  await a.pull(core);
  assert.equal((await a.holds())[1],'core');
  assert.ok(await a.out('cores')&1);
  await a.stow();
  await a.quit();
});

test('Hands • climb hand over hand onto a ledge',async t=>{
  const a=await wear(t);
  await a.tp(6,17);await a.tp(9.5,14.9);await a.face([9.5,0,13]);await a.wait(200);
  await a.stick('left',0,-1);await a.wait(260);await a.stick('left',0,0);await a.wait(250);
  const x=await a.out('x');
  await a.palm('right',await a.ev(p=>game.immersive.space.inverse(p),[x+.15,1.2,13.9]));
  await a.close('right','squeeze');
  assert.equal((await a.holds())[1],'climb');
  for(let k=0;k<14;k++){
    await a.ev(()=>{const c=headset.controllers.right.position;c.set(c.x,c.y-.07,c.z+.02)});await a.step(2);
  }
  await a.release('right','squeeze');await a.wait(700);
  assert.ok(await a.out('y')>1.1,'On top at '+await a.out('y'));
  await a.quit();
});

test('Hands • fire the grapple at a brass ring',async t=>{
  const a=await wear(t,{mode:'creative'});
  const ring=await a.find('Grapple ring');
  const at=await a.ev(id=>Array.from(game.sim.target(id)),ring);
  await a.tp(at[0],7.4);await a.face(ring);await a.look(.4);await a.aim('right',ring);
  assert.equal((await a.hovers())[1],'Grapple ring');
  await a.close('right','trigger');
  // Gentle travel reels the player over the river, in view and in one arc.
  assert.equal(await a.ev(()=>game.immersive.grasp.line),1,'The string runs from the hand that fired');
  await a.release();
  await a.until(()=>game.b[schema.Out.y]>1.5&&game.b[schema.Out.moving]>.9);
  assert.equal(await a.out('blink'),0);
  await a.until(()=>game.b[schema.Out.z]<-6&&!game.b[schema.Out.moving]);
  // Free travel swings on the string until a hand lets go.
  await a.ev(()=>{game.prefs.travel='free';game.settings()});
  await a.tp(at[0],-9);await a.face(ring);await a.look(.4);await a.aim('right',ring);
  await a.tap('right','trigger');
  await a.until(()=>game.b[schema.Out.length]>0);
  await a.wait(400);await a.tap('right','trigger');
  await a.until(()=>game.b[schema.Out.length]===0);
  await a.quit();
});

test('Hands • carry a marble and throw it',async t=>{
  const a=await wear(t,{mode:'creative',zone:2});
  const ball=await a.ev(()=>{const n=game.sim.level.nodes.find(n=>n.kind===schema.Kind.loose);return {id:n.id,p:Array.from(game.sim.target(n.id)),name:n.name}});
  await a.tp(ball.p[0],ball.p[2]+1.7);await a.face(ball.id);await a.wait(300);
  await a.aim('right',ball.id);await a.close('right','squeeze');
  assert.equal((await a.holds())[1],'loose');
  await a.set('right',[.2,1.5,-.4]);await a.wait(500);
  const up=await a.ev(id=>game.sim.target(id)[1],ball.id);
  assert.ok(up>ball.p[1]+.3,'Lifted from '+ball.p[1]+' to '+up);
  const from=await a.ev(id=>Array.from(game.sim.target(id)),ball.id);
  for(let k=1;k<6;k++){await a.ev(k=>headset.controllers.right.position.set(.2,1.5+k*.012,-.4-k*.06),k);await a.step(1)}
  await a.release('right','squeeze');await a.wait(700);
  const to=await a.ev(id=>Array.from(game.sim.target(id)),ball.id);
  assert.ok(Math.hypot(to[0]-from[0],to[2]-from[2])>.8,'Thrown from '+from+' to '+to);
  await a.quit();
});

test('Quest 3S profile • twist the wrist dial to shrink, then build a ramp from the tray',async t=>{
  const a=await wear(t,{device:'quest3s',mode:'creative'});
  const size=await a.out('size');
  await a.look(-.3);
  const dial=await a.ev(()=>game.immersive.wrist.place().p);
  await a.palm('right',dial);await a.close('right','squeeze');
  assert.equal((await a.holds())[1],'ring');
  for(let k=0;k<8;k++){
    await a.ev(()=>{
      const up=view.rotate(game.immersive.wrist.place().q,[0,1,0]),q=headset.controllers.right.quaternion,s=Math.sin(-.05);
      q.set(...view.qmul([up[0]*s,up[1]*s,up[2]*s,Math.cos(.05)],[q.x,q.y,q.z,q.w]));
    });
    await a.palm('right',dial);
  }
  await a.release('right','squeeze');
  await a.until(s=>game.b[schema.Out.size]!==s,size);
  await a.ev(()=>game.shift(1));await a.rest();await a.wait(500);
  await a.tap('right','b-button');await a.look(-.5);await a.wait(600);
  const at=await a.ev(async()=>{
    const {catalog}=await import('./bench.js'),b=game.immersive.bench,i=catalog.findIndex(c=>c.build&&c.id===schema.Build.ramp);
    b.scroll=Math.min(i,catalog.length-5);return i-b.scroll;
  });
  await a.wait(200);
  await a.palm('right',await a.bench([(at-2)*.112,.112,-.172]));await a.tap('right','trigger');
  const needs=await a.ev(async()=>{const {cups}=await import('./bench.js');return Object.keys(game.immersive.bench.pick.spec.cost).map(k=>cups[schema.Item[k]])});
  for(const [x,z] of needs){
    const side=x<0?'left':'right';
    await a.palm(side,await a.bench([x,.035,z]));await a.close(side);await a.wait(150);
    await a.palm(side,await a.bench([0,.08,.024]));await a.release(side);
  }
  await a.until(()=>game.immersive.bench.result);await a.rest();
  await a.palm('right',await a.bench([0,.13,.024]));await a.close();
  assert.equal((await a.holds())[1],'plan');
  await a.rest();await a.look(-.2);await a.aim('right',[.6,0,15.6]);await a.wait(250);
  await a.release();
  await a.until(()=>game.b[schema.Out.built]===1);
  await a.quit();
});

test('Tracked hands • pull, eat, step, turn, open the pack and turn the wheel without a controller',async t=>{
  const a=await wear(t,{device:'android'});
  await a.look(-.2);
  assert.ok(await a.ev(()=>game.immersive.tracked));
  await a.pull(await a.ev(()=>game.immersive.lessons.items(schema.Item.seed)[0]));
  assert.equal((await a.holds())[1],'item');
  const h=await a.head(),food=await a.out('food');
  await a.palm('right',[h[0]+.01,h[1]-.1,h[2]-.11]);
  await a.until(()=>!game.immersive.grasp.hands[1].hold);await a.release();await a.rest();
  assert.ok(await a.out('food')>=food);
  await a.aim('right',[.1,0,15]);await a.close();
  assert.equal((await a.holds())[1],'step');
  await a.release();await a.until(()=>game.b[schema.Out.z]<15.5);
  // A pinch in the open air, slid sideways, turns the view.
  const yaw=await a.out('yaw');
  await a.ev(()=>headset.hands.right.quaternion.set(...view.rot(.55,0)));await a.wait(200);
  await a.close();assert.equal((await a.holds())[1],'swivel');
  await a.set('right',[.34,1.25,-.3]);await a.release();
  assert.ok(Math.abs(Math.abs(await a.out('yaw')-yaw)-Math.PI/6)<.02);
  await a.ev(()=>game.immersive.pivot(-1));await a.rest();
  // Pack.
  await a.palm('right',[h[0]+.2,h[1]-.05,h[2]+.08]);await a.close();
  await a.palm('right',[h[0]+.1,h[1]-.3,h[2]-.35]);await a.release();
  assert.ok(await a.ev(()=>game.immersive.bench.on));
  await a.rest();await a.palm('right',[h[0]+.2,h[1]-.05,h[2]+.08]);await a.close();
  await a.palm('right',[h[0]+.1,h[1]-.3,h[2]-.35]);await a.release();await a.rest();
  assert.equal(await a.ev(()=>game.immersive.bench.on),false);
  await a.tp(-1.46,9.98);await a.face([-1.66,0,8.6]);
  const rim=t=>a.ev(t=>{
    const n=game.sim.level.nodes.find(n=>n.kind===schema.Kind.control),p=game.sim.target(n.id);
    return game.immersive.space.inverse([p[0]+.55*Math.cos(t),p[1]+.55*Math.sin(t),p[2]+.87]);
  },t);
  await a.palm('right',await rim(.9));await a.close();
  assert.equal((await a.holds())[1],'knob');
  for(let k=1;k<=11;k++)await a.palm('right',await rim(.9-k*.2));
  await a.until(()=>game.b[schema.Out.cleared]&1);
  await a.quit();
});
