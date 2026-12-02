import {mawSkill} from './progression.mjs?v=last-bell-1';

const swallowed=.86;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};

function victimPose(victim,age) {
  const pull=ease((age-.30)/.53);
  return {x:victim.x*pull,z:victim.z*pull,pull};
}

export class TsathogguaMouth {
  constructor(view) {
    this.view=view;
    this.expiries=[];
    this.sceneToken=0;
  }

  clearVisuals() {
    this.sceneToken++;
  }

  reset() {
    this.clearVisuals();
    this.expiries.length=0;
  }

  expire(time) {
    while(this.expiries.length&&this.expiries[0]<=time) this.expiries.shift();
  }

  get stacks() { return this.expiries.length; }
  get damage() { return 1+this.stacks*mawSkill.damage/100; }
  get speed() { return 1+this.stacks*mawSkill.speed/100; }
  remaining(time) { return Math.max(0,(this.expiries[0]??time)-time); }

  defeat(game,enemy) {
    this.expire(game.t);
    if(this.stacks===mawSkill.limit) this.expiries.shift();
    this.expiries.push(game.t+mawSkill.duration);
    const scale=enemy.kind==='boss'?1.53:1;
    const victim=enemy.maw={x:0,z:.90*scale,scale,at:game.t};
    const center={x:enemy.x,z:enemy.z+victim.z};
    const token=this.sceneToken;
    this.view.libraryCast('black-hole','area',center,1.74*scale,0xb82a4d,'blood',
      {primary:false,duration:.92,seek:1.12,active:()=>this.sceneToken===token&&game.t<victim.at+.92});
    game.audio.play('maw-open');
  }

  poseVictim(enemy,time) {
    const age=time-enemy.maw.at;
    if(age>=swallowed) return false;
    const {x,z,pull}=victimPose(enemy.maw,age);
    const size=1-ease((pull-.18)/.82)*.82;
    this.view.actor(enemy.visual,enemy,{
      frame:enemy.spec.frame,face:enemy.face,offsetX:x,offsetZ:z,
      fade:1-ease((pull-.64)/.36),fall:ease(age/.39)*.76,tilt:enemy.face*(.16+pull*.55),
      squash:size,stretch:enemy.visual.effigy?size:1+pull*.1,bob:.19*Math.sin(pull*Math.PI),ink:0xffa8af,
    });
    return true;
  }
}
