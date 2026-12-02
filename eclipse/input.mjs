import {TouchCombat} from './touch-combat.mjs?v=mobile-combat-ui-1';
import {TouchSettings} from './touch-settings.mjs?v=mobile-combat-ui-1';
import {GamepadControls} from './gamepad-controls.mjs';
import {DesktopBindings} from './desktop-bindings.mjs';

const $ = id => document.getElementById(id);
const actionButtons=new Set(['strike','spell','dodge','interact']);

export class Input {
  constructor(world, dispatch, running) {
    this.world=world;
    this.keys = new Set();
    this.hold = new Set();
    this.mouseHeld=false;
    this.actions = new Set();
    this.bindings=new DesktopBindings();
    this.controller=new GamepadControls(this,running,dispatch);
    this.dodgeDirection=null;
    const hud=$('hud');
    this.touchSettings=new TouchSettings(hud);
    const touchLayout=active=>{
      this.touchMode=active;
      hud.classList.toggle('touch-controls',active);
    };
    touchLayout(matchMedia('(pointer:coarse)').matches);
    addEventListener('pointerdown',event=>{
      if(event.pointerType==='touch'&&!this.touchMode) touchLayout(true);
    },{capture:true,passive:true});
    this.touch=new TouchCombat(world,running,(action,direction)=>{
      if(action==='dodge') this.dodgeDirection=direction;
      this.actions.add(action);
    },()=>this.touchSettings.current.sensitivity);
    this.spellButton=$('spell');
    const canCast=()=>running()&&this.spellButton.getAttribute('aria-disabled')==='false';
    this.spellButton.addEventListener('pointerdown',event=>{
      if(event.button!==0||this.spellGesture||!canCast())return;
      event.preventDefault();
      this.spellButton.setPointerCapture(event.pointerId);
      this.spellGesture={id:event.pointerId,x:event.clientX,y:event.clientY,drag:null,dragged:false};
    });
    this.spellButton.addEventListener('pointermove',event=>this.aimSpell(event));
    this.spellButton.addEventListener('pointerup',event=>{
      const gesture=this.aimSpell(event);
      if(!gesture)return;
      if(canCast()&&(!gesture.dragged||gesture.drag)){
        this.spellRelease={drag:gesture.drag};
        this.actions.add('spell');
      }
      this.cancelSpell();
    });
    for(const type of ['pointercancel','lostpointercapture']){
      this.spellButton.addEventListener(type,event=>{
        if(this.spellGesture?.id===event.pointerId)this.cancelSpell();
      });
    }
    this.spellButton.addEventListener('click',event=>{
      if(event.detail===0&&canCast()){
        this.spellRelease={drag:null};
        this.actions.add('spell');
      }
    });
    addEventListener('keydown', event => {
      const {code,repeat} = event;
      const action=this.bindings.action(code);
      if(event.target.closest?.('dialog[open],input,textarea,select,[contenteditable]')||!action&&code!=='Escape'&&code!=='KeyL'
        ||!running()&&code!=='Escape')return;
      event.preventDefault();
      this.keys.add(code);
      if(!repeat&&actionButtons.has(action))this.actions.add(action);
      if (!repeat && code === 'Escape') dispatch('pause');
      if (!repeat && code === 'KeyL'&&!action) dispatch('journal');
      if (!repeat && action==='lantern')dispatch('lantern');
    });
    addEventListener('keyup', event => this.keys.delete(event.code));
    addEventListener('blur', () => this.reset());
    for (const action of ['strike','dodge']) {
      const button = $(action);
      button.addEventListener('pointerdown',event => {
        if (event.button !== 0 || !running()) return;
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.actions.add(action);
        if (action === 'strike') this.hold.add(event.pointerId);
      });
      for (const name of ['pointerup','pointercancel','lostpointercapture']) {
        button.addEventListener(name,event => {
          if(this.hold.delete(event.pointerId)&&name!=='pointerup'){
            this.strikeCancelled=true;
            this.actions.delete('strike');
          }
        });
      }
      button.addEventListener('click',event => {
        if (event.detail === 0 && running()) this.actions.add(action);
      });
    }
    // Mouse events report each hardware button, including overlaps; pointer
    // down/up report only the first and last button of a mouse chord.
    const releaseMouse=(cancelled=false)=>{
      if(this.mouseHeld){
        this.strikeReleaseAim=cancelled?null:this.mouseAim;
        if(cancelled){
          this.strikeCancelled=true;
          this.actions.delete('strike');
        }
      }
      this.mouseHeld=false;
      if (!this.actions.has('strike')) this.mouseAim=null;
    };
    world.addEventListener('mousedown',event => {
      if (!running() || event.sourceCapabilities?.firesTouchEvents) return;
      const action=this.bindings.action('Mouse'+event.button);
      if (action==='strike') {
        event.preventDefault();
        this.mouseHeld=true;
        this.mouseStrikeButton=event.button;
        this.mouseAim={x:event.clientX,y:event.clientY};
        this.actions.add('strike');
      } else if (actionButtons.has(action)) {
        event.preventDefault();
        this.spellRelease=null;
        this.actions.add(action);
      }else if(action==='lantern'){
        event.preventDefault();
        dispatch(action);
      }
    });
    world.addEventListener('mousemove',event => {
      if (!this.mouseHeld) return;
      if (!(event.buttons&[1,4,2][this.mouseStrikeButton])) releaseMouse();
      else this.mouseAim={x:event.clientX,y:event.clientY};
    });
    addEventListener('mouseup',event=>{if(event.button===this.mouseStrikeButton)releaseMouse();},true);
    world.addEventListener('pointercancel',event=>{if(event.pointerType==='mouse')releaseMouse(true);});
    world.addEventListener('contextmenu',event => {
      if (running()) event.preventDefault();
    });
  }

  mobileSettings() {return this.touchSettings.panel();}
  controllerSettings() {return this.controller.panel();}
  desktopSettings() {return this.bindings.panel();}

  aimSpell(event) {
    const gesture=this.spellGesture;
    if(gesture?.id!==event.pointerId)return;
    const x=event.clientX-gesture.x,y=event.clientY-gesture.y;
    const distance=Math.hypot(x,y);
    const travel=y>0?Math.max(24,Math.min(80,this.world.getBoundingClientRect().bottom-gesture.y-8)):80;
    gesture.drag=distance>=10?{x,y,strength:Math.min(1,distance/travel)}:null;
    gesture.dragged ||= !!gesture.drag;
    this.spellButton.toggleAttribute('data-aiming',!!gesture.drag);
    return gesture;
  }

  cancelSpell() {
    const id=this.spellGesture?.id;
    this.spellGesture=null;
    this.spellButton.removeAttribute('data-aiming');
    if(id!==undefined&&this.spellButton.hasPointerCapture(id))this.spellButton.releasePointerCapture(id);
  }

  read() {
    const k = this.keys;
    const keys=this.bindings.current.keys;
    const down=(action,alias)=>k.has(keys[action])||k.has(alias)&&this.bindings.action(alias)===action;
    let x = Number(down('right','ArrowRight'))-Number(down('left','ArrowLeft'))+this.touch.x+this.controller.x;
    let z = Number(down('down','ArrowDown'))-Number(down('up','ArrowUp'))+this.touch.z+this.controller.z;
    const length = Math.max(1,Math.hypot(x,z));
    x /= length;
    z /= length;
    const input = {
      x,z, dodge:this.actions.has('dodge'), dodgeDirection:this.dodgeDirection, spell:this.actions.has('spell'), interact:this.actions.has('interact'),
      strike:this.actions.has('strike')||k.has(keys.strike)||this.mouseHeld||this.hold.size>0||this.controller.strike,
      strikeHeld:k.has(keys.strike)||this.mouseHeld||this.hold.size>0||this.controller.strike,
      strikeCancelled:!!this.strikeCancelled,
      aim:this.mouseAim??this.strikeReleaseAim,
      spellAim:this.spellRelease,
    };
    this.actions.clear();
    this.dodgeDirection=null;
    this.spellRelease=null;
    this.strikeReleaseAim=null;
    this.strikeCancelled=false;
    if (!this.mouseHeld) this.mouseAim = null;
    return input;
  }

  reset() {
    this.strikeCancelled=true;
    this.strikeReleaseAim=null;
    this.keys.clear();
    this.hold.clear();
    this.actions.clear();
    this.mouseHeld=false;
    this.mouseAim = null;
    this.dodgeDirection=null;
    this.spellRelease=null;
    this.cancelSpell();
    this.touch.reset();
  }
}
