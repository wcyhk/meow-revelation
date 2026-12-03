import {t as textForLocale} from './locale.mjs';
import {skillSigil} from './skill-sigils.mjs?v=weapon-audit-1';
import {isTouchFlick} from './touch-settings.mjs?v=mobile-combat-ui-1';

const moveThreshold=11;
const moveRadius=38;
const holdDelay=300;
const iconRadius=34;

export class TouchCombat {
  constructor(world,running,enqueue,flickSensitivity=()=>0) {
    this.world=world;
    this.running=running;
    this.enqueue=enqueue;
    this.flickSensitivity=flickSensitivity;
    this.stick=document.getElementById('stick');
    this.prompt=document.getElementById('touch-cast');
    this.caption=this.prompt.querySelector('b');
    this.x=this.z=0;
    this.gesture=null;
    this.attackTaps=new Map();
    this.timer=0;

    world.addEventListener('pointerdown',event=>this.begin(event));
    world.addEventListener('pointermove',event=>this.move(event));
    world.addEventListener('pointerup',event=>this.end(event));
    for(const type of ['pointercancel','lostpointercapture']) {
      world.addEventListener(type,event=>{
        if(this.gesture?.id===event.pointerId){
          if(this.strikeHeld)this.enqueue('cancel-strike');
          this.clearGesture();
        }
        this.attackTaps.delete(event.pointerId);
      });
    }
  }

  begin(event) {
    if(event.pointerType!=='touch'||!this.running()) return;
    if(this.gesture) {
      const gesture=this.gesture;
      // A second finger can land before the first crosses the movement threshold.
      if(gesture.id!==event.pointerId&&(gesture.mode==='move'||gesture.mode==='press'&&!gesture.edge)) {
        event.preventDefault();
        const {pointerId,clientX:x,clientY:y,timeStamp:start}=event;
        this.attackTaps.set(pointerId,{x,y,start,drift:0,gesture});
        this.world.setPointerCapture(pointerId);
      }
      return;
    }
    event.preventDefault();
    const {pointerId:id,clientX:x,clientY:y,timeStamp:start}=event;
    const bounds=this.world.getBoundingClientRect();
    const edge=x-bounds.left<13?1:bounds.right-x<13?-1:0;
    this.gesture={id,x,y,start,mode:'press',drift:0,edge};
    this.world.setPointerCapture(id);
    this.stick.style.left=x+'px';
    this.stick.style.top=y+'px';
    this.stick.dataset.mode='press';
    this.stick.hidden=false;
    const above=y-bounds.top>=98;
    const tx=Math.max(bounds.left+37,Math.min(bounds.right-37,x));
    const ty=y+(above?-68:68);
    Object.assign(this.gesture,{tx,ty,above,selected:false});
    this.prompt.style.left=tx+'px';
    this.prompt.style.top=ty+'px';
    if(!edge)this.timer=setTimeout(()=>this.arm(),holdDelay);
  }

  arm() {
    if(!this.running()||this.gesture?.mode!=='press') return;
    this.gesture.mode='skill';
    this.stick.dataset.mode='skill';
    this.prompt.dataset.selected='false';
    this.caption.textContent=textForLocale(this.gesture.above?'向上拖到紋章':'向下拖到紋章');
    this.prompt.hidden=false;
  }

  setWeapon(weapon) {
    const icon=skillSigil(weapon.id);
    document.getElementById('hud').style.setProperty('--skill-icon',icon.url);
    document.getElementById('hud').style.setProperty('--skill-color',weapon.ink);
  }

  get preview() {
    if(this.gesture?.mode!=='skill') return 0;
    return this.gesture.selected?2:1;
  }

  get strikeHeld(){
    const g=this.gesture;
    return g?.mode==='skill'&&g.drift<moveThreshold;
  }

  skillSelected(g,event) {
    return Math.hypot(event.clientX-g.tx,event.clientY-g.ty)<=iconRadius;
  }

  move(event) {
    const tap=this.attackTaps.get(event.pointerId);
    if(tap){
      event.preventDefault();
      tap.drift=Math.max(tap.drift,Math.hypot(event.clientX-tap.x,event.clientY-tap.y));
      return;
    }
    const g=this.gesture;
    if(g?.id!==event.pointerId) return;
    event.preventDefault();
    const dx=event.clientX-g.x,dy=event.clientY-g.y;
    const distance=Math.hypot(dx,dy);
    const elapsed=event.timeStamp-g.start;
    if(g.edge){
      if(dx*g.edge<18)return;
      g.edge=0;g.mode='move';this.stick.dataset.mode='move';
    }
    if(g.mode==='press'&&elapsed>=holdDelay) this.arm();
    if(g.mode==='skill'&&elapsed<holdDelay) {
      if(this.strikeHeld)this.enqueue('cancel-strike');
      g.mode='press';
      this.stick.dataset.mode='press';
      this.prompt.hidden=true;
      this.timer=setTimeout(()=>this.arm(),holdDelay-elapsed);
    }
    if(this.strikeHeld&&distance>=moveThreshold)this.enqueue('cancel-strike');
    g.drift=Math.max(g.drift,distance);
    if(g.mode==='press'&&distance>=moveThreshold) {
      clearTimeout(this.timer);
      g.mode='move';
      this.stick.dataset.mode='move';
    }
    const scale=Math.max(moveRadius,distance);
    this.stick.style.setProperty('--joy-x',dx/scale*25+'px');
    this.stick.style.setProperty('--joy-y',dy/scale*25+'px');
    if(g.mode==='move') {
      const strength=Math.max(0,Math.min(1,(distance-6)/(moveRadius-6)));
      this.x=distance?dx/distance*strength:0;
      this.z=distance?dy/distance*strength:0;
    } else if(g.mode==='skill') {
      const selected=this.skillSelected(g,event);
      g.selected=selected;
      this.prompt.dataset.selected=String(selected);
      this.caption.textContent=textForLocale(selected?'放手施放':g.above?'向上拖到紋章':'向下拖到紋章');
    }
  }

  end(event) {
    const tap=this.attackTaps.get(event.pointerId);
    if(tap){
      event.preventDefault();
      this.attackTaps.delete(event.pointerId);
      const distance=Math.hypot(event.clientX-tap.x,event.clientY-tap.y);
      if(this.running()&&tap.gesture.mode==='move'&&event.timeStamp-tap.start<holdDelay&&Math.max(tap.drift,distance)<moveThreshold)
        this.enqueue('strike');
      return;
    }
    const g=this.gesture;
    if(g?.id!==event.pointerId) return;
    event.preventDefault();
    if(g.edge){this.clearGesture();return;}
    const dx=event.clientX-g.x,dy=event.clientY-g.y;
    const distance=Math.hypot(dx,dy);
    const elapsed=event.timeStamp-g.start;
    if(this.running()) {
      if(g.mode!=='move'&&elapsed>=holdDelay) {
        if(this.skillSelected(g,event)) this.enqueue('spell');
        else if(Math.max(g.drift,distance)<moveThreshold)this.enqueue('strike');
        else if(this.strikeHeld)this.enqueue('cancel-strike');
      } else if(isTouchFlick(distance,elapsed,this.flickSensitivity())) {
        this.enqueue('dodge',[dx/distance,dy/distance,distance<62?.58:1]);
      } else if(g.mode!=='move'&&Math.max(g.drift,distance)<moveThreshold) {
        this.enqueue('strike');
      }
    }
    this.clearGesture();
  }

  reset() {
    if(this.strikeHeld)this.enqueue('cancel-strike');
    this.clearGesture();
    for(const id of this.attackTaps.keys()){
      this.attackTaps.delete(id);
      if(this.world.hasPointerCapture(id))this.world.releasePointerCapture(id);
    }
  }

  clearGesture(){
    clearTimeout(this.timer);
    const id=this.gesture?.id;
    this.gesture=null;
    if(id!==undefined&&this.world.hasPointerCapture(id)) this.world.releasePointerCapture(id);
    this.x=this.z=0;
    this.stick.hidden=true;
    this.prompt.hidden=true;
    this.stick.style.removeProperty('--joy-x');
    this.stick.style.removeProperty('--joy-y');
  }
}
