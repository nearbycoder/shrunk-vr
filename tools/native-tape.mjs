import { readFileSync, writeFileSync } from 'node:fs';
import { Simulation } from '../dist/site/engine/simulation.js';
import { flatView } from '../dist/site/engine/view.js';
import { Player } from '../tests/player.mjs';
import * as A from '../dist/site/bxr/abi.js';
import { Act, Mode, ModeFlag, Kind as K, Out as O, Layout, Size } from '../dist/site/schema.js';

const initial=2166136261;
function mix(h,words){
  const u=new Uint32Array(words.buffer,words.byteOffset,words.length);
  for(let i=0;i<u.length;i++)h=Math.imul(h^u[i],16777619);
  return h>>>0;
}
const packed=(...numbers)=>Buffer.from(new Uint32Array(numbers).buffer);

// Play into a real WebAssembly instance, then write just its inputs to disk.
// Expected outputs stay in the calling process. The Android device doesn't
// receive any of them until the results have already been compared.
export async function record(file){
  const tape=[],expected=[],module=await WebAssembly.compile(readFileSync('dist/shrunk.wasm'));
  const sim=await Simulation.create(module),{x}=sim;
  const player=new Player(sim,60);
  let state=initial,frames=0,ticks=0,commands=0;
  function put(code,input){
    const values=new Float32Array(input);
    tape.push(packed(code,values.length),Buffer.from(values.buffer));
  }
  function stereo(){
    const b=sim.state,inp=x.input;
    const yaw=sim.yaw,pitch=sim.pitch,scale=b[O.factor];
    flatView(inp,b[O.x],b[O.y]+1.6*scale,b[O.z],yaw,pitch,1.02,90,scale);
    const at=A.IN_VIEWS;
    inp.copyWithin(at+A.VIEW_STRIDE,at,at+A.VIEW_STRIDE);
    inp[at+12]+=.032*scale;inp[at+A.VIEW_STRIDE+12]-=.032*scale;
    inp[A.IN_TIME]=b[O.timer];inp[A.IN_DT]=1/60;
    inp[A.IN_VIEW_COUNT]=2;inp[A.IN_MODE]=A.MODE_VR;inp[A.IN_REFRESH_HZ]=90;
    inp[A.IN_DEVICE]=frames%2?A.DEVICE_ANDROID_XR:A.DEVICE_QUEST;
    put(8,inp);x.frame();sim.refresh();
    let hash=mix(initial,x.out);
    hash=mix(hash,x.inst.subarray(0,x.out[A.OUT_INSTANCES]*A.INSTANCE_STRIDE));
    hash=mix(hash,x.draws.subarray(0,x.out[A.OUT_DRAWS]*A.DRAW_STRIDE));
    hash=mix(hash,x.env);
    hash=mix(hash,x.input.subarray(at,at+2*A.VIEW_STRIDE));
    expected.push([++frames,state,x.out[A.OUT_INSTANCES],x.out[A.OUT_TRIANGLES],hash].join(' '));
  }
  const send=sim.send.bind(sim);
  sim.send=(code,data)=>{
    put(code,data);send(code,data);commands++;
    state=mix(state,sim.state);
    if(code===5&&++ticks%16===0)stereo();
  };
  await sim.start(Mode.story);
  player.wait(.08);
  for(let zone=0;zone<6;zone++){
    player.solve().recover();
    stereo();
    if(zone<5)await player.portal();
  }
  player.walk(0,-13.6).use(player.find(K.finish)).action(Act.end,ModeFlag.restore);
  stereo();
  await sim.start(Mode.relax,41,null,6);
  for(let zone=6;zone<12;zone++){
    if(zone>6)await sim.load(zone);
    player.wait(.1);
    if(zone===7){
      for(let i=0;i<3;i++){
        const mirror=player.find(K.control,i);
        player.walk(mirror.pos[0],mirror.pos[2]+2.36).use(mirror,i+1).wait(.905);
      }
    }else if(zone===11){
      for(const size of [Size.micro,Size.toy,Size.insect,Size.ant])player.action(Act.shift,size).wait(.39);
    }else player.walk(0,14.4).wait(.73);
    stereo();
  }
  let hash=initial;
  x.sync({
    setMesh(id,vertices,indices){hash=mix(mix(hash,vertices),indices)},
    setMaterials(table,count){hash=mix(hash,table.subarray(0,count*A.MATERIAL_STRIDE))}
  });
  expected.push(['assets',x.out[A.OUT_MESH_COUNT],x.out[A.OUT_MATERIAL_COUNT],hash].join(' '));
  tape.push(packed(0,frames));
  writeFileSync(file,Buffer.concat(tape));sim.free();
  return {expected,frames,ticks,commands,words:Layout.words};
}
