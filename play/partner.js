import { Out as O, Layout as L, Kind as K } from '../schema.js';
import { rooms } from '../content.js';
import { icon } from '../ui/icons.js';
import { button } from './pages.js';

// The data channel speaks the same bounded numeric protocol as two tabs.
// There is no signalling service. Descriptions are exchanged by the players.
const actions=['invite','join','local','copy','reply','confirm','leave'];
const heading={
  idle:'Two explorers, one adventure',waiting:'Looking for another tab…',starting:'Opening a direct connection…',
  offer:'Send the invitation',paste:'Paste an invitation',answer:'Return this reply',connecting:'Waiting for your friend…',
  live:'Two radios connected',failed:'Connection closed'
};
const codeFor=d=>'shrunk1.'+btoa(JSON.stringify({type:d.type,sdp:d.sdp}));
export function description(text,type){
  const input=text.trim().replace(/\s+/g,'');
  if(!input.startsWith('shrunk1.')||input.length>40000)throw Error('Check the connection code.');
  let d;
  try{d=JSON.parse(atob(input.slice(8)))}catch{throw Error('Copy the entire code, including the first word.')}
  if(d?.type!==type||typeof d.sdp!=='string'||!d.sdp.startsWith('v=0')||
    !/^m=application /m.test(d.sdp)||/^m=(?!application )/m.test(d.sdp))throw Error('Expected a Shrunk '+(type==='offer'?'invitation.':'reply.'));
  return {type,sdp:d.sdp};
}
export function validPacket(packet){
  return Array.isArray(packet)&&packet.length===11&&packet.every(v=>Number.isFinite(v)&&Math.abs(v)<65536)&&
    Number.isInteger(packet[0])&&!!rooms[packet[0]]&&packet[9]>=-1&&packet[9]<3&&Number.isInteger(packet[9])&&
    packet.slice(6,9).every(v=>Number.isInteger(v)&&v>=0)&&Number.isInteger(packet[10])&&packet[10]>=0&&packet[10]<=16;
}
function ice(pc){
  if(pc.iceGatheringState==='complete')return Promise.resolve();
  return new Promise(ok=>{
    const done=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);ok()};
    const check=()=>{if(pc.iceGatheringState==='complete')done()};
    const timer=setTimeout(done,4100);
    pc.addEventListener('icegatheringstatechange',check);
  });
}
const control=(act,label,symbol,style='glass')=>button('radio-'+act,label,symbol,style);
const paste=()=>'<label>Friend’s code<textarea id="paste-code" autocorrect="off" spellcheck="false" maxlength="40000" rows="3"></textarea></label>';
const output=()=>'<label>Your code<textarea id="local-code" readonly rows="2" spellcheck="false"></textarea></label>'+control('copy','Copy code','link');

export class Partner {
  constructor(g){
    this.g=g;this.state='idle';this.stamp=0;this.guest=false;
    this.id=crypto.getRandomValues(new Uint32Array(2)).join('-');
    this.remote=null;this.version=0;
    this.arrive();
    window.addEventListener('pagehide',()=>this.clear());
  }
  get ready(){return this.state==='live'}
  arrive(){
    const b=this.g.b;
    this.values=Array.from(b.subarray(L.systems+b[O.zone]*4,L.systems+b[O.zone]*4+3));
    this.time=0;this.lastRoom=-1;
  }
  set(state,note=''){
    this.state=state;this.message=note;
    const m=this.g.menu;
    if(m?.page==='link'&&m.panel.open)m.draw(true);
    if(state==='live')this.g.hud.message('A second radio has joined you.',4);
  }
  clear(){
    this.version++;
    clearInterval(this.pulse);clearTimeout(this.timeout);
    if(this.bus)this.bus.postMessage({to:this.remote,from:this.id,cmd:'goodbye'});
    this.bus?.close();this.bus=null;
    const channel=this.channel,pc=this.pc;
    this.pc=this.channel=null;
    channel?.close();pc?.close();
    this.remote=null;this.myCode='';
    this.g.sim.send(6,[]);
    this.g.dirty=true;
  }
  end(reason=''){
    this.clear();this.set(reason?'failed':'idle',reason);
  }
  html(){
    const s=this.state;
    const note='<p>Repairs, machine parts and field notes are shared. Each explorer keeps their own tools, shelter and inventory.</p>';
    const security='<p class="security">Exchange codes only with a friend. They contain temporary connection and network information. A direct link works best on the same network. No relay server is used.</p>';
    let form='';
    if(s==='idle'||s==='failed')form='<div class="actions">'+
      control('invite','Invite friend','send','primary')+control('join','Join friend','link')+
      ('BroadcastChannel' in globalThis?control('local','Link two tabs','screen'):'')+'</div>'+security;
    else if(s==='waiting')form='<p>Open Cooperative adventure in another tab on this device. Choose Link two tabs in that field pack too. The first tab will keep the local save.</p>';
    else if(s==='offer')form='<p>Send your code to a friend. They choose Join friend and send a reply.</p>'+output()+paste()+control('confirm','Connect','link','primary');
    else if(s==='paste')form='<p>Paste the code your friend gave you.</p>'+paste()+control('reply','Create reply','send','primary')+security;
    else if(s==='answer')form='<p>Send this reply to your friend. Ask them to paste it and choose Connect.</p>'+output();
    else if(this.ready)form='<p id="signal-region">'+this.roomName()+'</p><p>'+(
      this.guest?'This is the guest tab. Export your journey before leaving to keep a separate copy.':'Your progress is saved on this device.')+'</p>';
    else form='<p>Keep this adventure open while both radios establish a connection.</p>';
    return '<div class="link-content"><div class="small-label">'+icon('radio',18)+'Cooperative adventure</div><h2>'+heading[s]+'</h2>'+
      note+(this.message?'<p id="connection-reason"></p>':'')+form+
      (!['idle','failed'].includes(s)?control('leave',this.ready?'Disconnect':'Cancel','close'):'')+'</div>';
  }
  roomName(){
    return this.lastRoom<0?'Listening…':'Your partner is in '+rooms[this.lastRoom].place+'.';
  }
  bind(m){
    const local=m.panel.querySelector('#local-code');
    if(local)local.value=this.myCode||'';
    const reason=m.panel.querySelector('#connection-reason');
    if(reason)reason.textContent=this.message;
    for(const act of actions){
      const btn=m.panel.querySelector('[data-cmd="radio-'+act+'"]');
      if(btn)btn.onclick=async e=>{
        e.preventDefault();e.stopPropagation();
        try{
          if(act==='local')this.nearby();
          if(act==='invite')await this.direct();
          if(act==='join')this.set('paste');
          if(act==='copy'){
            try{await navigator.clipboard.writeText(local.value);m.note('Copied')}
            catch{local.focus();local.select();m.note('Select Copy to share this code')}
          }
          if(act==='reply')await this.direct(description(m.panel.querySelector('#paste-code').value,'offer'));
          if(act==='confirm'){
            const pc=this.pc,input=description(m.panel.querySelector('#paste-code').value,'answer');
            await pc.setRemoteDescription(input);
            if(!this.ready)this.set('connecting');
          }
          if(act==='leave')this.end();
        }catch(e){
          if(e.name==='Error'&&['paste','offer'].includes(this.state))m.note(e.message);
          else this.end('Could not connect. Check both codes or use two local tabs.');
        }
      };
    }
  }
  nearby(){
    this.clear();this.set('waiting');
    this.bus=new BroadcastChannel('shrunk.local-party.1');
    this.since=Date.now();
    const post=(cmd,to=this.remote)=>this.bus?.postMessage({cmd,from:this.id,to,since:this.since});
    this.bus.onmessage=e=>{
      const d=e.data;
      if(!d||d.from===this.id||typeof d.from!=='string'||d.to&&d.to!==this.id)return;
      if(this.remote&&this.remote!==d.from)return;
      if(d.cmd==='hello'&&!this.ready){post('ack',d.from);return}
      if(d.cmd==='ack'||d.cmd==='accept'){
        if(this.ready)return;
        this.remote=d.from;
        this.guest=d.since<this.since||d.since===this.since&&d.from<this.id;
        if(d.cmd==='ack')post('accept');
        this.host=!this.guest;
        this.connected();
      }
      if(d.from!==this.remote)return;
      if(d.cmd==='frame')this.receive(d.data);
      if(d.cmd==='goodbye')this.end('Your friend left the adventure.');
    };
    post('hello');
    this.pulse=setInterval(()=>{if(!this.ready)post('hello')},1000);
  }
  async direct(offer){
    this.clear();this.guest=false;this.set('starting');
    if(!window.RTCPeerConnection){this.end('Direct connections are unavailable in this browser.');return}
    this.host=!offer;
    const pc=this.pc=new RTCPeerConnection({iceServers:[]});
    const version=this.version;
    pc.onconnectionstatechange=()=>{
      if(this.pc===pc&&['closed','failed'].includes(pc.connectionState))this.end('Could not reach the other device. Try the same local network.');
    };
    if(offer){
      pc.ondatachannel=e=>{if(this.pc===pc&&!this.channel)this.attach(e.channel)};
      await pc.setRemoteDescription(offer);
      await pc.setLocalDescription(await pc.createAnswer());
    }else{
      this.attach(pc.createDataChannel('shrunk-coop-1',{ordered:true}));
      await pc.setLocalDescription(await pc.createOffer());
    }
    await ice(pc);
    if(version!==this.version||this.ready)return;
    this.myCode=codeFor(pc.localDescription);
    this.set(offer?'answer':'offer');
  }
  attach(channel){
    if(channel.label!=='shrunk-coop-1'){channel.close();return}
    this.channel=channel;
    channel.onopen=()=>{if(this.channel===channel)this.connected()};
    channel.onclose=()=>{if(this.channel===channel)this.end('The other radio disconnected.')};
    channel.onmessage=e=>{
      if(typeof e.data!=='string'||e.data.length>512)return;
      try{this.receive(JSON.parse(e.data))}catch{}
    };
  }
  connected(){
    clearInterval(this.pulse);
    this.arrive();this.set('live');this.stamp=performance.now();
    this.pulse=setInterval(()=>{
      if(performance.now()-this.stamp>65000){this.end('The other radio stopped responding.');return}
      this.send();
    },2200);
    this.send();
  }
  send(channel=-1){
    if(!this.ready||this.g.busy)return;
    const b=this.g.b;
    const packet=[b[O.zone],b[O.x],b[O.y],b[O.z],b[O.yaw],b[O.factor],
      b[O.cleared],b[O.cores],b[O.secrets],channel,channel<0?0:b[L.systems+b[O.zone]*4+channel]];
    if(this.bus)this.bus.postMessage({cmd:'frame',from:this.id,to:this.remote,data:packet});
    if(this.channel?.readyState==='open'&&this.channel.bufferedAmount<8192)this.channel.send(JSON.stringify(packet));
  }
  receive(data){
    if(!this.ready||!validPacket(data)||this.g.busy)return;
    this.stamp=performance.now();
    const {sim}=this.g;
    const roomChanged=this.lastRoom!==data[0];
    this.lastRoom=data[0];
    const same=data[0]===sim.state[O.zone];
    sim.send(6,data);
    this.g.observe();
    if(data[9]!==-1&&same){
      this.values[data[9]]=sim.state[L.systems+data[0]*4+data[9]];
      if(this.host)this.send(data[9]);
    }
    if(roomChanged){
      const status=document.getElementById('signal-region');
      if(status)status.textContent=this.roomName();
      if(same){
        // Only the host resends ordinary switches. A completed fixture on
        // either radio is permanent, so both sides offer their catches.
        const room=data[0],latches=[6,8,10,11].includes(room);
        const repaired=Boolean(sim.state[O.cleared]&(1<<room));
        for(let i=0;i<3;i++)if(this.host||repaired||(latches&&this.values[i]>0))this.send(i);
      }
    }
  }
  sync(){
    if(!this.ready)return;
    const b=this.g.b;
    for(let i=0;i<3;i++){
      const val=b[L.systems+b[O.zone]*4+i];
      if(this.values[i]!==val){this.values[i]=val;this.send(i)}
    }
  }
  step(dt){
    if(!this.ready)return;
    this.time+=dt;
    if(this.time>=.071){this.time=0;this.sync();this.send()}
  }
}
