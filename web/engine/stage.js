import { createGLRenderer } from '../bxr/gl/renderer.js';
import * as ABI from '../bxr/abi.js';
import { Simulation, campaignConfig } from './simulation.js';
import { Mode, Out as O, Control as C } from '../schema.js';
import { flatView } from './view.js';
import { MovingLight } from './moving-light.js';
import { bakeReflection } from './reflections.js';
import { bakeShadows } from './shadows.js';

// One renderer and one copy of Blood's asset library can visit any room,
// the display plinth, a desktop window or a stereo XR target.
export class Stage {
  static async create(canvas,options={}){
    const [renderer,sim]=await Promise.all([createGLRenderer(canvas,options),Simulation.create()]);
    if(!renderer) {sim.free();throw Error('WebGL 2 is unavailable. Enable graphics acceleration or use a WebGL 2 browser.')}
    return new Stage(canvas,renderer,sim,options);
  }
  constructor(canvas,renderer,sim,options){
    this.canvas=canvas;this.renderer=renderer;this.sim=sim;this.options=options;
    this.transparent=false;this.hasScene=false;this.bakes=0;
    canvas.addEventListener('webglcontextrestored',()=>{
      this.sim.buildChanged=true;renderer.printed=false;renderer.cast=null;
      this.moving?.init();
      this.restored?.();
    });
  }
  async display(level){
    const {sim}=this;
    sim.send(1,campaignConfig(Mode.creative,1));
    sim.send(3,level.packet());
    sim.room=level.room;sim.level=level;sim.buildCount=-1;sim.rebuild();
    sim.yaw=0;sim.pitch=0;sim.tick(.001);
    this.transparent=true;
    await this.warm();
  }
  async warm(){
    const {sim,renderer}=this;
    this.hasScene=true;
    sim.flat(1,0);
    if(this.transparent)sim.x.input[ABI.IN_BLEND]=ABI.BLEND_ALPHA;
    this.sync();
    renderer.prepare(sim.x);
    await Promise.all([renderer.ready(),renderer.materialsJob]);
    sim.refresh();
    if(!this.transparent)bakeReflection(renderer,sim,this.options.probe);
  }
  sync(){
    const {sim,renderer}=this;
    sim.x.sync(renderer);sim.refresh();
    if(renderer.lost)return;
    if(!this.transparent&&!this.moving)this.moving=new MovingLight(sim,renderer,this.options.moving);
    this.moving?.draw(sim.buildChanged);
    if(!sim.buildChanged)return;
    sim.buildChanged=false;
    bakeShadows(renderer,[sim.level.parts,sim.constructed],this.options.shadows||1536);
    this.bakes++;
  }
  draw(){
    this.sync();
    this.renderer.begin(this.sim.x);this.renderer.drawFlat(this.sim.x);
  }
  orbit(dt,xyz,theta,phi,distance,fov=40){
    const {sim,canvas}=this;
    const [x,y,z]=xyz;
    sim.tick(dt);
    const r=Math.cos(phi)*distance;
    flatView(sim.x.input,x+Math.sin(theta)*r,y+Math.sin(phi)*distance,z+Math.cos(theta)*r,
      theta,-phi,canvas.width/canvas.height,fov);
    if(this.transparent)sim.x.input[ABI.IN_BLEND]=ABI.BLEND_ALPHA;
    sim.frame(dt);this.draw();
  }
  resize(w,h,dpr=1){
    const width=Math.max(1,Math.round(w*dpr)),height=Math.max(1,Math.round(h*dpr));
    if(this.canvas.width!==width)this.canvas.width=width;
    if(this.canvas.height!==height)this.canvas.height=height;
  }
  free(){
    const gl=this.renderer.gl;
    this.renderer.cast?.free();
    for(const t of ['surfaceMap','lightField','reflections','blackCube'])if(this.renderer[t])gl.deleteTexture(this.renderer[t]);
    this.moving?.free();this.sim.free();
    this.renderer.dispose?.();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
