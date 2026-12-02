import * as T from '../../../three.min.mjs';

const columns=8;
const rows=8;
const cell=204;
const gutter=2;
const stride=cell+2*gutter;
const frameStep=.1;
const frameStart=.17;
const frames=columns*rows;

export function flipbook({size=1,speed=3.15,density=.50}={},image) {
  // Texture clones share the same Source/GPU upload. UVs belong to each cast.
  const map=image.clone();
  const material=new T.SpriteMaterial({
    map,transparent:true,depthTest:true,depthWrite:false,alphaTest:.012,toneMapped:false,
    opacity:density<.20?.58:.96,
  });
  const group=new T.Group();
  const sprite=new T.Sprite(material);
  group.scale.setScalar(size*.50);
  sprite.position.set(-.2,2.3,0);
  sprite.scale.set(21.2,21.2,1);
  sprite.renderOrder=50;
  group.add(sprite);
  const imageWidth=columns*stride;
  const imageHeight=rows*stride;
  map.repeat.set((cell-1)/imageWidth,(cell-1)/imageHeight);
  let time=frameStart, shown=-1;
  function showFrame() {
    const index=Math.max(0,Math.min(frames-1,Math.floor((time-frameStart)/frameStep)));
    if(index===shown)return;
    shown=index;
    const col=index%columns;
    const row=Math.floor(index/columns);
    map.offset.set((col*stride+gutter+.5)/imageWidth,
      1-(row*stride+gutter+cell-.5)/imageHeight);
  }
  showFrame();
  return {
    group,
    get finished(){return time>=frameStart+frames*frameStep;},
    update(dt){time+=dt*speed;showFrame();},
    seek(seconds){time=Math.max(frameStart,seconds);showFrame();},
    reset(){time=frameStart;showFrame();},
    warmTexture(renderer){renderer.initTexture?.(map);},
    dispose(){group.removeFromParent();map.dispose();material.dispose();},
  };
}

export async function loadAtlas(url) {
  if(typeof Image==='undefined')return null;
  const image=new Image();
  image.decoding='async';
  image.src=url.href;
  await image.decode();
  const texture=new T.Texture(image);
  texture.name='Chiro Visuals VFX atlas';
  texture.colorSpace=T.SRGBColorSpace;
  texture.minFilter=texture.magFilter=T.LinearFilter;
  texture.generateMipmaps=false;
  texture.needsUpdate=true;
  return texture;
}
