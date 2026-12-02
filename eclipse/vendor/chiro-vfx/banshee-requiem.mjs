import {flipbook,loadAtlas} from './flipbook.mjs';

const atlasUrl=new URL('./banshee-requiem.webp',import.meta.url);
const framing={cellWidth:189,cellHeight:153,width:20.6795,height:16.7045,
  anchor:[-0.0817,3.0161,-0.4159]};
let atlas;
export const ready=loadAtlas(atlasUrl).then(texture=>{atlas=texture;});

export default function createBansheeRequiem(options) {
  return flipbook(options,atlas,framing);
}
