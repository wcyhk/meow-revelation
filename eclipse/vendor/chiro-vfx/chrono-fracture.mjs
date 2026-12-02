import {flipbook,loadAtlas} from './flipbook.mjs';

const atlasUrl=new URL('./chrono-fracture.webp',import.meta.url);
const framing={cellWidth:194,cellHeight:194,width:21.2000,height:21.2000,
  anchor:[-0.2,2.3,-0.0]};
let atlas;
export const ready=loadAtlas(atlasUrl).then(texture=>{atlas=texture;});

export default function createChronoFracture(options) {
  return flipbook(options,atlas,framing);
}
