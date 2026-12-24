import * as A from '../bxr/abi.js';
import { flatView, pi } from './view.js';

// The counter tops are 64 units wide. A probe just above each crossing
// captures both shores, the architecture and the colour of the local sky.
const eyes=[
  [.19,3.2,4.9],[-1.2,3.7,5.2],[.84,3.4,8],[.81,3.36,7.1],
  [2.9,3.63,6.43],[2.15,3.61,6.68]
];
const faces=[[-pi/2,0],[pi/2,0],[0,pi/2],[0,-pi/2],[pi,0],[0,0]];
export function bakeReflection(renderer,sim,size=128){
  if(renderer.lost||!size)return;
  const {gl}=renderer,{x}=sim;
  const eye=sim.level.reflection??eyes[sim.room.id]??[0,4,0];
  const old=renderer.reflections,controls=renderer.overlay,clip=renderer.tabletop;
  const input=x.input.slice();
  const fb=gl.createFramebuffer(),depth=gl.createRenderbuffer(),cube=gl.createTexture();
  let done=false;
  try{
    renderer.overlay=null;renderer.tabletop=null;renderer.reflections=null;
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP,cube);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP,Math.log2(size)+1,gl.RGBA8,size,size);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP,null);
    gl.activeTexture(gl.TEXTURE0);
    for(let i=0;i<6;i++){
      const [yaw,pitch]=faces[i];
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,cube,0);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return;
      flatView(x.input,...eye,yaw,pitch,1,90);
      // Cube t increases towards -Y on the four side faces. Turn the
      // camera upside down, retaining triangle winding and stereo axes.
      if(!pitch)for(let j=A.IN_VIEWS;j<A.IN_VIEWS+16;j+=4){
        x.input[j]*=-1;x.input[j+1]*=-1;
      }
      sim.frame(0);
      renderer.begin(x);
      renderer.drawProbe(x,fb,size);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP,cube);
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    done=true;
  }finally{
    gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.activeTexture(gl.TEXTURE0);
    renderer.overlay=controls;renderer.tabletop=clip;
    renderer.reflections=done?cube:old;
    if(done&&old)gl.deleteTexture(old);
    if(!done)gl.deleteTexture(cube);
    x.input.set(input);
    sim.frame(0);
  }
}
