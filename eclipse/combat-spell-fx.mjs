import * as T from '../three.min.mjs';
import {effects,loaders} from './vendor/00gamedevs/catalogue.mjs';
import {relicVfx,relicVfxRadius} from './relic-vfx.mjs';
import {ultimateRites} from './ultimate-recipes.mjs?v=nightfall-1';

const catalogue=new Map(effects.map(effect=>[effect.id,effect]));
const travel=new T.Vector3();
const flameUltimate='lightning-fire-tornado';
const accents={
  'hyperdimensional-meteor-arrow':{seek:1.25,duration:3.1,speed:2},
  'doomsday-meteor':{seek:4.6,duration:3.1,speed:2},
  'dark-pillar-burst':{seek:.78,duration:2.2,speed:2},
  'sacred-relic-descent':{duration:2.65,speed:2},
  'celestial-arrow-rain':{duration:2.65,speed:2},
  'starblade-cataclysm':{seek:12.8,duration:2.3,speed:2},
};
const primeEffects=new Set(['fireball','dark-lightning','doomsday-meteor','hellfire-pillar','ice-shield-study',
  'meteor-strike','starblade-cataclysm','sustained-arc','hyperdimensional-meteor-arrow','energy-blade-flying-slash',
  'darkchain-detonation',flameUltimate]);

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

function groundFog(radius,tint){
  const group=new T.Group();
  const geometry=new T.PlaneGeometry(radius*2.8,radius*2.8);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{age:{value:0},ink:{value:new T.Color(tint??0x9690af)}},
    vertexShader:`varying vec2 tex;
      void main(){tex=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 tex;uniform float age;uniform vec3 ink;
      void main(){
        float d=length(tex+.11*vec2(sin(tex.y*8.+age*2.),cos(tex.x*8.-age*2.)));
        float folds=.5+.25*sin(tex.y*18.-tex.x*7.+age*4.)+.25*sin(tex.x*16.+tex.y*7.-age*3.);
        float edge=1.-smoothstep(.12,1.,d);
        float wake=smoothstep(-.04,.34,abs(tex.y-.23*sin(tex.x*4.5-age*2.9))+.08*age);
        gl_FragColor=vec4(mix(vec3(.52,.50,.61),ink,.46),edge*wake*(.32+folds*.42)*smoothstep(0.,.15,age));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const field=new T.Mesh(geometry,material);
  field.rotation.x=-Math.PI/2;
  field.position.y=.075;
  group.add(field);
  return {group,update(dt){material.uniforms.age.value+=dt;},dispose(){geometry.dispose();material.dispose();}};
}

function impactFlash(tint){
  const group=new T.Group();
  const geometry=new T.RingGeometry(.23,.43,28);
  const material=new T.MeshBasicMaterial({color:new T.Color(tint??0xffcc93).lerp(new T.Color(0xffffff),.64),
    transparent:true,opacity:.88,depthWrite:false,blending:T.AdditiveBlending});
  const ring=new T.Mesh(geometry,material);
  ring.rotation.x=-Math.PI/2;
  ring.position.y=.17;
  group.add(ring);
  let age=0;
  return {group,update(dt){
    age+=dt;
    ring.scale.setScalar(1+age*8);
    material.opacity=Math.max(0,.88*(1-age/.18));
  },dispose(){geometry.dispose();material.dispose();}};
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
    this.reserve=new Map();
    this.bossReserve=new Map();
    this.warmedBossEffects=new Map();
    this.trimmed=[];
  }

  prepare(weaponId,weapon,subdued=false) {
    const config=relicVfx[weaponId];
    if(!config)return;
    const effects=[config[0],config[2],weaponId==='flameblade'?flameUltimate:null].filter(Boolean);
    for(const id of effects)this.load(id);
    if(this.equipped===weaponId||!weapon||!this.renderer||!this.camera)return;
    this.equipped=weaponId;
    const slot={};
    this.selection=slot;
    for(const {fx} of this.reserve.values())fx.dispose();
    this.reserve.clear();
    for(const id of effects.filter(value=>primeEffects.has(value))){
      const prepare=()=>void this.prime(id,weapon,subdued,slot);
      if(typeof requestIdleCallback==='function')requestIdleCallback(prepare);
      else setTimeout(prepare,0);
    }
  }

  async prime(id,weapon,subdued,slot){
    const create=await this.load(id);
    if(!create||this.selection!==slot||this.reserve.has(id)||this.active.some(entry=>entry.id===id))return;
    const radius=id===flameUltimate?1.78:relicVfxRadius(weapon);
    const tone=id===flameUltimate?ultimateRites.flameblade.tint:weapon.tone;
    const key=this.cacheKey(id,radius,tone,subdued);
    let fx;
    try{
      fx=this.make(id,create,radius,tone,subdued);
      if(!fx.reset){fx.dispose();return;}
      const accent=accents[id];
      if(fx.seek&&accent?.seek)fx.seek(accent.seek+.53);
      else fx.update(accent?.seek?accent.seek/accent.speed+.35:.42);
      keepSingleScenePass(fx.group);
      await this.renderer.compileAsync(fx.group,this.camera,this.scene);
      if(this.selection!==slot||this.reserve.has(id)||this.active.some(entry=>entry.id===id)){fx.dispose();return;}
      fx.reset();
      this.reserve.set(id,{fx,key});
    }catch{fx?.dispose();}
  }

  cacheKey(id,radius,tint,subdued){return `${id}/${radius}/${tint}/${subdued}`;}

  async warmBossEffects(ids,subdued,warm,valid){
    for(const id of ids){
      if(this.warmedBossEffects.has(id))continue;
      const create=await this.load(id);
      if(!valid())return;
      if(!create)continue;
      let effect;
      try{
        effect=this.make(id,create,2.6,undefined,subdued);
        const accent=accents[id];
        if(effect.seek&&accent?.seek)effect.seek(accent.seek+.55);
        else effect.update(accent?.seek?accent.seek/accent.speed+.35:.42);
        keepSingleScenePass(effect.group);
        if(!await warm(effect.group,valid))continue;
        if(this.warmedBossEffects.size>=8){
          const oldest=this.warmedBossEffects.keys().next().value;
          this.warmedBossEffects.get(oldest).dispose();
          this.warmedBossEffects.delete(oldest);
        }
        // Retain the materials so Three.js can keep the linked shader programs.
        this.warmedBossEffects.set(id,effect);
        effect=null;
      }finally{effect?.dispose();}
    }
  }

  make(id,create,radius,tint,subdued){
    if(id==='interactive-ground-fog')return groundFog(radius,tint);
    if(id==='impact-frame')return impactFlash(tint);
    const color=tint===undefined?{}:{color:`#${tint.toString(16).padStart(6,'0')}`};
    const size=Math.max(.40,Math.min(this.mobile?1.18:1.6,radius/2.6));
    const quantity=catalogue.get(id)?.parameters.quantity;
    const fx=create({...color,size,speed:accents[id]?.speed??(id===flameUltimate?2:1.6),
      density:subdued?.16:this.mobile?.25:.50,detail:this.mobile?.45:.75,
      liteSweep:id==='starblade-cataclysm',
      ...(quantity?{quantity:Math.max(quantity.min,Math.min(quantity.max,this.mobile?24:42))}:{})});
    keepSingleScenePass(fx.group);
    return fx;
  }

  load(id) {
    if(this.modules.has(id))return this.modules.get(id);
    if(!loaders[id])return null;
    if(!this.requests.has(id)){
      this.requests.set(id,loaders[id]().then(({default:create})=>{
        this.modules.set(id,create);
        return create;
      }).catch(()=>null).finally(()=>this.requests.delete(id)));
    }
    return this.requests.get(id);
  }

  cue(id,point,radius,duration,tint,follow,subdued,options={}) {
    if(this.play(id,point,radius,duration,tint,follow,subdued,options))return true;
    if(!id||this.modules.has(id))return;
    const epoch=this.epoch;
    const origin={x:point.x,y:point.y,z:point.z};
    const pending=options.target?{...options,target:{...options.target}}:options;
    this.load(id)?.then(create=>{
      if(create&&this.epoch===epoch)this.play(id,origin,radius,duration,tint,follow,subdued,pending);
    });
  }

  play(id,point,radius,duration,tint,follow,subdued=false,options={}) {
    if(!id)return false;
    const boss=options.boss===true;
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
    const meta=catalogue.get(id);
    const projectile=meta?.category==='projectile'&&meta.playback==='continuous';
    const start=new T.Vector3(point.x,point.y??.055,point.z);
    const end=new T.Vector3(options.target?.x??point.x,options.target?.y??.60,options.target?.z??point.z);
    if(id==='impact-frame'&&subdued)return false;
    const key=this.cacheKey(id,radius,tint,subdued);
    let effect;
    try{
      const accent=accents[id];
      const ready=boss?this.bossReserve.get(key):this.reserve.get(id);
      if(ready?.key===key){
        effect=ready.fx;
        if(boss)this.bossReserve.delete(key);else this.reserve.delete(id);
      }
      else effect=this.make(id,create,radius,tint,subdued);
      if(count>=limit)this.release(oldest);
      effect.group.position.copy(start);
      if(options.angle!==undefined)effect.group.rotation.y=-options.angle;
      if(meta?.methods.includes('setEndpoints')&&effect.setEndpoints){
        effect.group.position.set(0,0,0);
        effect.group.rotation.y=0;
        effect.setEndpoints(start,end);
      }
      if(effect.setDirection){
        travel.subVectors(end,start);
        travel.y=0;
        if(travel.lengthSq()>.001)effect.setDirection(travel.normalize(),0);
      }
      if(effect.setSweepPath){
        effect.group.rotation.y=0;
        effect.setSweepPath(new T.Vector3(),end.clone().sub(start).setY(0));
      }
      if(effect.setAim)effect.setAim(end);
      if(effect.attachWeapon&&options.socket)effect.attachWeapon(options.socket,{base:[0,0,0],tip:[.85,0,0]});
      if(effect.stir&&this.renderer){
        effect.prepare(this.renderer);
        effect.stir(start,travel.set(Math.cos(options.angle??0),0,Math.sin(options.angle??0)),1.15);
      }
      const seek=options.seek??accent?.seek;
      if(seek){
        if(effect.seek)effect.seek(seek);
        else effect.update(seek/(accent?.speed??1.6));
        keepSingleScenePass(effect.group);
      }
      this.scene.add(effect.group);
      this.active.push({id,key,effect,follow,boss,remaining:id==='impact-frame'?.18:boss?duration:accent?.duration??duration,
        age:0,projectile,start,end});
      return true;
    }catch{
      effect?.dispose();
      return false;
    }
  }

  release(index) {
    const [{id,key,effect,boss}]=this.active.splice(index,1);
    effect.group.removeFromParent();
    if(boss&&effect.reset&&!this.bossReserve.has(key)){
      const limit=this.mobile?4:8;
      if(this.bossReserve.size>=limit){
        const first=this.bossReserve.keys().next().value;
        this.bossReserve.get(first).fx.dispose();
        this.bossReserve.delete(first);
      }
      effect.reset();
      this.bossReserve.set(key,{fx:effect,key});
    }else if(!boss&&primeEffects.has(id)&&
      (relicVfx[this.equipped]?.includes(id)||this.equipped==='flameblade'&&id===flameUltimate)&&
      effect.reset&&!this.reserve.has(id)){
      effect.reset();
      this.reserve.set(id,{fx:effect,key});
    }else effect.dispose();
  }

  update(dt) {
    if(dt<=0)return;
    for(let index=this.active.length-1;index>=0;index--){
      const entry=this.active[index];
      const {effect,follow}=entry;
      entry.remaining-=dt;
      if(entry.remaining<=0||effect.finished){this.release(index);continue;}
      entry.age+=dt;
      if(follow){effect.group.position.x=follow.x;effect.group.position.z=follow.z;}
      if(entry.projectile&&entry.age-dt<.24){
        effect.group.position.lerpVectors(entry.start,entry.end,Math.min(1,entry.age/.24));
        if(entry.age>=.24)effect.hit?.(entry.end);
      }
      if(this.camera)effect.setCameraPosition?.(this.camera.position);
      effect.update(dt);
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
    try{renderer.render(scene,camera);}finally{
      for(const node of this.trimmed)node.visible=true;
      this.trimmed.length=0;
    }
  }

  clear() {
    this.epoch++;
    while(this.active.length)this.release(this.active.length-1);
  }

  dispose() {
    this.selection=null;
    this.equipped=null;
    this.clear();
    for(const {fx} of this.reserve.values())fx.dispose();
    this.reserve.clear();
    for(const {fx} of this.bossReserve.values())fx.dispose();
    this.bossReserve.clear();
    for(const effect of this.warmedBossEffects.values())effect.dispose();
    this.warmedBossEffects.clear();
  }
}
