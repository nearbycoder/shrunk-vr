import test from 'node:test';
import assert from 'node:assert/strict';
import { wear } from './arms.mjs';
import { session, waitFor } from './browsers.mjs';

test('Quest • seated labels stay in view and the blink arc rejects the last strip of river',async t=>{
  const a=await wear(t,{learned:true});
  await a.ev(async()=>{
    const {Note}=await import('./cards.js');
    const h=game.immersive,o=h.overlay,arc=o.teleport,card=o.card;
    o.teleport=function(ray,dest,valid=true){
      window.arc={valid,at:h.space.position(dest)};
      return arc.call(this,ray,dest,valid);
    };
    o.card=function(index,p,q,w,...args){
      if(index===Note.tag){
        const d=view.sub(p,h.head.p),gap=Math.hypot(...d);
        window.label={title:h.mark.title,pitch:Math.asin(d[1]/gap),width:w/gap};
      }
      return card.call(this,index,p,q,w,...args);
    };
  });
  await a.walk(0,9);
  for(const z of [2.3,4.68,6.1]){
    const last=await a.out('z'),safe=z>4.8;
    await a.aim('right',[0,0,z]);await a.stick('right',0,-1);
    const {valid,at}=await a.ev(()=>window.arc);
    assert.ok(Math.abs(at[2]-z)<.06);
    assert.equal(valid,safe);
    if(!safe)assert.match(await a.ev(()=>game.immersive.mark.text),/dry ground/);
    await a.stick('right',0,0);
    await a.until(()=>!game.b[schema.Out.moving]);
    assert.ok(Math.abs(await a.out('z')-(safe?z:last))<.06);
    if(safe)assert.ok(await a.ev(()=>game.hud.messageTime<=0),'The previous current warning clears on landing');
    else assert.match(await a.ev(()=>game.hud.toast),/Strong current/);
  }
  await a.ev(()=>{
    headset.position.set(0,1.1,0);headset.controllers.right.position.set(.2,.85,-.3);
    game.prefs.height=1.1;game.settings();
  });
  await a.step();await a.ev(()=>game.immersive.calibrate());
  const valve=await a.find('Sprinkler');
  await a.walk(0,10.7);await a.walk(-1.66,10.7);await a.walk(-1.66,9.93,.13);
  await a.face(valve);await a.aim('right',valve);
  await a.until(()=>window.label?.title==='Sprinkler');
  const label=await a.ev(()=>window.label);
  assert.ok(Math.abs(label.pitch)<.36&&label.width>.29);
  await a.quit();
});

test('Quest • use the Comfort menu and recover the Sun lens with Blink only',async t=>{
  const a=await wear(t,{learned:true});
  await a.tap('left','y-button');await a.wait(180);
  await a.poke('settings');await a.poke('pick/1');
  await a.poke('more/locomotion');await a.poke('less/travel');
  assert.deepEqual(await a.ev(()=>[game.prefs.locomotion,game.prefs.travel]),['teleport','blink']);
  await a.tap('left','y-button');await a.tap('left','y-button');
  const blink=async(x,z)=>{
    await a.aim('left',[x,0,z]);await a.stick('left',0,-1);
    assert.equal(await a.ev(()=>game.immersive.landingHint),'Release to blink');
    await a.stick('left',0,0);await a.until(()=>!game.b[schema.Out.moving]);
    assert.ok(Math.hypot(await a.out('x')-x,await a.out('z')-z)<.1);
  };
  await blink(-.42,11.56);
  await a.aim('right',await a.find('Sprinkler'));
  await a.tap('right','squeeze');await a.tap('right','squeeze');
  await a.until(()=>game.b[schema.Out.cleared]&1);
  await blink(1.2,6.36);
  await a.aim('right',await a.find('Leaf ferry'));await a.close('right','squeeze');
  const duration=await a.out('moving');
  assert.ok(duration>0&&duration<.33);
  await a.release('right','squeeze');
  await a.until(()=>game.b[schema.Out.z]<-6&&game.b[schema.Out.ground]&&!game.b[schema.Out.moving]);
  await blink(-.4,-11.91);await a.pull(await a.find('Sun lens'));
  assert.equal((await a.holds())[1],'core');
  await a.stow();assert.equal(await a.out('cores'),1);
  await a.quit();
});

for(const [width,height] of [[375,812],[568,320]]){
  test('Reduced motion • tap and blink to recover the Sun lens at '+width+' × '+height,async t=>{
    const {open,play}=await session(t);
    const p=await open({options:{viewport:{width,height},hasTouch:true,isMobile:true}});
    await play(p);
    const blink=p.getByRole('button',{name:'Blink ahead'}),use=p.locator('#use');
    const step=async()=>{
      await blink.tap();await waitFor(p,'moving',0);
    };
    await step();
    await p.waitForFunction(()=>game.sim.level.nodes[game.b[schema.Out.near]]?.name==='Sprinkler');
    await use.tap();await use.tap();await waitFor(p,'cleared',1);
    await p.locator('#target b').waitFor({state:'visible'});
    await p.locator('#context').waitFor({state:'hidden'});
    await step();
    assert.ok(await p.evaluate(()=>game.b[schema.Out.z]>4.8&&game.b[schema.Out.z]<5.4));
    await p.locator('#context').filter({hasText:'Sun lens'}).waitFor({state:'visible'});
    await use.tap();
    await p.waitForFunction(()=>!game.b[schema.Out.moving]&&game.b[schema.Out.z]<-6);
    // Look a little left and down for a shorter last step.
    const client=await p.context().newCDPSession(p);
    const drag=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{id:1,x,y}]:[]});
    const k=Math.max(360,height)/2.94,x=width*.65,y=height*.41;
    await drag('touchStart',x,y);await drag('touchMove',x-.24*k,y+.41*k);await drag('touchEnd');
    await step();
    await p.locator('#context').filter({hasText:'Recover'}).waitFor({state:'visible'});
    await use.tap();await waitFor(p,'cores',1);
    assert.equal(await p.evaluate(()=>document.body.scrollWidth-innerWidth),0);
  });
}

test('Screen • a live motion preference change and a short blink onto the workbench',async t=>{
  const {open,play}=await session(t),p=await open({motion:'no-preference'});
  await play(p,'creative');
  assert.equal(await p.evaluate(()=>game.sim.controls[schema.Control.comfort]),0);
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.waitForFunction(()=>game.sim.controls[schema.Control.comfort]===1);
  await p.evaluate(()=>{
    game.act(schema.Act.build,schema.Build.bench);
    game.sim.pitch=-Math.atan(1.6/2.61);
  });
  await p.keyboard.press('t');await waitFor(p,'moving',0);
  assert.ok(await p.evaluate(()=>Math.abs(game.b[schema.Out.y]-.9)<.001));
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.waitForFunction(()=>game.sim.controls[schema.Control.comfort]===0);
});
