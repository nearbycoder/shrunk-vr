// Use an isolated Android XR AVD. launchBrowser restarts Chrome on that emulator.
// Permission dialogs are handled in the emulator by the tester.
import { _android } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { serve } from '../../tools/serve.mjs';

const serial=process.env.ANDROID_SERIAL;
assert.match(serial??'',/^emulator-[0-9]+$/,'Select a dedicated XR test emulator with ANDROID_SERIAL.');
const adb=(...args)=>execFileSync('adb',['-s',serial,...args],{maxBuffer:32<<20});
assert.match(String(adb('shell','getprop','ro.product.model')),/Android XR/);
const devices=await _android.devices({omitDriverInstall:true});
const target=devices.find(device=>device.serial()===serial);
assert.ok(target,'Start the XR emulator first');
const url=process.argv[2],local=url?null:await serve();
const port=local?new URL(local.url).port:null;
const root=url??'http://localhost:'+port+'/';
let context;
try{
  if(local)adb('reverse','tcp:'+port,'tcp:'+port);
  context=await target.launchBrowser({args:['--no-first-run','--disable-fre','--disable-background-networking','--disable-component-update']});
  const page=context.pages()[0]??await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))});
  const shot=name=>{
    if(process.env.SHRUNK_CAPTURE)writeFileSync('dist/android-'+name+'.png',adb('exec-out','screencap','-p'));
  };
  await page.goto(new URL('play/?mode=relax',root).href,{timeout:60000,waitUntil:'domcontentloaded'});
  await page.locator('#hud').waitFor({state:'visible',timeout:60000});
  console.log(await page.evaluate(async()=>{
    window.game=await (await import('./main.js')).journey;
    window.abi=await import('../bxr/abi.js');
    return [navigator.userAgent,(await navigator.userAgentData?.getHighEntropyValues(['formFactors']))?.formFactors,innerWidth,innerHeight];
  }));
  for(const name of ['vr','ar']){
    const btn=page.locator('#hud [data-do='+name+']');
    assert.ok(await btn.isVisible(),name+' is unavailable');
    console.log('Entering '+name+'. Confirm any prompts inside the AVD.');
    await btn.click({timeout:20000});
    await page.waitForFunction(()=>game.immersive?.ticks>8&&game.immersive.xr.visible,null,{timeout:120000,polling:300});
    if(name==='ar'){
      // Test the placement handler during a real XRFrame even on AVDs
      // without emulated hands. Pinch input is exercised separately by IWER.
      await page.evaluate(()=>new Promise(resolve=>{
        const host=game.immersive;
        host.xr.session.requestAnimationFrame((_,frame)=>{host.table.place(frame);resolve()});
      }));
    }
    const wait=await page.evaluate(()=>game.immersive.ticks+24);
    await page.waitForFunction(n=>game.immersive?.ticks>n,wait,{timeout:60000,polling:200});
    const state=await page.evaluate(()=>{
      const h=game.immersive,{xr,renderer,raw,table}=h;
      return {ticks:h.ticks,eyes:raw[abi.IN_VIEW_COUNT],triangles:renderer.stats.triangles,draws:renderer.stats.draws,
        profile:xr.profile.name,interaction:xr.session.interactionMode,features:[...xr.features],sources:[...xr.session.inputSources].map(x=>[x.handedness,x.profiles]),
        gl:renderer.gl.getError(),blend:xr.session.environmentBlendMode,placement:table?.placed,anchor:!!table?.anchor,
        detected:table?.detected,position:table?.position};
    });
    console.log(JSON.stringify(state));
    assert.equal(state.eyes,2);assert.equal(state.gl,0);
    assert.ok(state.triangles>1000);
    if(name==='ar')assert.equal(state.placement,true);
    if(process.env.SHRUNK_CAPTURE){
      await page.waitForTimeout(2600);
      shot(name);
    }
    await page.evaluate(()=>game.immersive.xr.end());
    await page.locator('#hud').waitFor({state:'visible'});
    await page.waitForFunction(()=>!game.immersive&&!game.stage.renderer.overlay&&!game.stage.renderer.tabletop);
    assert.deepEqual(errors,[]);
  }
  console.log('Both XR modes released their layers. Flat game restored.');
}finally{
  await context?.close();
  for(const device of devices)await device.close();
  if(local){
    local.server.close();
    adb('reverse','--remove','tcp:'+port);
  }
}
