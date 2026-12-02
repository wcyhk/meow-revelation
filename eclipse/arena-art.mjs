import * as T from '../three.min.mjs';
import {floorRing, lightLantern, monument, piece as mesh, ritualFixture} from './map-art.mjs?v=forged-arsenal-1';
import {reversalRadius} from './boss-reversal.mjs';

const PI=Math.PI;
const glowOptions={transparent:true,depthWrite:false,blending:T.AdditiveBlending};

function bellFixture(root,site) {
  const fixture=new T.Group();
  fixture.position.set(site.x,0,site.z);
  root.add(fixture);
  const bronze=new T.MeshStandardMaterial({color:0x685039,metalness:.73,roughness:.35,emissive:0x301903,emissiveIntensity:.31});
  const gold=new T.MeshStandardMaterial({color:0xaa7b50,metalness:.76,roughness:.44});
  const timber=new T.MeshStandardMaterial({color:0x37313b,metalness:.20,roughness:.82});
  const fiber=new T.MeshStandardMaterial({color:site.ink,emissive:0xbf6719,emissiveIntensity:.83,roughness:.69});
  const bell=new T.Group();
  fixture.add(bell);
  bell.position.y=2.43;
  const shell=new T.LatheGeometry(
    [[0,.89],[.25,.88],[.47,.75],[.58,.46],[.61,.19],[.81,.02],[.84,0],[.72,0],[.59,.12],[.49,.46],[.29,.70],[0,.72]]
      .map(([x,y])=>new T.Vector2(x,y)),24);
  mesh(bell,shell,bronze);
  for(const [height,radius,thickness] of [[.051,.804,.032],[.197,.615,.026],[.691,.525,.019]]){
    const ring=mesh(bell,new T.TorusGeometry(radius,thickness,6,24),gold,0,height,0);
    ring.rotateX(PI*.5);
  }
  mesh(bell,new T.SphereGeometry(.12,10,8),bronze,0,.09,0);
  mesh(fixture,new T.BoxGeometry(2.45,.17,.31),timber,0,3.56,0);
  for(const x of [-1.07,1.07]){
    mesh(fixture,new T.BoxGeometry(.18,3.56,.23),timber,x,1.78,0);
    mesh(fixture,new T.BoxGeometry(.31,.34,.31),gold,x,3.37,0);
  }
  const rope=mesh(fixture,new T.CylinderGeometry(.029,.043,1.60,7),fiber,.53,2.67,.11);
  rope.rotation.z=.52;
  const handle=mesh(fixture,new T.TorusGeometry(.105,.035,6,10),fiber,.925,1.98,.11);
  handle.rotation.z=-.47;
  const mark=mesh(fixture,floorRing(1.62,1.72,32),
    new T.MeshBasicMaterial({color:site.ink,opacity:.76,...glowOptions}),0,.091,0);
  mark.renderOrder=4;
  return {bell,rope,handle,mark};
}

function collapsedPillar(root,site) {
  const rubble=new T.Group();
  rubble.position.set(site.x,0,site.z);
  root.add(rubble);
  const stone=new T.MeshStandardMaterial({color:0x484348,roughness:.95,metalness:.09});
  const geometry=new T.DodecahedronGeometry(1,0);
  for(const [index,[x,z,width,height]] of [[-.12,-.17,.53,.64],[.57,.29,.41,.29],[-.57,.42,.32,.33],[.11,.68,.33,.26],[-.42,-.55,.22,.21]].entries()){
    const piece=mesh(rubble,geometry,stone,x,height*.62,z);
    piece.scale.set(width,height,width*.81);
    piece.rotation.set(index*.63,.83-index*.65,index*.27);
  }
  rubble.visible=false;
  return rubble;
}

function fissure(parent,zone,ink,stone) {
  const group=new T.Group();
  group.position.set(zone.x,.032,zone.z);
  group.rotation.y=-zone.angle;
  parent.add(group);
  const bands=[];
  const length=zone.radius;
  const seed=zone.x*1.45+zone.z*3.19;
  for (let i=0;i<=35;i++) {
    const t=i/35;
    const width=zone.width*(.19+.77*Math.sin(t*PI)**.23);
    const bend=width*(Math.sin(i*2.33+seed)*.28+Math.sin(i*.61)*.35);
    bands.push([(t-.5)*length,bend-width*(.85+Math.sin(i*1.43)*.28),bend+width*(.88+Math.cos(i*2.13)*.26)]);
  }
  const cut=[],light=[],border=[],scorch=[],innerGlow=[],chips=[],chipColors=[];
  const strip=(buffer,left,right)=>buffer.push(...left[0],...left[1],...right[0],...left[1],...right[1],...right[0]);
  for (let i=1;i<bands.length;i++) {
    const [[a,b,c],[d,e,f]]=[bands[i-1],bands[i]];
    const jag=.06+Math.abs(Math.sin(i*7.3+seed))*.17;
    strip(scorch,[[a,-.004,b-.24],[a,-.004,c+.24]],[[d,-.004,e-.24],[d,-.004,f+.24]]);
    strip(cut,[[a,0,b],[a,0,c]],[[d,0,e],[d,0,f]]);
    strip(border,[[a,.046,b-.13],[a,.004,b]],[[d,.043+jag*.19,e-jag],[d,.004,e]]);
    strip(border,[[a,.004,c],[a,.046,c+.13]],[[d,.004,f],[d,.045+jag*.13,f+jag]]);
    const center=(b+c)/2, end=(e+f)/2;
    strip(innerGlow,[[a,.012,center-(c-b)*.28],[a,.012,center+(c-b)*.28]],
      [[d,.012,end-(f-e)*.28],[d,.012,end+(f-e)*.28]]);
    const spread=.018+jag*.20;
    strip(light,[[a,.014,center-spread],[a,.014,center+spread]],[[d,.014,end-spread*.71],[d,.014,end+spread*.71]]);
    if (i%3===1) {
      const side=i%3===0?-1:1;
      const bank=i%2===0?-side:side;
      const tip=bank<0?e:f;
      const arm=zone.width*(.48+jag*2.1)*bank;
      cut.push(d-.16,0,tip,d+.12,0,tip,d+.40,0,tip+arm);
      light.push(d,.012,tip,d+.06,.012,tip,d+.35,.012,tip+arm*.82);
      chips.push(d-.14,.048,tip+arm*.81,d+.07,.11+jag*.28,tip+arm*.55,d+.24,.044,tip+arm*1.18);
      const chip=new T.Color(stone).lerp(new T.Color(0xcab6a1),.32+jag);
      chipColors.push(chip.r,chip.g,chip.b,chip.r*.63,chip.g*.63,chip.b*.63,chip.r*.84,chip.g*.84,chip.b*.84);
    }
  }
  const layer=(points,material,order,colors)=>{
    const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3));
    if (colors) geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const part=mesh(group,geometry,material);
    part.renderOrder=order;
    return part;
  };
  // These translucent layers are flat strips. A single two-sided pass
  // preserves the additive layers and the consistently wound scorch strip.
  const solid={side:T.DoubleSide,depthWrite:false,forceSinglePass:true};
  layer(scorch,new T.MeshBasicMaterial({...solid,color:0x140d12,transparent:true,opacity:.52}),-8);
  layer(border,new T.MeshBasicMaterial({...solid,color:new T.Color(stone).lerp(new T.Color(0x98776b),.38)}),-7);
  layer(cut,new T.MeshBasicMaterial({...solid,color:new T.Color(stone).multiplyScalar(.14)}),-6);
  layer(chips,new T.MeshBasicMaterial({...solid,vertexColors:true}),-5);
  layer(innerGlow,new T.MeshBasicMaterial({...solid,...glowOptions,color:ink,opacity:.27}),-4);
  const ember=layer(light,new T.MeshBasicMaterial({...solid,...glowOptions,color:ink,opacity:.79}),-3);
  return {group,ember};
}

function pool(parent,zone,ink,stone,style) {
  const group=new T.Group();
  group.position.set(zone.x,.036,zone.z);
  parent.add(group);
  const kind=style==='fire'?1:style==='web'||style==='void'?2:style==='ice'?3:0;
  const surface=new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{ink:{value:new T.Color(ink)},stone:{value:new T.Color(stone)},time:{value:0},
      strength:{value:0},seed:{value:zone.x*1.21+zone.z},kind:{value:kind}},
    vertexShader:`varying vec2 tex; void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 tex; uniform vec3 ink,stone; uniform float time,strength,seed,kind;
      void main(){
        vec2 p=tex*2.-1.; float angle=atan(p.y,p.x); float r=length(p);
        float rim=1.+.036*sin(angle*7.+seed)+.025*sin(angle*16.-seed);
        float mask=1.-smoothstep(rim-.105,rim+.005,r);
        float edge=exp(-53.*abs(r-rim+.07));
        float fold=sin(p.x*12.+p.y*9.+sin(p.y*10.-time)*1.8-time*.74+seed);
        float gleam=pow(.5+.5*fold,14.);
        float lattice=pow(.5+.5*sin(r*26.-time*2.1+sin(angle*5.)*.6),22.);
        if(kind>0.5&&kind<1.5){
          gleam=pow(1.-abs(sin(p.x*13.+cos(p.y*10.+time)*1.3)*sin(p.y*12.-p.x*3.)),16.);
          lattice*=.32;
        }
        if(kind>1.5&&kind<2.5){gleam=pow(.5+.5*sin(angle*11.+r*4.),26.); lattice*=.58;}
        if(kind>2.5){gleam=pow(.5+.5*sin(fold*1.8+p.y*19.),18.);}
        float detail=gleam*.36+lattice*.15+edge*.39;
        vec3 shade=mix(stone*.47,stone*1.35,clamp(.55+fold*.16-r*.24,0.,1.));
        gl_FragColor=vec4(shade+ink*detail,mask*strength*(.72+detail*.20));
        #include <colorspace_fragment>
      }
    `});
  const water=mesh(group,new T.PlaneGeometry(zone.radius*2.08,zone.radius*2.08).rotateX(-PI/2),surface);
  water.renderOrder=-5;
  return {group,surface};
}

function fixture(view,root,point,mode,ink,stone) {
  if (mode==='light') {
    const lamp=view.makeClue(root);
    lamp.position.set(point.x,0,point.z);
    lamp.scale.setScalar(1.6);
    lamp.visible=true;
    return {root:lamp,point,lamp:true};
  }
  return ritualFixture(view,root,point,mode,ink,stone);
}

export class ArenaArt {
  constructor(view) {
    this.view=view;
    this.root=new T.Group();
    this.phaseRoot=new T.Group();
    this.previousPhaseRoot=new T.Group();
    this.reversalRoot=new T.Group();
    view.scene.add(this.root,this.phaseRoot,this.previousPhaseRoot);
    view.scene.add(this.reversalRoot);
  }

  setReversals(reversal) {
    const root=this.reversalRoot;
    this.clear(root);
    this.reversal=reversal;
    this.reversalMarks=reversal?this.buildReversals(root,reversal.sites):[];
    this.reversalBell=reversal?.bell?bellFixture(root,reversal.bell):null;
    if(reversal)this.view.cutaway.cover(root);
  }

  buildReversals(root,sites) {
    const marks=sites.map(site=>{
      let pillar,rubble;
      if(site.kind==='pillar'){
        pillar=monument(this.view,{...site,style:2},site.ink,{tall:true});
        root.add(pillar);
        if(this.reversal?.bell){rubble=collapsedPillar(root,site);}
      }else ritualFixture(this.view,root,site,'bait',site.ink,0x6d7b87);
      const mark=mesh(root,floorRing(reversalRadius-.075,reversalRadius,32),
        new T.MeshBasicMaterial({color:site.ink,opacity:.69,...glowOptions}),site.x,.09,site.z);
      mark.renderOrder=4;
      return {mark,site,pillar,rubble};
    });
    return marks;
  }

  reversalSample() {
    const root=new T.Group();
    this.buildReversals(root,[
      {kind:'mirror',x:-3.7,z:3,radius:0,ink:0xbfcaff},
      {kind:'pillar',x:3.7,z:3,radius:.73,ink:0xf1c581},
    ]);
    bellFixture(root,{x:0,z:5,ink:0xffce86});
    const cracked=collapsedPillar(root,{x:3.7,z:3});
    cracked.visible=true;
    this.view.cutaway.cover(root);
    return root;
  }

  clear(root,retainMaterials=false) {
    const materials=new Set();
    root.traverse(piece=>{
      if (piece.isMesh&&!piece.userData.sharedGeometry) piece.geometry.dispose();
      if (!retainMaterials&&piece.material) materials.add(piece.material);
    });
    materials.forEach(material=>material.dispose());
    root.clear();
  }

  buildLamps(encounter){
    const root=new T.Group();
    const lamps=encounter.lamps.map(({x,z})=>{
      const lamp=this.view.makeClue(root);
      lamp.position.set(x,0,z);
      lamp.scale.setScalar(1.14);
      lamp.visible=true;
      lamp.userData.marker.visible=false;
      return lamp;
    });
    this.view.cutaway.cover(root);
    return {root,lamps};
  }

  disposePreparation(prepared) {
    if(prepared?.lamps)this.clear(prepared.lamps.root);
    for(const phase of prepared?.phases??[])if(phase)this.clear(phase.root);
  }

  set(arena,prepared) {
    this.disposePreparation({phases:this.preparedPhases});
    this.preparedPhases=arena?prepared?.phases:undefined;
    this.clear(this.root);
    this.clear(this.phaseRoot);
    this.clear(this.previousPhaseRoot);
    this.arena=arena;
    this.fragments=[];
    this.columns=[];
    this.sites=[];
    this.counterMarks=[];
    this.transient=[];
    const lights=arena?(prepared?.lamps??this.buildLamps(arena.encounter)):null;
    this.lamps=lights?.lamps??[];
    for(const lamp of this.lamps)this.root.add(lamp);
  }

  buildPhase(plan,terrain,points,weakness,rocks) {
    const root=new T.Group();
    const {ink,stone}=terrain;
    const fragments=plan.hazards.map(zone=>(zone.kind==='line'?fissure:pool)(root,zone,ink,stone,plan.style));
    const columns=(plan.pillars??[]).map(point=>monument(this.view,point,ink,{tall:true,stone}));
    for(const column of columns)root.add(column);
    const sites=points.map(point=>fixture(this.view,root,point,plan.mode,plan.sealGlow??ink,stone));
    const reactsToRock=weakness.type==='projectile'||weakness.target==='pillar';
    const counterMarks=reactsToRock?rocks.map(rock=>{
      const radius=rock.radius+.25;
      const ring=mesh(root,floorRing(radius-.055,radius,32),
        new T.MeshBasicMaterial({color:0xa7f3df,opacity:.42,...glowOptions}),rock.x,.06,rock.z);
      ring.renderOrder=4;
      return ring;
    }):[];
    this.view.cutaway.cover(root);
    return {root,fragments,columns,sites,counterMarks};
  }

  transform(arena) {
    this.clear(this.previousPhaseRoot);
    this.previousPhaseRoot.scale.y=1;
    if(arena.boss.phaseChange?.phase===2){
      // Let the fog swallow the blood terrain before the life seals rise.
      while(this.phaseRoot.children.length)this.previousPhaseRoot.add(this.phaseRoot.children[0]);
    }else this.clear(this.phaseRoot);
    this.transient=[];
    const {weakness,rocks}=arena.counters,index=arena.phase-1;
    const phase=this.preparedPhases?.[index]??this.buildPhase(arena.plan,arena.terrain,arena.points,weakness,rocks);
    if(this.preparedPhases)this.preparedPhases[index]=null;
    this.phaseRoot.add(phase.root);
    this.fragments=phase.fragments;
    this.columns=phase.columns;
    this.sites=phase.sites;
    this.counterMarks=phase.counterMarks;
    for(const [index,site] of this.sites.entries())site.point=arena.points[index];
    if(arena.boss.phaseChange)return;
    const {ink}=arena.terrain;
    for (const zone of arena.hazards) {
      const count=this.view.mobile?3:5;
      for (let i=0;i<count;i++) {
        const position=(i/(count-1)-.5)*(zone.kind==='line'?zone.radius*.86:zone.radius*1.28);
        this.view.spark(zone.x+Math.cos(zone.angle??.7)*position,.30,
          zone.z+Math.sin(zone.angle??.7)*position,ink,6,.96,arena.boss.spec.effect);
      }
    }
    this.view.shake=Math.max(this.view.shake,.46);
  }

  fissureSample(){
    const root=new T.Group();
    fissure(root,{x:0,z:0,radius:6,width:.44,angle:0},0xff7957,0x682e27);
    return root;
  }

  openFissure(hazard) {
    const rock=this.arena.terrain.stone;
    this.transient.push({...fissure(this.phaseRoot,hazard,0xff7957,rock),hazard});
  }

  render(time) {
    if(this.reversal){
      const ready=this.reversal.game.t>=this.reversal.readyAt;
      for(const [index,{mark,site,pillar,rubble}] of this.reversalMarks.entries()){
        const cover=site.cracked&&this.reversal.game.t<site.coverUntil;
        mark.material.opacity=cover?.86:ready?.68+.13*Math.sin(time*4.6+index):.27;
        if(rubble){
          pillar.visible=!site.cracked;
          rubble.visible=!!site.cracked;
          rubble.scale.y=cover?1:.45;
        }
      }
      if(this.reversalBell){
        const {bell,rope,handle,mark}=this.reversalBell;
        const site=this.reversal.bell;
        const elapsed=this.reversal.game.t-(site.droppedAt??Infinity);
        const fall=T.MathUtils.clamp(elapsed/.22,0,1);
        rope.visible=handle.visible=!site.armed;
        mark.material.opacity=site.fallen?.22:site.armed?.86+.11*Math.sin(time*6):.33;
        bell.position.y=2.43-2.35*fall*fall;
        bell.rotation.z=site.fallen?.47*fall:.052*Math.sin(time*3.1);
      }
    }
    const arena=this.arena;
    if (!arena) return;
    const change=arena.boss.phaseChange;
    const fade=change?T.MathUtils.smoothstep(change.progress,change.phase===2?.65:.36,change.phase===2?.94:1):
      1-Math.exp(-(arena.shift??0)*5.4);
    if(change)this.phaseRoot.visible=fade>.001;
    else this.phaseRoot.visible=true;
    if(this.previousPhaseRoot.children.length){
      if(!change||change.progress>=.69)this.clear(this.previousPhaseRoot);
      else this.previousPhaseRoot.scale.y=1-.96*T.MathUtils.smoothstep(change.progress,.39,.68);
    }
    const dark=arena.darkness;
    const eclipse=arena.eclipseProgress,red=arena.crimsonLight;
    const becomesMechanism=arena.phase>0&&arena.encounter.first.mode==='light';
    for (const [index,lamp] of this.lamps.entries()) {
      lamp.visible=!becomesMechanism;
      const snuffAt=.46+.19*index/Math.max(1,this.lamps.length-1);
      const flame=eclipse===undefined?1:1-T.MathUtils.smoothstep(eclipse,snuffAt,snuffAt+.07);
      const lit=!becomesMechanism&&(eclipse===undefined?(red>0||1-dark>index*.16+.23):flame>.02);
      lightLantern(lamp,lit,time,Math.max((eclipse===undefined?red:1)*.60,1-dark)*flame,index,red,flame);
    }
    for (const [index,{group,ember,surface}] of this.fragments.entries()) {
      group.scale.setScalar(.08+.92*fade);
      if (ember) ember.material.opacity=fade*(.55+.17*Math.sin(time*4+index*1.8));
      if (surface) {
        surface.uniforms.time.value=time;
        surface.uniforms.strength.value=fade;
      }
    }
    for (const column of this.columns) column.position.y=-1.8*(1-fade);
    for (const [index,mark] of this.counterMarks.entries()) {
      mark.material.opacity=fade*(.31+.11*Math.sin(time*3.2+index));
    }
    this.transient=this.transient.filter(({group,ember,hazard})=>{
      if (hazard.delay<=0||arena.boss.hp<=0) {
        this.phaseRoot.remove(group);
        this.clear(group);
        return false;
      }
      ember.material.opacity=Math.min(1,hazard.delay*2)*(.76+.19*Math.sin(time*7));
      return true;
    });
    for (const [index,site] of this.sites.entries()) {
      const {root,point,lamp,gem,light,charge}=site;
      if (lamp) {
        lightLantern(root,point.done,time,.95,index);
        root.userData.marker.material.opacity=point.done?.24:.67+.16*Math.sin(time*5+index);
        continue;
      }
      root.scale.y=.1+.9*fade;
      gem.rotation.y=time*.56+index*1.4;
      gem.visible=!point.done;
      const moonSeal=eclipse!==undefined;
      light.opacity=point.done?.21:moonSeal?fade*(.86+.12*Math.sin(time*4.4+index)):.69+.16*Math.sin(time*4.4+index);
      if (charge) {
        const amount=point.done?1:point.charge/arena.plan.hold;
        const radius=charge.userData.size*(moonSeal?.60+.40*amount:amount);
        charge.scale.set(radius,radius,1);
        if(moonSeal)charge.material.opacity=fade*(.29+.15*amount);
      }
    }
  }
}
