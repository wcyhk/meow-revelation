import * as T from '../three.min.mjs';

const leafPlane=new T.PlaneGeometry(1,1);
const ground=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const colors={
  grove:[0x91b9ff,0xffb678,0x5d81bd,.54,1.9],
  canal:[0x85efda,0xffbe82,0x54bec6,.77,2.1],
  lotus:[0x9ee7d8,0xffac9d,0x83c3d8,.67,1.85],
  frost:[0x9ecbff,0xcdedff,0x9ab3fa,.81,2.52],
  forge:[0x83acd2,0xffa271,0xb45d3e,.69,2.20],
  grave:[0xbdb3ff,0xffc6ac,0x777bb9,.62,1.95],
  vault:[0xbdcee6,0xffd092,0xc08b69,.71,2.26],
  dunes:[0xde9f8e,0xffc681,0x955e67,.49,2.42],
  fungus:[0x78cad3,0xcc9afb,0x4c9fa6,.80,1.9],
  cathedral:[0xa8bfff,0xc2a0ff,0x7779c3,.91,2.34],
  desecrated:[0xbc98f4,0xff9ea4,0x985b91,.78,2.18],
  throne:[0x8cbbff,0xfb89a8,0x655bab,.75,2.2],
  crimson:[0xcc90e1,0xff735d,0xad3655,.79,2.1],
};
const crimsonKey=new T.Color(0xff6868),crimsonFill=new T.Color(0xff3328),crimsonRim=new T.Color(0xe52a54);
const lampDimming=.04;
const lampEclipseBeat=(index,count)=>.28+.43*index/Math.max(1,count-1);

export function eclipseLampFade(progress,index,count){
  const beat=lampEclipseBeat(index,count);
  return 1-T.MathUtils.smoothstep(progress??0,beat-lampDimming,beat+lampDimming);
}

function lowMist(root,color,mobile){
  const geometry=leafPlane.clone();
  const count=mobile?3:6;
  const seeds=new Float32Array(count+1);
  for(let i=0;i<count;i++)seeds[i]=i*.83;
  seeds[count]=-1;
  geometry.setAttribute('layer',new T.InstancedBufferAttribute(seeds,1));
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{ink:{value:new T.Color(color)},clock:{value:0},power:{value:1},
      eclipse:{value:0},sweep:{value:0},eclipseClock:{value:0},lanternScreen:{value:new T.Vector2(.5,.5)}},
    vertexShader:`
      attribute float layer;
      uniform float eclipse;
      varying vec2 v;varying float heightLayer;
      void main(){
        v=uv;heightLayer=layer;
        // The last instance is a near-plane veil, outside the viewport until the rite.
        if(layer<0.)gl_Position=eclipse>.001?vec4(position.xy*2.,-.98,1.):vec4(-2.,-2.,0.,1.);
        else gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;varying float heightLayer;
      uniform vec3 ink;uniform float clock,power;
      uniform float eclipse,sweep,eclipseClock;
      uniform vec2 lanternScreen;
      void main(){
        if(heightLayer<0.){
          float phase=eclipseClock*.84;
          float ripple=sin(v.x*11.3+v.y*7.5-phase)*.060+
            sin(v.x*21.6-v.y*4.1+phase*1.3)*.041;
          float front=1.10-1.41*smoothstep(.22,.67,sweep);
          float cover=smoothstep(front-.19,front+.09,v.y+ripple);
          float curl=sin(v.x*19.+v.y*10.-phase+sin(v.x*6.7+v.y*8.+phase)*1.08);
          float folds=.5+.5*sin(v.x*9.1-v.y*4.7+phase*.68+curl*.83);
          float rim=(1.-smoothstep(.0,.14,abs(v.y+ripple-front)))*(.21+.35*folds);
          vec2 distanceToLantern=(v-lanternScreen)*vec2(1.,1.28);
          float shelter=.31*(1.-smoothstep(.08,.30,length(distanceToLantern)));
          float opacity=cover*eclipse*(.49+folds*.31-shelter);
          vec3 black=mix(vec3(.0012,.0008,.004),vec3(.028,.014,.057),folds*.20+rim);
          gl_FragColor=vec4(black,opacity);
          #include <colorspace_fragment>
          return;
        }
        vec2 p=v*2.-1.;
        float edge=1.-smoothstep(.51,.97,dot(p,p*vec2(.67,.44)));
        if(edge<=0.)discard;
        float swell=sin(p.x*5.+.31*clock+heightLayer*1.4);
        float drift=sin(p.x*7.5-p.y*1.13-.21*clock+heightLayer)*.22;
        float belly=exp(-pow((p.y+swell*.15+drift)*1.84,2.0));
        float sections=.52+.48*sin(p.x*4.+p.y*.9+.23*clock+heightLayer);
        gl_FragColor=vec4(mix(ink,vec3(.015,.006,.036),eclipse),
          edge*belly*sections*power*(.21+eclipse*.33));
        #include <colorspace_fragment>
      }`,
  });
  const mist=new T.InstancedMesh(geometry,material,count+1);
  const scale=new T.Matrix4(),translation=new T.Matrix4();
  for(let i=0;i<count;i++){
    const x=(i%2===0?-1:1)*(i<2?6.1:3.1);
    scale.makeScale(20-i*.68,2.09+i*.28,1);
    translation.makeTranslation(x,.68+i*.22,-10.1-i*2.30);
    mist.setMatrixAt(i,translation.multiply(scale));
  }
  mist.setMatrixAt(count,new T.Matrix4());
  mist.renderOrder=4;
  root.add(mist);
  return mist;
}

function shaft(view,group,from,to,width,color,index){
  const axis=new T.Vector3().fromArray(to).sub(new T.Vector3().fromArray(from));
  const material=new T.ShaderMaterial({
    uniforms:{color:{value:new T.Color(color)},density:{value:.13},clock:{value:0},seed:{value:index+1}},
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 v;
      uniform vec3 color;
      uniform float density,clock,seed;
      void main(){
        float x=v.x*2.-1.;
        float spread=mix(.21,1.,v.y);
        float fade=smoothstep(0.,.11,v.y)*(1.-smoothstep(.63,1.,v.y));
        float veil=exp(-pow(x/spread*2.65,2.));
        float bars=pow(.5+.5*sin(x*15./spread+v.y*2.5+seed),3.);
        float dust=.91+sin(v.y*46.+x*13.+clock*.83+seed*4.)*.087;
        float core=exp(-pow(x/spread*6.3,2.))*fade*.14;
        gl_FragColor=vec4(color,(veil*fade*(.41+bars*.35)+core)*density*dust);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new T.Mesh(leafPlane,material);
  mesh.position.fromArray(from).addScaledVector(axis,.50);
  const up=axis.clone().normalize();
  const eye=new T.Vector3(0,0,1).applyQuaternion(view.camera.quaternion);
  const across=new T.Vector3().crossVectors(up,eye).normalize();
  const normal=new T.Vector3().crossVectors(across,up).normalize();
  mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(across,up,normal));
  mesh.scale.set(width,axis.length(),1);
  mesh.renderOrder=5;
  group.add(mesh);
  return material;
}

function radiance(root,slots,accent,hot){
  const material=new T.ShaderMaterial({
    uniforms:{accent:{value:new T.Color(accent)},hot:{value:new T.Color(hot)},strength:{value:1},clock:{value:0},
      eclipseProgress:{value:0}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 v;varying float layer;
      attribute float warm,lampBeat;uniform float eclipseProgress;
      varying float wick;
      void main(){
        v=uv*2.-1.;layer=warm;
        wick=lampBeat<0.?1.:1.-smoothstep(lampBeat-${lampDimming},lampBeat+${lampDimming},eclipseProgress);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;varying float layer;
      varying float wick;
      uniform vec3 accent,hot;uniform float strength,clock;
      void main(){
        float d=dot(v,v);
        if(d>=1.||wick<=0.)discard;
        float edge=(1.-smoothstep(.35,1.,d))*exp(-3.8*d);
        float flicker=.90+sin(clock*7.5+layer*9.)*.07+sin(clock*14.)*.028;
        gl_FragColor=vec4(mix(accent,hot,layer),edge*strength*mix(.14,.29,layer)*flicker*wick);
        #include <colorspace_fragment>
      }`,
  });
  const geo=ground.clone()
    .setAttribute('warm',new T.InstancedBufferAttribute(new Float32Array(slots.map(a=>a[4])),1))
    .setAttribute('lampBeat',new T.InstancedBufferAttribute(new Float32Array(slots.map(a=>a[5]??-1)),1));
  const pile=new T.InstancedMesh(geo,material,slots.length);
  const base=new T.Object3D();
  slots.forEach(([x,z,scale,width],i)=>{
    base.position.set(x,.038+(i%3)*.003,z);
    base.rotation.y=i*.33;
    base.scale.set(scale,1,width);
    base.updateMatrix();
    pile.setMatrixAt(i,base.matrix);
  });
  pile.renderOrder=5;root.add(pile);
  return material;
}

function motes(group,mobile,color,wind){
  const n=mobile?50:112;
  const positions=new Float32Array(n*3);
  const seeds=new Float32Array(n);
  for(let i=0;i<n;i++){
    positions[i*3]=Math.sin(i*3.187)*17;
    positions[i*3+1]=.5+6.2*(Math.sin(i*9.85)*.5+.5);
    positions[i*3+2]=-14+(i%19)*1.66;
    seeds[i]=(i*1.619)%1;
  }
  const geometry=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(positions,3))
    .setAttribute('seed',new T.BufferAttribute(seeds,1));
  const material=new T.ShaderMaterial({
    uniforms:{ink:{value:new T.Color(color)},clock:{value:0},gain:{value:1},wind:{value:wind},pixel:{value:mobile?1.25:1.55}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock,wind,pixel;attribute float seed;varying float twinkle,layer;
      void main(){
        layer=step(.64,seed);
        vec3 p=position;p.x+=sin(clock*.23+seed*19.)*.95+wind*sin(clock*.31+p.z*.23)*(1.+layer*.8);
        p.y=.18+mod(p.y+clock*(.13+seed*.27+layer*.49),6.8);
        p.z+=cos(clock*.55+seed*7.)*.80+layer*5.1;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        twinkle=(.24+pow(.5+.5*sin(seed*84.+clock*1.7),2.)*.76)*smoothstep(.2,1.,p.y)
          *(1.-smoothstep(6.2,6.96,p.y));
        gl_PointSize=mix(1.6,3.2,seed)*pixel*(1.+layer*.65);
      }`,
    fragmentShader:`
      uniform vec3 ink;uniform float gain;varying float twinkle,layer;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        float falloff=1.-smoothstep(.09,1.,d);
        float core=exp(-d*d*9.);
        vec3 tone=mix(ink,vec3(.95,.46,.18),layer*.57);
        gl_FragColor=vec4(mix(tone,vec3(.99,.89,.68),core*.50),falloff*(.17+core*.83)*gain*twinkle*.54);
        #include <colorspace_fragment>
      }`,
  });
  group.add(new T.Points(geometry,material));
  return material;
}

function localKey(color,x,y,z,tx,tz,power){
  const light=new T.SpotLight(color,power,23,.72,.85,1.42);
  light.position.set(x,y,z);
  light.target.position.set(tx,.37,tz);
  return light;
}

export class RoomLighting {
  constructor(view){
    this.view=view;
    this.materials=new Map();
    this.eclipseFocus=new T.Vector3();
    this.key=new T.DirectionalLight(0xadbaff,0);
    this.fill=new T.SpotLight(0xffce9c,0,27,.66,.75,1.3);
    this.fill.position.set(8,7,-1);
    this.volume=new T.Group();
    view.scene.add(this.key,this.key.target,this.fill,this.fill.target,this.volume);
    this.rim=localKey(0x94baff,-7,6.5,-12,-6.5,-7,0);
    view.scene.add(this.rim,this.rim.target);
    // Only the main battlefield casts a cached shadow map. Multiple previews can
    // open on the same GPU, so each one keeps its cheaper floor contact shadows.
    if(view.lanternArt){
      const renderer=view.renderer;
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.autoUpdate=false;
      renderer.shadowMap.type=T.PCFShadowMap;
      this.key.castShadow=true;
      this.key.shadow.mapSize.setScalar(view.mobile?1024:1536);
      const camera=this.key.shadow.camera;
      Object.assign(camera,{left:-23,right:23,top:26,bottom:-23,near:.5,far:75});
      camera.updateProjectionMatrix();
      this.key.shadow.normalBias=.049;
      this.key.shadow.bias=-.00038;
      this.key.shadow.intensity=.72;
    }
  }

  clear(retain=false){
    const unused=new Set(this.materials.values());
    this.volume.traverse(part=>{
      if(part.material)unused.add(part.material);
      if(part.isInstancedMesh)part.dispose();
      if(part.geometry&&part.geometry!==leafPlane&&part.geometry!==ground)part.geometry.dispose();
    });
    this.volume.clear();
    if(!retain){for(const mat of unused)mat.dispose();this.materials.clear();}
  }

  set(type,stage,lamps){
    this.clear(true);
    const [key,accent,air,density,intensity]=colors[type];
    this.level=intensity;
    this.keyBase=new T.Color(key);
    this.fillBase=new T.Color(accent);
    this.duskTone=this.fillBase.clone().lerp(new T.Color(0xff995d),.56);
    this.nightTone=this.keyBase.clone().lerp(new T.Color(0x6386ec),.50);
    this.density=density;
    this.glass=['cathedral','desecrated','throne','crimson'].includes(type);
    this.key.color.setHex(key);
    this.fill.color.setHex(accent);
    this.rim.color.setHex(key);
    const direction=stage.room%3===2?-1:1;
    this.key.position.set(-direction*13,15,-11);
    this.key.target.position.set(direction*2,0,3);
    this.fill.position.set(direction*6.8,7.1,-3.7);
    this.fill.target.position.set(direction*3.9,.1,-5.3);
    this.rim.position.set(-direction*6.45,7.75,-11.6);
    this.rim.target.position.set(-direction*8.8,.4,-6.5);
    if(this.key.castShadow)this.view.renderer.shadowMap.needsUpdate=true;
    this.beams=[];
    for(let index=0;index<(this.view.mobile?3:5);index++){
      const x=(index-(this.view.mobile?1:2))*5.1+direction*1.5;
      const z=-5.4+(index%3)*2.7;
      const hue=index%3===2?accent:key;
      this.beams.push(shaft(this.view,this.volume,
        [x-direction*(3.2+index*.43),8.7+index*.44,z-9.3],[x,.35,z+3.1],5.2,hue,index));
    }
    const slots=lamps.map(({x,z},index)=>[x,z,3.25,3.09,1,lampEclipseBeat(index,lamps.length)]);
    slots.push([-5.1,-3.3,9.0,11.2,0],[5.2,-2.8,10.7,11.9,0],[0,6.3,8.8,9.5,0]);
    this.pools=radiance(this.volume,slots,key,accent);
    this.mistMesh=lowMist(this.volume,new T.Color(air).multiplyScalar(.69),this.view.mobile);
    this.mist=this.mistMesh.material;
    this.embers=motes(this.volume,this.view.mobile,air,['dunes','forge'].includes(type)?2.1:.3);
    // Each shaft keeps independent uniforms, while its compiled program survives
    // a room change. Swapping rooms changes values, not shader source.
    const replacements=new Map();
    let slot=0;
    this.volume.traverse(part=>{
      if(!part.material)return;
      const fresh=part.material,key=slot++;
      const retained=this.materials.get(key);
      if(retained){
        for(const [name,uniform] of Object.entries(fresh.uniforms))retained.uniforms[name].value=uniform.value;
        fresh.dispose();part.material=retained;replacements.set(fresh,retained);
      }else this.materials.set(key,fresh);
    });
    this.beams=this.beams.map(mat=>replacements.get(mat)??mat);
    this.pools=replacements.get(this.pools)??this.pools;
    this.mist=replacements.get(this.mist)??this.mist;
    this.embers=replacements.get(this.embers)??this.embers;
    this.beamTints=this.beams.map(beam=>beam.uniforms.color.value.clone());
    this.mistTint=this.mist.uniforms.ink.value.clone();
    this.emberTint=this.embers.uniforms.ink.value.clone();
    this.crimson=0;
  }

  light(darkness){
    this.darkness=darkness;
    this.fill.intensity=this.fillPower=(this.glass?19:13)*(1-.77*darkness);
    this.rim.intensity=this.rimPower=(this.glass?35:24)*(1-.75*darkness);
    const strength=this.glass?.49:.40;
    for(const beam of this.beams)beam.uniforms.density.value=this.density*(1-darkness*.89)*strength;
    this.pools.uniforms.strength.value=1-darkness*.83;
    this.mist.uniforms.power.value=.72+this.density*.26-darkness*.25;
    this.emberGain=this.embers.uniforms.gain.value=1-darkness*.58;
  }

  tick(time,dusk=0,night=0,red=0,moon=0,eclipseProgress,hero){
    const clock=time%720;
    this.key.color.copy(this.keyBase).lerp(this.duskTone,dusk*.35).lerp(this.nightTone,night*.76);
    this.rim.color.copy(this.key.color);
    this.fill.color.copy(this.fillBase).lerp(this.duskTone,dusk*.37).lerp(this.nightTone,night*.35);
    this.key.intensity=this.level*(1-.74*this.darkness)*(1-night*.26);
    this.fill.intensity=this.fillPower+red*4;
    this.rim.intensity=this.rimPower+red*5;
    if(red){
      this.key.color.lerp(crimsonKey,red*.74);
      this.fill.color.lerp(crimsonFill,red);
      this.rim.color.lerp(crimsonRim,red);
      this.key.intensity+=red*.47;
    }
    if(red!==this.crimson){
      for(const [index,beam] of this.beams.entries())beam.uniforms.color.value.copy(this.beamTints[index]).lerp(crimsonFill,red*.8);
      this.pools.uniforms.accent.value.copy(this.keyBase).lerp(crimsonRim,red*.83);
      this.pools.uniforms.hot.value.copy(this.fillBase).lerp(crimsonFill,red);
      this.mist.uniforms.ink.value.copy(this.mistTint).lerp(crimsonRim,red*.30);
      this.embers.uniforms.ink.value.copy(this.emberTint).lerp(crimsonKey,red*.71);
      this.crimson=red;
    }
    for(const beam of this.beams)beam.uniforms.clock.value=clock;
    this.pools.uniforms.clock.value=clock;
    this.pools.uniforms.eclipseProgress.value=eclipseProgress??0;
    this.mist.uniforms.clock.value=clock;
    this.mist.uniforms.eclipse.value=moon;
    this.mistMesh.frustumCulled=moon<=0;
    if(moon>0){
      const focus=this.eclipseFocus.set(hero.x,1.05,hero.z).project(this.view.camera);
      this.mist.uniforms.lanternScreen.value.set(focus.x*.5+.5,focus.y*.5+.5);
      this.mist.uniforms.sweep.value=eclipseProgress??1;
      this.mist.uniforms.eclipseClock.value=this.view.feedback?.subdued?0:clock;
    }
    this.embers.uniforms.clock.value=clock;
    this.embers.uniforms.gain.value=this.emberGain*(1-moon*.86);
  }
}
