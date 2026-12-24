// Head pointing only. No eye data or permission required. Keep a latch until
// the user looks away to avoid spending twice or skipping through the pack.
export class Dwell {
  constructor(){this.clear()}
  clear(){
    this.key='';this.direction=null;this.progress=0;this.latched=false;
    this.cooldown=.25;this.lock=null;
  }
  advance(key,dir,dt,delay=1.14){
    this.cooldown=Math.max(0,this.cooldown-dt);
    const angle=d=>d&&d[0]*dir[0]+d[1]*dir[1]+d[2]*dir[2];
    if(this.lock&&angle(this.lock)<.9993)this.lock=null;
    if(!key||this.cooldown>0||key!==this.key||angle(this.direction)<.9992){
      this.key=key;this.progress=0;this.direction=dir;
      this.latched=false;
      return false;
    }
    if(this.lock||this.latched)return false;
    this.progress=Math.min(1,this.progress+Math.min(dt,.08)/delay);
    if(this.progress<1)return false;
    this.latched=true;this.cooldown=.58;this.lock=dir;
    return true;
  }
}
