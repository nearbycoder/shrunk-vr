import * as A from '../bxr/abi.js';
export const pi=Math.PI, tau=pi*2;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
export const norm=a=>mul(a,1/(Math.hypot(...a)||1));
export const qmul=([x,y,z,w],[a,b,c,d])=>[w*a+x*d+y*c-z*b,w*b-x*c+y*d+z*a,w*c+x*b-y*a+z*d,w*d-x*a-y*b-z*c];
export const qx=a=>[Math.sin(a/2),0,0,Math.cos(a/2)];
export const qy=a=>[0,Math.sin(a/2),0,Math.cos(a/2)];
export const qz=a=>[0,0,Math.sin(a/2),Math.cos(a/2)];
export const rot=(x=0,y=0,z=0)=>qmul(qy(y),qmul(qx(x),qz(z)));
export const rotate=(q,v)=>qmul(qmul(q,[...v,0]),[-q[0],-q[1],-q[2],q[3]]).slice(0,3);
export const forward=(yaw,pitch=0)=>[-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
export const aimAt=(a,b)=>[Math.atan2(a[0]-b[0],a[2]-b[2]),Math.atan2(b[1]-a[1],Math.hypot(a[0]-b[0],a[2]-b[2]))];
export function alongY(d){
  const [x,y,z]=norm(d);
  if(y<-.999999) return qx(pi);
  const k=1/Math.sqrt(2*(1+y));
  return [z*k,0,-x*k,(1+y)*k];
}
// The game uses -Z forward, +Y up and column-major matrices, as in Blood XR.
export function flatView(input,x,y,z,yaw,pitch,aspect,fov=72,scale=1) {
  input[A.IN_VIEW_COUNT]=1;
  input[A.IN_MODE]=A.MODE_FLAT; input[A.IN_BLEND]=A.BLEND_OPAQUE;
  const h=A.IN_HEAD, o=A.IN_VIEWS;
  const cx=Math.cos(pitch), sx=Math.sin(pitch), cy=Math.cos(yaw), sy=Math.sin(yaw);
  const a=Math.sin(yaw*.5),b=Math.cos(yaw*.5),c=Math.sin(pitch*.5),d=Math.cos(pitch*.5);
  input[h]=x;input[h+1]=y;input[h+2]=z;input[h+3]=b*c;input[h+4]=a*d;input[h+5]=-a*c;input[h+6]=b*d;
  input.fill(0,o,o+32);
  input[o]=cy;input[o+1]=sy*sx;input[o+2]=sy*cx;
  input[o+5]=cx;input[o+6]=-sx;
  input[o+8]=-sy;input[o+9]=cy*sx;input[o+10]=cy*cx;
  input[o+12]=-cy*x+sy*z;
  input[o+13]=-sy*sx*x-cx*y-cy*sx*z;
  input[o+14]=-sy*cx*x+sx*y-cy*cx*z;input[o+15]=1;
  const k=1/Math.tan(fov*pi/360), near=.037*scale, far=Math.max(160,10*scale);
  input[o+16]=k/aspect;input[o+21]=k;input[o+26]=-(far+near)/(far-near);
  input[o+27]=-1;input[o+30]=-2*far*near/(far-near);
}
export function project(input,[x,y,z],w,h){
  const o=A.IN_VIEWS;
  const depth=-(input[o+2]*x+input[o+6]*y+input[o+10]*z+input[o+14]);
  const right=input[o]*x+input[o+4]*y+input[o+8]*z+input[o+12];
  const up=input[o+1]*x+input[o+5]*y+input[o+9]*z+input[o+13];
  return [(1+right*input[o+16]/depth)*w*.5,(1-up*input[o+21]/depth)*h*.5,depth];
}
