import * as A from '../bxr/abi.js';
import { dot, point, poseAt, yawOf } from './space.js';
import { rotate, add, sub, clamp, mul, norm, qy } from '../engine/view.js';
import { Out as O } from '../schema.js';

const up=[0,1,0];
export function planeHit(raw,ray){
  let result=null;
  for(let i=0;i<raw[A.IN_PLANE_COUNT];i++){
    const at=A.IN_PLANES+i*A.PLANE_STRIDE;
    const {p,q}=poseAt(raw,at),normal=rotate(q,up);
    if(normal[1]<.94)continue;
    const d=dot(normal,ray.d);
    if(d>-.065)continue;
    const t=dot(sub(p,ray.p),normal)/d;
    if(t<.1||t>4||result&&t>=result.t)continue;
    const pos=point(ray,t),delta=sub(pos,p);
    const halfX=raw[at+7],halfZ=raw[at+8];
    if(halfX<.1||halfZ<.1)continue;
    const x=dot(delta,rotate(q,[1,0,0])),z=dot(delta,rotate(q,[0,0,1]));
    if(Math.abs(x)>halfX||Math.abs(z)>halfZ)continue;
    const room=Math.min(halfX-Math.abs(x),halfZ-Math.abs(z));
    result={pos,t,available:clamp(room*1.8,.29,.97),id:raw[at+10]};
  }
  return result;
}

// Prefer a detected desk, then the runtime's viewer hit test. Devices that
// grant neither can place a floating miniature at a comfortable distance.
export class Table {
  constructor(host){
    this.host=host;this.anchor=null;this.hitSource=null;this.scale=78;
    this.position=[0,.72,-.75];this.yaw=0;
    this.placed=false;this.generation=0;
  }
  async listen(){
    const {session}=this.host.xr;
    if(!session.requestHitTestSource)return;
    try{
      const viewer=await session.requestReferenceSpace('viewer');
      const source=await session.requestHitTestSource({space:viewer});
      if(this.host.xr.ended)source.cancel();
      else this.hitSource=source;
    }catch{}
  }
  reset(){
    this.anchor?.delete();this.anchor=null;this.placed=false;
    this.generation++;this.snapPending=true;
  }
  place(frame){
    if(this.placed)return;
    this.placed=true;
    this.host.g.hud.message(this.detected?'World placed on surface':'Floating tray placed');
    if(!frame.createAnchor||!globalThis.XRRigidTransform)return;
    const [x,y,z]=this.position,epoch=++this.generation;
    try{
      const transform=new XRRigidTransform({x,y,z});
      frame.createAnchor(transform,this.host.xr.space).then(anchor=>{
        if(this.generation===epoch)this.anchor=anchor;
        else anchor.delete();
      }).catch(()=>{});
    }catch{}
  }
  frame(frame,ray,head,raw,space){
    const {xr,g}=this.host;
    if(this.anchor){
      try{
        const pose=frame.getPose(this.anchor.anchorSpace,xr.space);
        if(pose){
          const p=pose.transform.position;
          this.position=[p.x,p.y,p.z];
        }
      }catch{this.anchor=null}
    }
    if(!this.placed){
      let result=planeHit(raw,ray);
      if(!result&&this.hitSource){
        try{
          for(const hit of frame.getHitTestResults(this.hitSource)){
            const hitPose=hit.getPose(xr.space);
            if(!hitPose||hitPose.transform.matrix[5]<.92)continue;
            const h=hitPose.transform.position;
            const pos=[h.x,h.y,h.z],distance=Math.hypot(...sub(pos,head.p));
            if(distance<.25||distance>3.5)continue;
            result={pos,available:.72};break;
          }
        }catch{}
      }
      this.detected=!!result;
      const front=norm([head.d[0],0,head.d[2]]);
      const proposed=result?result.pos:add(head.p,add(mul(front,.815),[0,-.445,0]));
      const change=sub(proposed,this.position);
      const snap=this.snapPending||Math.hypot(...change)>.45;
      this.position=add(this.position,mul(change,snap?1:.18));this.snapPending=false;
      this.scale=clamp(65/(result?.available??.82),50,225);
      this.yaw=-yawOf(head.d);
    }
    space.set(this.position,[0,-.67,0],this.yaw,this.scale);
    this.host.renderer.tabletop={radius:32,height:this.host.island?12:16,x:0,z:0};
  }
  close(){this.reset();this.hitSource?.cancel();this.hitSource=null}
}
