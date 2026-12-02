import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';

const copy={
  title:local('追討祭燈','追讨祭灯','Pursuit Lantern','追討の祭灯'),
  inspect:local('查看追討祭燈','查看追讨祭灯','Inspect pursuit lantern','追討の祭灯を調べる'),
  light:local('點燈 · 引出頭目','点灯 · 引出首领','Light it and summon the guardian','灯をともして守護者を呼ぶ'),
  leave:local('保留熄燈','保持熄灭','Leave it unlit','消したままにする'),
  invite:local('點燈會即時引來神器守護者。擊倒佢後，離開本層時可揀一份專屬祝福，或者下次施技必定變身一次。','点灯会立即引来神器守护者。击倒后离开本层时可选专属祝福，或让下次施技必定变身一次。','Lighting it summons this relic’s guardian immediately. Win and leave the floor to choose its blessing or a guaranteed guardian form on the relic’s next cast.','点灯すると神器の守護者がすぐ現れます。倒して階を出ると、専用祝福か、次回の神器スキルで必ず変身する効果を選べます。'),
  reward:local('追討遺贈','追讨遗赠','Guardian’s Bargain','守護者の遺贈'),
  claim:local('領取專屬祝福','领取专属祝福','Keep the guardian’s blessing','専用祝福を受け取る'),
  echo:local('下次施技必定變身','下次施技必定变身','Guarantee the next transformation','次回の変身を確定する'),
  max:local('專屬祝福已滿級。','专属祝福已满级。','The guardian’s blessing is already at max rank.','専用祝福はすでに最大ランクです。'),
  won:local('守護者已擊退。離開本層後可揀追討遺贈。','守护者已击退。离开本层后可以选择追讨遗赠。','The guardian fell. Choose its reward after leaving the floor.','守護者を撃破。この階を出ると報酬を選べます。'),
};

const button=(label,style,action)=>{
  const element=document.createElement('button');
  element.type='button';
  element.className=style;
  element.textContent=label;
  element.addEventListener('click',action);
  return element;
};

export class PursuitLamp {
  constructor(game,saved){
    this.game=game;
    this.echoes=new Set(saved??[]);
    this.point=null;
    this.prize=null;
  }

  checkpoint(){return [...this.echoes];}

  clear(hunt){
    if(!this.point||hunt&&this.point.hunt!==hunt)return;
    this.point=null;
    this.pin?.remove();
    this.pin=null;
    if(!this.game.discovery)this.game.view.placeClue(null);
  }

  place(stage){
    this.clear();
    const {game}=this,hunt=game.relicHunt;
    if(!this.eligible(stage,hunt))return;
    const {x,z}=stage.spawn;
    const side=stage.chapter%2===0?1:-1;
    const point=[{x:x+2.5*side,z:z-1.45},{x:x-2.7*side,z:z-1.8}].find(point=>!game.isBlocked(point,.8));
    if(!point)return;
    hunt.pursuitOffered=true;
    this.point={...point,hunt};
    game.view.placeClue(this.point);
    const pin=this.pin=document.createElement('span');
    pin.className='pursuit-lamp-pin';
    pin.textContent='✦ '+copy.title;
    pin.setAttribute('aria-hidden','true');
    game.ui['mission-pins'].append(pin);
  }

  eligible(stage,hunt){
    const {game}=this;
    return !game.testRun&&!game.practiceRun&&!game.duelMonster&&hunt?.state==='waiting'&&!hunt.pursuitOffered
      &&!!hunt.weapon.guardian&&stage.floor>=2&&stage.floor<=hunt.floor+1&&!stage.clue&&!stage.boss
      &&!stage.objective&&!stage.routeVisitor;
  }

  near(hero){
    const point=this.point;
    return point&&Math.hypot(hero.x-point.x,hero.z-point.z)<1.8?point:null;
  }

  label(){return copy.inspect;}

  paint(){
    const {pin,point,game}=this;
    if(!pin||!point)return;
    const {width,height}=game.view;
    const screen=game.view.project(point.x,1.48,point.z);
    const shown=game.state==='play'&&!game.escape?.ready&&screen.x>38&&screen.x<width-38&&screen.y>70&&screen.y<height-75;
    pin.hidden=!shown;
    if(shown)pin.style.transform=`translate(${Math.round(screen.x)}px,${Math.round(screen.y)}px) translate(-50%,-50%)`;
  }

  interact(){
    const {game}=this,point=this.near(game.hero);
    if(!point||game.state!=='play'||game.escape?.ready)return false;
    const {hunt}=point;
    game.state='pursuit-offer';
    const finish=light=>{
      if(game.state!=='pursuit-offer'||hunt.state!=='waiting')return;
      this.clear(hunt);
      game.state='play';
      game.closeModal();
      if(light){
        hunt.invokedAtLamp=true;
        hunt.spawn();
      }
      game.view.canvas.focus({preventScroll:true});
    };
    game.openModal({kind:'pursuit-offer',mark:'✦',kicker:copy.title,title:t(hunt.weapon.guardian.name),copy:copy.invite,
      buttons:[button(copy.light,'primary',()=>finish(true)),button(copy.leave,'secondary',()=>finish(false))]});
    return true;
  }

  victory(hunt){
    this.prize=hunt.weapon;
    this.game.announce(copy.title,t(hunt.weapon.guardian.name),copy.won,3.4);
  }

  offerPrize(done){
    const {game,prize:weapon}=this;
    if(!weapon)return false;
    const capped=(game.ranks.get(weapon.blessing.id)??0)>=3;
    game.state='pursuit-reward';
    const finish=echo=>{
      if(this.prize!==weapon||game.state!=='pursuit-reward')return;
      this.prize=null;
      if(echo)this.echoes.add(weapon.id);
      else game.applyBlessing(weapon.blessing);
      done();
    };
    const claim=button(copy.claim,'primary',()=>finish(false));
    const echo=button(copy.echo,capped?'primary':'secondary',()=>finish(true));
    claim.disabled=capped;
    game.openModal({kind:'pursuit-reward',mark:'✧',kicker:copy.reward,title:t(weapon.guardian.name),
      copy:capped?copy.max:t(weapon.blessing.name),buttons:capped?[echo]:[claim,echo]});
    return true;
  }

  consumeEcho(weapon){return this.echoes.delete(weapon.id);}
}
