import {lanternRadius} from './lantern-route.mjs?v=clear-sight-1';
import {local} from './journey-copy.mjs';

const flames={
  dim:{radius:.88,intensity:.76,notice:7.7},
  flare:{radius:1.30,intensity:1.16,notice:14.5},
};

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

const hiddenWaveSlot=(game,entry)=>entry.kind==='boss'?null:game.stage.positions[entry.slot];

export class FieldLantern {
  constructor(game,root) {
    this.game=game;
    const button=document.createElement('button');
    button.id='lantern-mode';
    button.type='button';
    button.hidden=true;
    const glyph=document.createElement('span');
    glyph.setAttribute('aria-hidden','true');
    glyph.textContent='♨';
    button.append(glyph,this.label=document.createElement('small'));
    button.addEventListener('keydown',event=>{
      if(event.code==='Space')event.stopPropagation();
    });
    button.addEventListener('click',()=>this.toggle());
    addEventListener('keydown',event=>{
      if(event.code!=='KeyF'||event.repeat||event.target.closest?.('dialog[open],input,textarea,select'))return;
      if(this.toggle())event.preventDefault();
    });
    root.append(button);
    this.button=button;
    this.paint();
  }

  paint() {
    const {hero}=this.game;
    const flare=hero?.lanternMode==='flare';
    const hidden=this.game.state!=='play'||!hero||!!this.game.practiceRun?.rehearsal;
    if(this.button.hidden!==hidden)this.button.hidden=hidden;
    if(this.showingFlare===flare)return;
    this.showingFlare=flare;
    const text=flare?local('旺火','旺火','Flare','強火'):local('細火','微火','Dim','弱火');
    const label=local('切換提燈火力','切换提灯火力','Switch lantern flame','ランタンの火力を切り替え');
    this.label.textContent=text;
    this.button.setAttribute('aria-label',label);
    this.button.setAttribute('aria-pressed',String(flare));
    this.button.title=label+' · F';
  }

  toggle() {
    const {game}=this;
    const {hero}=game;
    if(game.state!=='play'||!hero||game.practiceRun?.rehearsal||game.t<(hero.flameReady??0))return false;
    const flare=hero.lanternMode!=='flare';
    hero.lanternMode=flare?'flare':'dim';
    hero.flameReady=game.t+.42;
    this.paint();
    if(flare&&hero.lanternOut<=0)this.reveal();
    return true;
  }

  reveal() {
    const {game}=this;
    const {hero,view}=game;
    const reach=lampRadius(game.stage,hero);
    let revealed=0;
    const reveal=point=>{
      if(!point||revealed>=5||Math.hypot(point.x-hero.x,point.z-hero.z)>reach+.6)return;
      revealed++;
      view.shock(point.x,point.z,0xffca88,1.15,.9);
    };
    for(const unit of game.enemies){
      if(unit.kind==='boss'||unit.hp<=0||unit.possessed||unit.turnedUntil>game.t||unit.noticedUntil>game.t)continue;
      reveal(unit);
    }
    for(const entry of game.waveArrival?.entries??[])reveal(hiddenWaveSlot(game,entry));
    view.spark(hero.x,.69,hero.z,0xffcd82,view.mobile?5:9,.58,'gold');
    game.audio.play('blessing');
  }
}
