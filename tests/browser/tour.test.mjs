import test from 'node:test';
import assert from 'node:assert/strict';
import { wear } from './arms.mjs';


test('Tutorial • every move from the arrival to a repaired sprinkler, by hand',async t=>{
  const a=await wear(t,{tour:true});
  await a.look(-.3);
  // Nothing works before its lesson.
  await a.stick('left',0,-1);await a.tap('right','b-button');
  assert.ok(await a.ev(()=>game.immersive.lessons.arriving&&!game.immersive.bench.on));
  await a.until(()=>!game.immersive.lessons.arriving,null,9000);
  const z=await a.out('z');await a.wait(500);
  assert.ok(Math.abs(await a.out('z')-z)<.01,'The feet stay put until the walking lesson');
  await a.stick('left',0,0);
  assert.equal(await a.ev(()=>game.immersive.lessons.now.id),'wake');
  await a.wait(400);
  await a.tip('right',await a.ev(()=>game.immersive.space.inverse(game.immersive.pip.key)));
  await a.lesson('fit');await a.rest();await a.wait(500);
  // Height and reach, by button and by stretching.
  await a.poke('more/height','pip');
  assert.equal(await a.ev(()=>game.prefs.height),1.65);
  for(const [s,x] of [['left',-.2],['right',.2]]){await a.set(s,[x,1.4,-.52]);await a.close(s,'squeeze')}
  await a.until(()=>game.immersive.lessons.measured);
  assert.ok(await a.ev(()=>game.prefs.arms>1&&game.prefs.arms<=2),'A short stretch gives a longer reach');
  for(const s of ['left','right'])await a.release(s,'squeeze');
  await a.rest();
  await a.ev(()=>{game.prefs.arms=1;game.settings()});
  await a.poke('fitted','pip');
  await a.lesson('tug');await a.wait(300);
  // The wrong thing cannot be taken yet.
  const seed=await a.ev(()=>game.immersive.lessons.items(schema.Item.seed)[0]);
  await a.pull(seed);
  await a.lesson('eat');
  const h=await a.head();
  await a.palm('right',[h[0]+.01,h[1]-.1,h[2]-.11]);
  await a.lesson('stow');await a.release();await a.rest();await a.wait(300);
  await a.pull(await a.ev(()=>game.immersive.lessons.items(schema.Item.leaf)[0]));
  await a.stow();
  await a.lesson('walk');
  assert.ok(await a.ev(()=>game.b[schema.Layout.inventory+schema.Item.leaf])>0);
  await a.walk(-.55,14.75);
  await a.lesson('turn');
  const yaw=await a.out('yaw');
  await a.stick('right',.9,0);await a.stick('right',0,0);
  assert.ok(Math.abs(await a.out('yaw')-yaw+Math.PI/6)<.02,'One flick turns 30 degrees');
  await a.lesson('gather');
  await a.stick('right',-.9,0);await a.stick('right',0,0);await a.wait(300);
  for(const item of ['string','clip']){
    await a.pull(await a.ev(k=>game.immersive.lessons.items(schema.Item[k])[0],item));await a.stow();
  }
  await a.lesson('pack');await a.wait(200);
  const n=await a.head();
  await a.palm('right',[n[0]+.2,n[1]-.05,n[2]+.08]);await a.close('right','squeeze');
  await a.palm('right',[n[0]+.1,n[1]-.3,n[2]-.35]);await a.release('right','squeeze');await a.rest();
  await a.lesson('craft');await a.look(-.55);await a.wait(700);
  const slot=await a.ev(async()=>{
    const {catalog}=await import('./bench.js');
    return catalog.findIndex(c=>c.gear&&c.id===schema.Gear.hook||/grapple/i.test(c.spec.name))-game.immersive.bench.scroll;
  });
  await a.palm('right',await a.bench([(slot-2)*.112,.112,-.172]));await a.tap('right','trigger');
  for(const name of ['string','clip']){
    const cup=await a.ev(async k=>(await import('./bench.js')).cups[schema.Item[k]],name),side=cup[0]<0?'left':'right';
    await a.palm(side,await a.bench([cup[0],.035,cup[1]]));await a.close(side);await a.wait(150);
    await a.palm(side,await a.bench([0,.08,.024]));await a.release(side);
  }
  await a.rest();await a.lesson('collect');await a.wait(400);
  await a.palm('right',await a.bench([0,.13,.024]));await a.close();await a.wait(200);await a.release();await a.rest();
  await a.lesson('river');await a.look(-.2);
  assert.ok(await a.ev(()=>!!(game.b[schema.Out.gear]&1<<schema.Gear.hook)));
  await a.walk(-1.46,9.95,.15);
  await a.lesson('valve');await a.wait(300);
  // Both the wheel and the water are real: a third of a turn, held at the rim.
  const rim=t=>a.ev(t=>{
    const n=game.sim.level.nodes.find(n=>n.kind===schema.Kind.control),p=game.sim.target(n.id);
    return game.immersive.space.inverse([p[0]+.55*Math.cos(t)*Math.cos(n.angle),p[1]+.55*Math.sin(t),p[2]+.87]);
  },t);
  await a.palm('right',await rim(.9));await a.close('right','squeeze');
  assert.equal((await a.holds())[1],'knob');
  for(let k=1;k<=12&&!(await a.out('cleared')&1);k++)await a.palm('right',await rim(.9-k*.2));
  await a.until(()=>game.b[schema.Out.cleared]&1);
  await a.release('right','squeeze');await a.rest();
  await a.lesson('watch');await a.wait(600);
  // Turn the left wrist until its dial faces the eyes.
  await a.ev(()=>{
    const c=headset.controllers.left;let best=-9,found;
    for(let i=0;i<4000;i++){
      const q=view.rot((i%20)*.314,((i/20|0)%20)*.314,(i/400|0)*.63);
      const w=view.qmul(q,view.qmul(view.qx(.62),[-.5,.5,.5,.5])),up=view.rotate(w,[0,1,0]),f=view.rotate(w,[0,0,-1]);
      const score=up[2]+up[1]*.35+f[0]*.5;
      if(score>best){best=score;found=q}
    }
    c.quaternion.set(...found);
  });
  await a.palm('left',[-.02,1.42,-.36]);
  await a.lesson('free');await a.rest();
  await a.until(()=>!game.immersive.lessons.active,null,10000);
  assert.ok(await a.ev(()=>JSON.parse(localStorage.getItem('shrunk-v1.lessons')).tour),'The tour runs once');
  await a.quit();
});
test('Tutorial • hold to skip, then replay it from the menu',async t=>{
  const a=await wear(t,{tour:true});
  await a.until(()=>!game.immersive.lessons.arriving,null,9000);
  await a.wait(600);
  const at=await a.key('skip','pip');
  await a.tip('right',at);await a.close();await a.release();
  assert.ok(await a.ev(()=>game.immersive.lessons.active),'A stray tap must not skip the tour');
  await a.close();await a.until(()=>!game.immersive.lessons.active);await a.release();await a.rest();
  await a.tap('left','y-button');await a.wait(150);
  await a.poke('lessons');
  await a.until(()=>game.immersive.lessons.arriving);
  assert.equal(await a.ev(()=>game.immersive.slate.big),false);
  await a.lesson('wake');
  await a.quit();
});
