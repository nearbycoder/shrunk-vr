import { icon } from './icons.js';
import { Mode, Out as O } from '../schema.js';
import { chapters, rooms, modes, count, dailySeed } from '../content.js';
import { loadSave, playURL, freeStart, preferences, updatePreferences, downloadSave } from '../engine/save.js';

const arts=[0,2,3,5,0,0,4,1,3,2,0];
const options=(list,n)=>list.map(m=>'<option value="'+m.id+'"'+(m.id===n?' selected':'')+'>'+m.name+'</option>').join('');
export function launch(dialog,mode=Mode.story,zone=0,onClose=()=>{}){
  if(!chapters[zone])zone=rooms[zone]?.parent??0;
  const opts=preferences();
  let fresh=false, state;
  dialog.setAttribute('aria-label','Choose an adventure');
  dialog.innerHTML='<div class="dispatch"><div class="mode-picker"><h2>Choose a mode</h2>'+
    '<select aria-label="Game mode" id="mode-choice">'+options(modes,mode)+'</select>'+
    '<div class="modes">'+modes.map(m=>'<button data-choice="'+m.id+'">'+icon(m.icon,20)+'<span>'+m.name+'</span>'+icon('right',16)+'</button>').join('')+
    '</div></div><div class="brief"><button class="round dismiss" aria-label="Close">'+icon('close')+'</button>'+
    '<div class="brief-copy" aria-live="polite"></div></div></div>';
  const $=s=>dialog.querySelector(s),copy=$('.brief-copy');
  const view=()=>{
    const m=modes[mode], saved=!fresh&&state;
    const here=saved?state.words[O.zone]:mode===Mode.daily?dailySeed()%chapters.length:zone;
    const art=rooms[saved||freeStart(mode)||mode===Mode.daily?here:arts[mode]].art;
    $('.brief').style.backgroundImage='url('+new URL('../art/'+art+'.webp',import.meta.url)+')';
    $('#mode-choice').value=String(mode);
    for(const b of dialog.querySelectorAll('[data-choice]'))b.setAttribute('aria-pressed',String(+b.dataset.choice===mode));
    const track=saved?'<span class="saved-place">'+icon('save',16)+rooms[here].name+' &nbsp;·&nbsp; '+Math.floor(state.words[O.timer]/60)+' min'+
      ([Mode.story,Mode.coop,Mode.puzzle].includes(mode)?' &nbsp;·&nbsp; '+count(state.words[O.cores])+' of '+chapters.length+' parts':'')+'</span>':
      freeStart(mode)?'<label class="arrival">Start in <select id="zone-choice">'+options(chapters,zone)+'</select></label>':'';
    copy.innerHTML='<div class="small-label">'+icon(m.icon,18)+m.name+'</div><h3>'+m.goal+'</h3><p>'+m.description+'</p>'+track+
      '<div class="play-settings"><label><input type="checkbox" id="hide-spiders" '+(opts.spiders?'':'checked')+'><span>Hide spiders</span></label>'+
      '<label><input type="checkbox" id="start-sound" '+(opts.sound?'checked':'')+'><span>Sound</span></label></div>'+
      (fresh?'<p class="replace-warning">Starting over replaces the save for this mode. <button id="backup">Keep a copy</button></p>':'')+
      '<div class="actions"><button class="button primary" id="begin">'+icon('play',19)+(saved?'Continue':fresh?'Start over':'Start adventure')+'</button>'+
      (state?'<button class="text-button" id="reset-slot">'+(fresh?'Cancel':'New game')+'</button>':'')+'</div>';
    if($('#zone-choice'))$('#zone-choice').onchange=e=>{
      zone=+e.target.value;
      $('.brief').style.backgroundImage='url('+new URL('../art/'+chapters[zone].art+'.webp',import.meta.url)+')';
    };
    $('#hide-spiders').onchange=e=>{opts.spiders=!e.target.checked;updatePreferences(opts)};
    $('#start-sound').onchange=e=>{opts.sound=e.target.checked;updatePreferences(opts)};
    if(state)$('#reset-slot').onclick=()=>{fresh=!fresh;view();$('#reset-slot').focus()};
    if(fresh)$('#backup').onclick=()=>downloadSave(state.words);
    $('#begin').onclick=()=>{
      location.href=playURL(mode,zone,fresh);
    };
  };
  function choose(id){
    mode=id;fresh=false;state=loadSave(mode);view();
  }
  $('.modes').onclick=e=>{
    const b=e.target.closest('[data-choice]');
    if(b){zone=0;choose(+b.dataset.choice)}
  };
  $('#mode-choice').onchange=e=>{zone=0;choose(+e.target.value)};
  $('.dismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onclose=()=>{dialog.replaceChildren();onClose()};
  choose(mode);
  dialog.showModal();
  $('#begin').focus({preventScroll:true});
}
