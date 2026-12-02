import {local} from './journey-copy.mjs';
import {t as textForLocale} from './locale.mjs';

export function isHostileBoss(unit,time){
  return unit?.kind==='boss'&&unit.hp>0&&!unit.summoner&&!unit.possessed
    &&!unit.dismissed&&!(unit.turnedUntil>time);
}

export function bossTargetHeading(hero,target){
  if(!target)return null;
  const x=target.x-hero.x,z=target.z-hero.z,gap=Math.hypot(x,z);
  return gap>.03?{dx:x/gap,dz:z/gap,gap}:null;
}

const lockLabel=name=>local(`鎖定 ${name}`,`锁定 ${name}`,`Lock on to ${name}`,`${name}をロックオン`);
const autoLabel=()=>local('自動瞄準','自动瞄准','Automatic aiming','自動照準');

export class BossTargeting {
  constructor(game,hud){
    this.game=game;
    this.hud=hud;
    this.primaryButton=hud.querySelector('#boss-primary-target');
    this.secondaryButton=hud.querySelector('#boss-echo-target');
    this.switchButton=hud.querySelector('#boss-target-switch');
    this.switchMark=this.switchButton.querySelector('small');
    this.status=hud.querySelector('#boss-target-status');
    this.bind(this.primaryButton,()=>this.request(this.primary));
    this.bind(this.secondaryButton,()=>this.request(this.secondary));
    this.bind(this.switchButton,()=>{
      const unit=this.unit();
      if(!this.isAvailable(this.primary)||!this.isAvailable(this.secondary))return;
      this.request(unit===this.primary?this.secondary:this.primary);
    });
  }

  bind(button,select){
    // Space on a focused button must not reach Input's global dodge listener.
    button.addEventListener('keydown',event=>{
      if(event.code==='Space')event.stopPropagation();
    });
    button.addEventListener('click',()=>{
      if(this.game.state==='play'&&!this.hud.inert)select();
    });
  }

  isAvailable(unit){
    return isHostileBoss(unit,this.game.t)&&this.game.enemies.includes(unit);
  }

  unit(){
    return this.isAvailable(this.selected)?this.selected:null;
  }

  request(unit){
    if(unit&&!this.isAvailable(unit))return;
    this.choose(unit===this.selected?null:unit);
    this.paint();
  }

  choose(unit){
    if(unit===this.selected)return;
    this.selected=unit;
    if(unit){
      const name=textForLocale(unit.spec.name);
      this.status.textContent=local(`已鎖定 ${name}`,`已锁定 ${name}`,`Locked on to ${name}`,`${name}をロックオン中`);
    }else this.status.textContent=autoLabel();
    this.needsPaint=true;
  }

  clear(){
    this.selected=this.primary=this.secondary=null;
    this.status.textContent='';
    this.needsPaint=true;
    this.paint();
  }

  update(primary,secondary){
    if(this.primary!==primary||this.secondary!==secondary)this.needsPaint=true;
    this.primary=primary;
    this.secondary=secondary;
    if(this.selected&&(this.selected!==primary&&this.selected!==secondary||!this.unit()))this.choose(null);
    this.paint();
  }

  paint(){
    const shortcut=Boolean(this.game.input.touchMode&&this.primary&&this.secondary);
    if(!this.needsPaint&&shortcut===!this.switchButton.hidden)return;
    this.needsPaint=false;
    this.paintRow(this.primaryButton,this.primary);
    this.paintRow(this.secondaryButton,this.secondary);
    this.switchButton.hidden=!shortcut;
    if(!shortcut)return;
    this.switchButton.dataset.locked=String(Boolean(this.selected));
    const next=this.selected===this.primary?this.secondary:this.primary;
    this.switchButton.setAttribute('aria-label',lockLabel(textForLocale(next.spec.name)));
    this.switchMark.textContent=this.selected===this.primary?'1':this.selected===this.secondary?'2':'↔';
  }

  paintRow(button,unit){
    button.disabled=!unit;
    const pressed=Boolean(unit&&unit===this.selected);
    button.setAttribute('aria-pressed',String(pressed));
    if(unit)button.setAttribute('aria-label',lockLabel(textForLocale(unit.spec.name)));
    else button.removeAttribute('aria-label');
  }
}
