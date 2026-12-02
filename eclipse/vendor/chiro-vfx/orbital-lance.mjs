import {flipbook,loadAtlas} from './flipbook.mjs';

const atlasUrl=new URL('./orbital-lance.webp',import.meta.url);
const framing={cellWidth:194,cellHeight:194,width:28.0000,height:28.0000,
  anchor:[-0.2,2.65,-0.0]};
let atlas;
export const ready=loadAtlas(atlasUrl).then(texture=>{atlas=texture;});

export default function createOrbitalLance(options) {
  return flipbook(options,atlas,framing);
}
