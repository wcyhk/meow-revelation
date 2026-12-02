import {lanternRadius} from './lantern-route.mjs?v=clear-sight-1';

const flames={
  dim:{radius:.88,intensity:.76,notice:7.7},
  flare:{radius:1.30,intensity:1.16,notice:14.5},
};
const pressWindow=.72;
const pressesToFlare=3;
const flareHold=2.4;

export function lanternFlame(hero) {
  return hero?.lanternMode==='flare'?flames.flare:flames.dim;
}

export function lampRadius(stage,hero) {
  return lanternRadius(stage)*lanternFlame(hero).radius*(hero?.zoneLightFactor??1);
}

export function noticeFoe(hero,unit,now) {
  if(unit.kind==='boss'||unit.raider||unit.prowler||unit.summoner||unit.attack)return true;
  const flare=hero.lanternMode==='flare'&&!(hero.lanternOut>0);
  const radius=hero.lanternOut>0?5.6:lanternFlame(hero).notice;
  const gap=Math.hypot(hero.x-unit.x,hero.z-unit.z);
  if(gap<radius||unit.hp<unit.spec.hp)unit.noticedUntil=now+(flare?3.3:2.4);
  return unit.noticedUntil>now;
}

export class FieldLantern {
  constructor(game) {
    this.game=game;
    this.hero=null;
    this.time=0;
    this.pressTimes=[];
    this.hold=0;
  }

  tick(dt,{presses=0,moving=false}={}) {
    const {hero,state,practiceRun}=this.game;
    if(state!=='play'||!hero||practiceRun?.rehearsal)return;
    if(this.hero!==hero){
      this.hero=hero;
      this.time=0;
      this.pressTimes.length=0;
      this.hold=0;
      hero.lanternMode='dim';
    }

    this.time+=dt;
    if(hero.lanternMode==='flare'){
      this.hold=presses>0||moving?flareHold:Math.max(0,this.hold-dt);
      if(this.hold===0)hero.lanternMode='dim';
      return;
    }

    while(this.pressTimes.length&&this.time-this.pressTimes[0]>pressWindow)this.pressTimes.shift();
    for(let count=0;count<Math.min(presses,pressesToFlare);count++)this.pressTimes.push(this.time);
    if(this.pressTimes.length>=pressesToFlare){
      this.pressTimes.length=0;
      this.hold=flareHold;
      hero.lanternMode='flare';
    }
  }
}
