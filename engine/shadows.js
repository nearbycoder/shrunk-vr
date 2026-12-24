import { Shape, Surface, Layout } from '../schema.js';

import { lettering } from './lettering.js';
import { loadSurfaces, lightField } from './materials.js';

// A light-space projection onto the horizontal plane. Only permanent scenery
// casts into this atlas. Creatures get soft, animated contact shadows.
const vertex = `#version 300 es
uniform vec2 slope;
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec3 at;
layout(location=3) in vec4 q;
layout(location=4) in vec4 size;
void main(){
  vec3 a=p*(size.xyz-2.*size.w)+n*size.w;
  vec3 w=at+a+2.*cross(q.xyz,cross(q.xyz,a)+q.w*a);
  gl_Position=vec4((w.xz+w.y*slope)/39.,.75-w.y/32.,1.);
}`;
const fragment=`#version 300 es
precision mediump float;
void main(){}`;

const translucent = new Set([Surface.shadow,Surface.halo,Surface.dew,Surface.threshold,Surface.stream,Surface.glass,Surface.label,Surface.panel,Surface.skybeam,Surface.water,Surface.sparkle]);
export function bakeShadows(renderer, groups, size=1536) {
  const gl=renderer.gl;
  renderer.stock();
  lettering(renderer);
  loadSurfaces(renderer);
  lightField(renderer,groups);
  renderer.cast?.free();
  const depth=renderer.gardenDepth=gl.createTexture();
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D,depth);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  const framebuffer=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  const program=gl.createProgram();
  for(const [type,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type); gl.shaderSource(shader,text); gl.compileShader(shader);
    gl.attachShader(program,shader); gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  const slope=gl.getUniformLocation(program,'slope');
  const byMesh=new Map();
  for(const list of groups) {
    for(let i=0;i<list.length;i+=Layout.partStride){
      const shape=list[i];
      if(list[i+13]!==-1||translucent.has(list[i+1])||list[i+4]<-0.2||list[i+4]>29||list[i+6]>32||list[i+8]>32||list[i+7]>25||list[i+5]<-29) continue;
      if(!byMesh.has(shape)) byMesh.set(shape,[]);
      byMesh.get(shape).push(list[i+3],list[i+4],list[i+5],list[i+9],list[i+10],list[i+11],list[i+12],list[i+6],list[i+7],list[i+8],
        shape===Shape.round? Math.min(list[i+6],list[i+7],list[i+8])*.157:0);
    }
  }
  // Keep the occluder batches resident for the whole chapter. At dawn and
  // dusk we can reproject them without rebuilding the room.
  const batches=[];
  for(const [shape,instances] of byMesh){
    const mesh=renderer.meshes[shape];
    if(!mesh) continue;
    const vao=gl.createVertexArray(), buffer=gl.createBuffer();
    gl.bindVertexArray(vao);
    for(let k=0;k<5;k++)gl.enableVertexAttribArray(k);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(const [loc,n,offset] of [[2,3,0],[3,4,12],[4,4,28]]){
      gl.vertexAttribPointer(loc,n,gl.FLOAT,false,44,offset);gl.vertexAttribDivisor(loc,1);
    }
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(instances),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh.positionBuffer);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh.surfaceBuffer);
    gl.vertexAttribPointer(1,4,gl.INT_2_10_10_10_REV,true,12,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indexBuffer);
    batches.push({mesh,vao,buffer,count:instances.length/11});
  }
  gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.activeTexture(gl.TEXTURE0);
  renderer.cast={
    project(sun){
      gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
      gl.useProgram(program);gl.uniform2f(slope,sun[0],sun[1]);
      gl.viewport(0,0,size,size);
      gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);
      gl.depthRange(0,1);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);
      for(const {mesh,vao,count} of batches){
        gl.bindVertexArray(vao);
        gl.drawElementsInstanced(gl.TRIANGLES,mesh.count,mesh.type,0,count);
      }
      gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(null);
    },
    free(){
      if(gl.isTexture(depth)) {
        gl.deleteTexture(depth);gl.deleteFramebuffer(framebuffer);gl.deleteProgram(program);
        for(const {vao,buffer} of batches){gl.deleteVertexArray(vao);gl.deleteBuffer(buffer)}
      }
    }
  };
  renderer.cast.project(renderer.sunCast??[-.46,1.65]);
}
