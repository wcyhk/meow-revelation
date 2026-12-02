import {local} from './journey-copy.mjs';

const storageKey='meow-revelation.hud-accessibility.v1';
const defaults=Object.freeze({player:100,boss:100,warning:100,cooldown:100,patterns:false});
const sizes=[85,100,120,140];
const warningSizes=[100,125,150,175];

export function hudPreferences(values){
  return {
    player:sizes.includes(values?.player)?values.player:defaults.player,
    boss:sizes.includes(values?.boss)?values.boss:defaults.boss,
    warning:warningSizes.includes(values?.warning)?values.warning:defaults.warning,
    cooldown:sizes.includes(values?.cooldown)?values.cooldown:defaults.cooldown,
    patterns:values?.patterns===true,
  };
}

function el(tag,className,text){
  const element=document.createElement(tag);
  if(className)element.className=className;
  if(text)element.textContent=text;
  return element;
}

function applyPreferences(root,preferences){
  for(const key of ['player','boss','warning','cooldown']){
    root.toggleAttribute(`data-hud-${key}`,preferences[key]!==defaults[key]);
    root.style.setProperty(`--hud-${key}-scale`,String(preferences[key]/100));
  }
  root.toggleAttribute('data-hud-patterns',preferences.patterns);
}

function meter(kind,title,amount){
  const meter=el('div',`hud-preview-${kind}`);
  const label=el('span','hud-preview-meter-label',title);
  if(amount)label.append(el('b','',amount));
  const track=el('span','hud-preview-track');
  track.append(el('i'));
  meter.append(label,track);
  return meter;
}

function livePreview(){
  const preview=el('div','hud-preference-preview');
  preview.append(el('h4','',local('即時預覽','即时预览','Live preview','ライブプレビュー')));
  const vitals=el('div','hud-preview-vitals');
  const heroes=el('div','hud-preview-heroes');
  heroes.append(
    meter('player',local('生命','生命','HP','体力'),'128 / 160'),
    meter('boss',local('頭目','首领','Boss','ボス')),
    meter('echo',local('第二位頭目','第二位首领','Second boss','第二ボス')),
  );
  const cooldown=el('span','hud-preview-cooldown','8');
  cooldown.setAttribute('aria-label',local('冷卻 8 秒','冷却 8 秒','8 second cooldown','クールダウン8秒'));
  vitals.append(heroes,cooldown);
  const warnings=el('div','hud-preview-warnings');
  const danger=el('span','hud-preview-danger',local('攻擊預警','攻击预警','Attack warning','攻撃予告'));
  const escape=el('span','hud-preview-escape',local('閃避方向','闪避方向','Dodge route','回避方向'));
  escape.prepend(el('i','','❯❯'));
  escape.firstChild.setAttribute('aria-hidden','true');
  warnings.append(danger,escape);
  preview.append(vitals,warnings);
  return preview;
}

export class HudAccessibility {
  constructor(hud,{onChange,storage}={}){
    this.hud=hud;
    this.onChange=onChange;
    try{
      this.storage=storage??globalThis.localStorage;
      this.current=hudPreferences(JSON.parse(this.storage?.getItem(storageKey)??'null'));
    }catch{
      this.current=hudPreferences();
    }
    this.apply();
  }

  apply(){
    applyPreferences(this.hud,this.current);
    this.onChange?.(this.current);
  }

  update(values){
    this.current=hudPreferences({...this.current,...values});
    this.apply();
    try{this.storage?.setItem(storageKey,JSON.stringify(this.current));}
    catch{ /* The settings stay active for this session when storage is unavailable. */ }
    for(const panel of this.hud.ownerDocument.querySelectorAll('[data-hud-settings]'))this.syncPanel(panel);
  }

  syncPanel(panel){
    applyPreferences(panel,this.current);
    for(const field of panel.querySelectorAll('[data-hud-option]')){
      const value=this.current[field.dataset.hudOption];
      if(field.type==='checkbox')field.checked=value;
      else field.value=String(value);
    }
  }

  panel(){
    const panel=el('details','hud-preferences');
    panel.dataset.hudSettings='';
    const summary=el('summary','',local('HUD 與色覺輔助','HUD 与色觉辅助','HUD and colour vision','HUD・色覚サポート'));
    const body=el('div','hud-preference-body');
    const fields=el('div','hud-preference-fields');
    const definitions=[
      ['player',local('主角血量','主角血量','Player health','プレイヤーの体力'),sizes],
      ['boss',local('頭目血量','首领血量','Boss health','ボスの体力'),sizes],
      ['warning',local('地面預警清晰度','地面预警清晰度','Ground warning visibility','地面予告の見やすさ'),warningSizes],
      ['cooldown',local('技能冷卻數字','技能冷却数字','Skill cooldown number','クールダウンの数字'),sizes],
    ];
    for(const [key,name,options] of definitions){
      const label=el('label','hud-preference-field');
      const select=el('select');
      select.dataset.hudOption=key;
      for(const size of options){
        const option=el('option','',`${size}%`);
        option.value=String(size);
        select.append(option);
      }
      select.addEventListener('change',()=>this.update({[key]:Number(select.value)}));
      label.append(el('span','',name),select);
      fields.append(label);
    }
    const patternLabel=el('label','hud-preference-pattern');
    const checkbox=el('input');
    checkbox.type='checkbox';
    checkbox.dataset.hudOption='patterns';
    checkbox.addEventListener('change',()=>this.update({patterns:checkbox.checked}));
    patternLabel.append(checkbox,el('span','',local('色弱模式','色弱模式','Colour-vision mode','色覚サポート')));
    const reset=el('button','hud-preference-reset',local('還原預設','恢复默认','Reset to defaults','初期設定に戻す'));
    reset.type='button';
    reset.addEventListener('click',()=>this.update(defaults));
    const hint=el('p','hud-preference-hint',local(
      '開啟後，斜線標示敵方攻擊，藍白箭嘴指示閃避方向。','开启后，斜线标示敌方攻击，蓝白箭头指示闪避方向。',
      'In colour-vision mode, diagonal stripes mark enemy attacks and cyan arrows show where to dodge.',
      '色覚サポートをオンにすると、斜線が敵の攻撃範囲を、水色の矢印が回避方向を示します。',
    ));
    body.append(livePreview(),fields,patternLabel,hint,reset);
    panel.append(summary,body);
    panel.addEventListener('toggle',()=>{if(panel.open)this.syncPanel(panel);});
    this.syncPanel(panel);
    return panel;
  }
}
