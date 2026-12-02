import {flipbook,loadAtlas} from './flipbook.mjs';

const atlasUrl=new URL('./cryo-dendrite-nova.webp',import.meta.url);
let atlas;
export const ready=loadAtlas(atlasUrl).then(texture=>{atlas=texture;});

export default function createCryoDendriteNova(options) {
  return flipbook(options,atlas);
}
