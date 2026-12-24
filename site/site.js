import { icons, icon } from '../ui/icons.js';
import { chapters, modes, repo, species } from '../content.js';
const $=id=>document.getElementById(id);
icons();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const cues=[
  'A tiny explorer meets a ladybug under sunlit blades of grass.',
  'A leaf boat heads for an enormous kitchen waterfall.',
  'An orange kitten leans over a miniature bridge.',
  'A wind-up train cuts through a bedroom landscape.',
  'A silk moth floats above a village built into the walls.',
  'A red experimental machine glows on a garage workbench.'
];
let scene=0, artVersion=0, current=$('active-art');
const wrap=(n,len)=>(n%len+len)%len;
const pad=n=>String(n).padStart(2,'0');
async function changeHero(by){
  scene=wrap(scene+by,chapters.length);
  playScene();
  const version=++artVersion, n=scene;
  const next=new Image();next.alt=cues[n];next.className='scene';
  next.src='./art/'+chapters[n].art+'.webp';
  try{await next.decode()}catch{if(!next.naturalWidth)return}
  if(artVersion!==version)return;
  const old=current;
  $('scenes').append(next);
  current=next;
  next.offsetWidth;
  old.classList.remove('active');next.classList.add('active');
  $('slide-title').textContent=chapters[n].name;
  $('slide-no').textContent=pad(n+1);
  document.querySelector('.slide-line').style.setProperty('--fill',((n+1)/6*100)+'%');
  setTimeout(()=>old.remove(),1000);
}
for(const b of document.querySelectorAll('[data-slide]'))b.onclick=()=>changeHero(+b.dataset.slide);
let swipe;
$('overview').addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true});
$('overview').addEventListener('touchend',e=>{
  if(!swipe)return;
  const {clientX:x,clientY:y}=e.changedTouches[0];
  if(Math.abs(y-swipe.clientY)<55&&Math.abs(x-swipe.clientX)>65)changeHero(Math.sign(swipe.clientX-x));
  swipe=null;
},{passive:true});
if(!reduce.matches)for(let i=0;i<34;i++){
  const p=document.createElement('b');
  p.style.cssText='--x:'+Math.round(20+Math.random()*72)+'%;--y:'+Math.round(12+Math.random()*69)+'%;--s:'+(1+Math.random()*2.7)+'px;--time:'+(4+Math.random()*9)+'s;--delay:'+(-14*Math.random())+'s';
  document.querySelector('.pollen').append(p);
}
function openNav(on){
  $('nav').classList.toggle('open',on);
  $('mobile-menu').setAttribute('aria-expanded',String(on));
  $('mobile-menu').innerHTML=icon(on?'close':'menu');
}
$('mobile-menu').onclick=()=>openNav(!$('nav').classList.contains('open'));
$('nav').onclick=()=>openNav(false);
document.addEventListener('click',e=>{if(!e.target.closest('.mast')&&$('nav').classList.contains('open'))openNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')openNav(false)});
import { items, gear, sizes } from '../content.js';
import { Item, Gear, Mode } from '../schema.js';
import { thumb } from '../ui/thumb.js';

const sceneInfo=[
  'Turn a sprinkler into a ferry engine. Beyond the hose river, a brass signal blinks in the grass.',
  'Ride out a flood beside a giant rubber duck, then chase the missing flow cell into an icy refrigerator.',
  'A pencil, a marble and a little leverage can take you to the highest cushion. Mind the kitten.',
  'Set the points, start a chain reaction and catch the wind-up train to the top of the bed.',
  'Follow the copper wire to a village built from thimbles. Can you get the power back to both sides?',
  'Guide an electromagnet, recover the last coil and decide what the Parallax Engine should do next.'
];
let world=0,creature=0,bench='craft',kit=Gear.hook,dial=1,assembly=[],assembled=false;
let showroom,animalView,workView,roomView;
const theatre=$('theatre'),screen=$('screen');
const animalHost=$('animal-preview'),benchHost=$('work-preview');
const heroAmbience=new Audio();
heroAmbience.preload='none';heroAmbience.loop=true;
let soundOn=false;
function soundState(on){
  soundOn=on;
  $('ambient').setAttribute('aria-pressed',String(on));
  $('ambient').setAttribute('aria-label',on?'Mute ambience':'Play ambience');
  document.querySelector('.sound-glyph').innerHTML=icon(on?'sound':'muted',18);
  document.querySelector('.sound-word').textContent=on?'Sound on':'Sound off';
}
function playScene(){
  if(!soundOn||document.hidden||document.querySelector('dialog[open]')){heroAmbience.pause();return}
  const path='./sound/'+(scene===0?'garden':scene===1?'stream':'home')+'.mp3';
  if(heroAmbience.getAttribute('src')!==path)heroAmbience.src=path;
  heroAmbience.volume=.57;
  heroAmbience.play().catch(e=>{if(e.name!=='AbortError')soundState(false)});
}
$('ambient').onclick=()=>{soundState(!soundOn);playScene()};
document.addEventListener('visibilitychange',playScene);
let foley;
function tick(name='click'){
  if(!soundOn)return;
  foley?.pause();foley=new Audio('./sound/'+name+'.mp3');foley.volume=.41;
  foley.play().catch(()=>{});
}
function selectRoom(id){
  world=id;
  const room=chapters[id];
  $('world-tabs').innerHTML=chapters.map(r=>'<button data-zone="'+r.id+'" aria-pressed="'+(r.id===id)+'"><span class="number">'+pad(r.id+1)+'</span><img width="74" height="53" loading="lazy" src="./art/'+r.art+'.webp" alt=""><span>'+r.name+'</span>'+icon('right',17)+'</button>').join('');
  $('world-img').src='./art/'+room.art+'.webp';$('world-img').alt=cues[id];
  $('world-zone').textContent='Location '+pad(id+1);
  $('world-title').textContent=room.place;
  $('world-text').textContent=sceneInfo[id];
}
selectRoom(0);
$('world-tabs').onclick=e=>{
  const hit=e.target.closest('[data-zone]');if(!hit)return;
  selectRoom(+hit.dataset.zone);tick();
  const next=$('world-tabs').querySelector('[aria-pressed=true]');
  next.focus({preventScroll:true});
};
function showTheatre(content){
  screen.innerHTML=content;theatre.showModal();heroAmbience.pause();
  showroom?.pauseExhibits();
}
$('close-theatre').onclick=()=>theatre.close();
theatre.addEventListener('click',e=>{if(e.target===theatre)theatre.close()});
theatre.onclose=()=>{
  screen.querySelector('video')?.pause();
  roomView?.remove();roomView=null;
  screen.replaceChildren();
  showroom?.resumeExhibits();playScene();
};
$('trailer').onclick=()=>{
  showTheatre('<video controls autoplay playsinline preload="metadata" poster="./art/meadow.webp" aria-label="Shrunk gameplay trailer" src="./art/trailer.mp4"></video>');
  screen.querySelector('video').play().catch(()=>{});
};
async function gallery(){
  if(!showroom)showroom=await import('./showroom.js');
  return showroom;
}
$('world-view').onclick=async()=>{
  showTheatre('<div class="virtual-tour"><div class="specimen" id="tour" role="img" tabindex="0" aria-label="Interactive 3D environment. Drag or use the arrow keys to rotate."></div><div class="tour-info"><span class="small-label" id="tour-title"></span><span class="rotate-note">'+icon('rotate',16)+'Drag to look around</span></div><div class="tour-controls"><div class="pager"><button class="round" data-tour="-1" aria-label="Previous room">'+icon('left')+'</button><button class="round" data-tour="1" aria-label="Next room">'+icon('right')+'</button></div><button id="visit" class="button primary compact">'+icon('gamepad')+'Visit this room</button></div></div>');
  const tour=$('tour');
  $('tour-title').textContent=chapters[world].place;
  $('visit').onclick=()=>openLauncher(Mode.relax,world);
  const {exhibit}=await gallery();
  if(!tour.isConnected)return;
  roomView=exhibit(tour,'room',world,true);
  for(const b of screen.querySelectorAll('[data-tour]'))b.onclick=()=>{
    selectRoom(wrap(world+Number(b.dataset.tour),6));
    $('tour-title').textContent=chapters[world].place;
    roomView.update('room',world);
  };
};
function showAnimal(id){
  creature=wrap(id,species.length);
  const data=species[creature];
  $('animal-num').textContent=pad(creature+1)+' / '+species.length+'    •    '+data.name;
  $('animal-name').textContent=data.nickname;
  $('animal-info').textContent=data.description;
  for(const b of $('animal-tabs').children)b.setAttribute('aria-pressed',String(+b.dataset.animal===creature));
  animalHost.parentNode.style.setProperty('--specimen',data.color);
  animalView?.update('animal',creature);
}
$('animal-tabs').innerHTML=species.map(a=>'<button data-animal="'+a.id+'" aria-label="Show '+a.name+'" title="'+a.name+'">'+thumb('animal',a.id)+'</button>').join('');
$('animal-tabs').onclick=e=>{
  const b=e.target.closest('[data-animal]');if(b){showAnimal(+b.dataset.animal);tick()}
};
for(const b of document.querySelectorAll('[data-creature]'))b.onclick=()=>{showAnimal(creature+Number(b.dataset.creature));tick()};
showAnimal(0);
const available=[Gear.hook,Gear.raft,Gear.glider,Gear.rover,Gear.lamp,Gear.dial,Gear.drone];
function lab(){
  const copy=$('lab-copy');
  for(const tab of document.querySelectorAll('[data-bench]'))tab.setAttribute('aria-pressed',String(tab.dataset.bench===bench));
  $('work-front').dataset.tool=bench;
  if(bench==='craft'){
    const spec=gear[kit];
    copy.innerHTML='<div class="tool-list">'+available.map(id=>'<button aria-pressed="'+(id===kit)+'" data-kit="'+id+'" title="'+gear[id].name+'" aria-label="'+gear[id].name+'">'+thumb('gear',id)+'</button>').join('')+'</div>'+
      '<h3>'+spec.name+'</h3><p>'+spec.description+'</p><div class="parts">'+Object.entries(spec.cost).map(([key,n])=>'<button data-part="'+key+'" aria-pressed="'+assembly.includes(key)+'">'+thumb('item',Item[key])+'<span>'+n+' × '+items[Item[key]]+'</span>'+icon('check',15)+'</button>').join('')+'</div>'+
      '<button class="button primary compact" id="assemble">'+icon(assembled?'rotate':'hammer')+(assembled?'Reset workbench':'Assemble tool')+'</button><span class="lab-note" id="recipe-hint" aria-live="polite">'+(assembled?'Ready to use':'Select the materials')+'</span>';
    copy.querySelectorAll('[data-kit]').forEach(b=>b.onclick=()=>{kit=+b.dataset.kit;assembled=false;assembly=[];lab();tick();copy.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})});
    for(const b of copy.querySelectorAll('[data-part]'))b.onclick=()=>{
      const part=b.dataset.part;
      if(assembled){assembled=false;assembly=[];lab();return}
      if(assembly.includes(part))assembly=assembly.filter(v=>v!==part);else assembly.push(part);
      b.setAttribute('aria-pressed',String(assembly.includes(part)));
      $('recipe-hint').textContent=assembly.length+' of '+Object.keys(spec.cost).length+' materials';
      workView?.update('item',Item[part]);
      tick('pickup');
    };
    $('assemble').onclick=()=>{
      if(assembled){assembled=false;assembly=[];lab();return}
      const missing=Object.keys(spec.cost).filter(k=>!assembly.includes(k));
      if(missing.length){
        $('recipe-hint').textContent='Add '+items[Item[missing[0]]].toLowerCase();
        copy.querySelector('[data-part="'+missing[0]+'"]').focus();return;
      }
      assembled=true;lab();workView?.rotate(2*Math.PI);tick('craft');
    };
    workView?.update('gear',kit);
  }else if(bench==='size'){
    copy.innerHTML='<h3>Parallax Engine</h3><p>Turn the dial to scale the view. Each size changes how you move through the house.</p>'+
      '<div class="scale-reading"><span id="scale-name"></span><output for="scale" id="scale-height"></output></div>'+
      '<input id="scale" aria-label="Body size" type="range" min="0" max="4" step="1" value="'+dial+'"><div class="range-ends"><span>Microscopic</span><span>Human</span></div>'+
      '<p id="scale-idea"></p>';
    workView?.update('size',0);
    const set=()=>{
      dial=+$('scale').value;
      const size=sizes[dial];
      $('scale-name').textContent=size.name;$('scale-height').textContent=size.height;$('scale-idea').textContent=size.description;
      $('scale').setAttribute('aria-valuetext',size.name+' '+size.height);
      $('scale').style.setProperty('--progress',dial*25+'%');
      workView?.resize([.515,.855,1.082,1.56,2.714][dial]);
    };
    $('scale').oninput=()=>{set();tick('shift')};set();
  }else{
    copy.innerHTML='<h3>Aim the sprinkler</h3><p>Divert the jet onto the yellow paddle. Keep the water flowing until the ferry has enough power to cross.</p>'+
      '<div class="spray-dial"><button class="round" aria-label="Turn anticlockwise" id="anti">'+icon('left')+'</button><div id="spray-points">'+Array.from({length:6},(_,i)=>'<b class="'+(i===2?'goal':'')+'" data-step="'+i+'">'+i+'</b>').join('')+'</div><button class="round" aria-label="Turn clockwise" id="clock">'+icon('right')+'</button></div>'+
      '<div class="meter"><span id="pressure"></span></div><div class="action-row"><span class="lab-note" id="puzzle-note" aria-live="polite">Turn the valve</span><button class="text-button" id="restart">'+icon('rotate',16)+'Reset</button></div>';
    workView?.update('puzzle',0);
    let solved=false;
    $('anti').onclick=()=>{workView?.turn(-1);tick()};
    $('clock').onclick=()=>{workView?.turn(1);tick()};
    $('restart').onclick=()=>lab();
    workView?.onChange((step,pressure)=>{
      if(!$('spray-points'))return;
      const current=$('spray-points').children[step];
      if(!current.classList.contains('now')){
        $('spray-points').querySelector('.now')?.classList.remove('now');
        current.classList.add('now');
        $('puzzle-note').textContent=step===2?'Paddle turning…':'Turn the valve';
      }
      $('pressure').style.transform='scaleX('+pressure+')';
      if(pressure>=.999&&!solved){
        solved=true;
        $('puzzle-note').textContent='Ferry powered. All aboard!';
        $('clock').disabled=$('anti').disabled=true;
        tick('chime');
      }
    });
  }
}
for(const b of document.querySelectorAll('[data-bench]'))b.onclick=()=>{bench=b.dataset.bench;lab();tick()};
lab();
const queue=new IntersectionObserver(async entries=>{
  for(const e of entries){
    if(!e.isIntersecting)continue;
    queue.unobserve(e.target);
    const {exhibit}=await gallery();
    if(e.target===animalHost)animalView=exhibit(animalHost,'animal',creature);
    if(e.target===benchHost){workView=exhibit(benchHost,'gear',kit);lab()}
  }
},{rootMargin:'230px'});
queue.observe(animalHost);queue.observe(benchHost);
const help=[
  ['headset','Quest & Android XR','Open this site in the headset’s browser, choose Story and select Enter VR. Pip teaches you everything in about five minutes, starting with your height and reach. Grab, pull, climb and craft with controllers or bare hands. Walk with the left stick or blink from place to place, seated or standing.'],
  ['screen','Desktop browser','Use WASD or the arrow keys to move, drag to look, and press E to interact. Space jumps or opens a glider. Press Tab for the field pack and Esc to pause. You’ll need WebGL 2.'],
  ['phone','Mobile & tablet','Drag on the left to walk and on the right to look. Tap the hand to interact, the arrow to jump and the backpack for your tools, map and journal. Landscape gives you the widest view.'],
  ['people','Playing together','Choose Cooperative adventure on both devices. Open the Link page in each field pack. Join another tab on this device or exchange the private connection codes with a friend. Direct connections work best on the same network.'],
  ['save','Saves & open source','Each mode has its own local save. Use the pause menu to export a copy before clearing your browser data. The code, art and build tools are on <a href="'+repo+'" target="_blank" rel="noopener">GitHub</a>.']
];
$('faqs').innerHTML=help.map(([symbol,name,info],i)=>'<details '+(i===0?'open':'')+' name="faq"><summary>'+icon(symbol,23)+name+icon('plus',19)+'</summary><p>'+info+'</p></details>').join('');
async function openLauncher(mode=Mode.story,zone=0){
  if(theatre.open)theatre.close();
  heroAmbience.pause();showroom?.pauseExhibits();
  const {launch}=await import('../ui/launch.js');
  launch($('launcher'),mode,zone,()=>{showroom?.resumeExhibits();playScene()});
}
for(const btn of document.querySelectorAll('[data-launch],[data-mode]'))btn.onclick=()=>openLauncher(Number(btn.dataset.mode??0));
