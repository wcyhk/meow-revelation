import * as T from '../three.min.mjs';
import {relicVfx,relicVfxRadius} from './relic-vfx.mjs';
import {ultimateRites} from './ultimate-recipes.mjs?v=nightfall-1';
import {spellAsset,spellAssets,spellLoaders} from './spell-library.mjs';
import {nativeRelicEffects} from './native-weapon-effects.mjs';
import {BattleImpactFrame} from './combat-library-effects.mjs';
import {relicVariants} from './relic-variants.mjs';

const travel=new T.Vector3();
const projectileTip=new T.Vector3();
const bossColor=new T.Color();
const bossHsl={h:0,s:0,l:0};

export function bossSpellTint(tint){
  if(tint===undefined||tint===null)return 0xff2e63;
  bossColor.setHex(tint);
  bossColor.getHSL(bossHsl);
  // Map all boss tints into a distinct crimson-magenta enemy palette (hue 0.86..0.99)
  // so players immediately distinguish boss spells from friendly relic casts while
  // preserving subtle hue variation across different bosses/elements.
  const h=.86+((bossHsl.h*.13)%.13);
  const s=Math.max(.78,Math.min(.96,bossHsl.s*.9+.18));
  const l=Math.max(.46,Math.min(.62,bossHsl.l*.85+.08));
  bossColor.setHSL(h,s,l);
  return bossColor.getHex();
}

const flameUltimate='lightning-fire-tornado';
const tornadoBeats=3;
const starblade='starblade-cataclysm';
const darkchain='darkchain-detonation';
const chainRain='golden-chain-rain';
const energyVortex='energy-vortex';
const reusableBossWarmups=new Set([starblade,'soul-siphon',darkchain,'pulse-beam',chainRain]);
const tribunalOverlaps=[
  {id:starblade,mobile:5,desktop:6},
  {id:'soul-siphon',mobile:5,desktop:6},
  {id:'sustained-arc',bossOnly:true},
  {id:darkchain,bossOnly:true,mobile:2,desktop:3},
  {id:'magma-fissure',mobile:2,desktop:2},
  {id:'wind-vortex',mobile:1,desktop:1},
  // Ripostes and the tribunal shield break can trigger alongside the bosses' spells.
  {id:'energy-burst',mobile:2,desktop:3},
  {id:'thunder-strike',mobile:2,desktop:2},
  {id:'ice-shatter',mobile:2,desktop:3},
  // The witch's blink uses this burst as the area fallback for spatial smear.
  {id:'astral-convergence',mobile:2,desktop:2},
];
const commonSkillEffects=['prism-parry','shockwave','ice-shatter','arc-ray','energy-burst',
  'burning-ground','quicksand-seal',energyVortex];
const accents={
  ...Object.fromEntries([...spellAssets.values()].filter(asset=>asset.animation).map(({id,animation})=>[id,animation])),
  'magic-barrier':{seek:.78,speed:1.03},
  'hyperdimensional-meteor-arrow':{seek:1.25,duration:3.1,speed:2},
  'doomsday-meteor':{seek:4.6,duration:3.1,speed:2},
  'dark-pillar-burst':{seek:.78,duration:2.2,speed:2},
  'sacred-relic-descent':{duration:2.65,speed:2},
  'celestial-arrow-rain':{duration:2.65,speed:2},
  [starblade]:{seek:13.1,duration:2.3,speed:2},
  'anime-flame-shield':{duration:1.55},
  'interactive-ground-fog':{duration:1.58},
};
const primeEffects=new Set(['fireball','dark-lightning','doomsday-meteor','hellfire-pillar','ice-shield-study',
  'meteor-strike',starblade,'sustained-arc','hyperdimensional-meteor-arrow','energy-blade-flying-slash',
  darkchain,'interactive-ground-fog','smoke-column','anime-flame-shield','flame-magic-bolt',
  'ice-lance-study','dark-pillar-burst',flameUltimate,'fire-god-sword']);
const whileIdle=callback=>typeof requestIdleCallback==='function'?requestIdleCallback(callback):setTimeout(callback,0);

function keepLocalMaterial(material){
  if(!(material.transmission>0))return;
  material.transmission=0;
  material.transparent=true;
  material.opacity=Math.min(.78,material.opacity);
  material.depthWrite=false;
  material.needsUpdate=true;
}

function keepSingleScenePass(group){
  // A new light changes every arena shader. Physical transmission captures the whole arena again.
  group.traverse(node=>{
    if(node.isLight){node.visible=false;return;}
    if(!node.material)return;
    if(Array.isArray(node.material))node.material.forEach(keepLocalMaterial);else keepLocalMaterial(node.material);
  });
}

function warmSpellPose(id,effect,seekPadding){
  const accent=accents[id];
  if(effect.seek&&accent?.seek)effect.seek(accent.seek+seekPadding);
  // Golden Chain Rain's dissolving sparks and Darkchain's inward field arrive
  // late, whereas Prism Parry is already hidden at the ordinary warm sample.
  else if(id===darkchain||id===chainRain)effect.update(.9);
  else if(id==='prism-parry')effect.update(.13);
  else effect.update(accent?.seek?accent.seek/accent.speed+.35:.42);
}

function alignProjectile(effect,position){
  effect.group.position.copy(position);
  if(effect.projectileTip){
    effect.projectileTip(projectileTip).multiply(effect.group.scale).applyQuaternion(effect.group.quaternion);
    effect.group.position.sub(projectileTip);
  }
}

export class CombatSpellFx {
  constructor(scene,mobile,renderer,camera) {
    this.scene=scene;
    this.mobile=mobile;
    this.active=[];
    this.modules=new Map();
    this.requests=new Map();
    this.renderer=renderer;
    this.camera=camera;
    this.epoch=0;
    this.elapsed=0;
    this.reserve=new Map();
    this.reusable=new Set();
    this.alternateTornado=null;
    this.bossReserve=new Map();
    this.warmedBossEffects=new Map();
    this.bossOverlaps=new Map();
    this.trimmed=[];
    this.impact=new BattleImpactFrame();
  }

  prepare(weaponId,weapon,subdued=false) {
    const config=relicVfx[weaponId];
    if(!config)return;
    const effects=[config[0],config[2],weaponId==='flameblade'?flameUltimate:null].filter(Boolean)
      .map(id=>spellAsset(id,'area',weapon?.element??weapon?.effect));
    if(weaponId==='emperor-rod')effects.push('astral-gate');
    effects.push(...nativeRelicEffects(weaponId));
    for(const shape of ['line','projectile'])effects.push(spellAsset(config[0],shape,weapon?.element??weapon?.effect));
    for(const id of effects)this.loadWithFallback(id);
    if(this.equipped===weaponId||!weapon||!this.renderer||!this.camera)return;
    this.equipped=weaponId;
    const slot={};
    this.selection=slot;
    this.clearAlternateTornado();
    if(relicVariants.get(weaponId)?.asset===flameUltimate)this.alternateTornado={ready:[]};
    for(const {fx} of this.reserve.values())fx.dispose();
    this.reserve.clear();
    const primed=new Set(effects.filter(id=>primeEffects.has(id)));
    this.reusable=new Set(primed);
    for(const id of [config[0],config[2]])if(primeEffects.has(id))this.reusable.add(id);
    for(const id of primed){
      whileIdle(()=>void this.prime(id,weapon,subdued,slot));
    }
  }

  prepareShared(){
    for(const id of commonSkillEffects)this.load(id);
    return this.prepareImpactFrame();
  }

  async warmRelicAlternates(weapon,subdued,warm,valid){
    if(weapon.id!==this.equipped)return;
    const slot=this.selection;
    if(weapon.awakening?.kind==='cyclone'){
      this.reusable.add(energyVortex);
      await this.prime(energyVortex,weapon,subdued,slot,warm,valid);
    }
    const pool=this.alternateTornado;
    if(!pool||this.selection!==slot)return;
    const current=()=>valid()&&this.alternateTornado===pool;
    if(pool.pending)await pool.pending;
    if(!current()||pool.ready.length===tornadoBeats)return;
    if(pool.pending)return pool.pending;
    pool.pending=this.fillAlternateTornado(pool,weapon,subdued,warm,current)
      .finally(()=>{pool.pending=null;});
    return pool.pending;
  }

  async fillAlternateTornado(pool,weapon,subdued,warm,current){
    const create=await this.load(flameUltimate);
    if(!create||!current())return;
    const probe=new T.Group();
    const created=[];
    const count=()=>pool.ready.length+this.active.filter(entry=>entry.alternatePool===pool).length;
    try{
      while(created.length+count()<tornadoBeats){
        await new Promise(resolve=>typeof requestAnimationFrame==='function'?requestAnimationFrame(resolve):setTimeout(resolve,0));
        if(!current())return;
        const effect=this.make(flameUltimate,create,relicVfxRadius(weapon),weapon.tone,subdued);
        created.push(effect);
        // This effect keeps the same meshes through ignition and decay.
        // Rehearse after ignition so every authored layer can be submitted.
        effect.seek(effect.lifecycle.start+.1);
        probe.add(effect.group);
      }
      if(!created.length||!await warm(probe,current)||!current())return;
      while(created.length&&count()<tornadoBeats){
        const effect=created.pop();
        effect.group.removeFromParent();
        effect.reset();
        pool.ready.push(effect);
      }
    }finally{
      for(const effect of created)effect.dispose();
    }
  }

  clearAlternateTornado(){
    for(const effect of this.alternateTornado?.ready??[])effect.dispose();
    this.alternateTornado=null;
  }

  prepareImpactFrame(){
    return Promise.resolve(this.load('impact-frame')).then(create=>{
      if(create&&!this.disposed)this.impact.prepare(create,this.renderer);
    }).catch(()=>{});
  }

  async prime(id,weapon,subdued,slot,warm,valid=()=>true){
    const create=await this.load(id);
    const current=()=>this.selection===slot&&valid()&&!this.reserve.has(id)&&!this.active.some(entry=>entry.id===id);
    if(!create||!current())return;
    const radius=id===flameUltimate?1.78:relicVfxRadius(weapon);
    const tone=id===flameUltimate?ultimateRites.flameblade.tint:weapon.tone;
    const key=this.cacheKey(id,radius,tone,subdued);
    let fx;
    try{
      fx=this.make(id,create,radius,tone,subdued);
      if(!fx.reset){fx.dispose();return;}
      warmSpellPose(id,fx,.53);
      fx.warmTexture?.(this.renderer);
      keepSingleScenePass(fx.group);
      if(warm){
        if(!await warm(fx.group,current)){fx.dispose();return;}
      }else await this.renderer.compileAsync(fx.group,this.camera,this.scene);
      if(!current()){fx.dispose();return;}
      fx.reset();
      this.reserve.set(id,{fx,key});
    }catch{fx?.dispose();}
  }

  effectSize(radius){return Math.max(.18,Math.min(this.mobile?2.1:2.7,radius/2.6));}

  cacheKey(id,radius,tint,subdued){return `${id}/${this.effectSize(radius)}/${tint}/${subdued}`;}

  async warmBossEffects(ids,subdued,warm,valid){
    if(!valid())return;
    const wanted=new Set(ids),capacity=Math.max(8,wanted.size);
    const trim=()=>{
      if(this.warmedBossEffects.size<=capacity)return;
      for(const [id,effect] of this.warmedBossEffects){
        if(wanted.has(id))continue;
        effect.dispose();
        this.warmedBossEffects.delete(id);
        if(this.warmedBossEffects.size<=capacity)break;
      }
    };
    trim();
    for(const id of wanted){
      if(this.warmedBossEffects.has(id))continue;
      const create=await this.loadWithFallback(id);
      if(!valid())return;
      if(!create)continue;
      let effect;
      try{
        effect=this.make(id,create,2.6,undefined,subdued);
        warmSpellPose(id,effect,.55);
        effect.warmTexture?.(this.renderer);
        keepSingleScenePass(effect.group);
        if(!await warm(effect.group,valid)||!valid()||this.warmedBossEffects.has(id))continue;
        // Retain the materials so Three.js can keep the linked shader programs.
        this.warmedBossEffects.set(id,effect);
        effect=null;
        trim();
      }finally{effect?.dispose();}
    }
  }

  async warmBossOverlaps(subdued,warm,valid){
    const cache=this.bossOverlaps;
    const current=()=>valid()&&cache===this.bossOverlaps;
    for(const {id,bossOnly,mobile=3,desktop=4} of tribunalOverlaps){
      if(!current())return;
      if(cache.has(id))continue;
      const create=await this.load(id);
      if(!current())return;
      if(!create)continue;
      const capacity=this.mobile?mobile:desktop;
      const template=this.warmedBossEffects.get(id);
      const probe=new T.Group();
      const created=[];
      try{
        // Additional live copies get their buffers uploaded during preparation.
        // The reserve covers acquiring the next effect before evicting an old one.
        for(let i=Number(Boolean(template));i<capacity;i++){
          await new Promise(resolve=>typeof requestAnimationFrame==='function'?requestAnimationFrame(resolve):setTimeout(resolve,0));
          if(!current())return;
          const effect=this.make(id,create,2.6,undefined,subdued);
          created.push(effect);
          warmSpellPose(id,effect,.55);
          probe.add(effect.group);
        }
        if(created.length&&!await warm(probe,current))continue;
        if(!current()||cache.has(id)||this.warmedBossEffects.get(id)!==template)continue;
        if(template)this.warmedBossEffects.delete(id);
        const ready=created.splice(0);
        if(template)ready.unshift(template);
        const defaultColor=ready[0]?.settings?.color;
        for(const effect of ready){
          effect.group.removeFromParent();
          effect.reset();
        }
        cache.set(id,{ready,capacity,bossOnly,defaultColor});
      }finally{
        for(const effect of created)effect.dispose();
      }
    }
  }

  clearBossOverlaps(){
    for(const {ready} of this.bossOverlaps.values())for(const effect of ready)effect.dispose();
    this.bossOverlaps=new Map();
  }

  options(id,radius,tint,subdued){
    const color=tint===undefined?{}:{color:`#${tint.toString(16).padStart(6,'0')}`};
    const size=this.effectSize(radius);
    const parameters=spellAssets.get(id)?.parameters;
    const quantity=parameters?.quantity;
    return {...color,size,speed:accents[id]?.speed??(id===flameUltimate?2:1.6),
      density:subdued?.16:this.mobile?.25:.50,detail:this.mobile?.45:.75,
      renderer:this.renderer,mobile:this.mobile,
      liteSweep:id===starblade,
      ...(quantity?{quantity:Math.max(quantity.min,Math.min(quantity.max,this.mobile?24:42))}:{})};
  }

  make(id,create,radius,tint,subdued){
    const fx=create(this.options(id,radius,tint,subdued));
    keepSingleScenePass(fx.group);
    return fx;
  }

  load(id) {
    if(this.modules.has(id))return this.modules.get(id);
    if(!spellLoaders[id])return null;
    if(!this.requests.has(id)){
      this.requests.set(id,spellLoaders[id]().then(({default:create})=>{
        this.modules.set(id,create);
        return create;
      }).catch(()=>null).finally(()=>this.requests.delete(id)));
    }
    return this.requests.get(id);
  }

  loadWithFallback(id) {
    const fallback=spellAssets.get(id)?.fallback;
    if(fallback)this.load(fallback);
    return this.load(id);
  }

  cue(id,point,radius,duration,tint,follow,subdued,options={}) {
    if(!spellLoaders[id]||options.track?.ended)return false;
    if(id==='impact-frame'){
      if(this.impact.cue(point,options.angle,subdued,options.bossFinish))return true;
      if(!options.bossFinish&&!this.impact.effect)return this.cue('energy-burst',point,radius,duration,tint,follow,subdued,options);
      return false;
    }
    if(id==='interactive-ground-fog'&&!this.renderer?.extensions.has('EXT_color_buffer_float')){
      return this.cue('ground-fog',point,radius,duration,tint,follow,subdued,options);
    }
    if(this.play(id,point,radius,duration,tint,follow,subdued,options))return true;
    if(this.modules.has(id))return false;
    const fallback=spellAssets.get(id)?.fallback;
    if(fallback){
      this.load(id);
      return this.cue(fallback,point,radius,duration,tint,follow,subdued,options);
    }
    const epoch=this.epoch;
    const until=this.elapsed+(options.track?.remaining??options.travelSeconds??.24);
    const origin={x:point.x,y:point.y,z:point.z};
    const pending=options.target?{...options,target:{...options.target}}:options;
    this.load(id)?.then(create=>{
      if(create&&this.epoch===epoch&&this.elapsed<=until&&!pending.track?.ended&&(!pending.active||pending.active())){
        const remaining=pending.travelSeconds?Math.max(.016,until-this.elapsed):undefined;
        if(remaining&&pending.target){
          const ratio=1-remaining/pending.travelSeconds;
          for(const axis of ['x','y','z'])origin[axis]+=(pending.target[axis]-origin[axis])*ratio;
        }
        this.play(id,origin,radius,duration,tint,follow,subdued,{...pending,travelSeconds:remaining});
      }
    });
    return true;
  }

  play(id,point,radius,duration,tint,follow,subdued=false,options={}) {
    if(!id||(options.active&&!options.active()))return false;
    const boss=options.boss===true;
    const renderTint=boss?bossSpellTint(tint):tint;
    const limit=boss?(this.mobile?2:3):(this.mobile?2:4);
    let count=0,oldest=-1;
    for(let index=0;index<this.active.length;index++){
      if(this.active[index].boss!==boss)continue;
      if(oldest<0)oldest=index;
      count++;
    }
    if(count>=limit&&!options.primary)return false;
    const create=this.modules.get(id);
    if(!create)return false;
    const meta=spellAssets.get(id);
    const projectile=meta?.category==='projectile'&&meta.playback==='continuous';
    const flight=projectile?(options.travelSeconds??0):0;
    const track=projectile?options.track:null;
    if(projectile&&!flight&&!track)return false;
    const start=new T.Vector3(point.x,point.y??.055,point.z);
    const end=new T.Vector3(options.target?.x??point.x,options.target?.y??.60,options.target?.z??point.z);
    const key=this.cacheKey(id,radius,renderTint,subdued);
    const alternatePool=!boss&&id===flameUltimate?this.alternateTornado:null;
    const overlap=this.bossOverlaps.get(id);
    const overlapPool=overlap&&(boss||!overlap.bossOnly)?overlap:null;
    let effect;
    try{
      const accent=accents[id];
      const ready=boss?this.bossReserve.get(key):this.reserve.get(id);
      const canResizeVortex=!boss&&id===energyVortex&&ready?.fx.setOptions&&renderTint!==undefined;
      if(overlapPool?.ready.length){
        effect=overlapPool.ready.pop();
        const settings=this.options(id,radius,renderTint,subdued);
        if(renderTint===undefined&&overlapPool.defaultColor)settings.color=overlapPool.defaultColor;
        effect.setOptions(settings);
      }else if(ready?.key===key||canResizeVortex){
        effect=ready.fx;
        if(boss)this.bossReserve.delete(key);else this.reserve.delete(id);
        if(ready.key!==key)effect.setOptions(this.options(id,radius,renderTint,subdued));
      }
      else if(alternatePool?.ready.length){
        effect=alternatePool.ready.pop();
        effect.setOptions(this.options(id,radius,renderTint,subdued));
      }else {
        // These spells can restore their authored start pose with setOptions and
        // reset. Reuse the GPU-warmed buffers and attach the real attack path below.
        const warmed=boss&&reusableBossWarmups.has(id)?this.warmedBossEffects.get(id):null;
        if(warmed?.setOptions&&warmed.reset){
          effect=warmed;
          this.warmedBossEffects.delete(id);
          effect.setOptions(this.options(id,radius,renderTint,subdued));
          effect.reset();
        }else effect=this.make(id,create,radius,renderTint,subdued);
      }
      if(count>=limit)this.release(oldest);
      if(id==='interactive-ground-fog'){
        const previous=this.active.findIndex(entry=>entry.id===id);
        if(previous>=0)this.release(previous);
      }
      effect.group.quaternion.identity();
      effect.group.position.copy(start);
      if(track)effect.group.position.set(track.x,track.y,track.z);
      if(options.angle!==undefined)effect.group.rotation.y=-options.angle;
      if(meta?.methods.includes('setEndpoints')&&effect.setEndpoints){
        effect.group.position.set(0,0,0);
        effect.group.rotation.y=0;
        effect.setEndpoints(start,end);
      }
      if(effect.setDirection){
        travel.subVectors(end,start);
        if(track)travel.set(track.dx,track.dy??0,track.dz);
        if(travel.lengthSq()>.001)effect.setDirection(travel.normalize(),0);
      }
      if(effect.setSweepPath){
        effect.group.rotation.y=0;
        const path=end.clone().sub(start).setY(0).divideScalar(effect.group.scale.x||1);
        if(path.length()<.1)path.set(.10,0,0);
        effect.setSweepPath(new T.Vector3(),path);
      }
      if(effect.setAim)effect.setAim(end);
      if(effect.setFlight&&options.target)effect.setFlight(start,end,options.travelSeconds);
      if(effect.attachWeapon&&options.socket){
        effect.group.position.set(0,0,0);
        effect.group.quaternion.identity();
        effect.attachWeapon(options.socket,{base:options.bladeBase,tip:options.bladeTip});
      }
      const seek=options.seek??accent?.seek;
      if(!seek&&(projectile||meta?.category==='beam')&&effect.lifecycle?.start>0){
        effect.update(effect.lifecycle.start/(effect.settings?.speed??1.6)+.001);
      }
      if(seek){
        if(effect.seek)effect.seek(seek);
        else effect.update(seek/(accent?.speed??1.6));
        keepSingleScenePass(effect.group);
      }
      if(projectile){
        const position=track?travel.set(track.x,track.y,track.z):start;
        alignProjectile(effect,position);
      }
      this.scene.add(effect.group);
      if(track)track.shown=true;
      this.active.push({id,key,effect,follow,boss,alternatePool,overlapPool,active:options.active,remaining:track?.remaining??(flight+(boss?duration:accent?.duration??duration)),
        age:0,flight,track,start,end,ending:false});
      return true;
    }catch{
      effect?.dispose();
      return false;
    }
  }

  release(index) {
    const [{id,key,effect,boss,track,alternatePool,overlapPool}]=this.active.splice(index,1);
    if(track)track.shown=false;
    effect.group.removeFromParent();
    effect.detachWeapon?.();
    if(overlapPool&&overlapPool===this.bossOverlaps.get(id)){
      if(overlapPool.ready.length===overlapPool.capacity)effect.dispose();
      else{
        effect.reset();
        overlapPool.ready.push(effect);
      }
    }else if(alternatePool&&alternatePool===this.alternateTornado&&alternatePool.ready.length<tornadoBeats){
      effect.reset();
      alternatePool.ready.push(effect);
    }else if(boss&&effect.reset&&!this.bossReserve.has(key)){
      const limit=this.mobile?4:8;
      if(this.bossReserve.size>=limit){
        const first=this.bossReserve.keys().next().value;
        this.bossReserve.get(first).fx.dispose();
        this.bossReserve.delete(first);
      }
      effect.reset();
      this.bossReserve.set(key,{fx:effect,key});
    }else if(!boss&&this.reusable.has(id)&&effect.reset&&!this.reserve.has(id)){
      effect.reset();
      this.reserve.set(id,{fx:effect,key});
    }else effect.dispose();
  }

  update(dt,screenDt=dt) {
    const impactDt=this.impact.bossFinish?screenDt:dt;
    if(impactDt>0)this.impact.update(impactDt);
    if(dt<=0)return;
    this.elapsed+=dt;
    for(let index=this.active.length-1;index>=0;index--){
      const entry=this.active[index];
      const {effect,follow,track}=entry;
      entry.remaining-=dt;
      if(entry.remaining<=0||effect.finished||(entry.active&&!entry.active())){this.release(index);continue;}
      entry.age+=dt;
      if(follow){effect.group.position.x=follow.x;effect.group.position.z=follow.z;}
      if(track&&!entry.ending){
        if(track.ended){
          entry.ending=true;
          track.shown=false;
          entry.remaining=.72;
          if(track.impact)effect.hit?.(new T.Vector3(track.x,track.y,track.z));
          else effect.stop?.();
        }else{
          if(track.dx!==entry.dx||track.dz!==entry.dz||track.dy!==entry.dy){
            entry.dx=track.dx;entry.dy=track.dy;entry.dz=track.dz;
            effect.setDirection?.(travel.set(track.dx,track.dy??0,track.dz),0);
          }
        }
      }
      if(entry.flight&&!entry.ending){
        if(entry.age>=entry.flight){
          entry.ending=true;
          effect.hit?.(entry.end);
        }
      }
      if(this.camera)effect.setCameraPosition?.(this.camera.position);
      effect.update(dt);
      if(!entry.ending){
        if(track)alignProjectile(effect,travel.set(track.x,track.y,track.z));
        else if(entry.flight)alignProjectile(effect,travel.lerpVectors(entry.start,entry.end,Math.min(1,entry.age/entry.flight)));
      }
      if(entry.age===dt)keepSingleScenePass(effect.group);
    }
  }

  render(renderer,scene,camera) {
    for(const {effect} of this.active)effect.prepareRender?.(camera);
    let budget=this.mobile?20:45;
    const both=this.active.some(entry=>entry.boss)&&this.active.some(entry=>!entry.boss);
    let bossBudget=both?(this.mobile?8:20):budget;
    for(let i=this.active.length-1;i>=0;i--){
      const {effect,boss}=this.active[i];
      effect.group.traverseVisible(node=>{
        if(!node.material)return;
        const materials=Array.isArray(node.material)?node.material:null;
        const cost=materials?.length??(node.material.transparent&&node.material.side===T.DoubleSide&&
          !node.material.forceSinglePass?2:1);
        if(cost<=budget&&(!boss||cost<=bossBudget)){
          budget-=cost;
          if(boss)bossBudget-=cost;
          return;
        }
        node.visible=false;this.trimmed.push(node);
      });
    }
    const fog=this.active.findLast(({effect})=>effect.group.visible&&effect.renderArena)?.effect;
    try{
      if(fog)fog.renderArena(renderer,scene,camera);
      else renderer.render(scene,camera);
      this.impact.render(renderer,camera);
    }finally{
      for(const node of this.trimmed)node.visible=true;
      this.trimmed.length=0;
    }
  }

  clear(floor) {
    this.epoch++;
    this.impact.reset();
    while(this.active.length)this.release(this.active.length-1);
    if(floor!==95)this.clearBossOverlaps();
  }

  dispose() {
    this.disposed=true;
    this.selection=null;
    this.equipped=null;
    this.reusable.clear();
    this.clear();
    this.clearAlternateTornado();
    this.impact.dispose();
    for(const {fx} of this.reserve.values())fx.dispose();
    this.reserve.clear();
    for(const {fx} of this.bossReserve.values())fx.dispose();
    this.bossReserve.clear();
    for(const effect of this.warmedBossEffects.values())effect.dispose();
    this.warmedBossEffects.clear();
  }
}
