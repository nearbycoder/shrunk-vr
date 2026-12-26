import test from 'node:test';
import assert from 'node:assert/strict';
import { wear } from './arms.mjs';
import { TRACKED_GRIP, TRACKED_AIM } from '../../dist/site/bxr/abi.js';

const both=TRACKED_GRIP|TRACKED_AIM;
// Keep the input source and gamepad live. Only the browser's pose queries fail.
async function controllers(t,type='vr'){
  const a=await wear(t,{learned:true,type});
  await a.ev(()=>{
    const pose=XRFrame.prototype.getPose;
    window.missing={};
    XRFrame.prototype.getPose=function(space,...args){
      for(const source of this.session.inputSources){
        const loss=missing[source.handedness];
        if(loss&abi.TRACKED_GRIP&&space===source.gripSpace)return null;
        if(loss&abi.TRACKED_AIM&&space===source.targetRaySpace)return null;
      }
      return pose.call(this,space,...args);
    };
  });
  a.mask=async(left=0,right=0)=>{
    await a.ev(([left,right])=>{window.missing={left,right}},[left,right]);await a.step();
  };
  return a;
}
const where=a=>a.ev(()=>[game.b[schema.Out.x],game.b[schema.Out.z],game.sim.yaw]);
const aiming=a=>a.ev(()=>game.immersive.aiming);
const forward=a=>a.ev(()=>game.sim.controls[schema.Control.forward]);
async function stopped(a){
  assert.ok(await forward(a)===0);
  // Let the normal walking deceleration finish before measuring drift.
  await a.until(()=>game.b[schema.Out.velocity]<1e-8);
  const rest=await where(a);await a.wait(550);assert.deepEqual(await where(a),rest);
  return rest;
}

test('Quest • lost sticks stop walking and turning independently, either pose restores movement',async t=>{
  const a=await controllers(t);
  await a.ev(()=>{game.prefs.snap=0;game.settings()});
  await a.stick('left',0,-1);assert.ok(await forward(a)>.5);
  await a.mask(both);
  assert.deepEqual(await a.ev(()=>{
    const r=game.immersive.raw,i=abi.IN_HANDS;
    return [r[i+abi.HAND_KIND],r[i+abi.HAND_TRACKED],r[i+abi.HAND_STICK_Y]];
  }),[1,0,-1]);
  const rest=await stopped(a);
  await a.stick('right',.93,0);
  assert.ok((await where(a))[2]<rest[2]);
  await a.mask(both,both);
  const stop=await stopped(a);
  await a.mask(TRACKED_GRIP,both);assert.ok(await forward(a)>.5);
  assert.equal((await where(a))[2],stop[2]);
  await a.mask(TRACKED_AIM,TRACKED_GRIP);assert.ok(await forward(a)>.5);
  assert.ok((await where(a))[2]<stop[2]);
  await a.stick('left',0,0);await a.stick('right',0,0);
  await a.ev(()=>{game.prefs.snap=30;game.settings()});
  const yaw=await a.out('yaw');
  await a.mask(0,both);await a.stick('right',1,0);await a.mask();
  assert.equal(await a.out('yaw'),yaw,'A returning stick cannot snap the view');
  await a.stick('right',0,0);await a.stick('right',1,0);
  assert.ok(Math.abs(await a.out('yaw')-yaw+Math.PI/6)<.001);
  await a.quit();
});

test('Quest • interrupted Blinks cannot land on loss, head pointing or a held stick returning',async t=>{
  const a=await controllers(t),start=await where(a);
  await a.aim('right',[0,0,13.6]);await a.stick('right',0,-1);
  assert.ok(await aiming(a));
  await a.mask(0,both);assert.equal(await aiming(a),false);
  await a.stick('right',0,0);await a.mask();await a.wait(440);
  assert.deepEqual(await where(a),start);
  await a.mask(0,both);await a.stick('right',0,-1);await a.mask();
  assert.equal(await aiming(a),false);
  await a.stick('right',0,0);assert.equal(await a.out('moving'),0);
  await a.ev(()=>{game.prefs.locomotion='teleport';game.prefs.dwell=true;game.settings()});
  await a.aim('left',[0,0,13.6]);await a.stick('left',0,-1);
  await a.mask(0,both);assert.ok(await aiming(a),'The aiming side still has tracking');
  await a.mask(both,both);
  assert.ok(await a.ev(()=>game.immersive.looking));
  assert.equal(await aiming(a),false);
  await a.mask();assert.equal(await aiming(a),false);
  await a.stick('left',0,0);await a.wait(440);assert.deepEqual(await where(a),start);
  await a.stick('left',0,-1);assert.ok(await aiming(a));
  await a.stick('left',0,0);await a.until(()=>game.b[schema.Out.z]<14&&!game.b[schema.Out.moving]);
  await a.quit();
});

test('Quest • an interrupted headset view cancels Blink, deliberate head pointing still moves',async t=>{
  const a=await controllers(t);
  await a.aim('right',[0,0,13.6]);await a.stick('right',0,-1);
  assert.ok(await aiming(a));
  await a.ev(()=>{
    window.viewer=false;
    const pose=XRFrame.prototype.getViewerPose;
    XRFrame.prototype.getViewerPose=function(...args){return viewer?pose.apply(this,args):null};
    headset.controllers.right.updateAxes('thumbstick',0,0);
  });
  await a.until(()=>game.immersive.last===0);
  await a.ev(()=>{window.viewer=true});await a.step();
  assert.equal(await a.out('moving'),0);
  await a.ev(()=>{game.prefs.dwell=true;game.prefs.locomotion='teleport';game.settings()});
  await a.stick('left',0,-1);await a.mask(both,both);await a.stick('left',0,0);
  await a.wait(440);assert.equal(await a.out('z'),19);
  await a.ev(p=>{
    const [yaw,pitch]=view.aimAt(game.immersive.head.p,p);
    headset.quaternion.set(...view.rot(pitch,yaw));
  },await a.key('teleport'));
  await a.until(()=>game.immersive.teleport);await a.look(-.52);
  await a.until(()=>game.b[schema.Out.z]<17&&!game.b[schema.Out.moving]);
  await a.quit();
});

test('Tabletop • missing poses stop both sticks, then normal steering resumes',async t=>{
  const a=await controllers(t,'ar');
  await a.tap('right','trigger');await a.until(()=>game.immersive.table.placed);
  await a.stick('left',0,-1);await a.stick('right',.8,0);
  assert.ok(await forward(a)>.5);
  await a.mask(both,both);
  const rest=await stopped(a);
  await a.mask();assert.ok(await forward(a)>.5);
  assert.ok((await where(a))[2]<rest[2]);
  await a.quit();
});

test('Hands • losing a pinch cancels the step even across a switch to head pointing',async t=>{
  const a=await wear(t,{learned:true,device:'android'}),start=await where(a);
  await a.ev(()=>{game.prefs.dwell=true;game.settings()});
  await a.look(-.2);await a.aim('right',[0,0,15]);
  for(const fallback of [false,true]){
    await a.close();assert.equal((await a.holds())[1],'step');
    await a.ev(fallback=>{headset.hands.right.connected=false;headset.hands.left.connected=!fallback},fallback);
    await a.step();assert.equal(await aiming(a),false);
    if(fallback)await a.release();
    await a.ev(()=>{headset.hands.left.connected=true;headset.hands.right.connected=true});
    await a.step();assert.equal((await a.holds())[1],'');
    if(!fallback)await a.release();
    await a.wait(440);assert.deepEqual(await where(a),start);
  }
  await a.close();await a.release();await a.until(()=>game.b[schema.Out.z]<15.5);
  await a.until(()=>!game.b[schema.Out.moving]);
  await a.ev(()=>headset.hands.right.quaternion.set(...view.rot(.55,0)));await a.step();
  const yaw=await a.out('yaw');
  await a.close();assert.equal((await a.holds())[1],'swivel');
  await a.ev(()=>{headset.hands.left.connected=headset.hands.right.connected=false});
  await a.step();await a.set('right',[.34,1.25,-.3]);await a.release();
  await a.ev(()=>{headset.hands.left.connected=headset.hands.right.connected=true});
  await a.step();assert.equal(await a.out('yaw'),yaw);
  await a.quit();
});
