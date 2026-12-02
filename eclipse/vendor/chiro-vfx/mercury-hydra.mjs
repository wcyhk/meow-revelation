import {flipbook,loadAtlas} from './flipbook.mjs';

const atlasUrl=new URL('./mercury-hydra.webp',import.meta.url);
const framing={cellWidth:194,cellHeight:107,width:21.2000,height:11.6884,
  anchor:[-0.2,2.3205,-0.0119]};
let atlas;
export const ready=loadAtlas(atlasUrl).then(texture=>{atlas=texture;});

export default function createMercuryHydra(options) {
  return flipbook(options,atlas,framing);
}
