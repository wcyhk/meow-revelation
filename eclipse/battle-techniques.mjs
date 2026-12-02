import {local} from './journey-copy.mjs';

const lungeFoes=new Set(['hound','stalker']);
const barrageFoes=new Set(['cultist','wisp']);
const reflectable=new Set(['barrage','feathers']);
const thrustForms=new Set(['spear','halberd','trident']);
const bladeForms=new Set(['sword','curve','axe','scythe','claw','halberd']);
const closeShapes=new Set(['line','arc','circle','cleave']);
const retaliateInk=0xaceaff;
const crossfireInk=0xffdb91;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

const bossParts={
  10:{kind:'wing',side:1,disabled:['feathers'],replacement:'cleave',hp:.106,
    title:['右翼根','右翼根','Right wing joint','右翼の付け根'],
    broken:['右翼已斷 · 飛羽改為貼地橫掃','右翼已断 · 飞羽改为贴地横扫','Wing broken · feather volleys become ground sweeps','右翼を破壊・飛羽が地を払う斬撃に変化']},
  60:{kind:'lock',disabled:['coins'],replacement:'lance',hp:.088,
    title:['鑄錢鎖','铸钱锁','Coin lock','鋳貨錠'],
    broken:['鑄錢鎖已碎 · 飛錢改為直線突刺','铸钱锁已碎 · 飞钱改为直线突刺','Lock broken · coin volleys become lunges','鋳貨錠を破壊・飛銭が直線突きに変化']},
  90:{kind:'wing',side:-1,disabled:['feathers','blink'],replacement:'gravefan',hp:.080,
    title:['月紋翼根','月纹翼根','Moon-wing joint','月紋翼の付け根'],
    broken:['月紋翅已斷 · 飛羽與移影改為雙扇橫掃','月纹翅已断 · 飞羽与移影改为双扇横扫','Wing broken · feathers and blink become twin sweeps','月紋の翼を破壊・飛羽と転移が二段薙ぎに変化']},
};

const copy={
  crossfire:['可誤傷小怪','可误伤小怪','Can hit other foes','ザコを巻き込む'],
  friendlyHit:['敵招誤傷','敌招误伤','Foe caught in crossfire','敵の同士討ち'],
  dodge:['擦身成功 · 普攻可反擊','擦身成功 · 普攻可反击','Close dodge · attack to counter','かすめ回避・通常攻撃で反撃'],
  counter:['擦身反擊','擦身反击','Dodge counter','回避反撃'],
  parry:['挑返飛彈','挑回飞弹','Projectile thrust back','飛び道具を突き返した'],
  sweep:['橫掃飛彈','横扫飞弹','Projectile swept aside','飛び道具を薙ぎ返した'],
  aim:['鎖定可破部位','锁定可破部位','Target breakable part','破壊部位をロック'],
};

export const canCrossfire=(owner,pattern)=>pattern==='pounce'&&lungeFoes.has(owner?.kind)
  ||pattern==='barrage'&&barrageFoes.has(owner?.kind);
export const canDeflect=(owner,pattern)=>!!owner&&!owner.summoner&&reflectable.has(pattern);
const isHostile=(unit,time)=>!!unit&&unit.age>=.23&&unit.hp>0&&!unit.possessed&&!unit.dismissed&&!(unit.turnedUntil>time);

export function bodyPart(unit){
  const floor=unit.spec.sourceFloor;
  const config=bossParts[floor];
  if(!config||unit.kind!=='boss'||unit.summoner||unit.hunt||unit.spec.bestiary)return null;
  const model=unit.visual?.bestiary;
  const wing=config.kind==='wing'?model?.flight?.find(wing=>wing.side===config.side):null;
  const joint=wing?.hand??model?.breakableLock;
  const anchor=wing?.root??joint;
  if(!anchor)return null;
  const capacity=Math.max(30,Math.round(unit.spec.hp*config.hp));
  return {
    kind:'bossPart',boss:unit,config,joint,anchor,x:unit.x,z:unit.z,y:unit.spec.height*.45,age:1,chill:0,
    hp:capacity,capacity,probe:anchor.position.clone(),title:local(...config.title),
  };
}

export function damagedBossPattern(unit,pattern){
  const part=unit.combatPart;
  return part?.hp===0&&part.config.disabled.includes(pattern)?part.config.replacement:pattern;
}

export function segmentTouches(point,ax,az,bx,bz,radius){
  const dx=bx-ax,dz=bz-az;
  const length=dx*dx+dz*dz;
  const step=length>0?Math.max(0,Math.min(1,((point.x-ax)*dx+(point.z-az)*dz)/length)):0;
  return Math.hypot(point.x-(ax+dx*step),point.z-(az+dz*step))<=radius;
}

export function deflectionVector(weapon,move,step,dx,dz){
  if(!closeShapes.has(move.shape))return null;
  if(thrustForms.has(weapon.form)&&move.shape==='line')return {type:'thrust',dx,dz};
  if(!bladeForms.has(weapon.form))return null;
  const angle=step%2===0?-.62:.62;
  return {type:'sweep',dx:dx*Math.cos(angle)-dz*Math.sin(angle),dz:dx*Math.sin(angle)+dz*Math.cos(angle)};
}

function obstructed(game,from,to){
  const length=distance(from,to);
  const steps=Math.min(14,Math.ceil(length/.48));
  for(let index=1;index<steps;index++){
    const progress=index/steps;
    if(game.isBlocked({x:from.x+(to.x-from.x)*progress,z:from.z+(to.z-from.z)*progress},.08))return true;
  }
  return false;
}

export class BattleTechniques {
  constructor(hud){
    this.layer=document.createElement('div');
    this.layer.className='combat-technique-markers';
    this.layer.hidden=true;
    this.noticeElement=document.createElement('span');
    this.noticeElement.className='combat-technique-notice';
    this.noticeElement.setAttribute('role','status');
    this.noticeElement.hidden=true;
    hud.append(this.layer,this.noticeElement);
    this.markers=[];
  }

  clear(hero){
    this.selected=null;
    this.noticeText='';
    this.noticeUntil=0;
    this.layer.hidden=true;
    this.noticeElement.hidden=true;
    if(hero){
      hero.dodgeOpened=-Infinity;
      hero.counterUntil=0;
      hero.dodgeRewarded=false;
    }
  }

  notify(text,time,span=1.15){
    this.noticeText=text;
    this.noticeUntil=time+span;
  }

  armedRoll(hero,time){
    hero.dodgeOpened=hero.invulnerable<=0?time:-Infinity;
    hero.dodgeRewarded=false;
  }

  chargeCounter(game,damage,hazard){
    const hero=game.hero;
    if(game.state!=='play'||game.practiceRun?.rehearsal||game.practiceRun?.coach||hero.awakeningForm?.host
      ||hero.rolling<=0||game.t-(hero.dodgeOpened??-Infinity)>.16||hero.dodgeRewarded
      ||damage<=0||hazard?.friendly||hazard?.kind==='residue')return false;
    hero.dodgeRewarded=true;
    hero.counterUntil=game.t+2.35;
    const center={x:hero.x,y:.86+(hero.terrainLift??0),z:hero.z};
    game.view.libraryCast('prism-parry','area',center,1.11,retaliateInk,'light',
      {duration:.40,follow:hero,primary:false});
    game.audio.play('dodge-counter');
    return true;
  }

  consumeCounter(game,origin){
    const {hero}=game;
    if(!(hero.counterUntil>game.t))return false;
    hero.counterUntil=0;
    this.notify(local(...copy.counter),game.t);
    const center={x:origin.x,y:.89+(hero.terrainLift??0),z:origin.z};
    game.view.libraryCast('energy-burst','area',center,1.18,retaliateInk,'light',
      {duration:.37,seek:.3,primary:false});
    game.audio.play('dodge-counter');
    return true;
  }

  eligiblePart(game,part){
    return !!part&&part.hp>0&&isHostile(part.boss,game.t)&&part.boss.phaseGuard<=0
      &&!(game.bossArena?.boss===part.boss&&game.bossArena.locked);
  }

  updatePart(part){
    const {anchor,probe}=part;
    anchor.getWorldPosition(probe);
    part.x=probe.x;part.y=probe.y;part.z=probe.z;
  }

  parts(game){
    const parts=[];
    for(const unit of game.enemies){
      if(this.eligiblePart(game,unit.combatPart))parts.push(unit.combatPart);
    }
    return parts;
  }

  aimPart(game,range,locked){
    if(!game.enemies.length)return null;
    const {hero}=game;
    let nearest=null;
    let shortest=range+.26;
    for(const part of this.parts(game)){
      if(locked&&part.boss!==locked)continue;
      const gap=distance(hero,part);
      if(part===this.selected)return part;
      if(gap<shortest&&gap+.28<distance(hero,part.boss)){nearest=part;shortest=gap;}
    }
    return nearest;
  }

  hitPart(game,part,damage){
    if(!this.eligiblePart(game,part))return false;
    part.hp=Math.max(0,part.hp-damage);
    const broke=part.hp===0;
    const center={x:part.x,y:part.y,z:part.z};
    game.view.libraryCast(broke?'ice-shatter':'energy-burst','area',center,
      broke?1.34:.67,crossfireInk,'gold',{duration:broke?.58:.27,seek:.3,primary:broke});
    if(!broke)return true;
    if(this.selected===part)this.selected=null;
    part.boss.recover=Math.max(part.boss.recover??0,.40);
    game.hitstop=Math.max(game.hitstop,.052);
    game.audio.play('part-break');
    this.notify(local(...part.config.broken),game.t,2.9);
    return true;
  }

  crossfireZone(game,hazard,inside){
    if(!hazard.crossfire||hazard.pattern!=='pounce'||!isHostile(hazard.owner,game.t))return false;
    let hit=false;
    for(const unit of game.enemies){
      if(unit===hazard.owner||unit.kind==='boss'||!isHostile(unit,game.t)||!inside(unit,hazard)
        ||obstructed(game,hazard.source??hazard.owner,unit))continue;
      if(game.hit(unit,hazard.damage*.84,hazard.source??hazard,.96,crossfireInk,'heavy',undefined,'crossfire')){
        unit.stun=Math.max(unit.stun,.48);
        if(unit.attack){
          unit.attack.interrupted=true;
          unit.attack=null;
        }
        hit=true;
      }
    }
    if(hit)this.notify(local(...copy.friendlyHit),game.t);
    return hit;
  }

  crossfireProjectile(game,hazard,oldX,oldZ){
    if(!hazard.crossfire||hazard.friendly||hazard.owner?.possessed||hazard.owner?.turnedUntil>game.t)return false;
    for(const unit of game.enemies){
      if(unit===hazard.owner||unit.kind==='boss'||!isHostile(unit,game.t)
        ||!segmentTouches(unit,oldX,oldZ,hazard.x,hazard.z,.57))continue;
      if(game.hit(unit,hazard.damage*.92,{x:oldX,z:oldZ},.51,crossfireInk,'light',undefined,'crossfire')){
        this.notify(local(...copy.friendlyHit),game.t);
        return true;
      }
    }
    return false;
  }

  deflect(game,dx,dz,move,step,reach){
    const direction=deflectionVector(game.weapon,move,step,dx,dz);
    if(!direction||!game.hazards.length)return 0;
    const {hero,view}=game;
    const thrust=direction.type==='thrust';
    const distanceLimit=Math.min(reach+.14,thrust?2.65:1.85);
    let count=0;
    for(const hazard of game.hazards){
      if(count===(thrust?1:2))break;
      if(hazard.kind!=='projectile'||!hazard.deflectable||hazard.friendly||hazard.delay<=0)continue;
      const x=hazard.x-hero.x,z=hazard.z-hero.z;
      const forward=x*dx+z*dz;
      const side=x*dz-z*dx;
      const distance=Math.hypot(x,z);
      if(distance>distanceLimit||forward<.06||Math.abs(side)>(thrust?.53:1.10))continue;
      if(hazard.dx*x+hazard.dz*z>=-.12)continue;
      if(obstructed(game,hero,hazard))continue;
      Object.assign(hazard,{dx:direction.dx,dz:direction.dz,speed:Math.max(10,hazard.speed*1.55),
        damage:hazard.damage*(thrust?1.72:1.4),delay:1.05,returning:false,frozenUntil:0,friendly:{credit:'deflect'},
        owner:hero,source:{x:hero.x,z:hero.z},deflected:true,deflectable:false,crossfire:false});
      view.markTechniqueProjectile?.(hazard.visual,'returned');
      const contact={x:hazard.x,y:.57,z:hazard.z};
      view.libraryCast('prism-parry','area',contact,.84,retaliateInk,'light',
        {angle:Math.atan2(direction.dz,direction.dx),duration:.32,primary:false});
      count++;
    }
    if(count){
      game.audio.play('projectile-parry');
      this.notify(local(...(thrust?copy.parry:copy.sweep)),game.t);
    }
    return count;
  }

  paint(game){
    const isActive=game.state==='play'&&!game.discovery;
    this.layer.hidden=!isActive;
    const text=isActive?(this.noticeUntil>game.t?this.noticeText
      :game.hero.counterUntil>game.t?local(...copy.dodge):''):'';
    this.noticeElement.hidden=!text;
    if(text&&this.noticeElement.textContent!==text)this.noticeElement.textContent=text;
    if(!isActive)return;
    let index=0;
    const display=(part,point,label,mark)=>{
      if(point.x<20||point.y<24||point.x>game.view.width-20||point.y>game.view.height-25)return;
      let node=this.markers[index++];
      if(!node){
        node=document.createElement('button');
        node.type='button';
        node.addEventListener('keydown',event=>{
          if(event.code==='Space')event.stopPropagation();
        });
        node.addEventListener('click',()=>{
          this.selected=this.selected===node.combatPart?null:node.combatPart;
        });
        this.layer.append(node);
        this.markers.push(node);
      }
      if(node.className!==mark)node.className=mark;
      const newPart=node.combatPart!==part;
      if(newPart){
        node.combatPart=part;
        node.disabled=!part;
        node.tabIndex=part?0:-1;
        if(part)node.setAttribute('aria-label',local(...copy.aim)+' · '+label);
        else{
          node.removeAttribute('aria-label');
          node.removeAttribute('aria-pressed');
        }
      }
      node.hidden=false;
      if(node.textContent!==label)node.textContent=label;
      if(part){
        const pressed=String(this.selected===part);
        if(node.getAttribute('aria-pressed')!==pressed)node.setAttribute('aria-pressed',pressed);
        if(newPart||node.partHp!==part.hp){
          node.partHp=part.hp;
          node.style.setProperty('--part-hp',(part.hp/part.capacity*100)+'%');
        }
      }
      const transform=`translate(${Math.round(point.x)}px,${Math.round(point.y)}px) translate(-50%,-50%)`;
      if(node.style.transform!==transform)node.style.transform=transform;
    };
    const parts=this.parts(game);
    if(this.selected&&!parts.includes(this.selected))this.selected=null;
    for(const part of parts){
      if(distance(game.hero,part)>13.7)continue;
      display(part,game.view.project(part.x,part.y+.28,part.z),part.title,'combat-part');
    }
    let warnings=0;
    for(const enemy of game.enemies){
      if(warnings>=2)break;
      if(!isHostile(enemy,game.t)||!canCrossfire(enemy,enemy.attack?.pattern)||distance(game.hero,enemy)>10)continue;
      display(null,game.view.project(enemy.x,enemy.spec.height*.85,enemy.z),'✕ '+local(...copy.crossfire),'combat-crossfire');
      warnings++;
    }
    for(;index<this.markers.length;index++)this.markers[index].hidden=true;
  }
}
