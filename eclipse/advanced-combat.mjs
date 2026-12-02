import * as T from '../three.min.mjs';
import {local} from './journey-copy.mjs';
import {isTwinFloor} from './lantern-route.mjs?v=twin-rig-2';

const guardThreshold=.28;
const fullCharge=.72;
const arcWidth=1.13;
const linkRange=6.3;
const linkTime=1.28;
const sporeTime=6.5;
const arcInk=0xd5fff3;
const breakInk=0xfc8968;
const beamInk=0xff8fb4;
const sigilInk=0xd2a6ff;
const poisonInk=0xaaed80;
const heavyPatterns=new Set(['cleave','pounce','lance','burst','counterCharge','sweep','arenaBait','wardenEclipseChain']);
const lowPatterns=new Set(['sweep','cleave']);
const groundPatterns=new Set(['sigil','spore-bloom','platform-lightning','twin-link','ring','cross','prison','eclipse']);
const raisedFloors=new Set([31,35,53,59,93,95]);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(n,low=0,high=1)=>Math.max(low,Math.min(high,n));
const message={
  guard:['面向敵人長按斬擊格擋，鬆手出招','面向敌人长按斩击格挡，松手出招','Hold Attack to guard facing the foe. Release to strike.','敵に向いて攻撃長押しでガード、離して反撃'],
  break:['姿態崩解','姿态崩解','Stance broken','体勢崩し'],
  guardHit:['正面格擋','正面格挡','Frontal block','正面ガード'],
  charge:['蓄力完成 · 放手重擊','蓄力完成 · 松手重击','Charged · release to strike','溜め完了・離して強撃'],
  guardBoss:['頭目封住進攻方向 · 轉邊打','头目封住进攻方向 · 绕到另一侧','Boss guards this angle · flank it','ボスが正面を防御・回り込もう'],
  link:['雙頭目結陣 · 拉開拆陣','双头目结阵 · 拉开拆阵','Twin link · lure them apart','双体の連陣・引き離して解除'],
  unlink:['合招已中斷','合招已中断','Twin link broken','連陣を解除した'],
  ledge:['高台避橫掃 · 提防雷落','高台躲横扫 · 小心落雷','High ground avoids sweeps · watch for lightning','高台でなぎ払い回避・落雷注意'],
  lightning:['落雷鎖定 · 離開高台','落雷锁定 · 离开高台','Lightning locks on · get off the ledge','落雷予告・高台から降りよう'],
  spore:['孢子印 · 走近淨化火盆','孢子印 · 靠近净化火盆','Spore mark · reach the cleansing brazier','胞子印・浄化の火鉢へ'],
  clean:['火盆淨化孢子印','火盆净化孢子印','Spore mark cleansed','胞子印を浄化した'],
  sigil:['裂紋擴張 · 斬碎術核或離開','裂纹扩张 · 击碎术核或离开','Sigil spreading · strike the core or leave','術式が拡大・核を破壊するか脱出'],
  shatter:['術核已碎','术核已碎','Sigil shattered','術式の核を破壊した'],
  tip:['槍尖命中','枪尖命中','Tip strike','刺突の切っ先'],
  edge:['斧刃外沿','斧刃外沿','Outer blade','刃の外縁'],
  close:['貼身重創','近身重创','Close impact','至近の強打'],
  flight:['彈道最佳距離','弹道最佳距离','Clean trajectory','最適射程'],
  channel:['能量核心命中','能量核心命中','Resonant impact','共鳴の一撃'],
  blade:['刃心命中','刃心命中','Clean edge','刃筋の一撃'],
};

const profiles={
  tip:{id:'tip',min:.76,max:1.10,tint:0xc9fff5,style:'ice',power:1.22,force:1.27},
  edge:{id:'edge',min:.70,max:1.07,tint:0xffbf77,style:'flare',power:1.19,force:1.35},
  close:{id:'close',min:.20,max:.56,tint:0xff9286,style:'stone',power:1.15,force:1.38},
  flight:{id:'flight',min:.70,max:1.05,tint:0xf0d4ff,style:'feather',power:1.17,force:1.15},
  channel:{id:'channel',min:.40,max:.69,tint:0xafffe2,style:'void',power:1.17,force:1.17},
  blade:{id:'blade',min:.54,max:.84,tint:0xffe1aa,style:'gold',power:1.16,force:1.20},
};

const forms={
  spear:'tip',halberd:'tip',trident:'tip',axe:'edge',scythe:'edge',
  claw:'close',fist:'close',hammer:'close',mace:'close',shield:'close',gauntlet:'close',
  bow:'flight',rifle:'flight',gun:'flight',cannon:'flight',crossbow:'flight',
  staff:'channel',cane:'channel',orb:'channel',lute:'channel',book:'channel',tome:'channel',bell:'channel',
  beads:'channel',ring:'edge',wheel:'edge',
};
const shapeProfile={arrow:'flight',chain:'channel',wave:'channel',fan:'flight',disk:'edge'};

export function contactProfile(form,shape,ratio) {
  const id=forms[form]??shapeProfile[shape]??'blade';
  const profile=profiles[id];
  return ratio>=profile.min&&ratio<=profile.max?profile:null;
}

export function heldRelease(age) {
  if (age>=fullCharge)return 1;
  if (age<guardThreshold)return 0;
  return .28+.58*(age-guardThreshold)/(fullCharge-guardThreshold);
}

export function frontFacing(unit,origin,width=arcWidth,angle=Math.atan2(unit.dz,unit.dx)) {
  const dx=origin.x-unit.x,dz=origin.z-unit.z,range=Math.hypot(dx,dz);
  return range>.06&&(dx*Math.cos(angle)+dz*Math.sin(angle))/range>=Math.cos(width);
}

export function crossesLink(player,a,b,width=.70) {
  const dx=b.x-a.x,dz=b.z-a.z;
  const q=((player.x-a.x)*dx+(player.z-a.z)*dz)/Math.max(.001,dx*dx+dz*dz);
  return q>=0&&q<=1&&Math.hypot(player.x-a.x-q*dx,player.z-a.z-q*dz)<width;
}

export function ledgeLift(ledge,unit) {
  if(!ledge)return 0;
  const slope=clamp((2.15-Math.abs(unit.z-ledge.z))/.95);
  const edge=clamp((1.56-Math.abs(unit.x-ledge.x))/.23);
  return .73*slope*edge;
}

function mesh(parent,geometry,color,options={}) {
  const material=new T.MeshBasicMaterial({color,...options});
  const node=new T.Mesh(geometry,material);
  parent.add(node);
  return node;
}

function ring(parent,inner,outer,color,opacity,span=Math.PI*2,start=0) {
  const node=mesh(parent,new T.RingGeometry(inner,outer,36,1,start,span),color,
    {transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
  node.rotation.x=-Math.PI/2;
  return node;
}

function sector(parent,color) {
  const root=new T.Group();
  parent.add(root);
  const sweep=ring(root,.78,1.15,color,.18,arcWidth*2,-arcWidth);
  const line=ring(root,1.14,1.18,color,.68,arcWidth*2,-arcWidth);
  line.position.y=.016;
  const crest=ring(root,.98,1.02,color,.36,arcWidth*2-.21,-arcWidth+.105);
  crest.position.y=.036;
  root.visible=false;
  return {root,sweep,line};
}

function litProp(parent,geometry,color,metalness,roughness=.7) {
  const node=new T.Mesh(geometry,new T.MeshStandardMaterial({color,metalness,roughness}));
  parent.add(node);
  return node;
}

function makeLedge(root) {
  const ledge=new T.Group();
  root.add(ledge);
  const plinth=litProp(ledge,new T.BoxGeometry(3.12,.68,2.40),0x2b333c,.32);
  plinth.position.y=.32;
  const tongue=litProp(ledge,new T.BoxGeometry(3.17,.10,2.26),0x4e5352,.38);
  tongue.position.y=.69;
  for(const side of [-1,1]){
    const feet=litProp(ledge,new T.BoxGeometry(3.07,.078,1.16),0x3d4445,.24);
    feet.position.set(0,.37,side*1.66);
    feet.rotation.x=side*.64;
    const rail=mesh(ledge,new T.BoxGeometry(.041,.04,2.25),0xcab98a);
    rail.position.set(side*1.45,.754,0);
  }
  const crest=ring(ledge,.75,.82,0xcfb66f,.35,Math.PI*2);
  crest.position.y=.746;
  ledge.visible=false;
  return ledge;
}

function makeBrazier(root) {
  const fire=new T.Group();
  root.add(fire);
  const pedestal=litProp(fire,new T.CylinderGeometry(.24,.41,.39,8),0x55492f,.73,.38);
  pedestal.position.y=.19;
  const cup=litProp(fire,new T.CylinderGeometry(.56,.29,.24,8,1,true),0xa46231,.7,.42);
  cup.material.side=T.DoubleSide;
  cup.position.y=.50;
  const rim=litProp(fire,new T.TorusGeometry(.55,.036,6,16),0xf6ae63,.6,.33);
  rim.rotation.x=-Math.PI/2;
  rim.position.y=.62;
  const flame=mesh(fire,new T.OctahedronGeometry(.34,0),0xffb961,{transparent:true,opacity:.90});
  flame.position.y=.81;
  const halo=ring(fire,1.25,1.36,0xffc671,.43);
  halo.position.y=.055;
  fire.visible=false;
  return {fire,flame,halo};
}

function makeSigil(root) {
  const mark=new T.Group();
  root.add(mark);
  const core=mesh(mark,new T.OctahedronGeometry(.43,0),sigilInk);
  core.position.y=.59;
  const cage=mesh(mark,new T.IcosahedronGeometry(.69,0),0x9e91fe,{wireframe:true,transparent:true,opacity:.57});
  cage.position.y=.59;
  const edge=ring(mark,.91,1.0,sigilInk,.64);
  edge.position.y=.075;
  const field=ring(mark,.20,.99,0x9c66da,.13);
  field.position.y=.046;
  mark.visible=false;
  return {mark,core,cage,edge,field};
}

function makeLink(root) {
  const line=new T.Group();
  root.add(line);
  const bars=[];
  for(const [z,color,thick,alpha] of [[0,beamInk,1.38,.18],[-.65,0xffa28e,.042,.8],[.65,0xffa28e,.042,.8],[0,0xffd9ed,.058,.6]]){
    const bar=mesh(line,new T.BoxGeometry(1,.022,thick),color,
      {transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending});
    bar.position.set(.5,.08,z);
    bars.push(bar);
  }
  const sparks=ring(line,.16,.31,0xffffff,.74);
  sparks.position.y=.108;
  line.visible=false;
  return {line,bars,sparks};
}

export class AdvancedCombat {
  constructor(game) {
    this.game=game;
    this.holdAge=0;
    this.guard=1;
    this.blockedUntil=0;
    this.root=new T.Group();
    this.root.visible=false;
    game.view.scene.add(this.root);
    this.heroArc=sector(this.root,arcInk);
    this.enemyArcs=[sector(this.root,beamInk),sector(this.root,beamInk)];
    this.linkArt=makeLink(this.root);
    this.ledgeArt=makeLedge(this.root);
    this.cleanseArt=makeBrazier(this.root);
    this.sigilArt=makeSigil(this.root);
    this.sporeArt=ring(this.root,.49,.65,poisonInk,.62);
    this.sporeArt.visible=false;
    this.raisedArt=ring(this.root,.69,.90,0xffebb4,.63);
    this.raisedArt.visible=false;
    this.adapted=new Map();
    this.button=game.ui.strike;
    if(this.button){
      const gauge=document.createElement('i');
      gauge.className='stance-gauge';
      gauge.setAttribute('aria-hidden','true');
      this.button.append(gauge);
      this.button.title=local(...message.guard);
    }
  }

  say(id,span=1.45) {
    if(profiles[id]&&this.game.t<this.urgentUntil)return;
    if(['link','lightning','spore','sigil','guardBoss'].includes(id))this.urgentUntil=this.game.t+span;
    this.game.battleTechniques?.notify(local(...message[id]),this.game.t,span);
  }

  clear() {
    this.root.visible=false;
    this.ledgeArt.visible=false;
    this.cleanseArt.fire.visible=false;
    this.sigilArt.mark.visible=false;
    this.linkArt.line.visible=false;
    this.sporeArt.visible=false;
    this.raisedArt.visible=false;
    this.heroArc.root.visible=false;
    for(const sector of this.enemyArcs)sector.root.visible=false;
    this.adapted.clear();
    this.target=this.link=this.brazier=this.ledge=this.spore=null;
    this.raised=0;
    this.thunder=0;
    this.linger=0;
    this.holdAge=0;
    this.guard=1;
    this.blockedUntil=this.linkCooldown=this.sigilCooldown=this.sporeCooldown=this.contactCooldown=0;
    this.urgentUntil=0;
    this.pending=0;
    this.qualified=false;
    this.linkUnavailable=false;
    this.gaugeValue=-1;
    this.button?.removeAttribute('data-stance');
    if(this.game.hero)this.game.hero.terrainLift=0;
  }

  enter(stage) {
    this.clear();
    const game=this.game;
    this.root.visible=true;
    this.linkCooldown=game.t+5;
    this.sigilCooldown=game.t+2;
    this.qualified=stage.zone?.style==='spores'||stage.floor%10===6;
    if(raisedFloors.has(stage.floor)&&!game.duelMonster&&!game.practiceRun&&stage.hazard!=='eclipse'){
      const point=[{x:-4.6,z:1.6},{x:4.6,z:-.4},{x:3.9,z:3.6}].find(({x,z})=>
        !game.isBlocked({x,z},1)&&!game.isBlocked({x,z:z-1.9},.7)&&!game.isBlocked({x,z:z+1.9},.7));
      if(point){
        this.ledge=point;
        this.ledgeArt.visible=true;
        this.ledgeArt.position.set(point.x,0,point.z);
      }
    }
    if(this.qualified){
      this.brazier=[{x:-2.2,z:3.2},{x:3.35,z:3.2},{x:-4.2,z:2.8}].find(point=>!game.isBlocked(point,.82));
      if(this.brazier){
        this.cleanseArt.fire.visible=true;
        this.cleanseArt.fire.position.set(this.brazier.x,0,this.brazier.z);
      }
    }
  }

  input(dt,input,form) {
    const {game}=this,h=game.hero;
    const eligible=!form&&!game.discovery&&!game.mission?.carrying&&!game.combatCloseup&&h.rolling<=0&&!input.dodge&&
      !input.spell&&input.strikeCancelled!==true&&game.state==='play';
    if(!eligible){
      this.holdAge=0;
      this.pending=0;
      return input;
    }
    if(game.t>=this.blockedUntil&&this.holdAge<guardThreshold)this.guard=clamp(this.guard+dt*.47);
    if(input.strikeHeld){
      const was=this.holdAge;
      if(!h.slash&&Math.hypot(input.x,input.z)<.08&&(!was||input.aim)){
        const [dx,dz]=game.aim(input);
        h.dx=dx;
        h.dz=dz;
        if(Math.abs(dx)>.14)h.face=Math.sign(dx);
      }
      this.holdAge=Math.min(fullCharge+.01,this.holdAge+dt);
      if(was<fullCharge&&this.holdAge>=fullCharge)this.say('charge',.9);
      return {...input,strike:false,guardSpeed:this.guarding()?.69:1};
    }
    if(this.holdAge>0){
      if(this.holdAge>=guardThreshold&&game.t<this.blockedUntil){
        this.holdAge=0;
        return {...input,strike:false};
      }
      this.pending=heldRelease(this.holdAge);
      this.holdAge=0;
      return {...input,strike:true};
    }
    return input;
  }

  charge() {
    const power=this.pending;
    this.pending=0;
    return power;
  }

  guarding() {
    return this.holdAge>=guardThreshold&&this.guard>0&&this.game.t>=this.blockedUntil;
  }

  pose() {
    return this.guarding()?clamp(this.holdAge/fullCharge):0;
  }

  hurt(amount,origin,attacker,pattern) {
    const {game}=this,h=game.hero;
    if(h.terrainLift>.45&&lowPatterns.has(pattern))return 0;
    if(!this.guarding()||groundPatterns.has(pattern)||(!attacker&&!pattern)||!frontFacing(h,attacker??origin))return amount;
    const heavy=heavyPatterns.has(pattern)||amount>=h.maxHp*.14;
    this.guard=clamp(this.guard-(heavy?1:.15+amount/h.maxHp*1.65));
    if(this.guard===0){
      this.blockedUntil=game.t+1.20;
      game.view.spark(h.x,1.02+(h.terrainLift??0),h.z,breakInk,game.view.mobile?8:15,1.14,'stone');
      game.audio.impact('break','metal');
      this.say('break');
      return amount*.73;
    }
    h.invulnerable=Math.max(h.invulnerable,.28);
    game.view.spark(h.x+h.dx*.58,.78+(h.terrainLift??0),h.z+h.dz*.58,arcInk,game.view.mobile?5:9,.68,'light');
    game.audio.impact('block','metal');
    this.say('guardHit',.66);
    return 0;
  }

  sweetSpot(weapon,move,owner,target,reach) {
    if(!target.spec||!reach||target.kind==='expandingSigil')return null;
    return contactProfile(weapon.form,move.shape,distance(owner,target)/reach);
  }

  sweetImpact(target,origin,profile) {
    const {game}=this;
    target.stun=Math.max(target.stun??0,target.kind==='boss'?.074:.19);
    if(game.t<this.contactCooldown)return;
    this.contactCooldown=game.t+.23;
    const y=(target.spec.height??1.2)*.58;
    game.view.spark(target.x,y,target.z,profile.tint,game.view.mobile?5:10,.69,profile.style,
      Math.atan2(target.z-origin.z,target.x-origin.x));
    this.say(profile.id,.70);
  }

  adapt(unit,origin,source,strike,heavy) {
    const {game}=this;
    if(unit.kind!=='boss'||!origin||source!=='basic'||game.testRun||unit.wardenShadow)return 1;
    const angle=Math.atan2(origin.z-unit.z,origin.x-unit.x);
    let guard=this.adapted.get(unit);
    if(!guard){
      guard={angle,until:0,cooldown:0,count:0,strike:null};
      this.adapted.set(unit,guard);
    }
    if(guard.until>game.t&&frontFacing(unit,origin,arcWidth,guard.angle))return heavy?.73:.49;
    if(!strike||strike===guard.strike||game.t<guard.cooldown)return 1;
    guard.strike=strike;
    if(guard.count&&Math.cos(angle-guard.angle)>.80)guard.count++;
    else Object.assign(guard,{angle,count:1});
    if(guard.count>=3){
      guard.count=0;
      guard.until=game.t+2.14;
      guard.cooldown=game.t+4.4;
      this.say('guardBoss');
    }
    return 1;
  }

  markSpore(attacker,damage) {
    const {game,brazier}=this;
    if(!brazier||!attacker||damage<=0||game.t<this.sporeCooldown||this.spore)return;
    if(!['cultist','wisp','oracle','slime','moth','boss'].includes(attacker.kind))return;
    this.spore={expires:game.t+sporeTime,clean:0};
    this.sporeCooldown=game.t+sporeTime+3;
    this.say('spore',2.4);
  }

  armSigil(unit,player,pattern) {
    const {game}=this;
    if(game.practiceRun||game.discovery||this.target||game.t<this.sigilCooldown||
       (!this.qualified&&game.stage?.floor<20)||unit.kind==='boss'||!['cultist','oracle'].includes(unit.kind)||pattern!=='marked')return false;
    const dx=player.x-unit.x,dz=player.z-unit.z,length=Math.max(.01,Math.hypot(dx,dz));
    const d=Math.min(1.20,length*.35);
    const point={x:player.x-dx/length*d,z:player.z-dz/length*d};
    game.bound(point);
    if(game.isBlocked(point,.46))return false;
    this.target={...point,kind:'expandingSigil',radius:.38,hp:Math.max(6,game.hero.damage*.95),
      born:game.t,expires:game.t+2.23,damage:unit.spec.hurt*.86,owner:unit};
    this.sigilCooldown=game.t+7.6;
    this.say('sigil',2.1);
    return true;
  }

  hitSigil(unit,damage) {
    const {game}=this;
    if(this.target!==unit||unit.hp<=0)return false;
    unit.hp=Math.max(0,unit.hp-damage);
    const broken=unit.hp===0;
    game.view.spark(unit.x,.60,unit.z,sigilInk,broken?14:5,.84,'magic');
    game.audio.impact(broken?'break':'light','metal');
    if(broken){
      this.target=null;
      this.say('shatter');
    }
    return true;
  }

  tickTwin() {
    const {game}=this;
    if(game.duelMonster||this.linkUnavailable||game.t<this.linkCooldown)return;
    if(this.link){
      const {a,b,expires}=this.link;
      if(a.hp<=0||b.hp<=0||distance(a,b)>linkRange||a.possessed||b.possessed){
        this.link=null;
        this.linkCooldown=game.t+5.2;
        this.say('unlink');
        game.view.spark((a.x+b.x)/2,.14,(a.z+b.z)/2,beamInk,game.view.mobile?6:11,.78,'light');
      }else if(game.t>=expires){
        this.link=null;
        this.linkCooldown=game.t+7.8;
        game.view.libraryCast('sustained-arc','line',{x:a.x,y:.35,z:a.z},.56,beamInk,'lightning',
          {target:{x:b.x,y:.35,z:b.z},duration:.62,boss:true});
        if(crossesLink(game.hero,a,b))game.hurt((a.spec.hurt+b.spec.hurt)*.51,game.hero.x,game.hero.z,a,'twin-link');
      }
      return;
    }
    if(!isTwinFloor(game.stage?.floor)){
      this.linkUnavailable=true;
      return;
    }
    const a=game.enemies.find(unit=>unit.kind==='boss'&&!unit.spec.secondary&&unit.hp>0&&!unit.possessed);
    const b=game.enemies.find(unit=>unit.kind==='boss'&&unit.spec.secondary&&unit.hp>0&&!unit.possessed);
    if(!a||!b||distance(a,b)>linkRange-.44||a.phaseGuard>0||b.phaseGuard>0)return;
    this.link={a,b,born:game.t,expires:game.t+linkTime};
    game.audio.play('warning');
    this.say('link',linkTime);
  }

  tick(dt) {
    const {game}=this,h=game.hero;
    this.tickTwin();
    if(this.ledge&&h.terrainLift>.45){
      if(!this.raised)this.say('ledge');
      this.raised+=dt;
      if(!this.thunder&&this.raised>=1.34){
        this.thunder=game.t+.82;
        this.say('lightning',.92);
        game.audio.play('warning');
      }
    } else this.raised=0;
    if(this.thunder&&game.t>=this.thunder){
      this.thunder=0;
      if(h.terrainLift>.45){
        game.view.libraryCast('thunder-strike','area',h,1.12,0xffe7a4,'lightning',{duration:.72,boss:true});
        game.hurt(h.maxHp*.12,h.x,h.z,null,'platform-lightning');
      }
      this.raised=h.terrainLift>.45?-1.2:0;
    }
    if(this.spore){
      const current=this.spore;
      current.clean=distance(h,this.brazier)<1.36?current.clean+dt:0;
      if(current.clean>=.30){
        this.spore=null;
        this.say('clean');
        game.view.spark(h.x,.55,h.z,0xffc671,game.view.mobile?7:12,.68,'light');
      }else if(game.t>=current.expires){
        this.spore=null;
        game.view.libraryCast('venom-pool','area',h,1.6,poisonInk,'poison',{duration:.78,boss:true});
        game.hurt(h.maxHp*.13,h.x,h.z,null,'spore-bloom');
      }
    }
    if(this.target&&game.t>=this.target.expires){
      const sigil=this.target;
      this.target=null;
      game.view.libraryCast('energy-burst','area',sigil,2.9,sigilInk,'void',{duration:.86,boss:true});
      if(distance(h,sigil)<2.9)game.hurt(sigil.damage,sigil.x,sigil.z,sigil.owner,'sigil');
    }
  }

  paint() {
    const {game}=this,h=game.hero;
    if(!this.root.visible||!h)return;
    const t=game.t,subdued=game.view.feedback.subdued;
    const charging=this.holdAge>=guardThreshold;
    const state=charging?(t<this.blockedUntil?'broken':this.holdAge>=fullCharge?'full':'guard'):'';
    if(this.button?.dataset.stance!==state&&this.button)this.button.dataset.stance=state;
    const gauge=Math.round(this.guard*20);
    if(gauge!==this.gaugeValue){
      this.gaugeValue=gauge;
      this.button?.style.setProperty('--stance',gauge*5+'%');
    }
    const hero=this.heroArc.root;
    hero.visible=this.guarding();
    if(hero.visible){
      hero.position.set(h.x,.14+(h.terrainLift??0),h.z);
      hero.rotation.y=-Math.atan2(h.dz,h.dx);
      this.heroArc.line.material.opacity=state==='full'?.91:.61;
      this.heroArc.sweep.material.opacity=state==='full'?.26:.16;
    }
    let active=0;
    for(const [unit,guard] of this.adapted){
      if(unit.hp<=0||!game.enemies.includes(unit)){
        this.adapted.delete(unit);
        continue;
      }
      if(guard.until<=t||active>=this.enemyArcs.length)continue;
      const {root,line}=this.enemyArcs[active++];
      root.visible=true;
      root.position.set(unit.x,.17,unit.z);
      root.rotation.y=-guard.angle;
      root.scale.setScalar((unit.bodyScale??1)*1.5);
      line.material.opacity=subdued?.8:.74+Math.sin(t*20)*.16;
    }
    for(;active<this.enemyArcs.length;active++)this.enemyArcs[active].root.visible=false;
    const {line,sparks}=this.linkArt;
    line.visible=!!this.link;
    if(this.link){
      const {a,b,born}=this.link;
      const progress=clamp((t-born)/linkTime);
      line.position.set(a.x,.01,a.z);
      line.scale.x=distance(a,b);
      line.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);
      this.linkArt.bars[0].material.opacity=.14+.29*progress;
      sparks.position.x=subdued?.52:(t-born)*1.7%1;
      sparks.scale.x=1/Math.max(.5,line.scale.x);
    }
    const {fire,flame,halo}=this.cleanseArt;
    if(fire.visible){
      flame.scale.set(.81,subdued?1.25:1.25+.38*Math.sin(t*11),.81);
      flame.rotation.y=subdued?0:t*3;
      halo.material.opacity=this.spore?.72:.36;
    }
    this.sporeArt.visible=!!this.spore;
    if(this.spore){
      this.sporeArt.position.set(h.x,(h.terrainLift??0)+.062,h.z);
      this.sporeArt.material.opacity=this.spore.expires-t<1.35?.89:.52;
    }
    this.raisedArt.visible=!!this.thunder;
    if(this.thunder&&this.ledge){
      this.raisedArt.position.set(this.ledge.x,.764,this.ledge.z);
      this.raisedArt.scale.setScalar(1+.55*clamp((.82-this.thunder+t)/.82));
    }
    const {mark,core,cage,edge,field}=this.sigilArt;
    mark.visible=!!this.target;
    if(this.target){
      const {x,z,born,expires}=this.target;
      const p=clamp((t-born)/(expires-born));
      mark.position.set(x,0,z);
      edge.scale.setScalar(.55+2.35*p);
      field.scale.copy(edge.scale);
      field.material.opacity=.12+.16*p;
      core.rotation.y=subdued?0:t*3.7;
      cage.rotation.y=-core.rotation.y*.57;
    }
  }
}
