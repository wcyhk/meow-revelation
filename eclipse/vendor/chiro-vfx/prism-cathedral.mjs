import {flipbook,loadAtlas} from './flipbook.mjs';

const atlasUrl=new URL('./prism-cathedral.webp',import.meta.url);
const framing={cellWidth:194,cellHeight:163,width:21.2000,height:17.7929,
  anchor:[-0.2,3.7731,-0.8557]};
let atlas;
export const ready=loadAtlas(atlasUrl).then(texture=>{atlas=texture;});

export default function createPrismCathedral(options) {
  return flipbook(options,atlas,framing);
}
