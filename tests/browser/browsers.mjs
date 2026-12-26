import { chromium } from 'playwright-core';
import { serve } from '../../tools/serve.mjs';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const emulation=readFileSync(new URL('../../node_modules/iwer/build/iwer.min.js',import.meta.url),'utf8');
export async function session(t){
  const {server,url}=await serve();
  t.after(()=>server.close());
  const executablePath=process.env.CHROME_BIN;
  const browser=await chromium.launch({
    ...(executablePath?{executablePath}:{channel:process.env.SHRUNK_CHROME||'chrome'}),
    headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader',
      '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',
      '--disable-features=CalculateNativeWinOcclusion']
  });
  const issues=[];
  t.after(async()=>{await browser.close();assert.deepEqual(issues,[])});
  const open=async ({context,device,options={},motion='reduce',ar='alpha-blend'}={})=>{
    const ctx=context??await browser.newContext({reducedMotion:motion,viewport:{width:950,height:680},...options});
    const p=await ctx.newPage();
    p.setDefaultTimeout(Number(process.env.TEST_TIMEOUT)||15000);
    p.on('pageerror',e=>issues.push(e.stack?.slice(0,470)||e.message));
    p.on('console',m=>{
      if(m.type()==='error'||/GL_INVALID|GL error|Shader Error/.test(m.text()))issues.push(m.text().slice(0,500));
    });
    p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())});
    if(device){
      // IWER ships the Quest 3 profile. The 3S test uses its controllers and
      // substitutes a 3S user agent. Android mimics a hands-only browser.
      const android=device==='android',small=device==='quest3s';
      const profile=android?{name:'Android XR',supportedFrameRates:[],
        userAgent:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'}:
        small?{name:'Meta Quest 3S',supportedFrameRates:[72,90,120]}:{};
      const config={...profile,environmentBlendModes:{'immersive-vr':'opaque','immersive-ar':ar}};
      await p.addInitScript({content:emulation+`;
        const setup={...IWER.metaQuest3,...${JSON.stringify(config)}};
        if(${android})setup.controllerConfig=undefined;
        if(${small})setup.userAgent=setup.userAgent.replace('Quest 3','Quest 3S');
        window.headset=new IWER.XRDevice(setup);
        // IWER reports two views in mono too, but the second viewport is empty.
        headset.stereoEnabled=true;
        headset.installRuntime({forceInstall:true});
        headset.position.set(0,1.6,0);
        if(${android}){
          headset.primaryInputMode='hand';
          for(const method of ['frameRate','supportedFrameRates','updateTargetFrameRate'])delete XRSession.prototype[method];
          for(const hand of Object.values(headset.hands))hand.inputSource.profiles.splice(0,9,
            'generic-hand-select-grasp','generic-hand-select','generic-hand','generic-trigger-squeeze');
          Object.defineProperty(navigator,'userAgentData',{value:{getHighEntropyValues:async()=>({formFactors:['Desktop','XR']})},configurable:true});
        }`});
    }
    return p;
  };
  const play=async (p,mode='story',zone=0)=>{
    await p.goto(url+'play/?mode='+mode+'&zone='+zone);
    await ready(p);
  };
  return {browser,issues,url,open,play};
}
export async function ready(p){
  await p.locator('#hud').waitFor({state:'visible'});
  await p.evaluate(async()=>{
    await document.fonts.ready;
    window.game=await (await import('./main.js')).journey;
    window.schema=await import('../schema.js');
  });
}
export async function data(p,...fields){
  return p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,window.game.b[window.schema.Out[k]]])),fields);
}
export async function waitFor(p,key,value){
  await p.waitForFunction(([a,b])=>window.game.b[window.schema.Out[a]]===b,[key,value]);
}
export async function button(p,key){await p.locator('[data-cmd="'+key+'"]').first().click()}
export async function hud(p,key){await p.locator('[data-do="'+key+'"]:visible').first().click()}
export async function moveToSprinkler(p){
  await p.keyboard.down('w');
  await p.waitForFunction(()=>game.b[schema.Out.z]<11.6);
  await p.keyboard.up('w');await p.waitForTimeout(140);
  await p.waitForFunction(()=>game.sim.level.nodes[game.b[schema.Out.near]]?.name==='Sprinkler');
}
export async function stateShot(p){
  return p.evaluate(()=>({
    text:document.body.innerText.slice(-450),mode:game.b[schema.Out.mode],
    hint:game.hud.toast, stats:game.stage.renderer.stats, head:[...game.b.slice(4,8)]
  }));
}
