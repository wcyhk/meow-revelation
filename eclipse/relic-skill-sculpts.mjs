import * as T from '../three.min.mjs';

const TAU=Math.PI*2;

function plate(points,depth=.06){
  const contour=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  return new T.ExtrudeGeometry(contour,{depth,bevelEnabled:false}).translate(0,0,-depth/2);
}

function arc(radius,width,start,end,z=0){
  return new T.TorusGeometry(radius,width,4,20,end-start).rotateZ(start).translate(0,0,z);
}

function filament(points,width){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  return new T.TubeGeometry(path,18,width,4,false);
}

function shard(x,y,z,sx,sy,sz,angle=0){
  return new T.OctahedronGeometry(1).scale(sx,sy,sz).rotateZ(angle).translate(x,y,z);
}

function radial(count,part){
  return Array.from({length:count},(_,i)=>part(i).rotateZ(TAU*i/count));
}

// These meshes replace a silhouette at its existing beat. Components share
// one buffer and one material, including facets, edges and metal filigree.
function sculpt(id,parts){
  const position=[],normal=[];
  for(const part of parts){
    const mesh=part.index?part.toNonIndexed():part;
    for(const value of mesh.attributes.position.array)position.push(value);
    for(const value of mesh.attributes.normal.array)normal.push(value);
    if(mesh!==part)mesh.dispose();
    part.dispose();
  }
  const geometry=new T.BufferGeometry();
  geometry.name='relic-skill:'+id;
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  geometry.computeBoundingSphere();
  return geometry;
}

const leaf=()=>plate([[0,-1],[-.31,-.34],[-.29,.23],[-.15,.61],[.02,1],[.22,.52],[.27,.06],[.17,-.49]]);
const blade=()=>plate([[0,-.94],[-.19,-.40],[-.23,.16],[-.04,.75],[.25,1],[.14,.50],[.16,.04],[.08,-.61]]);
const tooth=()=>plate([[-.25,-.43],[.23,-.37],[.16,.09],[-.15,.76],[-.08,.10]],.14);
const wick=()=>plate([[0,-.69],[-.31,-.42],[-.37,-.09],[-.24,.22],[-.09,.29],[-.11,.62],[.07,.93],[.19,.49],[.26,.19],[.37,-.13],[.29,-.49]]);
const page=()=>plate([[-.68,-.63],[-.68,.61],[.29,.61],[.63,.32],[.63,-.57],[.38,-.72],[-.19,-.57]],.07);
const wing=()=>plate([[-.88,-.34],[-.57,.37],[-.16,.60],[.45,.51],[.97,.91],[.68,.21],[.48,.30],[.32,-.10],[.04,.07],[-.22,-.22],[-.35,-.05]],.06);

const designs={
  'fox-doll':['needle',()=>[
    blade().scale(.29,1,.85).rotateZ(.25),arc(.24,.040,.15,Math.PI*1.63).translate(-.18,-.52,0),
    filament([[.15,.75,.01],[.10,.16,.18],[-.29,-.28,.12],[-.33,-.63,0]],.035),
  ]],
  'kunoichi-claw':['blade',()=>[-1,0,1].map(i=>blade().scale(.57,.91,.9).rotateZ(.30-i*.12).translate(i*.28,Math.abs(i)*-.12,i*.10))],
  'sky-halberd':['needle',()=>[
    shard(0,-.13,0,.18,.89,.17),...radial(4,()=>wick().scale(.38,.42,.8).translate(0,.54,0)),
  ]],
  'glacier-sword':['glass',()=>[
    shard(-.26,-.10,0,.34,.70,.29,.18),shard(.16,.18,.04,.37,1.03,.25,-.14),
    shard(.43,-.26,.14,.21,.52,.19,-.38),
  ]],
  'snow-axe':['wheel',()=>[
    arc(.52,.067,0,TAU),...radial(7,()=>blade().scale(.49,.53,1).rotateZ(-.92).translate(.19,.57,0)),
  ]],
  'sky-dragon-staff':['sun',()=>[
    arc(.55,.070,0,TAU),shard(0,0,0,.32,.36,.32),
    ...radial(9,()=>leaf().scale(.41,.49,.8).translate(0,.68,.03)),
  ]],
  'treasure-staff':['hourglass',()=>[
    arc(.73,.045,-.97,4.75),arc(.59,.032,.55,5.75,.07),
    plate([[-.42,.55],[.42,.55],[.29,.28],[.08,0],[.31,-.31],[.40,-.58],[-.40,-.58],[-.26,-.27],[-.08,0],[-.29,.27]],.17),
    shard(0,.82,0,.10,.16,.08),
  ]],
  'red-corporal':['ice',()=>[
    shard(-.18,-.02,0,.23,.97,.27,.18),shard(.19,-.16,.02,.28,.62,.24,-.24),
    arc(.41,.052,.31,5.14).rotateX(Math.PI/2).translate(0,.15,0),
  ]],
  'blood-axe':['fang',()=>[
    tooth().scale(1.25,1.5,1).rotateZ(-.49),tooth().scale(.63,.84,1).rotateZ(.43).translate(.30,-.31,.13),
    filament([[-.52,-.43,0],[-.09,-.61,.12],[.41,-.42,.03]],.052),
  ]],
  'wave-wheel':['rift',()=>[
    ...radial(3,()=>arc(.78,.062,.12,1.34)),
    ...radial(3,()=>plate([[-.09,.10],[.32,.26],[.14,.43],[.41,.74],[.01,.68],[.15,.48],[-.24,.31]],.10)),
    shard(0,0,0,.16,.16,.42),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
  'moon-kukri':['notch',()=>[
    plate([[.94,.38],[.61,.17],[.17,.14],[-.25,.28],[-.54,.57],[-.64,.79],[-.85,.58],[-.90,.27],[-.66,-.11],[-.22,-.32],[.29,-.37],[.68,-.20]],.10),
    arc(.53,.042,3.20,5.73).rotateZ(.16).translate(-.16,.18,.10),shard(.66,-.26,0,.17,.10,.12),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
  'dragon-kukri':['sun',()=>[
    ...radial(4,()=>wick().scale(.84,.80,1).translate(0,.39,0)),
    shard(0,0,0,.24,.24,.30),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
  'bat-cane':['vortex',()=>[
    ...radial(3,()=>wing().scale(.64,.51,1).translate(0,.52,0)),
    arc(.38,.058,0,TAU),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
  'ice-orb':['hourglass',()=>[
    shard(0,.40,0,.48,.47,.34),shard(0,-.40,0,.48,.47,.34),
    ...radial(4,()=>arc(.69,.039,.12,.86)),
    shard(0,0,.33,.12,.16,.14),
  ]],
  'fire-orb':['sun',()=>[
    shard(0,0,0,.47,.47,.47),...radial(6,()=>wick().scale(.65,.64,.7).rotateZ(-.40).translate(.10,.49,0)),
    arc(.62,.047,.17,5.40).rotateY(.66),
  ]],
  'spark-orb':['relay',()=>[
    shard(0,0,0,.49,.43,.43),
    ...radial(3,()=>plate([[-.21,.07],[.12,.19],[-.04,.40],[.41,.81],[.24,.45],[.46,.38],[.30,.11]],.10)),
  ]],
  'earth-beads':['cairn',()=>[
    new T.DodecahedronGeometry(.77).scale(.78,1.12,.79),shard(-.39,-.20,.12,.29,.62,.29,.32),
    shard(.35,-.17,-.14,.32,.49,.27,-.48),arc(.68,.083,.1,4.1).rotateX(Math.PI*.28),
  ]],
  'lotus-beads':['lens',()=>[
    shard(0,.13,0,.54,.91,.15,.28),shard(.35,.11,.07,.22,.58,.12,-.45),shard(-.35,-.11,-.08,.19,.53,.12,-.31),
    arc(.76,.04,.04,1.89).rotateZ(-.49),
  ]],
  'red-bow':['book',()=>[
    page().rotateX(Math.PI*.38),plate([[-.65,.59],[0,-.04],[.61,.35],[.42,.03],[0,-.24],[-.44,.06]],.12).rotateX(Math.PI*.38),
    wick().scale(.39,.38,.80).translate(.05,-.13,.30),
  ]],
  'golden-orb':['sun',()=>[
    shard(0,.09,0,.42,.60,.42),...radial(5,()=>leaf().scale(.44,.37,.65).rotateZ(.62).translate(.20,.60,.09)),
    arc(.63,.050,.12,5.56).rotateY(-.67),
  ]],
  'ice-talisman':['glass',()=>[
    ...[-1,0,1].map(i=>page().scale(.55,.87,1).rotateY(i*.60).translate(i*.37,0,-Math.abs(i)*.09)),
    ...[-1,1].map(i=>shard(i*.60,-.48,.04,.17,.32,.17,-i*.64)),
  ].map(geometry=>geometry.scale(.76,1,.78))],
  'vritra-spear':['wheel',()=>[
    arc(.53,.065,.30,5.49),arc(.82,.035,-.63,3.79,.10),
    ...radial(3,()=>shard(0,.70,.02,.13,.32,.13,-.41)),
    shard(0,0,0,.19,.19,.34),
  ]],
  'emperor-rod':['door',()=>[
    arc(.79,.048,.24,Math.PI-.24).scale(.93,1.29,1).translate(0,.08,0),
    arc(.59,.052,.06,Math.PI-.06).scale(.86,1.41,1).translate(0,-.08,.13),
    ...[-1,1].map(i=>blade().scale(.55,.73,1).translate(i*.68,-.36,.03)),
    shard(0,.86,.06,.16,.24,.13),
  ]],
  'sniper-crossbow':['needle',()=>[
    shard(0,.18,0,.11,1.02,.11),
    ...[-1,1].map(i=>tooth().scale(.56,.55,.84).rotateZ(i*2).translate(i*.21,-.24,0)),
    arc(.27,.041,.25,5.9).rotateX(Math.PI/2).translate(0,-.5,0),
  ]],
  'lion-crossbow':['relay',()=>[
    ...[-1,1].map(i=>plate([[0,-.71],[-.19,-.02],[.11,.15],[-.03,.44],[.46,.95],[.30,.49],[.48,.31],[.13,-.10]],.13).scale(i,1,1)),
    shard(0,-.42,.10,.21,.37,.20),
  ]],
  airavata:['notch',()=>[
    ...[-1,1].map(i=>tooth().scale(i*1.3,1.35,1.1).rotateZ(i*.48).translate(i*.52,0,0)),
    arc(.53,.079,.12,Math.PI-.12).scale(1.12,.75,1),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
  hundun:['door',()=>[
    arc(.82,.10,.08,3.05).scale(1.12,.64,1),arc(.78,.073,3.18,TAU-.15).scale(1.10,.59,1).translate(0,-.27,0),
    ...[-1,0,1].map(i=>tooth().scale(.40,-.57,.71).translate(i*.31,.25,.13)),
    ...[-1,1].map(i=>tooth().scale(.38,.43,.71).translate(i*.33,-.51,.11)),
  ]],
  qiongqi:['feather',()=>[
    leaf().scale(.92,1.07,1),leaf().scale(.53,.68,1).rotateZ(.43).translate(-.23,-.11,.06),
    filament([[0,-.95,0],[.02,-.40,.08],[.13,.23,.08],[.08,.83,0]],.039),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
  taowu:['glass',()=>[
    arc(.82,.064,.15,Math.PI-.25),arc(.74,.062,3.50,6.00),
    ...[-1,1].map(i=>shard(i*.32,0,.06,.25,.60,.11,i*.28)),
    shard(-.75,.18,0,.15,.24,.13,-.80),
  ]],
  'nether-box':['crown',()=>[
    ...radial(5,()=>plate([[-.13,-.31],[.14,-.31],[.20,.22],[.03,.41],[-.19,.19]],.11).rotateX(-.52).translate(0,.40,.16)),
    arc(.44,.048,0,TAU,.21),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
  'nether-bow':['relay',()=>[
    ...radial(3,()=>arc(.59,.069,.02,1.61,.08)),
    ...radial(3,()=>shard(0,.69,0,.13,.22,.17,-.68)),
    shard(0,0,0,.22,.22,.35),
  ]],
  'nether-sword':['sun',()=>[
    wick(),wick().scale(.55,.64,.82).rotateZ(.32).translate(-.30,-.23,.19),
    wick().scale(.45,.52,.85).rotateZ(-.50).translate(.33,-.28,-.14),
  ]],
  'oni-bow':['shadowWing',()=>[
    wing().scale(.62,.83,1).translate(.45,.15,0),wing().scale(-.62,.83,1).translate(-.45,.13,0),
    shard(0,-.08,0,.16,.25,.18),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
  'turtle-bow':['cartWake',()=>[
    ...[-1,1].map(i=>plate([[-.56,-.51],[-.32,-.67],[.62,.61],[.16,.72],[-.14,.44],[.17,.28]],.11).scale(i,1,1).translate(i*.27,0,0)),
    shard(0,.53,0,.27,.43,.33),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
  'zhurong-axe':['forgeBrand',()=>[
    ...radial(3,()=>wick().scale(.65,.86,1).rotateZ(-.64).translate(.19,.38,.03)),
    arc(.40,.051,0,TAU),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
  snake:['inkTooth',()=>[
    tooth().scale(.93,1.25,1).rotateZ(-.34),
    tooth().scale(.49,.70,1).rotateZ(-.06).translate(-.26,-.22,.12),
    filament([[-.24,-.32,-.19],[-.14,-.20,-.11],[.21,.06,.09],[.14,.21,.14]],.08),
  ]],
  'western-rifle':['paperSeal',()=>[
    plate([[-.42,-.63],[-.53,-.31],[-.55,.54],[.28,.54],[.53,.34],[.44,-.40],[.16,-.61]],.09),
    blade().scale(.52,.67,1).rotateZ(-.67).translate(.02,-.02,.14),
    ...[-1,1].map(i=>shard(i*.35,.33,.11,.10,.17,.09,i*.42)),
  ].map(geometry=>geometry.rotateX(Math.PI/2))],
};

const geometryById=new Map();

export const hasRelicSkillSculpt=id=>Object.hasOwn(designs,id);

export function relicSkillSculpt(id,shape){
  const design=designs[id];
  if(!design||(shape!==undefined&&design[0]!==shape))return;
  if(!geometryById.has(id))geometryById.set(id,sculpt(id,design[1]()));
  return geometryById.get(id);
}
