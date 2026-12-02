import {insideArena, onArenaHazard} from './arena-draw.mjs?v=shifting-2';
import {rehearsalLane} from './dodge-rehearsal.mjs';
import {local} from './journey-copy.mjs';

export const reversalRadius = 1.72;
const radius = reversalRadius;
const impact = .35;
const stone = 0xa3ffcf;
const mirror = 0x84d9ff;
const brass = 0xffce86;
const bellFloors=new Set([35,45,55,65,85,95]);
const pillarLessonKey = 'meow-revelation.pillar-counter-learned';
const gap = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const along = (start,dx,dz,length) => ({x:start.x+dx*length,z:start.z+dz*length});

export function bossDamageScale(unit,source,testMode=false) {
  if (unit.kind!=='boss'||testMode||source==='counter') return 1;
  return unit.exposed>0?.92:.48;
}

function placements(game,withBell) {
  const plans = [game.bossArena?.encounter.first,game.bossArena?.encounter.last].filter(Boolean);
  const hazards = plans.flatMap(plan=>plan.hazards??[]);
  const fixtures = plans.flatMap(plan=>[...(plan.sites??[]),...(plan.pillars??[])]);
  const side = ((game.routeSeed??0)+game.stage.floor)%2 ? 1 : -1;
  const depth = ((game.routeSeed??0)>>>2)%3;
  const spots = [];
  for (const z of [3+depth,6+depth,1,-1.6,8.3]) {
    for (const x of [3.7,-3.7,6.1,-6.1,8.35,-8.35]) spots.push({x:x*side,z});
  }
  const used = [];
  for (const kind of withBell?['mirror','pillar','bell']:['mirror','pillar']) {
    const width = kind==='pillar'?.73:0;
    const candidates = spots.filter(point=>insideArena(point,radius+.08)
      && !game.isBlocked(point,width+.56)
      && gap(point,game.hero)>radius+.28
      && used.every(site=>gap(site,point)>radius*2));
    const safe = candidates.find(point=>fixtures.every(item=>gap(item,point)>(item.radius??.63)+radius)
      && hazards.every(zone=>!onArenaHazard(point,zone,.44)));
    const site = safe??candidates[0];
    if (site) used.push({...site,kind,radius:width,ink:kind==='pillar'?stone:kind==='bell'?brass:mirror});
  }
  return used;
}

function targetLine(point,start,dx,dz,length,width) {
  const x=point.x-start.x,z=point.z-start.z;
  const projection=x*dx+z*dz;
  return projection>=-.28&&projection<=length+.34&&Math.abs(x*dz-z*dx)<width;
}

export class BossReversal {
  constructor(game) {
    this.game = game;
    const chain=game.stage.boss&&bellFloors.has(game.stage.floor)&&!game.duelMonster;
    const points=placements(game,chain);
    this.sites = points.filter(point=>point.kind!=='bell');
    this.bell=points.find(point=>point.kind==='bell');
    if(this.bell)this.rope={x:this.bell.x,z:this.bell.z,kind:'arenaRope',hp:1,age:1};
    this.readyAt = 0;
    this.pillarLesson=game.stage.floor===5&&!game.testRun&&!game.practiceRun&&!game.duelMonster;
    if(this.pillarLesson){
      try{this.pillarLesson=globalThis.localStorage?.getItem(pillarLessonKey)!=='yes';}
      catch{ /* Keep the lesson available when local storage is blocked. */ }
    }
  }

  blocks(unit,margin,previous) {
    return this.sites.some(site=>site.kind==='pillar'&&!(site.cracked&&unit.kind==='projectile')&&gap(unit,site)<site.radius+margin
      &&(!previous||gap(unit,site)<=gap(previous,site)));
  }

  projectileCover(projectile,oldX,oldZ) {
    const cover=this.sites.find(site=>site.cracked&&site.coverUntil>this.game.t);
    if(!cover)return false;
    const dx=projectile.x-oldX,dz=projectile.z-oldZ;
    const step=Math.min(1,Math.max(0,((cover.x-oldX)*dx+(cover.z-oldZ)*dz)/Math.max(.001,dx*dx+dz*dz)));
    if(Math.hypot(oldX+dx*step-cover.x,oldZ+dz*step-cover.z)>1.18)return false;
    if(this.game.t>(cover.deflectCueAt??-Infinity)){
      cover.deflectCueAt=this.game.t+.15;
      this.game.view.libraryCast('prism-parry','area',{x:cover.x,y:.56,z:cover.z},.74,brass,'stone',
        {boss:true,duration:.28,primary:false});
    }
    return true;
  }

  cutRope(rope) {
    if(rope!==this.rope||!rope?.hp||this.bell.fallen)return false;
    rope.hp=0;
    this.bell.armed=true;
    this.game.view.libraryCast('prism-parry','area',{x:rope.x,y:2.13,z:rope.z},.82,brass,'gold',
      {boss:true,duration:.55});
    this.game.audio.play('blessing');
    return true;
  }

  closeToRope() {
    return this.rope?.hp>0&&gap(this.rope,this.game.hero)<1.6;
  }

  cutNearby() {
    return this.closeToRope()&&this.cutRope(this.rope);
  }

  updatePrompt(input) {
    if(!this.closeToRope())return false;
    const button=this.game.ui.inspect;
    const label=local('割斷吊鐘繩索','割断吊钟绳索','Cut the bell rope','鐘の縄を切る');
    button.hidden=false;
    const caption=button.querySelector('span');
    if(caption.textContent!==label)caption.textContent=label;
    if(input.interact)this.cutNearby();
    return true;
  }

  get cue() {
    if(this.pillarLesson&&(this.windup??this.dash)?.attack.site.kind==='pillar'){
      return '石柱已鎖定 · 向紅線兩側翻滾';
    }
    if(this.windup||this.dash)return '頭目鎖定機關 · 離開紅線';
    if(this.game.t<this.readyAt)return '場地機關重新蓄力';
    const arena=this.game.bossArena;
    if(arena?.locked&&arena.plan.mode==='break')return '用石柱或銅鏡引頭目擊碎封印';
    if(this.bell?.armed&&!this.bell.fallen)return local(
      '吊鐘已鬆開 · 引頭目直衝鐘環，再閃開','吊钟已松开 · 引首领直冲钟环，再闪开',
      'Bell primed. Bait a charge through its ring, then dodge aside.',
      '鐘の準備完了。突進を鐘の輪へ誘い、横に回避。');
    if(this.rope?.hp>0)return local(
      '靠近吊鐘割繩 · 頭目衝到鐘下時可反制','靠近吊钟割绳 · 首领冲到钟下时可反制',
      'Cut the rope, then lure the boss under the bell.','鐘の縄を切り、ボスを真下へ誘い込む。');
    return '踏入光環，借石柱或銅鏡反制頭目';
  }

  nearby() {
    const hero=this.game.hero;
    return this.bell?.armed&&!this.bell.fallen&&gap(hero,this.bell)<radius?this.bell
      :this.sites.find(point=>gap(point,hero)<radius);
  }

  tryLure(unit) {
    const {game}=this;
    if (this.windup||this.dash||game.t<this.readyAt||unit.phaseGuard>0||unit.phaseChange) return false;
    const site = this.nearby();
    if (!site) return false;
    const length=gap(site,unit);
    if(length<1.85||length>18)return false;
    const dx=(site.x-unit.x)/length,dz=(site.z-unit.z)/length;
    const start={x:unit.x,z:unit.z};
    const contact=site.kind==='pillar' ? length-site.radius-.32 : length;
    const reach=length+(site.kind==='mirror'?.78:1.14);
    if(!targetLine(game.hero,start,dx,dz,reach,.67))return false;
    const charges=site.kind!=='mirror';
    if(charges){
      if(site.kind==='pillar'&&!targetLine(game.hero,site,dx,dz,1.78,.67))return false;
      for(let distance=.65;distance<contact-.30;distance+=.65){
        if(game.isBlocked(along(start,dx,dz,distance),.24))return false;
      }
    }
    const time=site.kind==='bell'?1.52:charges?1.37:1.48;
    const attack={reversal:true,pattern:charges?'counterCharge':'lance',time,windup:time,
      dx,dz,start,site,contact,reach,phase:unit.bossPhase};
    unit.attack=attack;
    unit.kx=unit.kz=0;
    if(Math.abs(dx)>.10)unit.face=Math.sign(dx);
    this.windup={unit,attack};
    this.readyAt=game.t+2.95;
    const center=along(start,dx,dz,reach*.5);
    game.view.warning('line',center.x,center.z,reach,time,-Math.atan2(dz,dx),.70,0xff715c,
      ()=>unit.hp>0&&unit.attack===attack&&this.windup?.attack===attack);
    if(site.kind==='bell')game.view.warning('circle',site.x,site.z,1.75,time+contact/25,0,0,brass,
      ()=>unit.hp>0&&!site.fallen&&(this.windup?.attack===attack||this.dash?.attack===attack),
      undefined,undefined,true);
    game.warnEnemyAttack(unit);
    return true;
  }

  release(unit,attack) {
    this.windup=null;
    if(unit.hp<=0||unit.phaseGuard>0||unit.bossPhase!==attack.phase)return;
    unit.motion={pattern:attack.pattern,dx:attack.dx,dz:attack.dz,age:0};
    const {start,dx,dz,reach}=attack;
    const center=along(start,dx,dz,reach*.5);
    this.game.view.bossSpell?.({owner:unit,windup:attack,source:start,kind:'line',pattern:attack.pattern,
      ...center,radius:reach,angle:Math.atan2(dz,dx),width:.73,tint:attack.site.ink});
    if(attack.site.kind!=='mirror'){
      this.dash={unit,attack,travel:0};
      return;
    }
    const {game}=this;
    const {site}=attack;
    if(targetLine(game.hero,start,dx,dz,reach,.73))game.hurt(unit.spec.hurt*.75,start.x,start.z,unit,'lance',
      {...rehearsalLane(start,dx,dz,reach,.73,site.ink,unit.spec.effect),notice:attack.windup});
    if(game.state==='play')this.impact(unit,site);
  }

  tick(dt) {
    if(this.windup){
      const {unit,attack}=this.windup;
      if(unit.attack!==attack||unit.hp<=0||unit.bossPhase!==attack.phase||unit.phaseChange){
        if(unit.attack===attack)unit.attack=null;
        this.windup=null;
      }
    }
    if(!this.dash)return;
    const {game}=this;
    const dash=this.dash;
    const {unit,attack}=dash;
    if(unit.hp<=0||unit.phaseGuard>0||unit.bossPhase!==attack.phase||unit.phaseChange){
      this.dash=null;return;
    }
    const {site,start,dx,dz,contact}=attack;
    const from=along(start,dx,dz,dash.travel);
    const next=Math.min(contact,dash.travel+25*dt);
    const position=along(start,dx,dz,next);
    if(!dash.hitHero&&targetLine(game.hero,from,dx,dz,next-dash.travel,.77)){
      dash.hitHero=game.hurt(unit.spec.hurt*.85,from.x,from.z,unit,'counterCharge',
        {...rehearsalLane(start,dx,dz,contact,.77,site.ink,unit.spec.effect),notice:attack.windup});
    }
    unit.x=position.x;unit.z=position.z;unit.move=1;
    dash.travel=next;
    if(next<contact)return;
    this.dash=null;
    if(game.state==='play'){
      if(site.kind==='bell'&&!dash.hitHero&&gap(game.hero,site)<1.75){
        game.hurt(unit.spec.hurt*.68,site.x,site.z,unit,'burst',
          {kind:'circle',...site,radius:1.75,notice:attack.windup+contact/25,tint:brass,effect:'gold',pattern:'burst'});
      }
      if(this.pillarLesson&&!dash.hitHero){
        this.pillarLesson=false;
        try{globalThis.localStorage?.setItem(pillarLessonKey,'yes');}
        catch{ /* Still close the lesson for this encounter. */ }
      }
      this.impact(unit,site);
    }
  }

  impact(unit,site) {
    const {game}=this;
    if(site.kind==='bell'&&site.fallen)return;
    if(site.kind==='bell'){
      site.fallen=true;
      site.droppedAt=game.t;
    }
    if(this.bell&&site.kind==='pillar'){
      site.cracked=true;
      site.coverUntil=game.t+6.5;
    }
    const arena=game.bossArena?.boss===unit ? game.bossArena : null;
    if(arena?.locked&&arena.plan.mode==='break'){
      const seals=arena.points.filter(point=>!point.done);
      const seal=seals.reduce((nearest,point)=>!nearest||gap(point,site)<gap(nearest,site)?point:nearest,null);
      if(seal){
        game.view.libraryCast('arc-ray','line',{x:site.x,y:.95,z:site.z},.42,site.ink,'lightning',
          {boss:true,target:{x:seal.x,y:.75,z:seal.z},duration:.48,primary:false});
        arena.hit(seal,seal.hp);
      }
    }
    unit.attack=null;
    unit.motion=null;
    unit.move=0;
    unit.kx=unit.kz=0;
    unit.recover=Math.max(unit.recover,1.8);
    const phase=unit.bossPhase;
    const asset=site.kind==='bell'?'shockwave':site.kind==='pillar'?'ice-shatter':'prism-parry';
    const impactRadius=site.kind==='bell'?1.75:site.kind==='pillar'?1.82:1.55;
    game.view.libraryCast(asset,'area',site,impactRadius,site.ink,'gold',{boss:true,duration:.75});
    game.view.feedback.kick(.19,.25);
    if(!arena?.locked)game.hit(unit,unit.spec.hp*(site.kind==='bell'?.48:impact),site,0,site.ink,'heavy',undefined,'counter');
    const exposed=unit.hp>0&&unit.bossPhase===phase&&!arena?.locked;
    if(unit.hp>0&&unit.bossPhase===phase){
      unit.stun=Math.max(unit.stun??0,1.72);
      unit.exposed=Math.max(unit.exposed,2.35);
    }
    if(!game.counterFeedback?.(unit,site,exposed))game.audio.play('heavy');
  }
}
