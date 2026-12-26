import * as A from '../bxr/abi.js';
import { Out as O, Kind as K, Layout as L, Build } from '../schema.js';
import { add, sub, mul, rotate, qmul, qy, norm, clamp } from '../engine/view.js';

export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const direction=q=>rotate(q,[0,0,-1]);
export const yawOf=d=>Math.atan2(-d[0],-d[2]);
export const pitchOf=d=>Math.asin(clamp(d[1],-1,1));
export const point=(ray,depth)=>add(ray.p,mul(ray.d,depth));
export const poseAt=(input,at)=>{
  const p=[input[at],input[at+1],input[at+2]];
  const q=[input[at+3],input[at+4],input[at+5],input[at+6]];
  return {p,q,d:direction(q)};
};
export function panelHit(ray,panel){
  if(!panel)return;
  const {q,p,w,h}=panel,normal=rotate(q,[0,0,1]);
  const facing=dot(ray.d,normal);
  if(facing>=-.01)return;
  const t=dot(sub(p,ray.p),normal)/facing;
  if(t<=.01||t>6)return;
  const world=point(ray,t),delta=sub(world,p);
  const u=dot(delta,rotate(q,[1,0,0]))/w+.5;
  const v=.5-dot(delta,rotate(q,[0,1,0]))/h;
  if(u<0||u>1||v<0||v>1)return;
  return {u,v,world,t};
}
export function fromInput(input,side,wasPinched=false){
  const offset=A.IN_HANDS+side*A.HAND_STRIDE;
  const track=input[offset+A.HAND_TRACKED],kind=input[offset+A.HAND_KIND];
  const joints=offset+A.HAND_JOINTS;
  const pinch=!!(track&A.TRACKED_JOINTS);
  const joint=i=>poseAt(input,joints+i*A.JOINT_STRIDE);
  let buttons=input[offset+A.HAND_BUTTONS];
  if(input[offset+A.HAND_TRIGGER]>.58)buttons|=A.BTN_TRIGGER;
  if(input[offset+A.HAND_SQUEEZE]>.58)buttons|=A.BTN_SQUEEZE;
  let aim=(track&A.TRACKED_AIM)?poseAt(input,offset+A.HAND_AIM):null;
  let grip=(track&A.TRACKED_GRIP)?poseAt(input,offset+A.HAND_GRIP):aim;
  if(pinch){
    const thumb=joint(4).p,index=joint(9).p;
    const gap=Math.hypot(...sub(thumb,index));
    if(gap<(wasPinched?.031:.019)&&gap>.00001)buttons|=A.BTN_TRIGGER;
    if(Math.hypot(...sub(thumb,joint(14).p))<.021)buttons|=A.BTN_SQUEEZE;
    grip=joint(0);grip.p=mul(add(thumb,index),.5);
    if(!aim)aim={p:index,q:grip.q,d:norm(sub(index,joint(6).p))};
  }
  // A connected gamepad can keep reporting a deflected stick after both
  // poses disappear. A phone touch or gaze pinch below isn't its pose.
  const stickTracked=kind===A.HAND_CONTROLLER&&!!(track&(A.TRACKED_GRIP|A.TRACKED_AIM));
  const axes=stickTracked?[input[offset+A.HAND_STICK_X],input[offset+A.HAND_STICK_Y]]:[0,0];
  // A transient pointer can represent a phone touch or a system gaze pinch.
  for(let i=0;i<2;i++){
    const k=A.IN_POINTERS+i*A.POINTER_STRIDE,kind=input[k];
    if(kind===side+A.POINTER_LEFT||kind===A.POINTER_ANY&&side===1){
      aim=poseAt(input,k+1);grip??=aim;buttons|=A.BTN_TRIGGER;
    }
  }
  let squeeze=input[offset+A.HAND_SQUEEZE],trigger=input[offset+A.HAND_TRIGGER];
  if(pinch){
    // Closing the whole hand is the most natural grab of all. Compare the
    // fingertips with the palm so it works at any size of hand.
    const wrist=joint(0),span=Math.hypot(...sub(joint(11).p,wrist.p))||.09;
    const palm=add(wrist.p,mul(sub(joint(11).p,wrist.p),.72));
    const curl=[14,19,24].reduce((sum,i)=>sum+Math.hypot(...sub(joint(i).p,palm)),0)/3/span;
    squeeze=clamp((1.02-curl)/.5,0,1);trigger=clamp(1-(Math.hypot(...sub(joint(4).p,joint(9).p))-.012)/.05,0,1);
    if(squeeze>.7)buttons|=A.BTN_SQUEEZE;
  }
  return {side,kind,aim,grip,buttons,axes,stickTracked,pinch,squeeze,trigger,joint:pinch?joint:null};
}

// A similarity from physical metres into the miniature room. Scale the eye
// separation and the two depth terms, leaving the basis orthonormal. This is
// important for the engine's frustum planes, fog and view-dependent highlights.
export class Space {
  set(real,world,yaw,scale){
    this.scale=scale;
    this.real=real;this.world=world;this.yaw=yaw;
    this.q=qy(yaw);
    this.cos=Math.cos(yaw);this.sin=Math.sin(yaw);
    return this;
  }
  position(p){
    const x=(p[0]-this.real[0])*this.scale,z=(p[2]-this.real[2])*this.scale;
    return [this.world[0]+this.cos*x+this.sin*z,this.world[1]+(p[1]-this.real[1])*this.scale,this.world[2]-this.sin*x+this.cos*z];
  }
  vector(p){
    return [this.cos*p[0]+this.sin*p[2],p[1],-this.sin*p[0]+this.cos*p[2]];
  }
  ray(a){return {p:this.position(a.p),d:this.vector(a.d),q:qmul(this.q,a.q)}}
  inverse(p){
    const [x,y,z]=mul(sub(p,this.world),1/this.scale);
    return add(this.real,[this.cos*x-this.sin*z,y,this.sin*x+this.cos*z]);
  }
  apply(raw,input){
    input.set(raw);
    const head=this.ray(poseAt(raw,A.IN_HEAD));
    input.set(head.p,A.IN_HEAD);input.set(head.q,A.IN_HEAD+3);
    for(let i=0;i<raw[A.IN_VIEW_COUNT];i++){
      const j=A.IN_VIEWS+i*A.VIEW_STRIDE;
      const tx=raw[j+12],ty=raw[j+13],tz=raw[j+14];
      const eye=this.position([0,1,2].map(k=>-(raw[j+k*4]*tx+raw[j+k*4+1]*ty+raw[j+k*4+2]*tz)));
      for(let n=0;n<3;n++){
        const x=raw[j+n],y=raw[j+n+4],z=raw[j+n+8];
        const xx=input[j+n]=this.cos*x+this.sin*z;
        const zz=input[j+n+8]=-this.sin*x+this.cos*z;
        input[j+n+12]=-(xx*eye[0]+y*eye[1]+zz*eye[2]);
      }
      input[j+30]=raw[j+30]*this.scale;
    }
    for(let side=0;side<2;side++){
      const offset=A.IN_HANDS+side*A.HAND_STRIDE;
      if(!raw[offset+A.HAND_TRACKED])continue;
      for(const k of [A.HAND_GRIP,A.HAND_AIM]){
        const at=offset+k,p=this.ray(poseAt(raw,at));
        input.set(p.p,at);input.set(p.q,at+3);
      }
    }
  }
}

// Preview the highest walkable support below an aimed point. Blood checks
// clearance, reach, currents and every segment of the path before moving.
export function floorAt(sim,x,z,maxHeight){
  const b=sim.state;
  let floor=0;
  for(const n of sim.level.nodes){
    if(![K.solid,K.wall,K.door,K.drop,K.moving].includes(n.kind))continue;
    const j=L.objects+L.objectStride*n.id;
    if(!b[j+3]||Math.abs(b[j]-x)>n.half[0]||Math.abs(b[j+2]-z)>n.half[2])continue;
    const height=b[j+1]+n.half[1];
    if(height>floor&&height<=maxHeight)floor=height;
  }
  for(let i=0;i<b[O.built];i++){
    const j=L.builds+i*L.buildStride;
    if(b[j]!==b[O.zone])continue;
    const type=b[j+1],dx=x-b[j+2],dz=z-b[j+4],yaw=b[j+5];
    const length=b[j+6],size=b[j+7];
    const a=dx*Math.cos(yaw)-dz*Math.sin(yaw),c=dx*Math.sin(yaw)+dz*Math.cos(yaw);
    if(Math.abs(a)>size||Math.abs(c)>length/2)continue;
    let h=b[j+3];
    if(type===Build.ramp)h+=.12+.5*(length*.5-c);
    else if(type===Build.bridge||type===Build.rail)h+=.12;
    else h+=[0,2.65,5,.9,-100,0,.22][type]??-100;
    if(h>floor&&h<=maxHeight)floor=h;
  }
  return floor;
}
export function landing(sim,ray,table=false){
  const b=sim.state,s=b[O.factor];
  const ground=b[O.y];
  let q;
  if(table){
    if(ray.d[1]>=-.022)return null;
    q=point(ray,Math.max(0,-ray.p[1]/ray.d[1]));
    if(Math.abs(q[0])>sim.level.radius||Math.abs(q[2])>sim.level.radius)return null;
  }else{
    const r=7.83*Math.sqrt(s);
    const flat=norm([ray.d[0],0,ray.d[2]]);
    const range=clamp(ray.d[1]<-.03?(ray.p[1]-ground)/-ray.d[1]*Math.hypot(ray.d[0],ray.d[2]):r,.45*s,r);
    q=[ray.p[0]+flat[0]*range,0,ray.p[2]+flat[2]*range];
  }
  q[1]=floorAt(sim,q[0],q[2],table?14:ground+s);
  return q;
}

// Without an aiming arc, stop short of a hazard or wall. If even a short
// step is impossible, send the original aim so the game explains why.
export function screenLanding(sim){
  const b=sim.state,s=b[O.factor],reach=7.3*Math.sqrt(s);
  const distance=clamp(sim.pitch<-.05?1.6*s/Math.tan(-sim.pitch):reach,.31,reach);
  const ahead=d=>{
    const x=b[O.x]-d*Math.sin(sim.yaw),z=b[O.z]-d*Math.cos(sim.yaw);
    return [x,floorAt(sim,x,z,b[O.y]+s),z];
  };
  const target=ahead(distance),step=.5*Math.sqrt(s);
  if(!sim.blinkError(target))return target;
  for(let d=distance-step;d>=step;d-=step){
    const next=ahead(d);
    if(!sim.blinkError(next))return next;
  }
  return target;
}
