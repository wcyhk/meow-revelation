import {local} from './journey-copy.mjs';

const key='meow.comfort.v1';
const defaults=Object.freeze({text:100,reading:'instant',auto:false,musicStyle:'metal',music:100,impact:100,warning:100,shake:100,mono:false,steady:false,battery:false,outdoor:false,
  captions:false,hapticContact:true,hapticGuard:true,hapticWarning:false,damageReadout:false});
const boolean=['auto','mono','steady','battery','outdoor','captions','hapticContact','hapticGuard','hapticWarning','damageReadout'];
const volume=['music','impact','warning'];
const percent=['music','impact','warning','shake'];
const sections={
  display:['steady','shake','battery','outdoor','damageReadout'],
  sound:['musicStyle','music','impact','warning','mono','captions','hapticContact','hapticGuard','hapticWarning'],
  reading:['text','reading','auto'],
};
export function normalizeComfort(data){
  const value={...defaults};
  if([85,100,115,130,150].includes(data?.text))value.text=data.text;
  if(['instant','slow','standard','fast'].includes(data?.reading))value.reading=data.reading;
  if(['metal','adaptive'].includes(data?.musicStyle))value.musicStyle=data.musicStyle;
  for(const name of boolean)if(typeof data?.[name]==='boolean')value[name]=data[name];
  for(const name of percent)if(Number.isFinite(data?.[name]))value[name]=Math.max(0,Math.min(100,data[name]));
  return value;
}

export function readComfort(){
  try{return normalizeComfort(JSON.parse(localStorage.getItem(key)));}
  catch{return normalizeComfort();}
}

const copies={
  text:()=>local('對話字體大小','对话字体大小','Dialogue text size','会話の文字サイズ'),
  reading:()=>local('逐字速度','逐字速度','Text reveal speed','文字送り速度'),
  auto:()=>local('自動翻頁（遇到選項會停）','自动翻页（遇到选项会暂停）','Auto-advance until a choice','選択肢まで自動送り'),
  musicStyle:()=>local('戰鬥配樂風格','战斗配乐风格','Battle music style','戦闘BGMスタイル'),
  music:()=>local('背景樂','背景音乐','Music','BGM'),
  impact:()=>local('打擊及一般音效','打击及一般音效','Combat and effects','攻撃・効果音'),
  warning:()=>local('危險預警音效','危险预警音效','Danger cues','危険予告音'),
  mono:()=>local('單聲道','单声道','Mono audio','モノラル音声'),
  captions:()=>local('畫外危險字幕','画外危险字幕','Off-screen danger captions','画面外の危険字幕'),
  hapticContact:()=>local('命中震動','命中震动','Hit vibration','命中時の振動'),
  hapticGuard:()=>local('破盾震動','破盾震动','Guard-break vibration','ガード破壊時の振動'),
  hapticWarning:()=>local('危險預警雙震','危险预警双震','Double pulse for danger','危険予告の二連振動'),
  steady:()=>local('固定鏡頭距離','固定镜头距离','Fixed camera zoom','カメラ距離を固定'),
  shake:()=>local('震動強度','震动强度','Screen shake strength','画面揺れの強さ'),
  battery:()=>local('手機省電（畫面 30 FPS）','手机省电（画面 30 FPS）','Battery saver (30 FPS rendering)','省電力（描画30 FPS）'),
  damageReadout:()=>local('顯示合併傷害數字','显示合并伤害数字','Show combined damage numbers','ヒットダメージをまとめて表示'),
  outdoor:()=>local('戶外強光顯示','户外强光显示','Bright surroundings mode','屋外向け表示'),
};
const readingNames=()=>[local('即時','即时','Instant','即時'),local('慢','慢','Slow','ゆっくり'),local('正常','正常','Normal','標準'),local('快','快','Fast','速い')];
const musicStyleNames=()=>[local('交響金屬（熱血）','交响金属（热血）','Symphonic metal (intense)','シンフォニックメタル（熱い）'),local('動態魔森配樂','动态魔森配乐','Adaptive forest score','ダイナミック森スコア')];
export const readingDelay=value=>({instant:0,slow:51,standard:32,fast:18}[value]??0);

export class ComfortSettings {
  constructor(change){
    this.change=change;
    this.current=readComfort();
    this.apply();
  }

  apply(){
    const c=this.current;
    document.documentElement.toggleAttribute('data-outdoor-display',c.outdoor);
    document.documentElement.style.setProperty('--dialogue-scale',String(c.text/100));
    this.change?.(c);
  }

  update(name,value){
    this.current=normalizeComfort({...this.current,[name]:value});
    try{localStorage.setItem(key,JSON.stringify(this.current));}catch{}
    this.apply();
  }

  panel(section){
    const root=document.createElement(section?'section':'details');
    root.className='comfort-settings expedition-feature-panel';
    const title=document.createElement('summary');
    title.textContent=local('閱讀、聲音同畫面','阅读、声音与画面','Reading, sound and display','読書・音声・表示');
    const fields=document.createElement('div');
    for(const [name,label] of Object.entries(copies)){
      if(section&&!sections[section]?.includes(name))continue;
      const row=document.createElement('label');
      const caption=document.createElement('span');
      caption.textContent=label();
      const select=name==='text'||name==='reading'||name==='musicStyle';
      const field=document.createElement(select?'select':'input');
      field.dataset.comfort=name;
      if(select){
        const values=name==='text'?[85,100,115,130,150]:name==='musicStyle'?['metal','adaptive']:['instant','slow','standard','fast'];
        const titles=name==='musicStyle'?musicStyleNames():readingNames();
        for(const [idx,entry] of values.entries()){
          const option=document.createElement('option');
          option.value=String(entry);
          option.textContent=name==='text'?entry+'%':titles[idx];
          field.append(option);
        }
        field.value=String(this.current[name]);
      }else if(percent.includes(name)){
        field.type='range';field.min=0;field.max=100;field.step=name==='shake'?10:5;field.value=String(this.current[name]);
      }else{
        field.type='checkbox';field.checked=this.current[name];
      }
      const event=percent.includes(name)?'input':'change';
      field.addEventListener(event,()=>this.update(name,field.type==='checkbox'?field.checked:(name==='reading'||name==='musicStyle')?field.value:Number(field.value)));
      row.append(caption,field);
      if(percent.includes(name)){
        const result=document.createElement('output');
        result.textContent=field.value+'%';
        field.addEventListener('input',()=>{result.textContent=field.value+'%';});
        row.append(result);
      }
      fields.append(row);
    }
    if(!section)root.append(title);
    root.append(fields);
    return root;
  }
}
