import test from 'node:test';
import assert from 'node:assert/strict';
import { player } from '../player.mjs';
import { Mode, ModeFlag, Out as O, Act, Kind as K, Size, Item, Gear } from '../../dist/site/schema.js';

for(const [mode,comfort,fps] of [[Mode.story,false,60],[Mode.puzzle,true,90],[Mode.story,true,30]]){
  test('Cross the property and solve all six machines at '+fps+' Hz, comfort '+comfort, async t=>{
    const p=await player(mode,0,{fps,comfort});
    t.after(()=>p.close());
    for(let i=0;i<6;i++){
      p.solve().recover();
      assert.equal(p.b[O.cores],(1<<(i+1))-1);
      if(i<5)await p.portal();
    }
    assert.equal(p.b[O.respawns],0);
    if(mode===Mode.story){
      p.walk(0,-13.6).use(p.find(K.finish));
      assert.equal(p.b[O.end],ModeFlag.end);
      p.action(Act.end,ModeFlag.shared);
      assert.equal(p.b[O.end],ModeFlag.end);
      const ending=comfort?ModeFlag.stay:ModeFlag.restore;
      p.action(Act.end,ending);
      assert.equal(p.b[O.end],ending);
      assert.equal(p.b[O.size],comfort?Size.ant:Size.human);
    }else assert.equal(p.b[O.end],ModeFlag.success);
  });
}
