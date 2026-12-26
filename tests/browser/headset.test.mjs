import test from 'node:test';
import assert from 'node:assert/strict';
import { session, hud, data, waitFor } from './browsers.mjs';

// Exercise the actual controller/hand input pipeline. The test reads the
// slate rectangles so it can aim IWER's ray but never dispatches menu events.
async function step(page,n=3){
  const goal=await page.evaluate(n=>(game.immersive?.ticks||0)+n,n);
  await page.waitForFunction(t=>!game.immersive||game.immersive.ticks>=t,goal);
}
async function start(t,device,mode,sessionType='vr',zone=0,ar='alpha-blend'){
  const {open,play,issues}=await session(t);
  const p=await open({device,ar});
  // These cover the headset itself. tour.test.mjs plays the tutorial.
  await p.addInitScript(()=>localStorage.setItem('shrunk-v1.lessons','{"tour":true}'));
  await play(p,mode,zone);
  await hud(p,sessionType);
  await p.waitForFunction(()=>game.immersive?.ticks>=6);
  await p.evaluate(async()=>{
    window.view=await import('../engine/view.js');
    window.space=await import('./space.js');
    window.abi=await import('../bxr/abi.js');
  });
  const result=await p.evaluate(()=>{
    const h=game.immersive;
    return {mode:h.xr.mode,eyes:h.raw[abi.IN_VIEW_COUNT],hidden:!document.querySelector('#hud').getClientRects().length,
      triangles:h.renderer.stats.triangles,profile:h.xr.profile.name};
  });
  assert.equal(result.mode,sessionType==='vr'?1:2);
  assert.equal(result.eyes,2);
  const widths=await p.evaluate(()=>new Promise(resolve=>{
    const {session,space}=game.immersive.xr;
    session.requestAnimationFrame((_,frame)=>{
      const layer=session.renderState.baseLayer;
      resolve(frame.getViewerPose(space).views.map(v=>layer.getViewport(v).width));
    });
  }));
  assert.ok(widths.every(w=>w>0),'Both eyes have a visible viewport');
  assert.ok(result.triangles>1000);
  assert.ok(result.hidden,'Flat HUD should be hidden in immersive mode');
  assert.deepEqual(issues,[]);
  return p;
}
async function press(p,name='trigger',side='right'){
  for(const value of [1,0]){
    await p.evaluate(({name,side,value})=>{
      if(name==='pinch')headset.hands[side].updatePinchValue(value);
      else headset.controllers[side].updateButtonValue(name,value);
    },{name,side,value});
    await step(p);
  }
}
async function pointAt(p,target){
  await p.evaluate(target=>{
    const host=game.immersive;
    const right=headset.primaryInputMode==='hand'?headset.hands.right:headset.controllers.right;
    const from=host.space.inverse(host.ray.p);
    let to;
    if(typeof target==='string'){
      const card=host.slatePose,v=host.slate.view;
      const t=v.targets.find(t=>t.key===target);
      if(!t)throw Error('No '+target+' in '+host.slate.page+' ('+v.targets.map(t=>t.key)+')');
      const u=(t.x+t.w/2)/v.canvas.width-.5;
      const y=.5-(t.y+t.h/2)/v.canvas.height;
      to=view.add(card.p,view.rotate(card.q,[u*card.w,y*card.h,0]));
    }else{
      const goal=typeof target==='number'?game.sim.target(target):target;
      to=host.space.inverse(goal);
    }
    const [yaw,pitch]=view.aimAt(from,to);
    right.quaternion.set(...view.rot(pitch,yaw));
  },target);
  await step(p);
}
async function choose(p,key,action='trigger'){
  await pointAt(p,key);
  const hover=await p.evaluate(()=>{
    const host=game.immersive;
    return host.slate.view.hit(space.panelHit(host.space.ray?{
      p:host.space.inverse(host.ray.p),
      d:view.rotate(view.qy(-host.space.yaw),host.ray.d)
    }:null,host.slatePose));
  });
  assert.equal(hover,key);
  await press(p,action);
}
async function aimNode(p,name){
  const node=await p.evaluate(name=>game.sim.level.nodes.find(n=>n.name===name)?.id,name);
  assert.ok(node>=0,'No '+name+' in the room');
  await pointAt(p,node);
  const around=await data(p,'near');
  assert.equal(around.near,node,'Ray should select '+name);
}
async function quit(p){
  await p.evaluate(()=>game.immersive.xr.session.end());
  await p.waitForFunction(()=>!game.immersive);
  await p.locator('#hud').waitFor({state:'visible'});
  const restored=await p.evaluate(()=>[game.paused,game.sim.controls[schema.Control.xr],!!game.stage.renderer.overlay,!!game.stage.renderer.tabletop]);
  assert.deepEqual(restored,[false,0,false,false]);
}

test('Quest 3 • stereo room motion, snap turn, blink, sprinkler and comfort settings',async t=>{
  const p=await start(t,'quest3','story');
  const pose=await data(p,'z','x','yaw');
  assert.ok(await p.evaluate(()=>game.immersive.xr.refreshHz===90));
  await p.evaluate(()=>headset.position.x=.161);await step(p);
  assert.ok(Math.abs((await data(p,'x')).x-pose.x-.161)<.01);
  await p.evaluate(()=>headset.controllers.right.updateAxes('thumbstick',.88,0));await step(p,6);
  let angle=(await data(p,'yaw')).yaw;
  assert.ok(Math.abs(angle+Math.PI/6)<.001);
  await p.evaluate(()=>headset.controllers.right.updateAxes('thumbstick',0,0));await step(p);
  await p.evaluate(()=>headset.controllers.right.updateAxes('thumbstick',-.9,0));await step(p);
  await p.evaluate(()=>headset.controllers.right.updateAxes('thumbstick',0,0));await step(p);
  await pointAt(p,[0,0,11.3]);
  await p.evaluate(()=>headset.controllers.right.updateAxes('thumbstick',0,-1));await step(p);
  assert.ok(await p.evaluate(()=>game.immersive.aiming));
  await p.evaluate(()=>headset.controllers.right.updateAxes('thumbstick',0,0));
  await p.waitForFunction(()=>game.b[schema.Out.z]<12&&game.b[schema.Out.moving]===0);
  // A quick tap still moves a dial one notch at a time.
  await aimNode(p,'Sprinkler');await press(p);await press(p);
  await waitFor(p,'cleared',1);
  await press(p,'y-button','left');await choose(p,'settings');
  await choose(p,'more/height');await choose(p,'recenter');
  assert.equal(await p.evaluate(()=>game.prefs.height),1.65);
  await press(p,'y-button','left');await choose(p,'settings');
  await choose(p,'pick/1');await choose(p,'more/locomotion');
  assert.equal(await p.evaluate(()=>game.prefs.locomotion),'teleport');
  await choose(p,'more/locomotion');await press(p,'y-button','left');await press(p,'y-button','left');
  const z=(await data(p,'z')).z;
  await p.evaluate(()=>headset.controllers.left.updateAxes('thumbstick',0,.7));
  await p.waitForFunction(z=>game.b[schema.Out.z]>z+.36,z);
  await p.evaluate(()=>headset.controllers.left.updateAxes('thumbstick',0,0));
  await quit(p);
});

test('Android XR profile • no controllers, pinch menus and select from the desk',async t=>{
  const p=await start(t,'android','creative','ar');
  assert.equal(await p.evaluate(()=>!!game.immersive.placing),true);
  await press(p,'pinch');
  await p.waitForFunction(()=>game.immersive.table.placed);
  await press(p,'pinch','left');
  assert.equal(await p.evaluate(()=>game.immersive.slate.page),'home');
  await choose(p,'island','pinch');await choose(p,'close','pinch');
  assert.equal(await p.evaluate(()=>game.sim.controls[schema.Control.xr]),3);
  await press(p,'pinch','left');await choose(p,'island','pinch');await choose(p,'close','pinch');
  await aimNode(p,'Sprinkler');await press(p,'pinch');await press(p,'pinch');
  await waitFor(p,'cleared',1);
  await quit(p);
});
test('Controller-free Android XR • enable head pointing and navigate the pack with head rotation',async t=>{
  const p=await start(t,'android','creative');
  await p.evaluate(()=>{for(const hand of Object.values(headset.hands))hand.connected=false});
  await p.waitForFunction(()=>game.immersive.offer);
  const dwell=async key=>{
    await p.evaluate(key=>{
      const h=game.immersive,card=h.slatePose,v=h.slate.view;
      const t=v.targets.find(t=>t.key===key);
      if(!t)throw Error('Missing '+key+' on '+h.slate.page);
      const u=(t.x+t.w/2)/v.canvas.width-.5;
      const y=.5-(t.y+t.h/2)/v.canvas.height;
      const to=view.add(card.p,view.rotate(card.q,[u*card.w,y*card.h,0]));
      const [yaw,pitch]=view.aimAt(h.head.p,to);
      headset.quaternion.set(...view.rot(pitch,yaw));
    },key);
  };
  await dwell('enableAim');
  await p.waitForFunction(()=>game.immersive.looking);
  await dwell('home');
  await p.waitForFunction(()=>game.immersive.slate.page==='home');
  await dwell('scale');
  await p.waitForFunction(()=>game.immersive.slate.page==='scale');
  await dwell('pick/2');
  await p.waitForFunction(()=>game.immersive.slate.selection.scale===2);
  await dwell('shift');
  await waitFor(p,'size',2);
  assert.ok(await p.evaluate(()=>game.prefs.dwell));
  await quit(p);
})
