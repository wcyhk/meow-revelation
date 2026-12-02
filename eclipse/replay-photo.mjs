import {local} from './journey-copy.mjs';

const ratios={'16:9':[960,540],'9:16':[540,960],'1:1':[720,720]};
function node(tag,text){
  const element=document.createElement(tag);
  if(text)element.textContent=text;
  return element;
}

export function photoControls(source,pause,title){
  const panel=node('details');panel.className='replay-photo';
  const open=node('summary',local('截取戰鬥畫面','截取战斗画面','Take a replay photo','リプレイを撮影'));
  const preview=node('canvas');
  const still=node('canvas');still.width=source.width;still.height=source.height;
  const ratio=node('select');
  ratio.setAttribute('aria-label',local('構圖比例','构图比例','Aspect ratio','縦横比'));
  for(const name of Object.keys(ratios))ratio.append(node('option',name));
  const fields=node('div');
  const range=(title,min,max,initial)=>{
    const caption=node('label',title);
    const input=node('input');input.type='range';
    input.min=min;input.max=max;input.value=initial;
    caption.append(input);fields.append(caption);
    return input;
  };
  const zoom=range(local('放大','放大','Zoom','拡大'),100,300,100);
  const x=range(local('左右移動','左右移动','Horizontal framing','左右の構図'),0,100,50);
  const y=range(local('上下移動','上下移动','Vertical framing','上下の構図'),0,100,50);
  const captions=node('label',local('顯示文字','显示文字','Show captions','文字を表示'));
  const show=node('input');show.type='checkbox';show.checked=true;captions.prepend(show);
  const save=node('button',local('下載 PNG','下载 PNG','Download PNG','PNGを保存'));save.className='secondary';
  let snapshot;
  const update=()=>{
    if(!panel.open||!snapshot)return;
    [preview.width,preview.height]=ratios[ratio.value];
    const context=preview.getContext('2d');
    const shot=still.getContext('2d');shot.clearRect(0,0,still.width,still.height);
    snapshot(shot,show.checked);
    const scale=Math.max(preview.width/still.width,preview.height/still.height)*zoom.value/100;
    const width=preview.width/scale,height=preview.height/scale;
    context.drawImage(still,(still.width-width)*x.value/100,(still.height-height)*y.value/100,width,height,0,0,preview.width,preview.height);
    if(!show.checked)return;
    const fade=context.createLinearGradient(0,preview.height-95,0,preview.height);
    fade.addColorStop(0,'transparent');fade.addColorStop(1,'#08101be6');
    context.fillStyle=fade;context.fillRect(0,preview.height-95,preview.width,95);
    context.fillStyle='#f5dfad';context.font='600 24px system-ui';
    context.fillText(title,20,preview.height-25,preview.width-40);
  };
  panel.addEventListener('toggle',()=>{if(panel.open){snapshot=pause();update();}});
  for(const field of [ratio,zoom,x,y,show])field.addEventListener('input',update);
  save.addEventListener('click',()=>preview.toBlob(blob=>{
    if(!blob)return;
    const image=URL.createObjectURL(blob);
    const link=node('a');link.download='meow-replay.png';link.href=image;link.click();
    setTimeout(()=>URL.revokeObjectURL(image),1500);
  },'image/png'));
  panel.append(open,preview,ratio,fields,captions,save);
  return panel;
}
