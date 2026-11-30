import * as T from '../three.min.mjs';
import {relicSkillSculpt} from './relic-skill-sculpts.mjs?v=forged-arsenal-1';

const ring=(sides,red=.045)=>new T.TorusGeometry(1,red,4,sides).rotateX(-Math.PI/2);
const silhouette=(points,depth=.035)=>{
  const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,z)));
  return new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:false}).rotateX(-Math.PI/2);
};
const art={
  mirror:new T.OctahedronGeometry(1,0).scale(.36,1,.12),
  relay:new T.IcosahedronGeometry(.62,0),
  wire:new T.BoxGeometry(.075,.06,2),
  stone:new T.DodecahedronGeometry(.65,0),
  ice:new T.ConeGeometry(.20,1.4,5),
  crown:new T.CylinderGeometry(.61,.82,.17,7,1,true),
  trap:ring(4,.06), prism:ring(3), frost:ring(6,.065),
  rift:ring(22,.072), vortex:ring(12,.06),
  blade:new T.TetrahedronGeometry(.66).scale(.65,.40,1.8),
  wheel:new T.TorusGeometry(.70,.10,6,14),
  fang:new T.ConeGeometry(.32,1.28,5),
  toxin:new T.SphereGeometry(.59,8,6).scale(.75,1.05,.75),
  needle:new T.ConeGeometry(.10,2.3,4).rotateZ(Math.PI),
  thread:new T.CylinderGeometry(.026,.04,1,5).rotateX(Math.PI/2).translate(0,0,.5),
  glass:new T.BoxGeometry(.62,1.38,.12).rotateY(.19),
  hourglass:new T.CylinderGeometry(0,.65,1.13,4).translate(0,.56,0),
  sun:new T.IcosahedronGeometry(.74,1),
  notch:new T.TorusGeometry(.82,.10,5,12,Math.PI*1.4).rotateX(-Math.PI/2),
  feather:new T.ConeGeometry(.18,1.1,5).rotateX(Math.PI/2),
  book:new T.BoxGeometry(.92,.16,.66).rotateX(.33),
  door:new T.TorusGeometry(.83,.10,5,16).scale(.75,1.25,1),
  pillar:new T.CylinderGeometry(.24,.43,1.65,6),
  shadowWing:silhouette([[1.05,0],[.05,.43],[-.87,.64],[-.56,.18],[-1,.11],[-.5,-.05],[-.66,-.36],[.22,-.21]]),
  cartWake:silhouette([[.92,.83],[-.27,0],[.92,-.83],[.22,-.77],[-1.02,0],[.22,.77]]),
  forgeBrand:silhouette([[.99,0],[.44,.25],[.27,.76],[0,.48],[-.64,.80],[-.50,.28],[-1,0],[-.48,-.22],[-.64,-.76],[0,-.50],[.29,-.75],[.47,-.22]]),
  inkTooth:new T.ConeGeometry(.30,1.16,5).translate(0,.30,0),
  paperSeal:silhouette([[.86,.17],[.81,.57],[.52,.62],[-.12,.50],[-.86,.40],[-.80,-.34],[-.25,-.27],[.23,-.52],[.62,-.44],[.58,-.11]]),
  cairn:new T.DodecahedronGeometry(.73,0).scale(.70,1.4,.88),
  lens:new T.IcosahedronGeometry(1,0).scale(.28,1.23,1.0),
  spur:silhouette([[1.04,.24],[.32,.40],[-.01,.12],[-.92,.27],[-.51,-.26],[-.13,-.20],[.15,-.49],[.78,-.32]]),
};

const nativeArt={
  galeKnife:silhouette([[1.18,0],[-.10,.28],[-.98,.62],[-.62,.06],[-1.02,-.22],[-.49,-.38],[.34,-.22]]),
  stormCrown:new T.CylinderGeometry(.82,.61,.25,6,1,true).translate(0,.17,0),
  emberPinion:silhouette([[.98,.12],[.33,.35],[-.54,.60],[-.35,.22],[-1,.30],[-.68,-.08],[-.93,-.36],[-.18,-.38],[.67,-.17]]),
  icePlate:new T.OctahedronGeometry(.78,0).scale(.42,1.28,1.04),
  gravityDial:ring(10,.076),
  fallingSword:silhouette([[0,1.18],[-.16,.68],[-.13,-.30],[-.47,-.45],[-.09,-.60],[-.09,-.93],[.09,-.93],[.09,-.60],[.47,-.45],[.13,-.30],[.16,.68]],.09).rotateX(-Math.PI/2),
  stormArrow:silhouette([[1.24,0],[.47,.42],[.56,.16],[-1.06,.22],[-.73,0],[-1.06,-.22],[.56,-.16],[.47,-.42]]),
  windSickle:new T.TorusGeometry(.94,.096,5,18,Math.PI*1.25).rotateX(-Math.PI/2),
  harpString:new T.CylinderGeometry(.013,.057,1,5).rotateX(Math.PI/2).translate(0,0,.50),
  sunDisk:new T.TorusGeometry(.65,.145,5,12).rotateX(-Math.PI/2),
  reapingEdge:new T.TorusGeometry(.92,.142,5,16,Math.PI*1.2),
  tollShell:new T.CylinderGeometry(.43,.82,.53,8,2,true),
  scarClaw:silhouette([[1.06,0],[-.39,.28],[-.53,.18],[-.68,.52],[-.81,.22],[-1,.06],[-.49,-.27],[.08,-.16]]),
  slagShell:new T.IcosahedronGeometry(.74,0).scale(.56,1.22,.56),
};

const faceted=new Set(['shadowWing','cartWake','forgeBrand','inkTooth','paperSeal','cairn','lens','spur',...Object.keys(nativeArt)]);

export const awakeningShapes=new Set([...Object.keys(art),...Object.keys(nativeArt)]);
const materialKey='relic-faceted-energy';
const sculptMaterialKey='relic-sculpted-energy';
function facetedEnergy(sculpted=false){
  return new T.ShaderMaterial({
    uniforms:{life:{value:0},opacity:{value:1},tint:{value:new T.Color()}},
    defines:sculpted?{SCULPTED_ENERGY:1}:{},
    vertexShader:`
      varying vec3 facetPosition, facetNormal;
      void main(){
        facetPosition=position;
        facetNormal=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float life,opacity;
      uniform vec3 tint;
      varying vec3 facetPosition,facetNormal;
      void main(){
        vec3 normal=normalize(facetNormal);
        float edge=pow(1.-abs(normal.z),2.2);
        float travel=dot(facetPosition,vec3(.64,.36,.31));
        float flash=exp(-abs(travel+1.1-life*3.2)*6.0);
        vec3 p=facetPosition*vec3(8.0,13.0,10.0);
        float veins=pow(.5+.5*sin(p.x+p.y*1.71+p.z+sin(p.z*.92)*1.16-life*4.5),8.);
        #ifdef SCULPTED_ENERGY
          float light=max(0.,dot(normal,vec3(-.33,.58,.74)));
          float trim=clamp(.27*edge+.35*flash+.24*veins,0.,.73);
          vec3 body=tint*(.24+.49*light+.17*veins);
          vec3 gleam=mix(tint,vec3(1.,.93,.80),.40);
          gl_FragColor=vec4(mix(body,gleam,trim),opacity*(.57+.22*edge+.15*light));
        #else
          vec3 lit=mix(tint,vec3(1.,.92,.82),clamp(.62*edge+.47*flash+.28*veins,0.,.82));
          gl_FragColor=vec4(lit,opacity*(.28+.27*edge+.48*flash+.27*veins));
        #endif
        #include <colorspace_fragment>
      }`,
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    blending:sculpted?T.NormalBlending:T.AdditiveBlending,
  });
}

export const sculptedEnergy=()=>facetedEnergy(true);

export function awakeningFx(view,shape,p,tint,{size=1,life=.5,y=.14,angle=0,dx=0,dz=0,lift=0,spin=0,stretchZ,stretchY,growth=0,opacity=.88}={},relic){
  const sculpt=relic&&relicSkillSculpt(relic,shape);
  const key=sculpt?sculptMaterialKey:materialKey;
  const material=sculpt||faceted.has(shape)?view.effectMaterial(key,sculpt?sculptedEnergy:facetedEnergy):undefined;
  if(material){
    material.uniforms.tint.value.setHex(tint);
    material.uniforms.life.value=0;
    material.uniforms.opacity.value=opacity;
  }
  const fx=view.addEffect(sculpt??art[shape]??nativeArt[shape],{x:p.x,y,z:p.z},tint,life,
    {material,materialKey:key,scale:size,growth,opacity,fade:true,angle,order:76});
  fx.combatClock=true;
  if(dx||dz)fx.travel={x:dx/life,z:dz/life};
  if(lift)fx.vertical={from:y,to:y+lift,duration:life};
  if(spin)fx.spin=spin;
  if(stretchZ)fx.stretchZ=stretchZ;
  if(stretchY)fx.stretchY=stretchY;
  return fx;
}
