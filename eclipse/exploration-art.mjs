import * as T from '../three.min.mjs';

const brass=0x9a6337, stone=0x30303b, grout=0x141824;
export const glassPalette=[0xef7964,0x60d3df,0xe4bd70];
const material=(color,metalness=.19,roughness=.75)=>new T.MeshStandardMaterial({color,metalness,roughness});
const shaded=(color,intensity,opacity=1)=>new T.MeshStandardMaterial({
  color,emissive:color,emissiveIntensity:intensity,roughness:.35,metalness:.27,
  transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide,
});
function mesh(group,geo,mat,x,y,z){
  const piece=new T.Mesh(geo,mat);
  piece.position.set(x,y,z);
  group.add(piece);
  return piece;
}
const box=(g,w,h,d,m,x,y,z)=>mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);
const ring=(g,r,t,m,x,y,z)=>mesh(g,new T.TorusGeometry(r,t,5,20),m,x,y,z);
function brace(group,points,radius,mat){
  const curve=new T.CatmullRomCurve3(points.map(point=>new T.Vector3(...point)));
  return mesh(group,new T.TubeGeometry(curve,12,radius,5,false),mat,0,0,0);
}
function batchBoxes(group){
  const bundles=new Map();
  for(const item of group.children){
    if(item.geometry?.type!=='BoxGeometry'||item.material.transparent)continue;
    if(!bundles.has(item.material))bundles.set(item.material,[]);
    bundles.get(item.material).push(item);
  }
  for(const [mat,items] of bundles){
    if(items.length<3)continue;
    const batch=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,items.length);
    const size=new T.Vector3(), transform=new T.Matrix4();
    items.forEach((item,i)=>{
      const {width,height,depth}=item.geometry.parameters;
      size.copy(item.scale).multiply(new T.Vector3(width,height,depth));
      transform.compose(item.position,item.quaternion,size);
      batch.setMatrixAt(i,transform);
      item.removeFromParent();
      item.geometry.dispose();
    });
    group.add(batch);
  }
}
function dispose(group){
  if(!group)return;
  group.removeFromParent();
  const mats=new Set();
  group.traverse(node=>{
    if(node.isInstancedMesh)node.dispose();
    node.geometry?.dispose();
    if(node.material)mats.add(node.material);
  });
  for(const item of mats)item.dispose();
}

export class ExplorationArt {
  constructor(scene){this.scene=scene;}

  mount(at){
    const group=new T.Group();
    group.position.set(at.x,0,at.z);
    this.scene.add(group);
    this.roots.push(group);
    return group;
  }

  clear(){
    for(const group of this.roots??[])dispose(group);
    this.roots=[];
    this.windows=this.foliage=this.lid=this.water=this.frost=this.basin=this.echoLight=null;
  }

  glass(at,answer){
    const g=this.mount(at), block=material(stone), iron=material(grout,.46), edge=material(brass,.66);
    box(g,3.86,.1,2.64,block,0,.06,-.23);
    box(g,3.9,.27,.22,iron,0,.16,-1.32);
    this.windows=glassPalette.map((color,i)=>{
      const x=(i-1)*1.14;
      const casing=shaded(color,1.0,.78), light=shaded(color,.93,.44);
      box(g,.99,.96,.14,iron,x,.88,-1.42);
      box(g,.78,.86,.09,casing,x,.89,-1.32);
      const arch=ring(g,.45,.045,edge,x,1.33,-1.31);
      arch.scale.y=1.2;
      mesh(g,new T.CircleGeometry(.4,6),casing,x,1.35,-1.34).scale.y=1.12;
      for(const offset of [-.23,0,.23]){
        const frame=box(g,.037,.81,.048,edge,x+offset,.93,-1.26);
        frame.rotation.z=offset*.63;
      }
      const rose=mesh(g,new T.CircleGeometry(.143,5),light,x,1.36,-1.19);
      rose.rotation.z=Math.PI/4;
      const pool=mesh(g,new T.CircleGeometry(.63,5),light,x,.119,-.61);
      pool.rotation.x=-Math.PI/2;
      pool.scale.y=1.35;
      const beams=[3,4,6].map((sides,j)=>{
        const motif=mesh(g,new T.RingGeometry(.35,.38,sides),shaded(glassPalette[j],1.22,.89),x,.131,-.26);
        motif.rotation.x=-Math.PI/2;
        return motif;
      });
      const seal=ring(g,.12,.025,shaded(glassPalette[answer[i]],1.08),x,.35,-1.18);
      seal.scale.y=.73;
      return {casing,light,beams};
    });
    for(const side of [-1,1]){
      const x=side*1.88;
      box(g,.26,1.91,.34,block,x,.92,-1.37);
      box(g,.42,.19,.49,edge,x,1.67,-1.37);
      box(g,.4,.14,.45,iron,x,.2,-1.37);
    }
    const oak=material(0x4d2d26);
    box(g,1.14,.41,.66,oak,0,.29,.33);
    this.lid=new T.Group();
    this.lid.position.set(0,.5,.01);
    g.add(this.lid);
    box(this.lid,1.19,.16,.72,oak,0,.03,.32);
    for(const x of [-.38,.38]){
      box(g,.072,.43,.68,edge,x,.31,.33);
      box(this.lid,.09,.184,.74,edge,x,.04,.32);
    }
    box(this.lid,.22,.22,.06,edge,0,-.06,.69);
    mesh(this.lid,new T.OctahedronGeometry(.07,0),shaded(0xffd58d,1.5),0,-.06,.73);
    batchBoxes(g);
    batchBoxes(this.lid);
  }

  paintGlass(colors,solved){
    this.windows?.forEach(({casing,light,beams},i)=>{
      casing.color.setHex(glassPalette[colors[i]]);
      casing.emissive.copy(casing.color);
      light.color.copy(casing.color);
      light.emissive.copy(casing.color);
      light.opacity=solved?.73:.44;
      for(let j=0;j<beams.length;j++)beams[j].visible=j===colors[i];
    });
    if(this.lid)this.lid.rotation.x=solved?-1.03:0;
  }

  canal(at){
    const g=this.mount(at), rim=material(0x365054,.22,.67), bed=material(0x1d3d44,.32,.48);
    this.basin=box(g,4.50,.025,3.25,bed,0,.016,0);
    const water=shaded(0x3ab8bd,.39,.64);
    this.water=mesh(g,new T.PlaneGeometry(4.29,3.04),water,0,.182,0);
    this.water.rotation.x=-Math.PI/2;
    this.ripples=[];
    const reflected=shaded(0xa0f5eb,.85,.30);
    for(let i=0;i<4;i++){
      const groove=ring(g,.45+i*.24,.017,reflected,-.46,.191,.19);
      groove.rotation.x=-Math.PI/2;
      groove.scale.y=.67;
      this.ripples.push(groove);
    }
    const floes=shaded(0x99d8ff,.58,.94);
    this.frost=new T.Group();
    g.add(this.frost);
    for(let i=0;i<7;i++){
      const slab=mesh(this.frost,new T.CylinderGeometry(.57,.48,.093,5),floes,(i-3)*.53,.181,Math.cos(i*2.31)*.57);
      slab.rotation.y=i*1.13;
    }
    this.frost.visible=false;
    for(const side of [-1,1]){
      box(g,4.68,.16,.17,rim,0,.14,side*1.61);
      for(const x of [-1.98,1.98])box(g,.3,.44,.31,rim,x,.23,side*1.61);
    }
    const valve=ring(g,.25,.045,material(brass,.7),2.07,.57,-1.40);
    valve.rotation.y=.2;
    this.valve=valve;
    batchBoxes(g);
  }

  vines(at){
    const g=this.mount(at), bark=material(0x392e2b), needle=material(0x624b34);
    this.foliage=g;
    const thorns=new T.InstancedMesh(new T.ConeGeometry(.077,.36,4),needle,15);
    const thorn=new T.Object3D();
    for(let i=0;i<5;i++){
      const x=(i-2)*.27;
      brace(g,[[x-.45,.06,.2],[x,.53,-.14],[x+.18,1.10,.12],[x+.60,.08,-.23]],.08,bark);
      for(let j=0;j<3;j++){
        thorn.position.set(x+Math.sin(j*2.3)*.2,.24+j*.29,0);
        thorn.rotation.z=-(j%2?1.13:.53);
        thorn.rotation.x=.39;
        thorn.updateMatrix();
        thorns.setMatrixAt(i*3+j,thorn.matrix);
      }
    }
    g.add(thorns);
  }

  object(at,type){
    const g=this.mount(at), edge=material(type==='support'?0xb57a47:brass,.62), dark=material(stone);
    const glow=shaded(type==='support'?0xffc784:0x9ff9e8,1.5);
    box(g,.66,.19,.60,dark,0,.13,0);
    if(type==='support'){
      box(g,.82,.37,.66,material(0x584338),0,.36,0);
      for(const x of [-.28,.28])box(g,.07,.42,.69,edge,x,.36,0);
      box(g,.16,.135,.045,glow,0,.36,.34);
    }else{
      const crystal=mesh(g,new T.OctahedronGeometry(.21,0),glow,0,.62,0);
      ring(g,.32,.033,edge,0,.66,0).rotation.y=.26;
      this.echoLight=crystal;
    }
    return g;
  }

  step(time,drained,frozen,burned){
    if(this.water){
      const water=this.water;
      water.material.opacity=T.MathUtils.lerp(water.material.opacity,drained?.09:frozen?.25:.64,.12);
      water.position.y=T.MathUtils.lerp(water.position.y,drained?.034:.182,.15);
      this.frost.visible=frozen&&!drained;
      for(let i=0;i<this.ripples.length;i++){
        const ripple=this.ripples[i];
        ripple.visible=!drained&&!frozen;
        ripple.scale.x=1+Math.sin(time*1.33+i)*.09;
        ripple.position.z=.2+Math.cos(time*1.5+i)*.13;
      }
      this.valve.rotation.z=T.MathUtils.lerp(this.valve.rotation.z,drained?1.25:0,.13);
    }
    if(this.foliage&&burned)this.foliage.scale.y=T.MathUtils.lerp(this.foliage.scale.y,.07,.16);
    if(this.echoLight){
      this.echoLight.position.y=.62+Math.sin(time*2.1)*.08;
      this.echoLight.rotation.y=time*.56;
    }
  }
}

export function sanctuaryPreview(canvas,restored){
  const display=canvas.getContext('2d');
  if(!display)return false;
  const buffer=document.createElement('canvas');
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas:buffer,antialias:true});}
  catch{return false;}
  renderer.setSize(canvas.width,canvas.height,false);
  renderer.setClearColor(0x14141e);
  const scene=new T.Scene(), art=new T.Group(), built=new Set(restored);
  const camera=new T.PerspectiveCamera(34,canvas.width/canvas.height,.1,30);
  camera.position.set(5.9,4.1,7.97);
  camera.lookAt(-.13,1.45,0);
  scene.add(art,new T.HemisphereLight(0xb6deff,0x332633,2.4));
  const lamp=new T.DirectionalLight(0xffcb91,2.0);
  lamp.position.set(1.3,3.7,4.1);
  scene.add(lamp);
  const rock=material(0x524351),gold=material(brass,.64), dark=material(0x231f2e);
  box(art,6,.24,2.78,rock,0,.13,0);
  box(art,4.9,2.35,.16,rock,0,1.33,-.93);
  for(const side of [-2.53,2.53]){
    for(let i=0;i<7;i++)box(art,.45,.29,.46,i%2?rock:dark,side,.32+i*.29,-.84);
  }
  for(let i=0;i<3;i++)box(art,4.15-i*.25,.13,.33,rock,0,.066+i*.126,1.56-i*.30);
  for(let i=0;i<4;i++){
    const finish=built.has('tower')?8:4;
    for(let j=0;j<finish;j++)box(art,.31,.27,.36,j%3?rock:dark,-1.81+i*.35,.41+j*.28,-.39);
  }
  if(built.has('tower')){
    const roof=mesh(art,new T.ConeGeometry(1.06,.68,4),material(0x304050,.4),-1.27,2.94,-.41);
    roof.rotation.y=Math.PI/4;
    mesh(art,new T.CylinderGeometry(.12,.31,.39,14),gold,-1.27,2.37,.05);
    mesh(art,new T.SphereGeometry(.10,9,6),gold,-1.27,2.17,.05);
  }
  const panel=box(art,2.23,1.53,.055,built.has('mural')?shaded(0xb57750,.31):dark,1.12,1.24,-.80);
  if(built.has('mural')){
    const dawn=shaded(0xf5c78a,1.02), grove=material(0x345e59);
    mesh(art,new T.CircleGeometry(.33,22),dawn,1.39,1.60,-.749);
    for(let i=0;i<8;i++){
      const spruce=mesh(art,new T.ConeGeometry(.17+.02*(i%3),.45+(i%3)*.12,3),grove,.26+i*.24,.87,-.73);
      spruce.scale.z=.11;
    }
    box(art,2.22,.034,.045,gold,1.12,1.99,-.73);
    box(art,2.22,.034,.045,gold,1.12,.49,-.73);
  }else{
    for(let i=0;i<4;i++)box(art,.2+(i%2)*.95,.028,.055,rock,panel.position.x+Math.sin(i*1.8)*.52,.67+i*.32,-.756).rotation.z=.28+i*.08;
  }
  renderer.render(scene,camera);
  display.drawImage(buffer,0,0);
  dispose(art);
  renderer.dispose();
  renderer.forceContextLoss();
  return true;
}
