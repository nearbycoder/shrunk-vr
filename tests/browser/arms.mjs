import assert from 'node:assert/strict';
import { session, hud } from './browsers.mjs';

// A pair of arms for the emulated headset. Everything goes through tracked
// poses, sticks and buttons, as it would from a person. `tp` and `solve` only
// save the walk between two places that other tests cover.
export async function wear(t,{device='quest3',mode='story',zone=0,type='vr',ar,tour=false,learned=false}={}){
  const {open,play,issues}=await session(t);
  const p=await open({device,ar});
  if(learned)await p.addInitScript(()=>localStorage.setItem('shrunk-v1.lessons',JSON.stringify({tour:true})));
  await play(p,mode,zone);
  await hud(p,type);
  await p.waitForFunction(()=>game.immersive?.ticks>=6);
  await p.evaluate(async()=>{
    window.view=await import('../engine/view.js');
    window.space=await import('./space.js');
    window.abi=await import('../bxr/abi.js');
  });
  const arms=new Arms(p,device==='android');
  if(type==='vr'){
    await arms.rest();
    if(!tour)await arms.skip();
  }
  assert.deepEqual(issues,[]);
  return arms;
}
export class Arms{
  constructor(p,tracked){this.p=p;this.tracked=tracked}
  ev(f,a){return this.p.evaluate(f,a)}
  wait(ms){return this.p.waitForTimeout(ms)}
  until(f,a,timeout=8000){return this.p.waitForFunction(f,a,{timeout})}
  async step(n=3){
    const goal=await this.ev(n=>(game.immersive?.ticks||0)+n,n);
    await this.p.waitForFunction(t=>!game.immersive||game.immersive.ticks>=t,goal);
  }
  out(key){return this.ev(k=>game.b[schema.Out[k]],key)}
  async rest(){
    await this.ev(tracked=>{
      for(const [side,x] of [['left',-.2],['right',.2]]){
        const h=(tracked?headset.hands:headset.controllers)[side];
        h.position.set(x,1.25,-.3);h.quaternion.set(...view.rot(-.35,0));
      }
    },this.tracked);
    await this.step();
  }
  look(pitch,yaw=0){return this.ev(([a,b])=>headset.quaternion.set(...view.rot(a,b)),[pitch,yaw]).then(()=>this.step())}
  head(){return this.ev(()=>game.immersive.head.p)}
  async set(side,pos){
    await this.ev(([s,q,t])=>(t?headset.hands:headset.controllers)[s].position.set(...q),[side,pos,this.tracked]);
    await this.step();
  }
  // Turn a wrist until its ray meets a node, or a point in the world.
  async aim(side,to){
    for(let i=0;i<(this.tracked?3:1);i++){
      await this.ev(([side,to,tracked])=>{
        const host=game.immersive,d=(tracked?headset.hands:headset.controllers)[side];
        const goal=host.space.inverse(typeof to==='number'?Array.from(game.sim.target(to)):to);
        const now=host.grasp.hands[side==='right'?1:0].aim;
        const from=tracked?now.p:[d.position.x,d.position.y,d.position.z];
        const [yaw,pitch]=view.aimAt(from,goal);
        let q=view.rot(pitch,yaw);
        if(tracked){
          const [y,x]=view.aimAt([0,0,0],now.d),b=view.rot(x,y),old=d.quaternion;
          q=view.qmul(q,view.qmul([-b[0],-b[1],-b[2],b[3]],[old.x,old.y,old.z,old.w]));
        }
        d.quaternion.set(...q);
      },[side,to,this.tracked]);
      await this.step();
    }
  }
  // Bring the palm or fingertip to a tracked point.
  async palm(side,to,what='palm'){
    for(let k=0;k<3;k++){
      await this.ev(([side,to,what,tracked])=>{
        const h=game.immersive.grasp.hands[side==='right'?1:0],c=(tracked?headset.hands:headset.controllers)[side];
        const d=view.sub(to,h[what]);
        c.position.set(c.position.x+d[0],c.position.y+d[1],c.position.z+d[2]);
      },[side,to,what,this.tracked]);
      await this.step(2);
    }
  }
  tip(side,to){return this.palm(side,to,'tip')}
  async close(side='right',name='trigger'){await this.grip(side,name,1)}
  async release(side='right',name='trigger'){await this.grip(side,name,0)}
  async grip(side,name,value){
    await this.ev(([s,n,v,t])=>t?headset.hands[s].updatePinchValue(v):headset.controllers[s].updateButtonValue(n,v),[side,name,value,this.tracked]);
    await this.step(this.tracked?5:3);
  }
  async tap(side,name){await this.close(side,name);await this.release(side,name)}
  async stick(side,x,y){await this.ev(([s,x,y])=>headset.controllers[s].updateAxes('thumbstick',x,y),[side,x,y]);await this.step()}
  // Steer with the left stick, whichever way the head is facing.
  async walk(x,z,close=.3,timeout=14000){
    const end=Date.now()+timeout;
    for(;;){
      const gap=await this.ev(([x,z,close])=>{
        const b=game.b,O=schema.Out,dx=x-b[O.x],dz=z-b[O.z],l=Math.hypot(dx,dz),yaw=b[O.yaw];
        const k=l<close?0:Math.min(1,.4+l*.6)/l;
        headset.controllers.left.updateAxes('thumbstick',k*(dx*Math.cos(yaw)-dz*Math.sin(yaw)),k*(dx*Math.sin(yaw)+dz*Math.cos(yaw)));
        return l;
      },[x,z,close]);
      if(gap<close)break;
      if(Date.now()>end){
        const at=await this.ev(()=>[...game.b.slice(schema.Out.x,schema.Out.x+3)]);
        assert.fail('Stuck at '+at.map(v=>v.toFixed(2))+' on the way to '+[x,z]);
      }
      await this.step(2);
    }
    await this.step(8);
  }
  // Pull a thing out of the world, then put it over a shoulder.
  async pull(id,side='right'){
    await this.aim(side,id);await this.close(side);
    await this.set(side,[side==='right'?.2:-.2,1.35,-.2]);await this.wait(320);
  }
  async stow(side='right',name='trigger'){
    const h=await this.head();
    await this.palm(side,[h[0]+(side==='right'?.2:-.2),h[1]-.02,h[2]+.1]);await this.release(side,name);
    await this.rest();
  }
  async face(id){
    await this.ev(id=>{
      const h=game.immersive,b=game.b,O=schema.Out,t=typeof id==='number'?game.sim.target(id):id;
      h.turn+=Math.atan2(-(t[0]-b[O.x]),-(t[2]-b[O.z]))-b[O.yaw];
    },id);
    await this.step(6);
  }
  async tp(x,z){
    await this.ev(([x,z])=>{
      const b=game.b,O=schema.Out;
      for(let k=0;k<12;k++){
        const d=[x-b[O.x],z-b[O.z]],l=Math.hypot(...d);if(l<.3)break;
        const s=Math.min(1,6/l);
        game.sim.controls.set([b[O.x]+d[0]*s,b[O.y],b[O.z]+d[1]*s],schema.Control.targetX);
        game.act(schema.Act.teleport);for(let i=0;i<60;i++)game.sim.tick(.02,false);
      }
    },[x,z]);
    await this.step(4);
  }
  async skip(){
    await this.ev(()=>{const h=game.immersive,l=h.lessons;l.arrival=0;h.grow=1;l.end();game.hud.radioTime=0});
    await this.wait(250);
  }
  find(name){return this.ev(name=>game.sim.level.nodes.find(n=>n.name===name)?.id,name)}
  holds(){return this.ev(()=>game.immersive.grasp.hands.map(h=>h.hold?.type||''))}
  hovers(){return this.ev(()=>game.immersive.grasp.hands.map(h=>h.hover?.n.name||''))}
  lesson(id){return this.until(id=>game.immersive.lessons.now?.id===id,id)}
  // Where a printed button is, on the menu or on Pip's card.
  key(name,card='slate'){
    return this.ev(([name,card])=>{
      const h=game.immersive,c=card==='slate'?h.slatePose:h.pip.card,v=card==='slate'?h.slate.view:c.view;
      const t=v.targets.find(t=>t.key===name);
      if(!t)throw Error('No '+name+' among '+v.targets.map(t=>t.key));
      return view.add(c.p,view.rotate(c.q,[((t.x+t.w/2)/v.canvas.width-.5)*c.w,(.5-(t.y+t.h/2)/v.canvas.height)*c.h,.001]));
    },[name,card]);
  }
  async poke(name,card){await this.tip('right',await this.key(name,card));await this.rest()}
  bench(at){return this.ev(at=>game.immersive.bench.world(at),at)}
  async quit(){
    await this.ev(()=>game.immersive.xr.session.end());
    await this.p.waitForFunction(()=>!game.immersive);
    await this.p.locator('#hud').waitFor({state:'visible'});
    assert.deepEqual(await this.ev(()=>[game.paused,game.sim.controls[schema.Control.xr],!!game.stage.renderer.overlay,!!game.stage.renderer.tabletop]),[false,0,false,false]);
  }
}
