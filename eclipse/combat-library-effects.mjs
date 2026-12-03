import * as T from '../three.min.mjs';

const flameTarget=new T.Vector3();

export function createBattleFlameFlow(create,options) {
  const size=Math.max(.32,Math.min(.65,options.size??.5));
  const fx=create({...options,size});
  const setAim=fx.setAim.bind(fx),update=fx.update.bind(fx),reset=fx.reset.bind(fx);
  let sustaining=0;
  // Keep the authored flame layers. The hidden sphere is an aim proxy, and the
  // demonstration props and their decals have no place in the battle arena.
  for(const layer of [4,5,14])fx.setLayerVisible(layer,false);
  fx.setAim=point=>{
    flameTarget.set(.65*size,1.65*size,0).applyQuaternion(fx.group.quaternion);
    fx.group.position.set(point.x-flameTarget.x,point.y-flameTarget.y,point.z-flameTarget.z);
    setAim(point);
  };
  fx.update=dt=>{
    update(dt);
    sustaining+=dt;
    if(sustaining>=.32)fx.stop();
  };
  fx.reset=()=>{
    sustaining=0;
    reset();
  };
  return fx;
}

const impactStages=[
  {pose:'silhouette',mode:'monochrome',durationMs:47,intensity:.32},
  {pose:'burst',mode:'monochrome',durationMs:52,intensity:.44},
  {pose:'shock',mode:'monochrome',durationMs:49,intensity:.18},
];
const bossFinishStages=[
  {pose:'silhouette',mode:'monochrome',durationMs:56,intensity:.43},
  {pose:'burst',mode:'monochrome',durationMs:52,intensity:.57},
  {pose:'shock',mode:'monochrome',durationMs:51,intensity:.23},
];
const subduedImpact=[{pose:'burst',mode:'monochrome',durationMs:82,intensity:.16}];

export class BattleImpactFrame {
  constructor() {
    this.size=new T.Vector2();
    this.contact=new T.Vector3();
    this.heading=new T.Vector3();
    this.projectedContact=new T.Vector3();
    this.projectedHeading=new T.Vector3();
    this.center=new T.Vector2();
    this.direction=new T.Vector2();
    this.pending=null;
    this.bossFinish=false;
  }

  prepare(create,renderer) {
    if(!this.effect){
      this.effect=create({sequence:impactStages,backgroundSuppression:1});
      this.effect.renderToScreen=true;
    }
    if(!renderer)return;
    this.resize(renderer);
    if(this.warmed)return;
    // Three normally compiles offscreen passes for linear output. Match the
    // canvas shader permutation here, while keeping the actual draw offscreen.
    const scratch=new T.WebGLRenderTarget(4,4,{depthBuffer:false,colorSpace:renderer.outputColorSpace});
    scratch.isXRRenderTarget=true;
    try{
      // Exercise the native fullscreen shader offscreen when selection is
      // idle, without paying its compilation cost on the confirmed hit.
      this.effect.renderToScreen=false;
      this.effect.render(renderer,scratch,{width:4,height:4,texture:this.buffer.texture});
      this.warmed=true;
    }finally{
      this.effect.renderToScreen=true;
      scratch.dispose();
    }
  }

  resize(renderer) {
    renderer.getDrawingBufferSize(this.size);
    const width=Math.max(1,this.size.x),height=Math.max(1,this.size.y);
    if(this.buffer?.width===width&&this.buffer?.height===height)return;
    this.buffer?.texture.dispose();
    const texture=new T.FramebufferTexture(width,height);
    renderer.initTexture(texture);
    this.buffer={width,height,texture};
  }

  cue(point,angle,subdued,bossFinish=false) {
    if(!this.effect||((this.effect.active||this.pending)&&(!bossFinish||this.bossFinish)))return false;
    if(this.effect.active)this.effect.reset();
    this.bossFinish=bossFinish;
    this.contact.set(point.x,Math.max(.42,point.y??.7),point.z);
    this.heading.copy(this.contact);
    if(Number.isFinite(angle)){
      this.heading.x+=Math.cos(angle);
      this.heading.z+=Math.sin(angle);
    }
    this.pending={subdued};
    return true;
  }

  update(dt) {
    this.effect?.update(dt);
  }

  project(camera) {
    const point=this.projectedContact.copy(this.contact).project(camera);
    if(!Number.isFinite(point.x)||!Number.isFinite(point.y)||!(Math.abs(point.z)<=1))return false;
    if(!this.bossFinish&&(Math.abs(point.x)>1||Math.abs(point.y)>1))return false;
    const heading=this.projectedHeading.copy(this.heading).project(camera);
    // At the start of the close-up the boss can still be at the edge of the follow camera.
    const margin=this.bossFinish?.08:0;
    this.center.set(T.MathUtils.clamp((point.x+1)/2,margin,1-margin),T.MathUtils.clamp((point.y+1)/2,margin,1-margin));
    this.direction.set((heading.x-point.x)/2,(heading.y-point.y)/2);
    return true;
  }

  render(renderer,camera) {
    if(this.pending){
      const {subdued}=this.pending;
      this.pending=null;
      if(this.project(camera)){
        this.effect.setOptions({sequence:subdued?subduedImpact:this.bossFinish?bossFinishStages:impactStages});
        this.effect.trigger(this.center,this.direction);
      }
    }else if(this.bossFinish&&this.effect?.active&&this.project(camera)){
      this.effect.setCenter(this.center);
      this.effect.setDirection(this.direction);
    }
    if(!this.effect?.active)return;
    this.resize(renderer);
    // Copy the composited game buffer. The library pass adds one screen draw
    // for these few frames and never renders the arena or its models twice.
    renderer.copyFramebufferToTexture(this.buffer.texture);
    this.effect.render(renderer,null,this.buffer);
  }

  reset() {
    this.pending=null;
    this.bossFinish=false;
    this.effect?.reset();
  }

  dispose() {
    this.reset();
    this.effect?.dispose();
    this.effect=null;
    this.warmed=false;
    this.buffer?.texture.dispose();
    this.buffer=null;
  }
}

const fogRadius=44;

function adaptFogProjection(mesh,mobile) {
  const {material}=mesh;
  const perspective='vec3 eye=(worldToLocal*cameraWorld*vec4(0,0,0,1)).xyz;vec3 ray=normalize(mat3(worldToLocal*cameraWorld)*(clip.xyz/clip.w));';
  const orthographic='vec4 nearClip=inverseProjection*vec4(vUv*2.-1.,-1.,1.);vec3 eye=(worldToLocal*cameraWorld*vec4(nearClip.xyz/nearClip.w,1.)).xyz;vec3 ray=normalize(mat3(worldToLocal*cameraWorld)*(clip.xyz/clip.w-nearClip.xyz/nearClip.w));';
  // The library simulates a flat XZ field. Clip the native integrator to the
  // cast's world-space footprint so distant warnings stay clear.
  const interval='float stride=(farT-nearT)/24.;';
  const steps=mobile?12:24;
  const boundedInterval=`
    vec2 segmentStart=(eye+ray*nearT).xz;
    vec2 segment=(eye+ray*farT).xz-segmentStart;
    float along=clamp(-dot(segmentStart,segment)/max(dot(segment,segment),.0001),0.,1.);
    if(length(segmentStart+segment*along)>=${fogRadius}.) discard;
    float stride=(farT-nearT)/${steps}.;
  `;
  const shader=material.fragmentShader;
  if(!shader.includes(perspective)||!shader.includes(interval))throw new Error('Unexpected native ground fog shader');
  material.fragmentShader=shader.replace(perspective,orthographic).replace(interval,boundedInterval)
    .replace('i<24','i<'+steps).replace('profile*edge*h.w',`profile*edge*h.w*(1.-smoothstep(29.,${fogRadius}.,length(p.xz)))`)
    .replace('vec4(total/max(optical,.00001),optical)','vec4(total/max(optical,.00001),min(optical*.70,.42))');

  // The integral stays unchanged. Only submit pixels within the orthographic
  // projection of its support cylinder, with one pixel for edge rounding.
  const bounds=new T.Vector4(0,0,1,1);
  const projection=new T.Matrix4();
  const {slab,screenSize}=material.uniforms;
  const beforeRender=mesh.onBeforeRender;
  material.uniforms.rasterBounds={value:bounds};
  material.vertexShader=`
    uniform vec4 rasterBounds;
    varying vec2 vUv;
    void main(){
      vUv=mix(rasterBounds.xy,rasterBounds.zw,uv);
      gl_Position=vec4(vUv*2.-1.,0.,1.);
    }
  `;
  mesh.onBeforeRender=(renderer,scene,camera)=>{
    beforeRender(renderer,scene,camera);
    if(!camera.isOrthographicCamera){bounds.set(0,0,1,1);return;}
    const m=projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.parent.matrixWorld).elements;
    const center=(slab.value.x+slab.value.y)*.5;
    const halfHeight=(slab.value.y-slab.value.x)*.5;
    const x=(m[4]*center+m[12])*.5+.5;
    const y=(m[5]*center+m[13])*.5+.5;
    const dx=(fogRadius*Math.hypot(m[0],m[8])+halfHeight*Math.abs(m[4]))*.5+1/screenSize.value.x;
    const dy=(fogRadius*Math.hypot(m[1],m[9])+halfHeight*Math.abs(m[5]))*.5+1/screenSize.value.y;
    const clamp=T.MathUtils.clamp;
    bounds.set(clamp(x-dx,0,1),clamp(y-dy,0,1),clamp(x+dx,0,1),clamp(y+dy,0,1));
  };
  material.needsUpdate=true;
}

const fogCompositors=new WeakMap();

function acquireFogCompositor(renderer,mobile) {
  let pipeline=fogCompositors.get(renderer);
  if(!pipeline){
    const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:mobile?0:2});
    target.depthTexture=new T.DepthTexture(1,1);
    const scene=new T.Scene();
    const material=new T.ShaderMaterial({
      uniforms:{colorBuffer:{value:target.texture}},
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`
        uniform sampler2D colorBuffer;
        varying vec2 vUv;
        void main(){
          gl_FragColor=texture2D(colorBuffer,vUv);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      depthTest:false,depthWrite:false,
    });
    const plane=new T.Mesh(new T.PlaneGeometry(2,2),material);
    plane.frustumCulled=false;
    scene.add(plane);
    pipeline={target,scene,plane,size:new T.Vector2(),users:0};
    fogCompositors.set(renderer,pipeline);
  }
  pipeline.users++;
  return pipeline;
}

export function createBattleFog(create,{renderer,mobile,size,density}) {
  const fx=create({density:Math.min(.9,Math.max(.45,density??.6)),strength:1.15,swirl:1.28,recovery:1.25});
  const scale=Math.min(.13,Math.max(.063,size*.064));
  fx.group.scale.setScalar(scale);
  try{
    fx.prepare(renderer);
    adaptFogProjection(fx.group.children[0].children[0],mobile);
  }catch(error){
    fx.dispose();
    throw error;
  }
  const pipeline=acquireFogCompositor(renderer,mobile);
  const update=fx.update.bind(fx),reset=fx.reset.bind(fx),dispose=fx.dispose.bind(fx);
  let age=0,disposed=false,stirred=false;
  const direction=new T.Vector3();
  fx.update=dt=>{
    age+=dt;
    if(!stirred){
      direction.set(1,0,0).applyQuaternion(fx.group.quaternion);
      fx.blast(fx.group.position,direction);
      stirred=true;
    }
    if(age>=.53&&fx.phase==='active')fx.stop();
    update(age<.53?dt*.72:dt);
  };
  fx.reset=()=>{
    stirred=false;age=0;
    reset();
  };
  fx.warmTexture=host=>host.compile(pipeline.scene,new T.Camera());
  fx.renderArena=(host,scene,camera)=>{
    const {target,size,scene:composite}=pipeline;
    host.getDrawingBufferSize(size);
    if(size.x!==target.width||size.y!==target.height)target.setSize(size.x,size.y);
    const originalTarget=host.getRenderTarget(),originalAutoClear=host.autoClear;
    try{
      fx.group.visible=false;
      host.autoClear=true;
      host.setRenderTarget(target);
      host.render(scene,camera);
      host.setRenderTarget(originalTarget);
      fx._setDepth(target.depthTexture,size.x,size.y);
      fx.group.visible=true;
      composite.add(fx.group);
      host.render(composite,camera);
    }finally{
      scene.add(fx.group);
      fx.group.visible=true;
      host.autoClear=originalAutoClear;
      if(host.getRenderTarget()!==originalTarget)host.setRenderTarget(originalTarget);
    }
  };
  fx.dispose=()=>{
    if(disposed)return;
    disposed=true;
    dispose();
    if(--pipeline.users===0){
      pipeline.target.dispose();
      pipeline.plane.geometry.dispose();
      pipeline.plane.material.dispose();
      fogCompositors.delete(renderer);
    }
  };
  return fx;
}
