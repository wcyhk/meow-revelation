import * as T from '../three.min.mjs';

const stoneDimensions=[3.26,1.73,.32];
const lampDimensions=[.46,.20,.46];
const sideWidth=1.73;
const wallDepth=3.05;

function fittedBox(parent,material,dimensions,x,y,z){
  const mesh=new T.Mesh(new T.BoxGeometry(...dimensions),material);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

function plain(parent,color){
  const material=new T.MeshBasicMaterial({color});
  (parent.userData.materials??=new Set()).add(material);
  return material;
}

export function roomWallBlocks(anchor,opened,point,margin){
  const x=Math.abs(point.x-anchor.x),z=point.z-anchor.z;
  return (!opened&&x<stoneDimensions[0]/2+margin&&Math.abs(z)<stoneDimensions[2]/2+margin)
    ||(Math.abs(x-sideWidth)<.14+margin&&z<.13+margin&&z>-wallDepth-margin)
    ||(x<sideWidth+margin&&Math.abs(z+wallDepth)<.14+margin);
}

function beacon(parent,point,body,light){
  if(!point)return null;
  const root=new T.Group();
  parent.add(root);
  root.position.set(point.x,0,point.z);
  const brass=plain(parent,body),flame=plain(parent,light);
  fittedBox(root,brass,lampDimensions,0,.10,0);
  fittedBox(root,brass,[.39,.11,.39],0,.83,0);
  for(const x of [-.16,.16])for(const z of [-.16,.16])fittedBox(root,brass,[.05,.62,.05],x,.49,z);
  const heart=new T.Mesh(new T.OctahedronGeometry(.19),flame);
  heart.position.y=.48;
  heart.scale.y=1.39;
  root.add(heart);
  return root;
}

export class ExpeditionRoomArt {
  constructor(scene){
    this.root=new T.Group();
    this.root.name='expedition-side-sites';
    scene?.add(this.root);
  }

  clear(){
    this.root.traverse(item=>{if(item.geometry)item.geometry.dispose();});
    for(const material of this.root.userData.materials??[])material.dispose();
    this.root.userData.materials=new Set();
    this.root.clear();
    this.wall=this.ledger=this.echo=this.remnant=null;
  }

  chamber(anchor){
    const group=new T.Group();
    group.position.set(anchor.x,0,anchor.z);
    this.root.add(group);
    const dark=plain(this.root,0x303136),stone=plain(this.root,0x45434a),trim=plain(this.root,0x756d62);
    const amber=plain(this.root,0xe5a65f);
    fittedBox(group,dark,[3.45,.075,3.12],0,.022,-1.53);
    for(const side of [-1,1]){
      fittedBox(group,dark,[.26,1.15,3.1],side*sideWidth,.57,-1.50);
      fittedBox(group,trim,[.31,.09,3.13],side*sideWidth,1.16,-1.50);
      fittedBox(group,stone,[.39,1.67,.49],side*1.65,.83,-.02);
    }
    fittedBox(group,dark,[3.43,1.35,.27],0,.66,-wallDepth);
    const closed=new T.Group();
    group.add(closed);
    this.wall=closed;
    fittedBox(closed,stone,stoneDimensions,0,.87,0);
    for(let row=0;row<3;row++){
      const y=.34+row*.54;
      fittedBox(closed,trim,[3.24,.032,.03],0,y,.168);
      fittedBox(closed,trim,[.034,.51,.027],(row%2?.90:-.91),y+.24,.17);
    }
    const fracture=[[-.34,1.71],[.09,1.42],[-.14,1.18],[.20,.94],[.01,.68],[.31,.42],[.18,.08]];
    for(let i=0;i<fracture.length-1;i++){
      const [x,y]=fracture[i], [nextX,nextY]=fracture[i+1];
      const split=fittedBox(closed,amber,[.062,Math.hypot(nextX-x,nextY-y),.036],(x+nextX)/2,(y+nextY)/2,.19);
      split.rotation.z=Math.atan2(x-nextX,nextY-y);
    }
    fittedBox(group,stone,[.83,.47,.71],0,.24,-2.13);
    this.ledger=beacon(this.root,{x:anchor.x,z:anchor.z-2.13},0x806656,0x8de9e3);
    if(this.ledger){this.ledger.position.y=.47;this.ledger.visible=false;}
  }

  crack(){
    if(this.wall)this.wall.visible=false;
    if(this.ledger)this.ledger.visible=true;
  }

  fallen(point){this.echo=beacon(this.root,point,0x594957,0xd9b2ff);}

  showRemnant(point){this.remnant=beacon(this.root,point,0x675146,0x80e6d9);}

  hideRemnant(){if(this.remnant)this.remnant.visible=false;}
}
