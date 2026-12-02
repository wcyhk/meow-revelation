import {flipbook,loadAtlas} from './flipbook.mjs';

const atlasUrl=new URL('./aurora-leviathan.webp',import.meta.url);
let atlas;
export const ready=loadAtlas(atlasUrl).then(texture=>{atlas=texture;});

export default function createAuroraLeviathan(options) {
  return flipbook(options,atlas);
}
