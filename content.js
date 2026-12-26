import { hidden } from './hidden.js';
import { Mode, Species, Gear, Build, Item, Size, Kind, Out as O } from './schema.js';

export const title='Shrunk';
export const repo='https://github.com/nearbycoder/shrunk-vr';
export const sizes=[
  ['Microscopic','1.3 mm','Slip through cracks, filament tunnels and keyholes.'],
  ['Ant','6 mm','Small enough for a leaf. Strong enough to carry a marble.'],
  ['Insect','13 mm','Wade through the current and climb higher ledges.'],
  ['Toy','34 mm','Tip counterweights and step over drops of water.'],
  ['Human','1.60 m','Look down at an entire neighbourhood in the palm of your hand.']
].map(([name,height,description],id)=>({id,name,height,description}));
export const items=['Paper clip','Toothpick','Rubber band','String','Button','Foil','Bottle cap','Fabric','Pencil shaving','Plastic','Leaf','Seed','Microchip'];
export const modes=[
  ['Story','Follow the signal','Recover six parts of the Parallax Engine. Decide who gets to grow back.','book'],
  ['Survival','One night outside','Live through 180 seconds of hunger and prowlers. Finish under a shelter.','tent'],
  ['Creative','Make it yours','Every material, tool and size is yours. Build anywhere.','hammer'],
  ['Puzzle adventure','Six contraptions','Solve each machine by hand. Find its missing part to move on.','puzzle'],
  ['Backyard expedition','Buried riches','Search a new patch of grass for three lost caches. A fresh seed changes the terrain.','map'],
  ['Insect safari','The field album','Photograph every species in the house. The wildlife is calm.','camera'],
  ['Miniature engineering','A town from scraps','Build five different structures. Pair beacons to link your settlements.','gear'],
  ['Escape challenge','Four minutes left','Reach the part in your chosen room before the alarm goes off.','clock'],
  ['Relaxation','A quiet afternoon','Visit any room, ride a beetle or find all the field notes. No damage or hunger.','sun'],
  ['Cooperative adventure','A second signal','Connect two browsers. Share the repairs, discoveries and return journey.','people'],
  ['Daily challenge','A new brief every day','Find supplies, craft something and get today’s machine running.','star']
].map(([name,goal,description,icon],id)=>({id,name,goal,description,icon}));
export const gear=[
  ['Clip grapple','Catch a brass ring, swing and release. A longer line with each upgrade.', {clip:1,string:1}],
  ['Paper glider','Hold jump while falling to trade height for distance.', {wood:1,cloth:1,clip:1}],
  ['Leaf raft','Float across moving water or take an unpowered ferry.',{leaf:2,string:1}],
  ['Climbing claws','Move into a wall and hold jump, or pull down with a tracked hand.',{clip:2,band:1}],
  ['Firefly lamp','Light dark tunnels and lure moths. Upgrades extend the beam.',{chip:1,foil:1,plastic:1}],
  ['Seed scoop','Gather an extra piece from every source. Upgrade twice to collect three extra pieces.',{cap:1,wood:1}],
  ['Spring boots','Rubber-band springs turn a hop into a vault.',{band:2,button:1,clip:1}],
  ['Cap rover','Toggle a fast, wind-up vehicle from the equipment tray.',{cap:2,chip:1,band:1},1],
  ['Foil shell','Cushion falls, impacts and bites.',{foil:2,cloth:1}],
  ['Scout drone','Track the nearest supply or hidden note. Choose a material to find it.',{chip:2,plastic:2,foil:1},1],
  ['Scale dial','Unlock insect and microscopic scales early. Upgrade for toy scale.',{chip:2,button:1,foil:1}],
  ['Salvage magnet','Hold the pull control to attract nearby loose metal.',{chip:1,clip:2,string:1},1],
  ['Cargo pouch','Carry sixteen extra pieces of every material per rank.',{cloth:2,string:1}],
  ['Macro lens','Photograph distant wildlife at longer range with each upgrade.',{plastic:1,foil:1,cap:1}]
].map(([name,description,cost,rank=0],id)=>({id,name,description,cost,rank,effect:id,max:[Gear.raft,Gear.rover,Gear.glider,Gear.claws,Gear.drone].includes(id)?1:id===Gear.dial?2:3}));
export const structures=[
  ['Pencil bridge','A twelve-unit span of sharpened pencils, toothpicks and twine.',{toothpick:2,string:1,wood:1}],
  ['Leaf shelter','Rest inside to replenish health and make a checkpoint.',{leaf:2,toothpick:2,cloth:1}],
  ['Lookout','Go up to an observation deck five units above the ground.',{toothpick:3,cap:1,string:1}],
  ['Workbench','Upgrade tools nearby. Additional ranks cost more materials.',{wood:2,clip:1,cap:1}],
  ['Signal beacon','Link two or more beacons, even across different rooms.',{chip:1,foil:1,button:1}],
  ['Climbing ramp','Build a sloping path. Stack ramps to climb mountains.',{toothpick:2,wood:2}],
  ['Band launcher','Stand nearby and activate the spring for a high jump.',{band:2,clip:1,button:1}],
  ['Monorail','Ride along a fifteen-unit overhead rail in either direction.',{clip:2,string:2,toothpick:1}],
  ['Pinwheel','Harvest a charged chip every eighteen seconds.',{plastic:1,band:1,leaf:1}],
  ['Night light','Place a glowing marker along a path. Switch your lamp here.',{foil:1,chip:1}],
  ['Transit arch','Walk up and use the arch to jump to its partner.',{plastic:2,button:2,chip:2}]
].map(([name,description,cost],id)=>({id,name,description,cost,rank:0,effect:id,build:true}));

// Each number is a stable save ID. The order of rooms is the main campaign route.
// More rooms may reuse the same generator and mechanism with a different layout.
export const chapters=[
  {id:0,name:'The Backyard',place:'Dewdrop Wilds',art:'meadow',core:'Sun lens',accent:'#d9ed75',puzzle:'Aim the sprinkler',
    intro:'I was testing the garden camera when the Parallax Engine flashed red. Now a daisy blots out the sun. A voice is coming from my pack.',
    radio:'Pip here, your workbench timer. Follow the signal to the sprinkler. Our lens is across the river.',
    hint:'Turn the red sprinkler twice until the stream hits the yellow paddle. Ride the leaf across, or craft a raft from two leaves and string.',
    solved:'Board the leaf at the water’s edge. Find the glowing lens on the opposite bank.',
    story:'The lens still holds a picture. A row of tiny lit windows, right inside the wall. Someone was looking back through the machine.',
    friend:'Clover',favor:'Two seeds for the nursery',note:'The first village',secret:'Our houses are made of acorn cups. We learned the big people’s names from the letters on their lost mail.',
    load:()=>import('./levels/yard.js')},
  {id:1,name:'The Kitchen',place:'Porcelain Falls',art:'falls',core:'Flow cell',accent:'#77ede5',puzzle:'Drain the sink',
    intro:'The kitchen tap has become a waterfall. Behind the soap bottle a tiny pipe crew is trying to stop a flood.',
    radio:'That burst pipe fed the machine’s coolant loop. Match the three red elbows to the yellow arrows before the cell washes down the drain.',
    hint:'Turn the left pipe once, the middle twice and the right three times from their starting positions. Or grow to insect size and wade.',
    solved:'The basin has drained. Cross to the cold blue shelves for the flow cell.',
    story:'The pressure log is stamped with a paw print. Biscuit the kitten stepped on a switch, but somebody had already reversed the pipes.',
    friend:'Marlo',favor:'A foil patch for a leaky pipe',note:'The soup spoon',secret:'To us the soup spoon was an observatory. In its silver bowl the entire kitchen hung upside down.',
    load:()=>import('./levels/kitchen.js')},
  {id:2,name:'The Living Room',place:'Corduroy Peaks',art:'heights',core:'Balance wheel',accent:'#ffbf73',puzzle:'Tip the pencil',
    intro:'Between two mountains of upholstery, Biscuit keeps watch over the lost things. The power is out on the cushion lift.',
    radio:'You can lift a whole battery with a pencil. Engage the red catch, then carry the steel ball to the striped pressure cup.',
    hint:'Flip the catch and drop the marble over the striped cup. Look down to place it. Your weight at toy size can tip the lever too. A hooked ring leads up the sofa.',
    solved:'The fan is running. Ride the button lift, or step into the fan current.',
    story:'The wheel spins backwards. Someone built a second, smaller engine from spare parts, hidden between the joists.',
    friend:'Hem',favor:'Two threads for the footbridge',note:'A purring mountain',secret:'Biscuit sleeps on our cable car at three. We let her. The hum makes the thread stronger.',
    load:()=>import('./levels/lounge.js')},
  {id:3,name:'The Bedroom',place:'Pillow Junction',art:'junction',core:'Timing key',accent:'#f9cc8a',puzzle:'Start the toy train',
    intro:'A tin railway circles an island of pillows. Its conductor has a marble for an engine and a line of dominoes for a fuse.',
    radio:'Set both rail switches, then press the red plunger. Watch the path the marble takes.',
    hint:'Set the left switch to 1 and the right to 2. Fire the middle plunger. You can also pick up the marble and throw it at the first domino.',
    solved:'The dominoes have started the train. Climb aboard at the red locomotive.',
    story:'The timing key contains a delayed message from Nix, the engineer nobody has seen for years. “Please leave our door open.”',
    friend:'Purl',favor:'A button for the station clock',note:'Tickets, please',secret:'We punch train tickets with the tip of a needle. Nobody has ever reached the end of the line.',
    load:()=>import('./levels/bedroom.js')},
  {id:4,name:'Inside the Walls',place:'The Copper Borough',art:'borough',core:'Prism relay',accent:'#79d7ee',puzzle:'Connect the circuit',
    intro:'Beneath the wallpaper is an entire town. Lamps hang from copper wire. A moth follows my headlight along the old service tunnel.',
    radio:'Nix diverted the power to keep the borough warm. Bridge the three contacts without disconnecting their lights.',
    hint:'Rotate the three contacts to 2, 1, 2 from left to right. Or shrink to microscopic size and shine a lamp on the receiver behind the slit.',
    solved:'Both circuits have power. Take the relay through the open fan gate.',
    story:'Nix has lived here by choice. Her town borrowed the engine’s spare power. When Biscuit hit the timer the failsafe shrank me instead of the room.',
    friend:'Volt',favor:'A chip for the nursery lights',note:'The night shift',secret:'We thought the scratching in the walls was a giant. It was a pencil writing a shopping list.',
    load:()=>import('./levels/walls.js')},
  {id:5,name:'The Garage',place:'Parallax Works',art:'works',core:'Return coil',accent:'#ff9874',puzzle:'Guide the magnet',
    intro:'Home at last. The engine is still running. A tiny brass intercom on the workbench crackles to life.',
    radio:'This is Nix. Use the overhead magnet to seat the steel ball in the return socket. Please remember who lives on the other side.',
    hint:'Switch the magnet on. Set the horizontal dial to 2 and the depth dial to 1. Wait for the steel ball to settle over the cup, then cut power. Or carry it yourself.',
    solved:'Take the last coil from the workbench, then use the red Parallax Engine.',
    story:'The coil snaps into place. Six little windows light up in my pack. The engine can send me home, or I can use its power to keep a doorway between the two worlds.',
    friend:'Nix',favor:'One clip for the intercom',note:'A door, twice',secret:'A door can be a wall when you only see it from one side. I built the dial so we could see both. — Nix',
    load:()=>import('./levels/garage.js')}
];
export const rooms=[...chapters,...hidden];
export const endings=[
  ['Back to the big world','You open your eyes beside the workbench. A tiny red light blinks six times from a crack in the skirting board. You blink back.'],
  ['Citizen of the borough','You give Nix the coil. When the sun goes down, every window in the Copper Borough shines. A door the size of a seed has your name on it.'],
  ['A door both ways','The field notes show you how to split the beam. The borough keeps its light and your dial keeps its charge. For the first time, both sides of the wall have visitors.']
];

export const species=[
  ['Ladybug','Pipkin','Befriend with a seed. Her wing covers unfold for a ride over water.','#fc5542'],
  ['Ant','Courier ant','Follows a winding scent trail, steering around its neighbours.','#c06949'],
  ['Spider','Silk keeper','Guards a small patch of web and returns home after a chase.','#9563c6'],
  ['Beetle','Copperback','A slow walker with a remarkably quick pair of flight wings.','#29afae'],
  ['Butterfly','Sun sail','Follows the flowers, moving away when approached.','#ffa43e'],
  ['Bee','Pollen pilot','Circles a feeding point and guards the nearest blossom.','#ffc94b'],
  ['Caterpillar','Inchworm','Moves in waves along the sheltered side of a leaf.','#9bd342'],
  ['Grasshopper','Springheel','Stores its strength underground between long, bounding jumps.','#91c951'],
  ['Dragonfly','Glass dart','Skims the water with two pairs of wings. One of the fastest rides.','#61dce8'],
  ['Snail','Whorl','Follows a damp trail at the slowest pace in the garden.','#e0964b'],
  ['Moth','Lamplighter','Sleeps by day and circles a working lamp after dark.','#f6dfae'],
  ['Mouse','Thimble','A nocturnal scavenger that patrols the floorboards.','#bbb5bd'],
  ['Cat','Biscuit','Stalks moving objects, then stops to watch and listen.','#ef914b'],
  ['Dog','Gasket','His looping patrol covers much of the garage floor.','#db925a']
].map(([name,nickname,description,color],id)=>({id,name,nickname,description,color}));
export const has=(n,i)=>(n&(1<<i))!==0;
export const count=n=>{let total=0;for(;n;n&=n-1)total++;return total;};
export const dailySeed=(date=new Date())=>Math.floor(date.getTime()/86400000);
export function objective(b,nodes){
  const room=rooms[b[O.zone]], mode=b[O.mode];
  if(room.side){
    if(has(b[O.secrets],room.id)){
      const target=nodes[b[O.target]];
      return target?.kind===Kind.ride?'Ride the '+target.name.toLowerCase()+' back':'Return to '+chapters[room.parent].name;
    }
    if(has(b[O.cleared],room.id))return nodes[b[O.target]]?.kind===Kind.ride?'Ride the '+nodes[b[O.target]].name.toLowerCase():'Read “'+room.note+'”';
    const progress=b[O.progress];
    return room.puzzle+(progress?' · '+progress+' / '+(room.id===6?2:3):'');
  }
  if(mode===Mode.survival) return 'Survive until dawn inside a shelter';
  if(mode===Mode.expedition) return 'Unearth all three caches';
  if(mode===Mode.safari) return 'Photograph every species';
  if(mode===Mode.creative) return 'Build your own miniature town';
  if(mode===Mode.engineering) return 'Build five different structures';
  if(mode===Mode.daily) return b[O.gathered]<4+b[O.challenge]?'Gather '+(4+b[O.challenge])+' materials':b[O.crafted]<1?'Craft any tool or structure':room.puzzle;
  if(mode===Mode.relax) return 'Explore at your own pace';
  if(b[O.end]>=5)return 'Revisit the neighbourhood';
  if(has(b[O.cores],room.id)) return room.id===chapters.length-1?'Return to the Parallax Engine':'Travel to '+chapters[room.id+1].name;
  const target=nodes[b[O.target]];
  if(target?.kind===Kind.ride)return 'Ride the '+target.name.toLowerCase();
  if(has(b[O.cleared],room.id)||room.id===0&&target?.kind===Kind.core)return 'Recover the '+room.core.toLowerCase();
  return room.puzzle;
}
