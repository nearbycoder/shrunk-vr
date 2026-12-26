// The one source for both sides of the Shrunk additions to Blood XR's ABI.
// Keep existing save offsets and content IDs stable when adding entries.
const list = s => Object.fromEntries(s.split(' ').map((k,i)=>[k,i]));
export const Mode = list('story survival creative puzzle expedition safari engineering escape relax coop daily');
export const Size = list('micro ant insect toy human');
export const Item = list('clip toothpick band string button foil cap cloth wood plastic leaf seed chip');
export const Gear = list('hook glider raft claws lamp scoop springs rover shield drone dial magnet satchel lens');
export const Build = list('bridge shelter tower bench beacon ramp launcher rail mill lamp gate');
export const Species = list('ladybug ant spider beetle butterfly bee caterpillar hopper dragonfly snail moth mouse cat dog');
export const Shape = list('box round sphere pebble rod point ring loop plane quad blade leaf cap feather tube gem cushion globe dome pinion ear reel petal jet hull berry tuft loopFar ringFar hoop phalanx palm');
export const Surface = list('clay lacquer metal glow water glass leaf grass dirt fabric timber shadow halo label panel flat tile rubber fur skybeam sparkle wing eye shell chitin monarch silkmoth tabby petal ghost enamel dew felt knit pages foliage wax mirror swirl cork face linen skin stream threshold ice moss berry planet');
export const Motion = list('still stride flap orbit float bob wheel lever spin sway gaze curl fan twist drip rain sparkle drive tail pipe blink pilot tread pinwheel signal plunger switch pendulum jet foam wave wind second paddle axle crank shutter indicator ray flare lit fitted gust');
export const Kind = list('solid resource core exit critter control anchor secret passage hazard water loose pad ride ladder friend finish checkpoint cache drop door updraft waymark moving laser wall station beam receiver scalePad');
export const Act = list('none use jump shift craft build recycle ride feed photo aimHook release teleport travel eat rest reset end store throw recall pin grow drag pull changeTime help share rideRail launch probe take stow putBack toss stroke');
export const ModeFlag = list('none intro success expired end restore stay shared');
export const Msg = list('none got need made duplicate constructed removed locked came size tight slip riding alight fed image scared found core exposed hit rescue hunger rest eat full lost ready move lever fixed dropped secret returning aim swing out blocked noAnchor pull jumper reach inspect powered route fast noSeed gear wantTool fresh bond camp shop challenge night give saved press tryAgain unlandable noRoom open book stuck scanned reel charge dropOff wire beacon zoom chat seal mirrored installed weight orbit gust carry petted tired cache');
export const Control = list('dt strafe forward yaw pitch action arg arg2 run held glide reach safe arachno comfort time eyeX eyeY eyeZ aimX aimY aimZ dirX dirY dirZ handX handY handZ grip climb quality pause xr posX posY posZ targetX targetY targetZ plan turn knob knobTo hang gripX gripY gripZ pullX pullY pullZ guided');
export const Out = list('version mode seed zone x y z yaw vx vy vz size factor hp food stamina clock timer visited cleared cores secrets seen photos tamed errands gear end day respawns crafted gathered built jumped companion riding lamp saved versionTick challenge amount goal unlocked wear spawnX spawnY spawnZ weather method checkpoint intro target near prompt notice arg qty notify nextZone nextDoor danger focus active pivotX pivotY pivotZ length ground blink fade aimPosX aimPosY aimPosZ charge distance velocity held moving targetBuild countdown route cross work strength detail job canPlace previewX previewY previewZ progress secondary palmL palmR hang');
export const Layout = {
  inventory:96, levels:112, trust:128, systems:144, savedCrops:208, builds:1232, buildSlots:128,
  buildStride:9, saveWords:2384, objects:2384, objectStride:10, objectSlots:256, words:4944,
  propStride:10, propSlots:160,
  partStride:18, nodeStride:16, configHeader:4, configStride:20, levelHeader:24, maxZones:16, cropsPerZone:64
};
export const Recipe = list('category id count amount subtype power cost');
export const VERSION = 1;
