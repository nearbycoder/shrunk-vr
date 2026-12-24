import {serve} from './serve.mjs';
import {chromium} from 'playwright-core';
import {writeFileSync,mkdirSync} from 'node:fs';
const {server,url}=await serve();
const browser=await chromium.launch({channel:process.env.SHRUNK_CHROME||'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:1200,height:900}});
  page.on('pageerror',e=>console.error(e));
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
  await page.goto(url);
  await page.evaluate(async()=>{
    await Promise.all([document.fonts.load('700 24px "Barlow Condensed"'),document.fonts.load('16px Anton')]);
    const {Stage}=await import('./engine/stage.js');
    const {plinth}=await import('./levels/showcase.js');
    const {Item,Build,Gear,Species}=await import('./schema.js');
    const stage=await Stage.create(document.createElement('canvas'),{alpha:true,xrCompatible:false,shadows:512});
    window.paint=async (type,d,cols)=>{
      const n=type==='core'?6:Object.keys(({item:Item,animal:Species,gear:Gear,build:Build})[type]).length;
      const atlas=document.createElement('canvas');
      atlas.width=d*cols;atlas.height=d*Math.ceil(n/cols);
      const ctx=atlas.getContext('2d',{alpha:true});
      stage.resize(d,d,1.5);
      for(let id=0;id<n;id++){
        const {level,xyz,theta,phi,distance,fov}=plinth(type,id);
        await stage.display(level);
        stage.orbit(1/30,xyz,theta,phi,distance*1.07,fov);
        if(stage.renderer.gl.getError())throw Error('Error rendering '+type+' '+id);
        ctx.drawImage(stage.canvas,(id%cols)*d,Math.floor(id/cols)*d,d,d);
      }
      return [atlas.toDataURL('image/webp',.945).split(',')[1],atlas.toDataURL().split(',')[1]];
    };
  });
  mkdirSync('.work',{recursive:true});
  const requested=process.argv.slice(2);
  for(const type of ['item','animal','gear','build','core']){
    if(requested.length&&!requested.includes(type))continue;
    const [encoded,png]=await page.evaluate(t=>window.paint(t,t==='animal'?448:360,4),type);
    writeFileSync('web/art/'+type+'.webp',Buffer.from(encoded,'base64'));
    writeFileSync('.work/'+type+'.png',Buffer.from(png,'base64'));
    console.log(type,Math.round(encoded.length*.75/1024)+' KiB');
  }
}finally{await browser.close();server.close()}
