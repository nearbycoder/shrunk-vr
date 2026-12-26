import { Out as O, Msg, Species } from '../schema.js';
import { shortcut } from '../ui/guide.js';

// Offsets and lengths in decoded seconds. Each take has its own quiet
// handles, with a further 120 ms of silence between neighbouring takes.
export const lines={
  hello:    {at:  .12,length:2.58,text:'Pip here. Our lens is across the river.'},
  ferry:    {at: 2.82,length:2.40,text:'That’s it! The leaf ferry’s ready.'},
  climb:    {at: 5.34,length:2.61,text:'Easy now. One hand at a time.'},
  delivery: {at: 8.07,length:2.83,text:'Special delivery! Signed for and stamped.'},
  letter:   {at:11.02,length:2.91,text:'A letter! Check your journal for a new shortcut.'},
  lens:     {at:14.05,length:2.99,text:'The Sun lens! Nice and snug in your pack.'},
  pipkin:   {at:17.16,length:2.50,text:'Pipkin likes you! Mind those wings.'}
};
export const foley={
  ratchet:{at: .12,length: .75},
  latch:  {at: .99,length: .74},
  leaf:   {at:1.85,length:2.00},
  brush:  {at:3.97,length:1.12},
  stamp:  {at:5.21,length: .70}
};

// Match confirmed outcomes from the simulation. Turning the wheel is
// distinct from keeping the water on the paddle long enough to power it.
export function postCue(sim){
  const b=sim.state,m=b[O.notice];
  if(m===Msg.give)return {effect:'stamp',line:'delivery'};
  if(m===Msg.secret&&sim.room.side)return {effect:'stamp',line:shortcut(b,sim.room)?'letter':null};
  if(b[O.zone]!==0)return;
  if(m===Msg.move)return {effect:'ratchet'};
  // A co-op progress sync also sends "fixed", even for a distant letter.
  if(m===Msg.fixed&&b[O.qty]===1)return {effect:'latch',line:'ferry'};
  if(m===Msg.riding&&b[O.arg]===20)return {effect:b[O.moving]<=.35?'brush':'leaf'};
  if(m===Msg.core)return {line:'lens'};
  if(m===Msg.bond&&b[O.arg]===Species.ladybug&&b[O.companion]===Species.ladybug)return {line:'pipkin'};
}
