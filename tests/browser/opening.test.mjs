import test from 'node:test';
import assert from 'node:assert/strict';
import { wear } from './arms.mjs';

for(const height of [1.1,1.8]){
  test('At '+height+' m • reach the wheel, trade grips and board from shore',async t=>{
    const a=await wear(t,{learned:true});
    const rest=async()=>{
      await a.ev(y=>{
        for(const [side,x] of [['left',-.19],['right',.19]]){
          const c=headset.controllers[side];c.position.set(x,y-.27,-.27);c.quaternion.set(...view.rot(-.35,0));
        }
      },height);
      await a.step();
    };
    await a.ev(y=>{headset.position.set(0,y,0);game.prefs.height=y;game.settings()},height);
    await rest();await a.ev(()=>game.immersive.calibrate());await a.step();
    assert.equal(await a.out('factor'),1);
    assert.ok(Math.abs(await a.ev(()=>game.immersive.space.world[1])-height)<.001);
    await a.walk(-1.64,9.52,.14);
    await a.aim('right',await a.find('Sprinkler'));
    await a.tap('right','trigger');await a.tap('right','trigger');
    await a.until(()=>game.b[schema.Out.cleared]&1);
    const x=await a.out('x');
    const grip=async(side,dx)=>{
      await a.palm(side,await a.ev(p=>game.immersive.space.inverse(p),[x+dx,1.61,8.99]));
      await a.close(side,'squeeze');
    };
    const pull=async(side,n)=>{
      for(let k=0;k<n;k++){
        await a.ev(side=>{const c=headset.controllers[side].position;c.set(c.x,c.y-.047,c.z)},side);
        await a.step(2);
      }
    };
    await grip('left',-.23);await grip('right',.23);
    assert.deepEqual(await a.holds(),['climb','climb']);
    await pull('right',11);
    const up=await a.out('y');assert.ok(up>.45&&up<.6);
    await a.release('right','squeeze');await a.step(10);
    assert.equal(await a.out('hang'),1,'The closed hand keeps its original grip');
    assert.ok(Math.abs(await a.out('y')-up)<.03,'Switching hands does not move the body');
    await pull('left',6);await a.release('left','squeeze');
    await a.until(()=>game.b[schema.Out.y]>1.6&&!game.b[schema.Out.moving]);
    await rest();await a.walk(1.24,8.6);await a.walk(1.24,6.4);
    const ferry=await a.find('Leaf ferry');
    await a.aim('right',ferry);
    assert.match(await a.ev(()=>{const g=game.immersive.grasp;return g.tag(g.hands[1])?.text}),/lens/i);
    await a.tap('right','trigger');
    await a.until(()=>game.b[schema.Out.z]<-6&&!game.b[schema.Out.moving]);
    assert.equal(await a.out('target'),await a.find('Sun lens'));
    await a.quit();
  });
}
