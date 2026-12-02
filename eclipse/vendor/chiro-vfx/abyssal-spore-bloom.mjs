import {flipbook,loadAtlas} from './flipbook.mjs';

const atlasUrl=new URL('./abyssal-spore-bloom.webp',import.meta.url);
const framing={cellWidth:194,cellHeight:156,width:27.2000,height:21.9179,
  anchor:[-0.2,2.3737,0.0152]};
let atlas;
export const ready=loadAtlas(atlasUrl).then(texture=>{atlas=texture;});

export default function createAbyssalSporeBloom(options) {
  return flipbook(options,atlas,framing);
}
