import { Mode, Size, Layout as L, Out as O, VERSION } from '../schema.js';
import { chapters, rooms, modes, structures, dailySeed } from '../content.js';

const prefix='shrunk-v1.';
export const keyFor=mode=>prefix+'save.'+mode;
export const modeNames=Object.keys(Mode);
export const freeStart=mode=>[Mode.creative,Mode.safari,Mode.relax,Mode.engineering,Mode.escape].includes(mode);
export function validSave(data,mode,seed){
  if(!data||data.length!==L.saveWords||data[O.version]!==VERSION||!data.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e8))return false;
  if(!modes[mode]||data[O.mode]!==mode||!rooms[data[O.zone]])return false;
  const sane=(i,n)=>data[i]>=0&&data[i]<=n&&Number.isInteger(data[i]);
  if(!sane(O.seed,0xffffff)||!sane(O.size,Size.human)||!sane(O.end,7)||!sane(O.built,L.buildSlots))return false;
  if(mode===Mode.daily&&seed!==data[O.seed])return false;
  if(data[O.timer]<0||data[O.clock]<0||data[O.timer]>1e7||data[O.clock]>1e7)return false;
  for(const i of [O.spawnX,O.spawnY,O.spawnZ,O.x,O.y,O.z])if(Math.abs(data[i])>256)return false;
  for(let i=0;i<data[O.built];i++){
    const j=L.builds+i*L.buildStride;
    if(!rooms[data[j]]||!structures[data[j+1]])return false;
    for(let k=2;k<=4;k++)if(Math.abs(data[j+k])>256)return false;
  }
  return true;
}

// The save envelope detects truncated exports. The payload is deliberately
// readable for modders. It never includes an executable program or a URL.
function checksum(s){
  let n=2166136261;
  for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);
  return (n>>>0).toString(36);
}
export function encode(data,time=Date.now()){
  const words=Array.from(data);
  if(!validSave(words,words[O.mode],words[O.seed]))throw Error('This journey cannot be saved.');
  return JSON.stringify({game:'shrunk',time,check:checksum(JSON.stringify(words)),words});
}
export function decode(text,mode=null,today=dailySeed()){
  if(!text||typeof text!=='string'||text.length>100000)return null;
  try{
    const {game,time,check,words}=JSON.parse(text);
    if(game!=='shrunk'||!Number.isSafeInteger(time)||time>8.64e15||!Array.isArray(words)||
       !validSave(words,mode??words[O.mode],today)||check!==checksum(JSON.stringify(words)))return null;
    return {words,time};
  }catch{return null}
}
export function loadSave(mode){
  try{
    const key=keyFor(mode);
    return decode(localStorage.getItem(key),mode)??decode(localStorage.getItem(key+'.previous'),mode);
  }catch{return null}
}
export function saveToDisk(words){
  try{
    const mode=words[O.mode],key=keyFor(mode);
    const text=encode(words);
    const old=localStorage.getItem(key);
    if(old&&decode(old,mode))localStorage.setItem(key+'.previous',old);
    localStorage.setItem(key,text);
    return true;
  }catch{return false}
}
export function freshSeed(mode){
  if(mode===Mode.daily)return dailySeed();
  if(mode===Mode.expedition)return 1+Math.floor(Math.random()*0xfffffe);
  return 1;
}
export function playURL(mode,zone=0,fresh=false){
  const u=new URL('../play/',import.meta.url);
  u.searchParams.set('mode',modeNames[mode]);
  if(freeStart(mode))u.searchParams.set('zone',zone);
  if(fresh){
    // A copied URL must never silently replace someone's local save.
    const ticket=String(Math.random()).slice(2);
    try{sessionStorage.setItem(prefix+'start',ticket);u.searchParams.set('new',ticket)}catch{}
  }
  return u;
}
export function startup(url=new URL(location.href)){
  const param=url.searchParams.get('mode');
  const mode=Object.hasOwn(Mode,param)?Mode[param]:Mode.story;
  const zone=freeStart(mode)&&chapters[+url.searchParams.get('zone')]?+url.searchParams.get('zone'):0;
  let fresh=false;
  if(url.searchParams.has('new')){
    try{
      fresh=!!url.searchParams.get('new')&&url.searchParams.get('new')===sessionStorage.getItem(prefix+'start');
      sessionStorage.removeItem(prefix+'start');
    }catch{}
    url.searchParams.delete('new');
    history.replaceState(null,'',url);
  }
  const save=fresh?null:loadSave(mode)?.words;
  return {mode,zone,seed:save?.[O.seed]??freshSeed(mode),save};
}

export const defaults={
  sound:true,music:true,voice:true,effects:true,volume:75,spiders:true,assistance:false,
  guidance:true,labels:true,captions:true,showFPS:false,quality:'auto',
  reach:1.35,sensitivity:1,invert:false,fov:72,
  snap:30,locomotion:'smooth',pace:1,arms:1,height:1.6,travel:'gentle',vignette:true,
  primary:'right',dwell:false,smoothFlat:true,touch:'auto'
};
export function preferences(){
  const result={...defaults};
  try{
    const raw=JSON.parse(localStorage.getItem(prefix+'preferences')||'{}');
    // Blinking used to be the default. Walking arrived together with its speed.
    if(raw.pace===undefined)delete raw.locomotion;
    for(const [k,v] of Object.entries(defaults))if(typeof raw[k]===typeof v){
      if(typeof v==='number'&&(!Number.isFinite(raw[k])||raw[k]<0||raw[k]>180))continue;
      if(typeof v==='string'&&!/^[a-z]+$/.test(raw[k]))continue;
      result[k]=raw[k];
    }
  }catch{}
  return result;
}
export function updatePreferences(opts){
  try{localStorage.setItem(prefix+'preferences',JSON.stringify(opts))}catch{}
}
// Which moves have already been taught in the headset.
export function learned(){
  try{const raw=JSON.parse(localStorage.getItem(prefix+'lessons')||'{}');return raw&&typeof raw==='object'?raw:{}}catch{return {}}
}
export function learn(id){
  try{localStorage.setItem(prefix+'lessons',JSON.stringify({...learned(),[id]:true}))}catch{}
}
export function forget(id){
  try{const all=learned();delete all[id];localStorage.setItem(prefix+'lessons',JSON.stringify(all))}catch{}
}
export function download(blob,name){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),20000);
}
export function downloadSave(words){
  download(new Blob([encode(words)],{type:'application/json'}),'shrunk-'+modeNames[words[O.mode]]+'.json');
}

// Original field photographs stay in this browser. Keeping blobs in IndexedDB
// leaves plenty of localStorage space for saves and settings.
let album;
async function db(){
  return album??=new Promise((ok,fail)=>{
    const request=indexedDB.open('shrunk-album',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('frames');
    request.onsuccess=()=>ok(request.result);
    request.onerror=()=>fail(request.error);
  });
}
export async function photo(id,blob){
  const d=await db();
  return new Promise((ok,fail)=>{
    const tx=d.transaction('frames',blob?'readwrite':'readonly');
    const store=tx.objectStore('frames');
    const request=blob?store.put(blob,id):store.get(id);
    tx.oncomplete=()=>ok(request.result);
    tx.onabort=()=>fail(tx.error);
  });
}
