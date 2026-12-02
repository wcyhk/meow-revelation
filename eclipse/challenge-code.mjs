import {local} from './journey-copy.mjs';

const version='MW1';
const difficultyCodes={vigil:'v',blood:'b',abyss:'a'};
const difficulties={v:'vigil',b:'blood',a:'abyss'};
const languageCodes=new Set(['zh-Hant','zh-Hans','en','ja']);
const weaponId=/^[a-z0-9][a-z0-9-]{0,31}$/;
const maxSeed=0xffffffff;
const hash=text=>{
  let value=0x811c9dc5;
  for(const character of text)value=Math.imul(value^character.charCodeAt(0),0x01000193);
  return value>>>0;
};

export function newChallengeSeed(){
  return crypto.getRandomValues(new Uint32Array(1))[0];
}

export function challengeArenaSeed(seed){
  return hash('arena-'+seed);
}

function validChallenge({seed,difficulty,weapons},arms){
  if(!Number.isInteger(seed)||seed<0||seed>maxSeed||!Object.hasOwn(difficultyCodes,difficulty)
    ||!Array.isArray(weapons)||weapons.length!==3||new Set(weapons).size!==3)return false;
  const selected=weapons.map(id=>typeof id==='string'&&weaponId.test(id)?arms.find(arm=>arm.id===id):null);
  return selected.every(Boolean)&&selected.some(arm=>arm.spell);
}

export function encodeChallenge(challenge,arms){
  if(!challenge||!validChallenge(challenge,arms))return null;
  const {seed,difficulty,weapons}=challenge;
  const body=[version,seed.toString(16).padStart(8,'0'),difficultyCodes[difficulty],...weapons].join('.');
  return body+'.'+(hash(body)&0xffffff).toString(16).padStart(6,'0');
}

export function decodeChallenge(input,arms){
  if(typeof input!=='string'||input.length>600)return null;
  let code=input.trim();
  if(/^https?:\/\//i.test(code)){
    try{code=new URL(code).searchParams.get('challenge')??'';}
    catch{return null;}
  }
  const [tag,value,mode,one,two,three,check,...rest]=code.split('.');
  if(tag!==version||!/^[0-9a-f]{8}$/.test(value)||!Object.hasOwn(difficulties,mode)
    ||!(/^[0-9a-f]{6}$/).test(check)||rest.length)return null;
  const entry={seed:Number.parseInt(value,16),difficulty:difficulties[mode],weapons:[one,two,three]};
  return encodeChallenge(entry,arms)===code?entry:null;
}

export function challengeLink(code,href=location.href){
  const url=new URL(href);
  const preferred=url.searchParams.get('lang');
  url.search='';
  url.hash='';
  if(languageCodes.has(preferred))url.searchParams.set('lang',preferred);
  url.searchParams.set('challenge',code);
  return url.href;
}

function labels(){
  return {
    heading:local('分享開局','分享开局','Share this opening','同じ開幕を共有'),
    active:local('分享挑戰','分享挑战','Shared challenge','共有チャレンジ'),
    import:local('用挑戰碼開始','用挑战码开始','Start with a challenge code','コードで挑戦する'),
    copy:local('複製開局連結','复制开局链接','Copy opening link','開幕リンクをコピー'),
    code:local('挑戰碼或完整連結','挑战码或完整链接','Challenge code or link','チャレンジコードまたはリンク'),
    instruction:local('同一個難度、路線種子同三件起手神器。','相同的难度、路线种子和三件起手神器。',
      'Same difficulty, route seed and three starting relics.','難易度、ルートのシード、最初の神器3種を共有します。'),
    unranked:local('由分享碼開始嘅挑戰獨立遊玩，唔會計入排行榜、旅程存檔或永久獎勵。',
      '通过分享码开始的挑战独立游玩，不计入排行榜、旅程存档或永久奖励。',
      'Runs opened from a share code are separate from rankings, journey saves and permanent rewards.',
      '共有コードから始めた挑戦は、ランキング・旅の記録・恒久報酬の対象外です。'),
    invalid:local('呢個挑戰碼無效。請貼上完整分享碼或連結。','此挑战码无效。请粘贴完整分享码或链接。',
      'That challenge code is invalid. Paste the complete code or link.','無効なコードです。完全なコードまたはリンクを貼り付けてください。'),
    copied:local('已複製開局連結','已复制开局链接','Opening link copied','開幕リンクをコピーしました'),
    manual:local('請複製已選取嘅連結','请复制已选中的链接','Copy the selected link','選択されたリンクをコピーしてください'),
  };
}

export function challengeEntry({getChallenge,onStart,arms,shared=false}){
  const copy=labels();
  const section=document.createElement('details');
  section.className='challenge-entry';
  section.open=shared;
  const title=document.createElement('summary');
  title.textContent=shared?copy.active:copy.heading;
  const instruction=document.createElement('p');
  instruction.textContent=shared?copy.unranked:copy.instruction;
  const status=document.createElement('p');
  status.className='challenge-status';
  status.setAttribute('role','status');
  const share=document.createElement('button');
  share.type='button';
  share.className='secondary';
  share.dataset.copyChallenge='';
  share.textContent=copy.copy;
  const fallback=document.createElement('input');
  fallback.readOnly=true;
  fallback.hidden=true;
  fallback.setAttribute('aria-label',copy.manual);
  share.addEventListener('click',async()=>{
    const code=encodeChallenge(getChallenge(),arms);
    if(!code){status.textContent=copy.invalid;return;}
    const link=challengeLink(code);
    try{
      await navigator.clipboard.writeText(link);
      fallback.hidden=true;
      status.textContent=copy.copied;
    }catch{
      status.textContent=copy.manual;
      fallback.hidden=false;
      fallback.value=link;
      fallback.focus();
      fallback.select();
    }
  });
  section.append(title,instruction,share,fallback);
  if(typeof onStart==='function'&&!shared){
    const form=document.createElement('form');
    form.className='challenge-entry-form';
    const label=document.createElement('label');
    label.textContent=copy.code;
    const input=document.createElement('input');
    input.name='challenge-code';
    input.required=true;
    input.autocapitalize='off';
    input.autocomplete='off';
    input.spellcheck=false;
    input.maxLength=600;
    label.append(input);
    const launch=document.createElement('button');
    launch.type='submit';
    launch.className='secondary';
    launch.textContent=copy.import;
    const companionNote=document.createElement('small');
    companionNote.textContent=copy.unranked;
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const start=decodeChallenge(input.value,arms);
      input.setAttribute('aria-invalid',String(!start));
      if(start)onStart(start);
      else{status.textContent=copy.invalid;input.focus();}
    });
    form.append(label,launch,companionNote);
    section.append(form);
  }
  section.append(status);
  return section;
}
