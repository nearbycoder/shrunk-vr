import { Stage } from '../engine/stage.js';
import { plinth,roomOrbits } from '../levels/showcase.js';
import { clamp } from '../engine/view.js';
import { Mode, Act, Out as O, Layout as L } from '../schema.js';
import { thumb } from '../ui/thumb.js';

// The two exhibits and the modal share a single warmed Blood XR context.
// Only the exhibit most visible on screen is animated. Switching to another
// keeps the previous frame in the first exhibit's two-dimensional canvas.
let stage,init,revision=0,current=null,pending=false,modal=null;
const slots=[];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let wake=0;
const schedule=()=>{if(!wake)wake=requestAnimationFrame(paint)};
let last=0;
function paint(now){
  wake=0;
  const s=current;
  if(!s||s.stopped||pending||document.hidden)return;
  if((now-last)<1000/(s===modal?46:30)-1){schedule();return}
  const dt=clamp((now-last)*.001,0,.06);
  last=now;
  const {canvas,node,view}=s;
  if(!view)return;
  const w=Math.round(node.clientWidth),h=Math.round(node.clientHeight);
  if(!w||!h)return;
  const scale=Math.min(window.devicePixelRatio||1.25,1.8,(s===modal?1720:925)/Math.max(w,h));
  stage.resize(w,h,scale);
  if(canvas.width!==stage.canvas.width)canvas.width=stage.canvas.width;
  if(canvas.height!==stage.canvas.height)canvas.height=stage.canvas.height;
  const idle=!reduce.matches&&!s.drag&&now-s.touch>2800;
  const wobble=idle?Math.sin(now*.00046)*.139:0;
  const {theta,phi,distance,xyz,fov}=view;
  const near=distance*(s===modal?1:Math.max(1,h/w))*(s.zoom??1);
  s.camera+=(s.spin-s.camera)*.212;
  stage.orbit(dt,xyz,theta+s.camera+wobble,phi+s.lift,near,fov);
  s.ctx.clearRect(0,0,canvas.width,canvas.height);
  s.ctx.drawImage(stage.canvas,0,0);
  if(s.type==='puzzle'){
    const state=stage.sim.state;
    s.onChange?.(state[L.systems],state[O.work]);
  }
  if(!reduce.matches||Math.abs(s.spin-s.camera)>.001||s.type==='puzzle'||s.drag)schedule();
}
async function render(s) {
  if(!s){current=null;revision++;pending=false;return}
  if(s===current && !s.dirty){schedule();return}
  const turn=++revision;
  s.dirty=false;
  current=s;pending=true;
  const valid=()=>turn===revision&&current===s;
  try{
    init??=Stage.create(document.createElement('canvas'),{alpha:true,xrCompatible:false,shadows:1024});
    stage=await init;
    if(!valid())return;
    const {type,id}=s;
    if(type==='room'){
      stage.transparent=false;
      // Import first, then check again before using the shared instance.
      const {chapters}=await import('../content.js');
      await chapters[id].load();
      if(!valid())return;
      await stage.sim.start(Mode.relax,1,null,id);
      if(!valid())return;
      const [xyz,theta,phi,distance]=roomOrbits[id];
      s.view={xyz,theta,phi,distance,fov:67};
      await stage.warm();
    }else{
      s.view=plinth(type,id);
      await stage.display(s.view.level);
    }
    if(!valid())return;
    s.spin=0;s.lift=0;s.camera=0;s.touch=0;
    s.node.replaceChildren(s.canvas);
    s.node.classList.add('ready');
    last=performance.now()-51;
  }catch(e){
    if(!valid())return;
    console.warn('3D exhibit unavailable',e.message);
    s.stopped=true;
    s.node.innerHTML=(s.type==='room'?'<p>Enable WebGL 2 for the 3D tour.</p>':thumb(s.type==='animal'?'animal':'gear',s.type==='animal'?s.id:10));
    s.node.classList.add('ready','fallback');
  }finally{
    if(valid()){pending=false;schedule()}
  }
}
function choose(){
  if(modal)return render(modal);
  if(document.querySelector('dialog[open]'))return render(null);
  const top=slots.filter(s=>s.ratio>.05).sort((a,b)=>b.ratio-a.ratio);
  return render(top[0]);
}
const watch=new IntersectionObserver(events=>{
  for(const e of events){
    const s=slots.find(k=>k.node===e.target);
    if(s)s.ratio=e.intersectionRatio;
  }
  choose();
},{threshold:[0,.05,.125,.25,.375,.5,.625,.75,.875,1]});
export function exhibit(node,type,id,large=false){
  const canvas=document.createElement('canvas');
  const s={node,canvas,ctx:canvas.getContext('2d'),type,id,ratio:0,camera:0,spin:0,lift:0,touch:0};
  canvas.setAttribute('aria-hidden','true');
  const resize=new ResizeObserver(()=>{if(s===current)schedule()});
  resize.observe(node);
  const interact=()=>{
    s.touch=performance.now();
    if(s!==current)render(s);else schedule();
  };
  node.onpointerdown=e=>{if(!e.isPrimary)return;s.drag=[e.clientX,e.clientY];node.setPointerCapture(e.pointerId);interact()};
  node.onpointermove=e=>{
    if(!s.drag||!e.isPrimary)return;
    s.spin-=(e.clientX-s.drag[0])*.009;
    s.lift=clamp(s.lift+(e.clientY-s.drag[1])*.006,-.24,large?.396:.683);
    s.drag=[e.clientX,e.clientY];interact();
  };
  node.onlostpointercapture=node.onpointerup=node.onpointercancel=()=>{s.drag=null;interact()};
  node.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){s.spin+=e.key==='ArrowLeft'?.422:-.422;e.preventDefault();interact()}
    if(e.key==='Home'){s.lift=s.spin=0;interact()}
  };
  if(large)modal=s;
  else {slots.push(s);watch.observe(node)}
  choose();
  return {
    update(type,id){
      s.type=type;s.id=id;s.dirty=true;s.zoom=1;s.stopped=false;
      if(s===current||s.ratio>.05||large)render(s);
    },
    rotate(delta){s.spin+=delta;interact()},
    resize(zoom){s.zoom=zoom;interact()},
    turn(direction){
      if(s!==current||pending||s.stopped||s.type!=='puzzle')return false;
      stage.sim.command(Act.use,0,direction<0?1:0);stage.sim.tick(0);
      s.touch=performance.now();schedule();return true;
    },
    onChange(fn){s.onChange=fn},
    remove(){
      resize.disconnect();
      if(s===modal)modal=null;
      else{watch.unobserve(node);const i=slots.indexOf(s);if(i>=0)slots.splice(i,1)}
      choose();
    }
  };
}
export function pauseExhibits(){if(!modal)render(null)}
export function resumeExhibits(){choose()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)choose()});
