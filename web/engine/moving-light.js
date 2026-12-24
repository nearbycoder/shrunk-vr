import { ENV_SUN_DIR } from '../bxr/abi.js';
import { Out as O, Control as C } from '../schema.js';

// One instanced draw, shared by both eyes. Each moving part can interpolate
// between a box and an ellipsoid without allocating another mesh or material.
const vertex=`#version 300 es
uniform vec2 slope;
layout(location=0) in vec3 cube;
layout(location=1) in vec3 at;
layout(location=2) in vec4 q;
layout(location=3) in vec4 shape;
void main(){
  vec3 a=mix(cube,normalize(cube),shape.w)*shape.xyz*.487;
  vec3 w=at+a+2.*cross(q.xyz,cross(q.xyz,a)+q.w*a);
  gl_Position=vec4((w.xz+w.y*slope)/39.,.75-w.y/32.,1.);
}`;
const fragment=`#version 300 es
precision mediump float;
void main(){}`;

function proxy(){
  const coords=[],indices=[],n=4;
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
    for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
      const d=[sign,i/n*2-1,j/n*2-1],k=coords.length/3;
      coords.push(d[axis],d[(axis+1)%3],d[(axis+2)%3]);
      if(i&&j)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
    }
  }
  return [new Float32Array(coords),new Uint16Array(indices)];
}
const [coords,indices]=proxy();
const limit=2048*11;
export class MovingLight {
  constructor(sim,renderer,size=768){
    this.sim=sim;this.renderer=renderer;
    this.ptr=sim.x.e.blood_alloc(limit*4,16);
    sim.refresh();
    this.size=size;this.last=-100;this.date=-100;
    this.init();
  }
  init(){
    const gl=this.renderer.gl;
    this.depth=this.renderer.movingDepth=gl.createTexture();
    gl.activeTexture(gl.TEXTURE6);
    gl.bindTexture(gl.TEXTURE_2D,this.depth);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT16,this.size,this.size);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    this.framebuffer=gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.depth,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    this.program=gl.createProgram();
    for(const [type,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,text);gl.compileShader(shader);
      gl.attachShader(this.program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(this.program);
    this.slope=gl.getUniformLocation(this.program,'slope');
    if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));
    this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
    [this.positions,this.list,this.ids]=[gl.createBuffer(),gl.createBuffer(),gl.createBuffer()];
    gl.bindBuffer(gl.ARRAY_BUFFER,this.positions);
    gl.bufferData(gl.ARRAY_BUFFER,coords,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ids);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.list);
    gl.bufferData(gl.ARRAY_BUFFER,limit*4,gl.STREAM_DRAW);
    for(const [loc,n,start] of [[1,3,0],[2,4,12],[3,4,28]]){
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,n,gl.FLOAT,false,44,start);
      gl.vertexAttribDivisor(loc,1);
    }
    gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);
    this.last=-100;
  }
  draw(force=false){
    const {x,state:b,controls:c}=this.sim,gl=this.renderer.gl;
    const a=this.renderer.sunCast??=new Float32Array([-.46,1.65,0,0]);
    const h=Math.max(.05,-x.env[ENV_SUN_DIR+1]);
    const sx=x.env[ENV_SUN_DIR]/h,sz=x.env[ENV_SUN_DIR+2]/h;
    a[2]=+(b[O.zone]===0);
    a[3]=a[2]&&b[O.weather]===5?1:0;
    const shift=Math.abs(a[0]-sx)+Math.abs(a[1]-sz);
    if(shift>.004&&(force||shift>.035||Math.abs(b[O.timer]-this.date)>.1)){
      this.date=b[O.timer];a[0]=sx;a[1]=sz;
      this.renderer.cast?.project(a);force=true;
    }
    const interval=c[C.quality]<.72?.078:c[C.xr]?.043:.031;
    if(!force&&b[O.timer]>=this.last&&b[O.timer]-this.last<interval&&b[O.notify]===this.notice)return;
    this.last=b[O.timer];this.notice=b[O.notify];
    const count=this.count=x.e.shrunk_cast(x.h,this.ptr,limit);
    const buffer=x.e.memory.buffer;
    if(this.source?.buffer!==buffer)this.source=new Float32Array(buffer,this.ptr,limit);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.framebuffer);
    gl.viewport(0,0,this.size,this.size);gl.useProgram(this.program);gl.uniform2f(this.slope,a[0],a[1]);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
    gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);
    gl.depthRange(0,1);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);
    if(count){
      gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.list);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,this.source,0,count*11);
      gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,count);
      gl.bindVertexArray(null);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(null);
  }
  free(){
    const gl=this.renderer.gl;
    for(const b of [this.positions,this.list,this.ids])gl.deleteBuffer(b);
    gl.deleteVertexArray(this.vao);gl.deleteFramebuffer(this.framebuffer);
    gl.deleteTexture(this.depth);gl.deleteProgram(this.program);this.renderer.movingDepth=null;
    this.sim.x.e.blood_free(this.ptr,limit*4);
  }
}
