import {awakeningFx} from './relic-awakening-fx.mjs?v=forged-arsenal-1';
import {chaseSummon,clearSummonShot,focusSummon} from './summon-combat.mjs?v=boss-borrow-1';
import {castMiracle,miracleFootprint} from './relic-miracles.mjs?v=forged-arsenal-1';
import {blendPose,enemyPose} from './combat-motion.mjs?v=forged-arsenal-1';
import {telegraph} from './threats.mjs?v=skill-finish-1';
import {hunterSignature} from './relic-hunt.mjs?v=skill-finish-1';
import {moonSlashPattern} from './warden-moon-slash.mjs';
import {moonPincerPreview} from './warden-moon-assist.mjs';
import {wardenReinforcementMove,wardenReinforcementSpecs,wardenSummonPattern} from './warden-reinforcements.mjs?v=skill-finish-1';

const TAU=Math.PI*2;
const point=(o,a,d)=>({x:o.x+Math.cos(a)*d,z:o.z+Math.sin(a)*d});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x);
const height=(p,y=.65)=>({x:p.x,y,z:p.z});
const eligible=(u,t)=>u.hp>0&&!u.possessed&&u.age>=.23&&!(u.turnedUntil>t);

function nearest(game,from,radius,exclude=new Set(),regular=false){
  let result;
  for(const unit of game.enemies){
    if(!eligible(unit,game.t)||exclude.has(unit)||(regular&&unit.kind==='boss'))continue;
    const d=gap(unit,from);
    if(d<radius){result=unit;radius=d;}
  }
  return result;
}

function segmentDistance(p,a,b){
  const dx=b.x-a.x,dz=b.z-a.z;
  const along=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(p.x-a.x-along*dx,p.z-a.z-along*dz);
}

function oppositeSide(a,b,c,p){
  const side=(v)=>(b.x-a.x)*(v.z-a.z)-(b.z-a.z)*(v.x-a.x);
  return side(p)*side(c)<-1e-5;
}

function withinTriangle(p,[a,b,c]){
  return !oppositeSide(a,b,c,p)&&!oppositeSide(b,c,a,p)&&!oppositeSide(c,a,b,p);
}

function figure(game,at,life,{spec,scale=1,fade=.95,weapon,boss=false,phase=0}={}){
  const {view}=game;
  const unit={x:at.x,z:at.z,dx:1,dz:0,face:1,kind:boss?'boss':'imp',spec,
    age:1,hp:100,bodyScale:scale,bossPhase:phase};
  const visual=view.createActor(spec?.frame??0,(spec?.height??2.68)*scale);
  if(spec?.model||spec?.bestiary)view.prepareBoss(visual,{...spec,height:spec.height*scale});
  else if(weapon)view.equip(visual,weapon);
  unit.visual=visual;
  const entry={unit,visual,fade,start:game.t,until:game.t+life,weapon:!!weapon};
  (game.awakenedFigures??=[]).push(entry);
  return entry;
}

function removeFigure(view,entry){
  if(entry.weapon)view.removeEquippedActor(entry.visual);
  else view.removeActor(entry.visual);
}

export function clearAwakenings(game){
  for(const entry of game.awakenedFigures??[])removeFigure(game.view,entry);
  game.awakenedFigures=[];
  if(game.hero?.awakeningForm?.host)game.hero.awakeningForm.host.possessed=false;
  if(game.hero)game.hero.awakeningForm=null;
}

export function updateAwakenings(game,dt){
  const {hero,view,t}=game;
  const form=hero.awakeningForm;
  if(form&&!activeAwakening(game)){
    hero.awakeningForm=null;
    if(form.host){
      form.host.possessed=false;
      form.host.attack=null;
      form.host.recover=.62;
      view.shock(form.host.x,form.host.z,form.host.spec.tint,1.5,.72);
    }
  }else if(form?.host){
    syncAwakening(game);
    stepEchoAttack(game,form.host,dt);
    if(game.state==='preview'&&t>=form.deck.next)castAwakeningMove(game,{x:1,z:0});
  }
  for(let i=(game.awakenedFigures?.length??0)-1;i>=0;i--){
    const entry=game.awakenedFigures[i];
    if(entry.until<=t){removeFigure(view,entry);game.awakenedFigures.splice(i,1);continue;}
    const {unit}=entry;
    entry.update?.(unit,dt);
    const dash=unit.motion?.dash;
    const trail=dash?Math.max(0,1-unit.motion.age/.16)**2:0;
    const pose={frame:entry.strikeUntil>t?2:entry.follow?1:unit.spec?.frame??0,
      face:unit.face,modelScale:entry.weapon?unit.bodyScale:1,tilt:0,squash:1,bob:.08+Math.sin((t-entry.start)*9)*.065,
      offsetX:dash?dash.x*trail:0,offsetZ:dash?dash.z*trail:0,
      fade:Math.min(entry.fade,(entry.until-t)*5),
      aura:.68,rim:entry.tint??0xcdeec8,heading:Math.atan2(unit.dx,unit.dz),stepWeight:unit.move??(entry.follow?.68:0),
      phase:unit.bossPhase,dt};
    view.actor(entry.visual,unit,entry.echo?blendPose(pose,enemyPose(unit)):pose);
  }
}

export const activeAwakening=game=>{
  const form=game.hero.awakeningForm;
  return form?.until>game.t&&(!form.host||form.host.hp>0)?form:null;
};

export const hunterFormReady=(defeated,weapon,roll)=>
  !!weapon.guardian&&!!defeated?.has(weapon.id)&&roll<.5;

export function bossEchoMoves(spec){
  return [...new Set([...spec.attacks,spec.finishing,spec.lastFinishing,spec.reinforcementMove,
    ...(spec.finalWarden?[moonSlashPattern,moonPincerPreview,wardenSummonPattern]:[]),
    spec.relicWeapon?'relic-signature':null].filter(Boolean))];
}

function syncEcho(unit,hero){
  unit.x=hero.x;unit.z=hero.z;
  unit.move=hero.move;
  if(!unit.attack&&!unit.motion){
    unit.dx=hero.dx;unit.dz=hero.dz;unit.face=hero.face;
  }
}

export function syncAwakening(game){
  const form=activeAwakening(game);
  const unit=form?.host??form?.figure?.unit;
  if(unit)syncEcho(unit,game.hero);
}

function aimedEchoTarget(origin,aim){
  return gap(origin,aim.center)>.04?aim.center:{x:origin.x+aim.dx*.08,z:origin.z+aim.dz*.08};
}

export function awakeningMoveFootprint(game,aim){
  const form=activeAwakening(game);
  if(!form)return null;
  const {deck}=form,unit=form.host??form.figure.unit;
  const pattern=deck.moves[deck.index%deck.moves.length];
  const origin=game.hero,target=aimedEchoTarget(origin,aim);
  const areas=[];
  const preview=area=>areas.push(area);
  const friendly={instant:unit.kind==='boss',assist:wardenReinforcementMove(deck.pincers)};
  if(pattern==='relic-signature'){
    const heading=angle(origin,target);
    hunterSignature(game,unit,unit.spec.relicWeapon,{dx:Math.cos(heading),dz:Math.sin(heading),windup:0},target,0,friendly,preview);
  }else telegraph(game,pattern,origin,target,{delay:0,damage:0,radius:unit.spec.radius,owner:unit,phase:unit.bossPhase,friendly,preview});
  return {areas:areas.sort((a,b)=>a.delay-b.delay)};
}

function startEchoAttack(game,unit,deck,target){
  const pattern=deck.moves[deck.index++%deck.moves.length];
  const a=angle(unit,target),dx=Math.cos(a),dz=Math.sin(a);
  Object.assign(unit,{dx,dz,face:dx>=0?1:-1});
  const instant=unit.kind==='boss';
  const windup=instant?0:.23;
  const attack={pattern,dx,dz,windup,time:windup,echo:true};
  if(!instant)unit.attack=attack;
  const friendly={
    credit:deck.credit,heal:deck.heal,instant,
    assist:pattern===moonPincerPreview?wardenReinforcementMove(deck.pincers++):null,
    rally:hazard=>{
      const {hero}=game;
      if(gap(hero,hazard)>hazard.radius)return;
      const previous=hero.relicHaste;
      hero.relicHaste={until:Math.max(previous?.until??0,game.t+2.1),
        speed:Math.max(previous?.until>game.t?previous.speed:1,1.19)};
    },
    summon:hazard=>{
      if(deck.depth||deck.summons>=2)return;
      const index=deck.summons++;
      const warden=hazard.pattern===wardenSummonPattern;
      const spec=warden?wardenReinforcementSpecs(game.difficulty)[index]:game.awakeningMinionSpec?.(index);
      if(spec)summonEcho(game,{spec,phase:0},hazard,deck.damage*.55,deck.credit,{boss:warden,depth:1,life:4.8});
    },
  };
  const options={delay:windup,damage:deck.damage*(deck.index%deck.moves.length===0?.94:.79),
    radius:unit.spec.radius,owner:unit,phase:unit.bossPhase,friendly};
  if(pattern==='relic-signature')hunterSignature(game,unit,unit.spec.relicWeapon,attack,target,options.damage,friendly);
  else attack.landing=telegraph(game,pattern,unit,target,options);
  if(instant)releaseEchoAttack(game,unit,attack);
  else game.audio.play?.('warning');
}

function stepEchoAttack(game,unit,dt){
  if(unit.motion){
    unit.motion.age+=dt;
    if(unit.motion.age>=.42)unit.motion=null;
  }
  const attack=unit.attack;
  if(!attack?.echo)return;
  attack.time-=dt;
  if(attack.time<=0)releaseEchoAttack(game,unit,attack);
}

function releaseEchoAttack(game,unit,attack){
  const {pattern,dx,dz,landing}=attack;
  unit.attack=null;
  unit.motion={pattern,dx,dz,age:0};
  if(unit.spec.finalWarden)game.audio.wardenStrike?.(unit.bossPhase,'release');
  else game.audio.release?.(pattern,unit.kind==='boss',unit.spec.bestiary?.id);
  const form=activeAwakening(game);
  const mover=(form?.host??form?.figure?.unit)===unit?game.hero:unit;
  if(landing){
    const origin={x:unit.x,z:unit.z};
    if(pattern==='blink')game.view.bolt(height(unit,.72),height(landing,.61),unit.spec.tint,1.65);
    Object.assign(mover,landing);
    Object.assign(unit,landing);
    if(pattern==='pounce'&&gap(origin,landing)>.3){
      unit.motion.dash={x:origin.x-landing.x,z:origin.z-landing.z};
      game.view.motion?.enemyTrail(origin,unit);
    }
  }else if(pattern==='pounce'){
    for(let i=0;i<5;i++)if(game.moveUnit(mover,dx*.35,dz*.35,.38)<.04)break;
    if(mover!==unit)syncEcho(unit,mover);
  }
  if(unit.kind==='boss')game.view.bossSkillRelease?.(unit,Math.atan2(dz,dx));
}

function echoDeck(spec,damage,credit,heal=false,depth=0){
  return {moves:bossEchoMoves(spec),index:0,damage,credit,heal,depth,summons:0,pincers:0,next:0};
}

function summonEcho(game,{spec,phase},point,damage,credit,{boss=true,depth=0,life=9,relic}={}){
  const spawn={x:point.x,z:point.z};
  game.bound(spawn);
  const entry=figure(game,game.isBlocked(spawn,.38)?game.hero:spawn,life,{spec,phase,scale:2,boss});
  const deck=echoDeck(spec,damage,credit,false,depth),tracker={};
  entry.echo=true;
  entry.tint=spec.tint;
  awakeningFx(game.view,'crown',spawn,spec.tint,{size:2.16,y:.32,life:1,lift:2},relic);
  deck.next=game.t+(boss?0:.22);
  entry.update=(unit,dt)=>{
    stepEchoAttack(game,unit,dt);
    const target=!game.discovery&&focusSummon(game,tracker,unit);
    if(!target||unit.attack){unit.move=0;return;}
    const near=gap(unit,target)<(boss?2.4:1.8);
    if(!near||!clearSummonShot(game,unit,target)){
      unit.move=chaseSummon(game,unit,target,dt*10,.42)>.005?.95:0;
    }else unit.move=0;
    const move=deck.moves[deck.index%deck.moves.length];
    const reach=move==='burst'?2.4:6.1;
    if(game.t>=deck.next&&gap(unit,target)<=reach&&clearSummonShot(game,unit,target)){
      deck.next=game.t+.59;
      startEchoAttack(game,unit,deck,target);
    }
  };
  return entry;
}

export function startBossForm(game,{spec,phase=0},damage,credit='skill',heal=false){
  const {hero,view}=game;
  const entry=figure(game,hero,8,{spec,phase,scale:1.6,boss:true});
  entry.echo=true;entry.tint=spec.tint;entry.follow=true;
  const deck=echoDeck(spec,damage,credit,heal);
  hero.awakeningForm={figure:entry,deck,until:entry.until};
  entry.update=(unit,dt)=>{
    syncEcho(unit,hero);
    stepEchoAttack(game,unit,dt);
    if(game.state==='preview'&&game.t>=deck.next)castAwakeningMove(game,{x:1,z:0});
  };
  awakeningFx(view,'crown',hero,spec.tint,{size:1.62,y:2.5,lift:1.4,life:.67,spin:3},heal?game.weapon?.id:undefined);
  if(game.state!=='preview')game.announce?.('頭目化',spec.name,'用攻擊或技能掣輪流出招。',1.65);
}

export function castAwakeningMove(game,input,aim){
  const form=activeAwakening(game);
  if(!form)return false;
  const unit=form.host??form.figure.unit;
  const {hero}=game,deck=form.deck;
  if(game.t<deck.next||unit.attack||!deck.moves.length)return true;
  syncEcho(unit,hero);
  const range=unit.spec.reach;
  const [dx,dz]=aim?[aim.dx,aim.dz]:game.aim(input,Math.max(6,range));
  const bearing=Math.atan2(dz,dx);
  const foe=!aim&&nearest(game,unit,range+.7,new Set(game.enemies
    .filter(enemy=>Math.cos(angle(unit,enemy)-bearing)<=.82)));
  const target=aim?aimedEchoTarget(unit,aim):(foe?{x:foe.x,z:foe.z}:point(unit,bearing,Math.min(range,3.4)));
  hero.dx=dx;hero.dz=dz;hero.face=dx>=0?1:-1;
  deck.next=game.t+.44;
  startEchoAttack(game,unit,deck,target);
  return true;
}

export function updateTurnedEnemy(game,unit,dt){
  if(!(unit.turnedUntil>game.t))return false;
  const target=focusSummon(game,unit.turnedFocus??={},game.hero);
  if(!target){unit.turnedTarget=null;unit.move=0;return true;}
  const d=gap(unit,target),a=angle(unit,target);
  unit.face=Math.cos(a)>=0?1:-1;
  unit.turnedTarget=target;
  const reach=1.42+(target.kind==='boss'?.36*(target.bodyScale??1):0);
  if(d>reach||!clearSummonShot(game,unit,target)){
    unit.move=chaseSummon(game,unit,target,dt*8,.30)>.005?.95:0;
  }
  else if(unit.turnedAttack<=game.t){
    unit.turnedAttack=game.t+.32;
    unit.move=0;
    game.view.slash(unit.x,unit.z,Math.cos(a),Math.sin(a),unit.turnedWeapon.tone,1.75,true);
    game.hit(target,unit.turnedPower*.81,unit,.58,unit.turnedWeapon.tone,'light',undefined,unit.turnedCredit);
  }
  return true;
}

export function awakeningFootprint(weapon,hero,range,direction,center,rank){
  if(weapon.awakening.miracle)return miracleFootprint(weapon,hero,range,direction,center);
  const {aim,kind}=weapon.awakening;
  const r=weapon.spell.radius;
  const area=(o,radius)=>({area:{x:o.x,z:o.z,radius}});
  const lane=(o,width,length=range)=>({lane:{x:o.x+direction.dx*length/2,z:o.z+direction.dz*length/2,...direction,width,length}});
  if(kind==='dam')return {lane:{...center,dx:-direction.dz,dz:direction.dx,length:5.0,width:1.0}};
  if(kind==='tripwire')return lane(hero,1.6,4.67);
  if(kind==='rail')return lane(hero,1.45,Math.min(range,8.7));
  if(aim==='self')return area(hero,{clones:4.5,giant:3.15,sweep:3.95,orbit:3.02,haste:2.09,rift:2.46,form:3.59}[kind]??r);
  if(aim==='line')return lane(hero,kind==='fan'?range*Math.sin(.705):kind==='wheels'?2.5:Math.max(.8,r*.7));
  const targetRadius={freeze:Math.max(2.8,r*1.25),cage:2.67,prism:r*1.08,boss:4.5,seekers:4.6}[kind]??r+1.2;
  return area(center,targetRadius*(1+Math.min(rank,3)*.025));
}

export function castAwakening(game,context){
  const {hero,view,weapon}=game;
  if(weapon.awakening.miracle)return castMiracle(game,context);
  const {origin,center,bearing,range,radius,damage,credit,strike,schedule}=context;
  const {kind}=weapon.awakening;
  const tint=weapon.tone;
  const ahead=(p,a,d)=>{const q=point(p,a,d);game.bound(q);return q;};
  const fx=(shape,p,options={})=>awakeningFx(view,shape,p,tint,options,weapon.id);
  const burst=(p,r,power=1,force=.8)=>context.burst(p,r,power,0,false,force);
  const line=(a,b,width,scale,force,visited=new Set())=>{
    for(const foe of [...game.enemies,...game.breakables(),...(game.bossArena?.targets??[])]){
      if(foe.hp<=0||foe.turnedUntil>game.t||visited.has(foe)||segmentDistance(foe,a,b)>width+(foe.kind==='boss'?.55:0))continue;
      visited.add(foe);strike(foe,a,scale,force);
    }
  };
  const trace=(a,b,shape='blade',life=.36,size=.64,y=.5)=>fx(shape,a,{life,size,y,angle:-angle(a,b),dx:b.x-a.x,dz:b.z-a.z,spin:shape==='wheel'?20:0});
  const tri=(r,shape)=>[0,1,2].map(i=>{
    const p=ahead(center,bearing+i*TAU/3,r);
    fx(shape,p,{size:.56,y:1.15,lift:.45,life:1.16,spin:5});return p;
  });

  switch(kind){
    case 'clones': {
      fx('shadowWing',hero,{y:1.1,size:1.4,life:.60,angle:-bearing,lift:.74,growth:.37});
      for(const side of [-1,1]){
        const ghost=figure(game,ahead(hero,bearing+side*1.92,1.9),5,{weapon,scale:2,fade:.63});
        ghost.follow=true;ghost.tint=tint;
        const tracker={};
        let next=game.t+(side>0?.30:.12);
        ghost.update=(unit,dt)=>{
          const target=!game.discovery&&focusSummon(game,tracker,hero);
          const goal=target||ahead(hero,Math.atan2(hero.dz,hero.dx)+side*1.92,1.95);
          const a=angle(unit,goal),distance=gap(unit,goal);
          unit.dx=Math.cos(a);unit.dz=Math.sin(a);unit.face=unit.dx>=0?1:-1;
          const reach=1.76+(target?.kind==='boss'?.34*(target.bodyScale??1):0);
          if(!target||distance>reach||!clearSummonShot(game,unit,target)){
            chaseSummon(game,unit,goal,dt*11,.25);
            return;
          }
          if(game.t<next)return;
          next=game.t+.46;
          ghost.strikeUntil=game.t+.22;
          const start={x:unit.x,z:unit.z};
          chaseSummon(game,unit,goal,.37,.25);
          view.motion.rush(start,unit,tint);
          view.slash(unit.x,unit.z,unit.dx,unit.dz,tint,2.05,true);
          strike(target,unit,.48,.52);
        };
      }
      break;
    }
    case 'prism': {
      const nodes=tri(radius*.85,'mirror');
      fx('prism',center,{size:radius*.92,life:1,angle:-bearing,spin:.35});
      for(let i=0;i<3;i++)schedule(.16+i*.16,()=>{
        const a=nodes[i],b=nodes[(i+1)%3];
        view.thrust(a.x,a.z,Math.cos(angle(a,b)),Math.sin(angle(a,b)),gap(a,b),tint,true);line(a,b,.78,.49,.52);
      });
      schedule(.84,()=>{view.relicColumn(weapon,center,radius*1.02);burst(center,radius*1.08,1.92,1.2);});
      break;
    }
    case 'capacitor': {
      const used=new Set();let current=origin;
      for(let i=0;i<5;i++)schedule(.11+i*.20,()=>{
        const next=nearest(game,i?current:center,i?4.2:radius+1.2,used);
        if(!next){if(i===0){trace(origin,center,'relay');burst(center,1.35,.81);}return;}
        used.add(next);trace(current,next,'relay',.17,.47+i*.10);
        view.bolt(height(current),height(next,1.1),tint,1.85);strike(next,current,1.05+i*.29,.77);
        current={x:next.x,z:next.z};
      });
      break;
    }
    case 'rail': {
      const rail=Math.min(range,8.7),end=ahead(origin,bearing,rail);
      fx('wire',point(origin,bearing,rail*.5),{size:rail*.5,angle:Math.PI/2-bearing,life:1.1});
      for(let i=0;i<5;i++)schedule(.40+i*.15,()=>{
        const p=ahead(origin,bearing,rail*(1-i*.20));
        view.bolt(height(p,3.75),height(p,.1),tint,2.12);burst(p,1.45,1.18,1.05);
      });
      trace(origin,end,'relay',.26,.55);
      break;
    }
    case 'tripwire': {
      const traps=Array.from({length:3},(_,i)=>{
        const p=ahead(origin,bearing,1.45+i*1.61);
        const ends=[point(p,bearing+Math.PI/2,1.6),point(p,bearing-Math.PI/2,1.6)];
        fx('wire',p,{size:1.60,angle:-bearing,life:4.0});fx('trap',p,{size:.53,life:4.0});
        return {p,ends,sprung:false};
      });
      for(let i=0;i<20;i++)schedule(.09+i*.20,()=>{
        for(const trap of traps){
          if(trap.sprung||!game.enemies.some(u=>eligible(u,game.t)&&segmentDistance(u,...trap.ends)<.76))continue;
          trap.sprung=true;
          for(let j=-2;j<=2;j++)fx('fang',point(trap.p,bearing+Math.PI/2,j*.59),{size:.81,y:.48,lift:.44,life:.42});
          burst(trap.p,1.95,1.65,1.28);
        }
      });
      break;
    }
    case 'giant':
      hero.relicGiantUntil=game.t+5;
      fx('crown',hero,{size:1.8,life:.85,y:3.75,lift:.92,spin:3});
      for(let i=0;i<8;i++)fx('stone',point(hero,i*TAU/8,1.16),{size:.47,y:.46,lift:.80,life:.65,spin:3});
      view.shock(hero.x,hero.z,tint,3.42,1.18);burst(hero,3.15,1.65,2.35);
      break;
    case 'sweep': {
      const seen=new Set();
      for(let i=0;i<4;i++)schedule(.04+i*.115,()=>{
        const a=bearing+i*Math.PI/2;
        view.slash(hero.x,hero.z,Math.cos(a),Math.sin(a),tint,4,true,i%2?1:-1,1.03);
        if(i===0)fx('reapingEdge',hero,{y:.52,size:2.48,growth:.67,life:.26,angle:-a,spin:6});
        for(const u of [...game.enemies,...game.breakables(),...(game.bossArena?.targets??[])]){
          if(u.hp<=0||seen.has(u)||gap(hero,u)>3.95+(u.kind==='boss'?.70:0))continue;
          const turn=angle(hero,u)-a;
          if(Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))<=Math.PI/4+.02){seen.add(u);strike(u,hero,2.18,1.82);}
        }
      });
      break;
    }
    case 'fan': {
      const seen=new Set();
      for(let i=-3;i<=3;i++){
        const a=bearing+i*.235,end=ahead(origin,a,range);
        trace(point(origin,a,.55),end,'blade',.43,.8,.45);
        schedule(.13,()=>line(origin,end,.61,2.36,1.04,seen));
      }
      break;
    }
    case 'boss': {
      const memory=game.latestBoss??{spec:game.awakeningBossSpec('goat'),phase:0};
      summonEcho(game,memory,center,damage,credit,{relic:weapon.id});
      break;
    }
    case 'possession': {
      const host=nearest(game,center,radius+1.45,new Set(),true);
      if(!host){fx('crown',center,{size:1.34,y:.42,lift:.46,life:.68});burst(center,2.2,1.22,1.04);break;}
      trace(hero,host,'toxin',.26,1.2);
      game.releaseEnemyForAwakening(host);
      Object.assign(hero,{x:host.x,z:host.z,vx:0,vz:0,snared:0});
      host.possessed=true;
      const until=game.t+5;
      hero.awakeningForm={host,until,deck:echoDeck(host.spec,damage,credit)};
      fx('crown',host,{size:.9,y:1.65,life:1.15,spin:3});
      schedule(4.97,()=>{
        if(hero.awakeningForm?.host!==host)return;
        const p={x:hero.x,z:hero.z};fx('rift',p,{size:2.45,life:.55});burst(p,2.7,1.65,1.6);
      });
      break;
    }
    case 'charm': {
      const unit=nearest(game,center,radius+1.50,new Set(),true);
      const p=unit??center;
      view.bolt(height(hero,1.1),height(p,1.35),tint,1.72);
      if(!unit){fx('crown',p,{size:1.12,y:.50,lift:.52,life:.7});burst(p,2.08,1.12);break;}
      game.releaseEnemyForAwakening(unit);
      Object.assign(unit,{turnedUntil:game.t+5,turnedPower:damage*.88,turnedWeapon:weapon,turnedCredit:credit,
        turnedAttack:game.t+.08,turnedFocus:{}});
      game.turnedSummonUntil=unit.turnedUntil;
      for(let i=0;i<5;i++)schedule(i,()=>{if(unit.hp>0)fx('crown',unit,{size:.72,y:1.82,life:.80,spin:3});});
      break;
    }
    case 'rift': {
      fx('rift',hero,{size:2.65,life:.95,spin:2.6});
      fx('rift',center,{size:1.43,y:1.2,life:.8,lift:.85,spin:-2});
      if(game.queueRelicDetour())break;
      schedule(.42,()=>{view.vortex(center.x,center.z,2.46,tint,.57);burst(center,2.46,1.9,-1.65);});
      break;
    }
    case 'freeze':
      fx('frost',center,{size:radius*1.45,life:1.36});
      for(let i=0;i<6;i++)fx('ice',point(center,i*TAU/6,radius),{size:1.12,y:.66,lift:.34,life:.8});
      view.shock(center.x,center.z,tint,3.1,.8);burst(center,Math.max(2.8,radius*1.25),2.1,.60);
      for(const u of game.enemies)if(eligible(u,game.t)&&gap(u,center)<Math.max(2.8,radius*1.25)){
        u.chill=Math.max(u.chill,3.3);if(u.kind!=='boss')u.frozen=Math.max(u.frozen??0,2.1);
      }
      break;
    case 'dam': {
      for(let i=-2;i<=2;i++){
        const p=ahead(center,bearing+Math.PI/2,i*.94),duration=3.2;
        game.relicWalls.push({...p,radius:.61,until:game.t+duration});
        view.relicWall(weapon,p,bearing,duration);
        fx('ice',p,{size:1.35,y:.84,life:duration});
      }
      schedule(.27,()=>{
        const end=ahead(center,bearing,3.2);
        view.wave(center.x,center.z,Math.cos(bearing),Math.sin(bearing),5.1,tint,true,'ice');line(center,end,2.55,2.12,1.65);
      });
      break;
    }
    case 'infection': {
      let victim=nearest(game,center,radius+1.2);
      let seed={...center};const seen=new Set();
      for(let i=0;i<7;i++)schedule(.12+i*.34,()=>{
        if(!victim||!eligible(victim,game.t)){
          if(victim)seen.add(victim);
          const next=nearest(game,seed,3.35,seen);
          if(next&&victim)trace(seed,next,'toxin',.23,.76);
          victim=next;
        }
        if(victim)seed={x:victim.x,z:victim.z};
        fx('toxin',seed,{size:i===0?1.3:.71,y:.84,life:.40,lift:.72,spin:4});
        view.elementBurst(seed.x,.58,seed.z,tint,'root',7,1.1);
        burst(seed,i===0?1.62:1.12,.66,.28);
      });
      break;
    }
    case 'orbit': {
      const r=2.32;
      let seen=new Set();
      for(let i=0;i<20;i++)schedule(i*.076,()=>{
        if(i===10)seen=new Set();
        const a=bearing+i*TAU/10,from=point(hero,a,r),end=point(hero,a+TAU/10,r);
        trace(from,end,'blade',.12,.84,.78);line(from,end,.70,.94,.86,seen);
      });
      schedule(1.56,()=>{
        const a=point(hero,bearing,.38),b=ahead(hero,bearing,range);
        trace(a,b,'blade',.33,1.68,1.0);line(a,b,1.13,2.04,1.41);
      });
      break;
    }
    case 'haste':
      hero.relicHaste={until:game.t+4.1,speed:1.38};
      view.motion.rush(origin,ahead(origin,bearing,2.2),tint);
      for(let i=0;i<3;i++)schedule(.22+i*.81,()=>{
        const p={x:hero.x,z:hero.z};
        fx('trap',p,{size:1.24,angle:i*.72,life:.79,spin:1.8});
        schedule(.70,()=>{view.shock(p.x,p.z,tint,2.1,.88);burst(p,2.09,1.18,1.13);});
      });
      break;
    case 'cyclone':
      for(let i=0;i<7;i++)schedule(i*.12,()=>{
        const p=ahead(origin,bearing,.82+range*i/6);
        fx('vortex',p,{size:1.3+i*.09,y:.36,lift:.91,life:.40,spin:4.2});
        view.vortex(p.x,p.z,1.28+i*.10,tint,.28);
        burst(p,i===6?2.84:1.57,i===6?1.54:.66,i===6?2.1:-1.28);
      });
      break;
    case 'wheels': {
      const end=ahead(origin,bearing,Math.min(5.9,range));
      for(const side of [-1,1]){
        const from=ahead(origin,bearing+side*Math.PI/2,2.28);
        trace(from,end,'wheel',.57,1.44,.71);
        schedule(.29,()=>line(from,point(from,angle(from,end),gap(from,end)*.62),.74,.79,.95));
      }
      schedule(.57,()=>{view.bolt(height(end,5.9),height(end,.1),tint,2.22);burst(end,2.8,2.41,1.56);});
      break;
    }
    case 'seekers': {
      const used=new Set();
      for(let i=0;i<4;i++){
        let bead;
        for(let j=0;j<4;j++)schedule(j*.095,()=>{
          bead=point(hero,bearing+i*TAU/4+j*.79,1.43);
          fx('relay',bead,{size:.52,y:1.22,life:.15,spin:6});
        });
        schedule(.40+i*.12,()=>{
          const target=nearest(game,center,4.6,used)??nearest(game,center,4.6)??center;
          used.add(target);
          const arrival={x:target.x,z:target.z};
          trace(bead??hero,arrival,'relay',.29,.66,1.17);
          schedule(.29,()=>{fx('frost',arrival,{size:1.2,life:.28});burst(arrival,1.33,1.0,.81);});
        });
      }
      break;
    }
    case 'cage': {
      const nodes=tri(2.67,'fang');
      fx('prism',center,{size:2.67,life:1.10,angle:-bearing});
      for(let i=0;i<3;i++)schedule(.10+i*.17,()=>view.bolt(height(nodes[i],4.3),height(nodes[i],.12),tint,1.96));
      schedule(.65,()=>{
        for(let i=0;i<3;i++)view.bolt(height(nodes[i],1.35),height(nodes[(i+1)%3],1.35),tint,2.01);
        for(const u of game.enemies)if(eligible(u,game.t)&&withinTriangle(u,nodes)){
          strike(u,center,2.66,1.00);if(u.kind!=='boss')u.stun=Math.max(u.stun,1.85);
        }
      });
      break;
    }
    case 'siphon': {
      const victim=nearest(game,center,radius+1.20);
      if(!victim){fx('toxin',center,{size:1.1,y:.9,life:.52});break;}
      let connected=true;
      for(let i=0;i<5;i++)schedule(.08+i*.37,()=>{
        connected=connected&&eligible(victim,game.t)&&gap(hero,victim)<range+.9;
        if(!connected)return;
        const a=angle(victim,hero);
        trace(victim,point(victim,a,gap(hero,victim)),'toxin',.28,.56,1.18);
        view.bolt(height(victim,.83),height(hero,1.12),tint,.92);strike(victim,hero,1.60,.12);
      });
      break;
    }
    case 'form': {
      startBossForm(game,game.latestBoss??{spec:game.awakeningBossSpec('devourer'),phase:0},damage,credit,true);
      break;
    }
  }
}
