import { chapters, items, has } from '../content.js';
import { Out as O, Layout as L, Mode, Kind as K } from '../schema.js';

// Reserved compass target. Tracking and item transfers run in Blood.
export const FAVOUR=65534;
export const neighbours=[
  {
    trade:'Acorn gardener',keepsake:'Amber seed pouch',perk:'Gather an extra seed from every patch.',
    request:'See that little green speck on my sleeve? That’s an entire oak, if you give it time. The nursery lost its seed stores in the flood. Could you spare two?',
    thanks:'Plant one for shade, one for company. My seed pouch is yours now. Look in the little pockets along the seam.',
    memory:'I grew up in the pocket of a gardening coat. The first time the zip opened, I thought somebody had invented the sky.'
  },
  {
    trade:'Night cook',keepsake:'Marlo’s recipe',perk:'Each snack restores 58 hunger instead of 34.',
    request:'Those drops are landing in my stockpot. By lunchtime this soup will be an ocean. A bit of foil would seal that pipe beautifully.',
    thanks:'No more rain in the soup! Here’s my recipe. Toast your seeds over a warm light bulb until they smell like Sunday.',
    memory:'Pip used to be my kitchen timer. He learned to talk by listening to the radio. His first word was “traffic”.'
  },
  {
    trade:'Bridge weaver',keepsake:'Pleated pockets',perk:'Fit twelve more of each material in your pack.',
    request:'I ran out of thread halfway across the footbridge. I’d rather finish it before Biscuit decides the loose end is a toy. Two lengths will do.',
    thanks:'Hold still while I sew in some extra pockets. There. I gave the left one a secret fold, for things too precious to lose.',
    memory:'That purring you feel underfoot is how the whole town keeps time. Trouble is, when the cat wakes up, nobody knows when to have tea.'
  },
  {
    trade:'Stationmaster',keepsake:'Reel extension',perk:'Grapple rings from 30 mm farther away.',
    request:'Tickets ready? The hands fell off our clock on the last bend. Find me a button and I can turn it into a new clock face.',
    thanks:'Right on time. I’ve got a spare length of brake cable for you. It’ll reach the rings beyond the tracks.',
    memory:'My grandfather used to run this whole line on a single wind of the key. The secret, apparently, was never going uphill.'
  },
  {
    trade:'Borough electrician',keepsake:'Circuit comb',perk:'Recover one more chip from each pickup.',
    request:'The nursery used to have a little lamp for every star in the sky. I can get them shining again if you bring me a microchip.',
    thanks:'Did you see the windows light up? Here, this comb catches the tiny circuits that like to fall straight through your fingers.',
    memory:'Nix came down here to fix a fuse and stayed for supper. Then she stayed for winter. That was eleven winters ago.'
  },
  {
    trade:'Parallax engineer',keepsake:'Pocket workbench',perk:'Upgrade equipment wherever you are.',
    request:'I’ve been trying to reach you since the flash. My intercom needs a new aerial. A single paper clip should carry a signal all the way home.',
    thanks:'The intercom’s working. You can reach my tools from anywhere now. You’ve seen both sides of this place. I trust your decision.',
    memory:'I built the first engine so I could fit inside a watch. I wanted to know what a second looks like from the inside.'
  }
];
export function face(sender){
  const id=chapters.findIndex(r=>r.friend===sender);
  if(id>=0)return id;
  return sender==='Pip'?6:sender==='Biscuit'?8:7;
}
export function placeFace(id){
  return [id%3,Math.floor(id/3)].map(i=>(1+49*i)+'%').join(' ');
}
export function portrait(id,size=64){
  return '<span aria-hidden="true" class="portrait" style="--portrait:'+size+'px;background-position:'+placeFace(id)+'"></span>';
}
export function favour(sim){
  const b=sim.state,z=b[O.zone],r=sim.room;
  const npc=sim.level.nodes.find(n=>n.kind===K.friend);
  if(!npc)return null;
  const {amount:need,sub:item,id}=npc,qty=b[L.inventory+item];
  const done=has(b[O.errands],z),free=[Mode.creative,Mode.engineering].includes(b[O.mode]),ready=free||qty>=need;
  const details=neighbours[z]||r.neighbour;
  if(!details)return null;
  return {...details,need,item,qty,id,done,ready,free,
    label:need+' × '+items[item],action:done?'Back to the trail':ready?'Give '+need+' × '+items[item]:'Find '+items[item].toLowerCase(),
    body:done?details.thanks:details.request};
}
