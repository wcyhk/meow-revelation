import {flipbook,loadAtlas} from './flipbook.mjs';

const atlasUrl=new URL('./solar-lotus.webp',import.meta.url);
let atlas;
export const ready=loadAtlas(atlasUrl).then(texture=>{atlas=texture;});

export default function createSolarLotus(options) {
  return flipbook(options,atlas);
}
