import {blessingRankCap,blessings,schools} from './blessings.mjs?v=boss-borrow-1';
import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {chapterBreak} from './journey-checkpoints.mjs?v=practice-workshop-1';

export const conversionChapter=floor=>floor>chapterBreak?2:1;

export function conversionCandidates(relics,slots,school){
  if(!Object.hasOwn(schools,school)||slots.length!==2||slots[0]===slots[1]
    ||slots.some(index=>!Number.isInteger(index)||index<0||index>=relics.length))return [];
  const ranks=new Map();
  for(const [index,boon] of relics.entries()){
    if(slots.includes(index))continue;
    ranks.set(boon.id,(ranks.get(boon.id)??0)+1);
  }
  return blessings.filter(boon=>boon.school===school&&(ranks.get(boon.id)??0)<blessingRankCap(boon));
}

export function convertBlessings(relics,slots,school,replacement){
  if(!conversionCandidates(relics,slots,school).includes(replacement))return null;
  return relics.filter((_,index)=>!slots.includes(index));
}

export const conversionCopy=()=>({
  title:local('流派轉化壇','流派转化坛','School Exchange Altar','流派交換の祭壇'),
  detail:local('每章可用一次。獻出兩階已有祝福，換一階你指定嘅流派祝福。',
    '每章可用一次。献出两阶已有祝福，换一阶指定的流派祝福。',
    'Once per chapter, offer two ranks from your blessings to take one rank of a school blessing you choose.',
    '各章で1回、所持する祝福を2ランク捧げて、選んだ流派の祝福を1ランク獲得できます。'),
  first:local('獻出第一階','献出第一阶','First offering','1つ目の供物'),
  second:local('獻出第二階','献出第二阶','Second offering','2つ目の供物'),
  school:local('想換入嘅流派','希望换入的流派','Choose a school','受け取る流派'),
  reward:local('換入嘅祝福','换入的祝福','Choose a blessing','受け取る祝福'),
  select:local('請選擇','请选择','Select','選択してください'),
  done:local('確認轉化','确认转化','Confirm exchange','交換する'),
  back:local('返回祝福','返回祝福','Back to blessings','祝福の選択に戻る'),
  blank:local('揀兩階祝福先會顯示可換入嘅選項。','选两阶祝福后才会显示可换入的选项。',
    'Choose two offerings to see what you can exchange them for.','供物を2つ選ぶと交換先が表示されます。'),
  capped:local('呢個流派嘅祝福已達上限，可以揀另一流派。','这个流派的祝福已达上限，可以选择其他流派。',
    'Every blessing in this school is at its rank cap. Choose another school.',
    'この流派の祝福はすべて上限です。別の流派を選んでください。'),
});

export function conversionPanel(relics,commit){
  const copy=conversionCopy();
  const form=document.createElement('form');
  form.className='blessing-conversion';
  const field=label=>{
    const wrapper=document.createElement('label');
    const caption=document.createElement('span');
    caption.textContent=label;
    const select=document.createElement('select');
    wrapper.append(caption,select);form.append(wrapper);
    return select;
  };
  const options=(select,rows,value='')=>{
    select.replaceChildren(...rows.map(([id,label])=>new Option(label,id)));
    if(rows.some(([id])=>id===value))select.value=value;
  };
  const a=field(copy.first),b=field(copy.second),school=field(copy.school),reward=field(copy.reward);
  a.dataset.exchange='first';b.dataset.exchange='second';school.dataset.exchange='school';reward.dataset.exchange='reward';
  options(school,Object.entries(schools).map(([id,entry])=>[id,t(entry.name)]));
  const status=document.createElement('p');
  status.setAttribute('role','status');
  const confirm=document.createElement('button');
  confirm.type='submit';confirm.className='primary';confirm.textContent=copy.done;
  form.append(status,confirm);
  const occurrence=new Map();
  const choices=relics.map((boon,index)=>{
    const rank=(occurrence.get(boon.id)??0)+1;
    occurrence.set(boon.id,rank);
    return [String(index),`${t(boon.name)} · +${rank}`];
  });
  const paint=()=>{
    const both=[a.value,b.value];
    options(a,[['',copy.select],...choices.filter(([index])=>index!==both[1])],both[0]);
    options(b,[['',copy.select],...choices.filter(([index])=>index!==both[0])],both[1]);
    const slots=both.map(value=>value===''?-1:Number(value));
    const candidates=conversionCandidates(relics,slots,school.value);
    options(reward,[['',copy.select],...candidates.map(boon=>[boon.id,t(boon.name)])],reward.value);
    reward.disabled=!candidates.length;
    confirm.disabled=!reward.value;
    status.textContent=candidates.length?'':both.includes('')?copy.blank:copy.capped;
  };
  for(const control of [a,b,school,reward])control.addEventListener('change',paint);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const slots=[Number(a.value),Number(b.value)];
    const replacement=blessings.find(boon=>boon.id===reward.value);
    if(a.value!==''&&b.value!==''&&replacement)commit(slots,school.value,replacement);
  });
  paint();
  return form;
}
