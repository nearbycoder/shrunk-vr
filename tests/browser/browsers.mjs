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
      const family=device==='quest3s'?'metaQuest3S':'metaQuest3';
      const profile=device==='android'?'{...IWER.metaQuest3,name:"Android XR",supportedFrameRates:[72,90]}':'IWER.'+family;
      await p.addInitScript({content:emulation+';window.headset=new IWER.XRDevice({ ...'+profile+',environmentBlendModes:{"immersive-vr":"opaque","immersive-ar":"'+ar+'"}}); window.headset.installRuntime({forceInstall:true});'});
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
export async function hud(p,key){await p.locator('#hud [data-do="'+key+'"]').first().click()}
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
