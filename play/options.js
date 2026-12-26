import { Mode, Out as O } from '../schema.js';
import { infinite } from '../ui/guide.js';
import { button } from './pages.js';
import { icon } from '../ui/icons.js';

const options=[
  ['Adventure','compass',[
    ['spiders','Show spiders','Hide spiders in the world and field pack. Safari will only require thirteen photos.'],
    ['assistance','No damage','Turn off hunger and damage. Timed, survival and daily rules still apply.'],
    ['guidance','Objective marker','Follow the brass signal to the next objective.'],
    ['labels','Action prompts','Show nearby interactions and shortcuts.'],
    ['captions','Captions & radio','Read Pip’s lines and story updates, even with the sound off.']
  ]],
  ['XR comfort','headset',[
    ['locomotion','Movement','Walk with the left stick, or blink from place to place. Pushing the right stick forward always blinks.',['teleport','smooth']],
    ['snap','Turning','Choose a snap angle or use smooth turns.',[30,45,60,0]],
    ['pace','Walking speed','How fast the stick carries you.',{min:.5,max:1.5,step:.1,unit:'×'}],
    ['height','Your height','Eye level in the garden, seated or standing. Re-centre in the headset after you change seats.',{min:.9,max:2.3,step:.05,unit:' m'}],
    ['arms','Arm reach','Lets your hands stretch further than your arms do.',{min:1,max:2,step:.1,unit:'×'}],
    ['reach','Grab distance','How far away you can point at something and pull it in.',{min:1,max:3,step:.1,unit:'×'}],
    ['travel','Rides and grapple','Gentle glides at a steady pace. Free swings on the string. Blink skips rides, grapple swings and the last pull onto a ledge.',['gentle','free','blink']],
    ['vignette','Motion vignette','Darken the edges during smooth movement and falls.'],
    ['dwell','Look to select','When no hand is tracked, hold your head still on a target until the ring fills. Look away between actions.'],
    ['primary','Primary hand','Point and use with this hand.',['right','left']]
  ]],
  ['Screen controls','gamepad',[
    ['touch','Touch controls','Show the movement pad and jump button.',['auto','on','off']],
    ['sensitivity','Look speed','Adjust dragging, mouse and stick sensitivity.',{min:.35,max:2.5,step:.05,unit:'×'}],
    ['invert','Invert vertical look','Drag down to look up.'],
    ['smoothFlat','Animated rides','Turn off for quick travel. Reduced motion preferences take priority.'],
    ['fov','Field of view','Adjust the vertical angle of the screen view.',{min:52,max:92,step:1,unit:'°'}],
    ['quality','Detail','Auto adjusts resolution and detail to the frame rate.',['auto','low','balanced','high']],
    ['showFPS','Performance counter','Show frame rate, draw calls and triangles.']
  ]],
  ['Audio','sound',[
    ['sound','Sound','Mute or enable all game audio.'],
    ['voice','Pip’s voice','Hear short messages and clockwork chirps from Pip.'],
    ['music','Score','Play occasional instrumental music.'],
    ['effects','Sound effects','Hear the garden, creatures and tools around you.'],
    ['volume','Volume','Adjust all game audio.',{min:0,max:100,step:5,unit:'%'}]
  ]]
];
export const optionList=options.flatMap(([, ,content])=>content);
export function settingLabel(key,value){
  if(key==='locomotion')return value==='smooth'?'Walk':'Blink only';
  if(key==='snap')return value?value+'°':'Smooth';
  if(typeof value==='boolean')return value?'On':'Off';
  if(typeof value==='string')return value[0].toUpperCase()+value.slice(1);
  const meta=optionList.find(o=>o[0]===key)[3];
  return value+meta.unit;
}
export function settings(m){
  const g=m.g,b=g.b,p=g.prefs;
  const fields=options.map(([heading,art,entries])=>{
    const rows=entries.map(([id,label,help,meta])=>{
      const v=p[id],locked=id==='assistance'&&[Mode.survival,Mode.daily,Mode.escape].includes(b[O.mode]);
      let control;
      if(!meta)control='<input class="switch" id="setting-'+id+'" type="checkbox" '+(v&&!locked?'checked':'')+(locked?' disabled':'')+'>';
      else if(Array.isArray(meta))control='<select id="setting-'+id+'">'+meta.map(option=>'<option value="'+option+'" '+(v===option?'selected':'')+'>'+settingLabel(id,option)+'</option>').join('')+'</select>';
      else control='<div class="range-setting"><input id="setting-'+id+'" type="range" min="'+meta.min+'" max="'+meta.max+'" value="'+v+'" step="'+meta.step+'"><output>'+settingLabel(id,v)+'</output></div>';
      return '<label class="option" for="setting-'+id+'"><span><b>'+label+'</b><small>'+help+'</small></span>'+control+'</label>';
    }).join('');
    return '<section><h3>'+icon(art,22)+heading+'</h3>'+rows+'</section>';
  });
  const light=infinite(b)||b[O.mode]===Mode.relax?
    '<section><h3>'+icon('sun')+'Time of day</h3><div class="actions">'+button('time/52','Sunrise')+button('time/147','Noon')+button('time/247','Sunset')+button('time/345','Night')+'</div></section>':'';
  return '<div class="preferences">'+fields[0]+light+fields.slice(1).join('')+button('defaults','Restore defaults','rotate')+'</div>';
}
const tips=[
  ['Desktop','mouse',[
    ['Move','W A S D or arrows. Hold Shift to run.'],
    ['Look','Drag or use the left and right arrows. K and O look down and up. The backtick key locks the mouse. Press Esc to release.'],
    ['Interact','Aim and press E, or click an object. Z or a right-click reverses a dial or throws a marble. R recalls a lost marble.'],
    ['Traverse','Space jumps. Hold at a wall with climbing claws or in the air with a glider. G shoots the grapple. T blinks ahead. Look down to take a shorter step.'],
    ['Pack','Tab opens the field pack. C crafts, B builds and M shows the map. Press E to place a structure, R to turn and Esc to cancel. Y uses a nearby structure.'],
    ['Tools','Q opens the scale dial. Keys 1 to 5 select a size. L operates the lamp. V uses the rover. P takes a photo. X eats a seed. U hides or shows the HUD.']
  ]],
  ['Touch & gamepad','gamepad',[
    ['Walk & look','Drag the left side to walk. Drag the right side to look around. A longer drag on the movement pad runs.'],
    ['Tap','Tap a supply to collect it. The hand uses what you’re facing. Hold the jump arrow to climb or glide. Tap Blink to move ahead, or look down first for a shorter step.'],
    ['Controller','Left stick walks and right stick looks. A jumps, X uses, B reverses or throws, Y opens the pack and Menu pauses.']
  ]],
  ['WebXR','headset',[
    ['Start','Choose Enter VR in a compatible browser. Remain seated or stand in a clear area. Re-centre from the headset menu.'],
    ['Move','Walk with the left stick. Flick the right stick sideways to turn, or push it forward and release to blink. Aim for the mint rings. A red cross means the path is blocked.'],
    ['Hands','Aim with the primary hand and pinch to use. Pinch the other hand to open the slate. You can teleport without a controller.'],
    ['Look to select','Without a controller, look at Enable aim on the strip until the ring fills. Look at Pack for tools or Blink to point out a landing. Look away to repeat.'],
    ['Build','Pick a structure in the slate, point at the ground, then confirm. A second grip turns the model.'],
    ['Tabletop','Point at a surface and select to set down the model. Use the slate to move it or switch tools.']
  ]],
  ['Field tips','leaf',[
    ['Finding parts','Follow the gold signal. Collect supplies in reach and use the dials. Open the journal for a hint.'],
    ['Staying healthy','Eat seeds to replenish health and hunger. A camp radio or leaf shelter sets a checkpoint.'],
    ['Discoveries','Give seeds to a creature to earn its trust. Aim and take a photo for the album. Find three field notes for another ending.'],
    ['Upgrades','Build a workbench and stay near it while crafting to improve your equipment. There is also one in the garage.']
  ]]
];
export function help(m){
  const initial=m.g.input.touch?1:0;
  return '<div class="preferences help">'+tips.map(([name,art,table],i)=>
    '<details '+(i===initial?'open':'')+'><summary>'+icon(art)+name+icon('plus',17)+'</summary>'+table.map(([h,t])=>'<div class="option"><b>'+h+'</b><p>'+t+'</p></div>').join('')+'</details>').join('')+
    '<div class="actions">'+button('settings','Comfort & settings','gear')+button('credits','Credits','star')+'</div></div>';
}
