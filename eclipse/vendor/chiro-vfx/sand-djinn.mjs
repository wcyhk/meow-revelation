import {flipbook,loadAtlas} from './flipbook.mjs';

const atlasUrl=new URL('./sand-djinn.webp',import.meta.url);
const framing={cellWidth:194,cellHeight:146,width:23.7469,height:17.9031,
  anchor:[-0.1734,0.3408,0.7605]};
let atlas;
export const ready=loadAtlas(atlasUrl).then(texture=>{atlas=texture;});

export default function createSandDjinn(options) {
  return flipbook(options,atlas,framing);
}
