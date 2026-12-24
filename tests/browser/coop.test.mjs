import { test } from 'node:test';
import assert from 'node:assert/strict';
import { session, data, button, moveToSprinkler, waitFor, hud } from './browsers.mjs';

for(const kind of ['tabs','webrtc'])test('Two real browsers share a sprinkler repair via '+kind,async t=>{
  const {open,play}=await session(t);
  const a=await open(),b=await open(kind==='tabs'?{context:a.context()}:{});
  await Promise.all([play(a,'coop'),play(b,'coop')]);
  for(const page of [a,b]){
    await hud(page,'pack');await button(page,'link');
  }
  if(kind==='tabs'){
    for(const p of [a,b])await button(p,'radio-local');
  }else{
    await button(a,'radio-invite');
    const offer=await a.locator('#local-code').inputValue();
    assert.ok(offer.startsWith('shrunk1.'));
    await button(b,'radio-join');
    await b.locator('#paste-code').fill(offer);
    await button(b,'radio-reply');
    const answer=await b.locator('#local-code').inputValue();
    await a.locator('#paste-code').fill(answer);
    await button(a,'radio-confirm');
  }
  for(const p of [a,b]){
    await p.getByText('Two radios connected').waitFor({state:'visible'});
    await button(p,'close');
  }
  await moveToSprinkler(a);
  await a.keyboard.press('e');
  await b.waitForFunction(()=>game.b[schema.Layout.systems]===1);
  // Explorer B in turn completes the mechanism. Both simulations must agree.
  await moveToSprinkler(b);
  await b.keyboard.press('e');
  await Promise.all([waitFor(a,'cleared',1),waitFor(b,'cleared',1)]);
  for(const p of [a,b]){
    const state=await data(p,'cleared','cores');
    assert.equal(state.cleared,1);assert.equal(state.cores,0);
    assert.equal(await p.evaluate(()=>game.b[schema.Layout.systems]),2);
  }
  await hud(a,'pack');await button(a,'link');await button(a,'radio-leave');
  await b.waitForFunction(()=>!game.partner.ready);
});
