import test from 'node:test';
import assert from 'node:assert/strict';
import { Dwell } from '../../web/play/dwell.js';
import { detectProfile, PROFILES } from '../../vendor/blood-xr/host/xr/profiles.js';

test('Steady aim selects once, requires a glance away and tolerates slight motion',()=>{
  const d=new Dwell(),look=[0,0,-1],elsewhere=[1,0,0];
  function frames(key,dir,n){
    let hits=0;
    for(let i=0;i<n;i++)if(d.advance(key,dir,1/60))hits++;
    return hits;
  }
  assert.equal(frames('make',look,74),0);
  assert.equal(frames('make',[.009,0,-.99996],160),1);
  assert.equal(frames('make',look,200),0);
  assert.equal(frames('end',look,200),0);
  assert.equal(frames('',elsewhere,5),0);
  assert.equal(frames('make',look,135),1);
  d.clear();
  for(let j=0;j<50;j++)assert.equal(d.advance('make',j%2?look:elsewhere,20),false);
});
test('Chrome 138 desktop hint matches an Android headset only during world-space sessions',()=>{
  const nav={userAgent:'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36'};
  assert.equal(detectProfile(null,nav,['Desktop']),PROFILES.unknown);
  assert.equal(detectProfile({interactionMode:'world-space'},nav,['Desktop']),PROFILES.galaxyxr);
  assert.equal(detectProfile({interactionMode:'screen-space'},nav,['Desktop']),PROFILES.phone);
  assert.equal(detectProfile({interactionMode:'world-space'},{userAgent:'Linux'},['Desktop']),PROFILES.unknown);
})
