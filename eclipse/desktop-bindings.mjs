import {local} from './journey-copy.mjs';

const key='meow.desktop-bindings.v1';
const defaults={strike:'KeyJ',spell:'KeyQ',dodge:'Space',interact:'KeyE',up:'KeyW',left:'KeyA',down:'KeyS',right:'KeyD'};
const mouseDefaults={strike:'Mouse0',spell:'Mouse2'};
export const canRebind=code=>typeof code==='string'&&/^(Key[A-Z]|Digit[0-9]|Arrow(?:Up|Left|Down|Right)|Space|Shift(?:Left|Right)|Control(?:Left|Right)|Mouse[0-2])$/.test(code);
const name={
  strike:()=>local('普攻','普攻','Basic attack','通常攻撃'),spell:()=>local('技能','技能','Skill','スキル'),
  dodge:()=>local('翻滾','翻滚','Dodge','回避'),interact:()=>local('互動','交互','Interact','調べる'),
  up:()=>local('向上','向上','Move up','上へ'),
  left:()=>local('向左','向左','Move left','左へ'),down:()=>local('向下','向下','Move down','下へ'),
  right:()=>local('向右','向右','Move right','右へ'),
};
const inputLabels={ArrowUp:'↑',ArrowLeft:'←',ArrowDown:'↓',ArrowRight:'→',Mouse0:'LMB',Mouse1:'MMB',Mouse2:'RMB'};
const label=code=>inputLabels[code]??code?.replace(/^(?:Key|Digit)/,'')??'—';

export function bindingAction(map,code){
  return Object.keys(defaults).find(action=>map.keys[action]===code||map.mouse[action]===code)??null;
}

export function normalizeBindings(value){
  const copy={keys:{...defaults},mouse:{...mouseDefaults}};
  const unique=new Set();
  for(const [action,code] of Object.entries(value?.keys??{})){
    if(Object.hasOwn(defaults,action)&&canRebind(code)&&!code.startsWith('Mouse')&&!unique.has(code)){
      copy.keys[action]=code;unique.add(code);
    }
  }
  if(new Set(Object.values(copy.keys)).size!==Object.keys(defaults).length)copy.keys={...defaults};
  if(value?.mouse&&typeof value.mouse==='object'){
    copy.mouse={};
    const claimed=new Set();
    for(const [action,code] of Object.entries(value.mouse)){
      if(Object.hasOwn(defaults,action)&&!['up','left','down','right'].includes(action)&&/^Mouse[0-2]$/.test(code)&&!claimed.has(code)){
        copy.mouse[action]=code;claimed.add(code);
      }
    }
    for(const [action,code] of Object.entries(mouseDefaults)){
      if(value.mouse.lantern===code&&!Object.hasOwn(copy.mouse,action)&&!claimed.has(code))copy.mouse[action]=code;
    }
  }
  return copy;
}

export class DesktopBindings {
  constructor(){
    try{this.current=normalizeBindings(JSON.parse(localStorage.getItem(key)));}
    catch{this.current=normalizeBindings();}
  }

  action(code){
    return bindingAction(this.current,code)??(Object.entries({up:'ArrowUp',left:'ArrowLeft',down:'ArrowDown',right:'ArrowRight'}).find(([action,secondary])=>secondary===code&&this.current.keys[action]===defaults[action])?.[0]??null);
  }

  remap(action,code){
    if(!canRebind(code))return;
    const mouse=code.startsWith('Mouse'),field=mouse?'mouse':'keys';
    if(mouse&&['up','left','down','right'].includes(action))return;
    const assigned=this.action(code);
    if(assigned&&assigned!==action){
      if(this.current[field][action])this.current[field][assigned]=this.current[field][action];
      else delete this.current[field][assigned];
    }
    this.current[field][action]=code;
    try{localStorage.setItem(key,JSON.stringify(this.current));}catch{}
  }

  panel(){
    const root=document.createElement('details');
    root.className='desktop-bindings expedition-feature-panel';
    const title=document.createElement('summary');
    title.textContent=local('鍵鼠設定','键鼠设置','Keyboard and mouse bindings','キーボード・マウス設定');
    const rows=document.createElement('div');
    const practice=document.createElement('button');
    practice.type='button';
    practice.className='secondary';
    practice.textContent=local('撳掣試操作','按键测试操作','Focus and test a binding','キー入力をテスト');
    const report=document.createElement('p');
    report.setAttribute('role','status');
    const update=event=>{
      const code=event.type==='mousedown'?'Mouse'+event.button:event.code;
      const action=this.action(code);
      report.textContent=action?name[action]()+' ✓':label(code);
      event.preventDefault();
    };
    practice.addEventListener('keydown',event=>{if(event.code!=='Tab')update(event);});
    practice.addEventListener('mousedown',event=>{
      practice.focus({preventScroll:true});
      update(event);
    });
    practice.addEventListener('contextmenu',event=>event.preventDefault());
    const draw=()=>{
      rows.replaceChildren();
      for(const action of Object.keys(defaults)){
        const row=document.createElement('div');
        const text=document.createElement('span');
        const button=document.createElement('button');
        text.textContent=name[action]();
        button.type='button';button.className='secondary';
        button.textContent=[label(this.current.keys[action]),this.current.mouse[action]&&label(this.current.mouse[action])].filter(Boolean).join(' / ');
        button.addEventListener('click',()=>{
          button.dataset.bindingCapture='true';
          button.textContent=local('撳新按鍵','按新按键','Press a new input','新しい入力を押す');
        });
        const change=event=>{
          if(!button.hasAttribute('data-binding-capture'))return;
          const code=event.type==='mousedown'?'Mouse'+event.button:event.code;
          if(!canRebind(code)&&code!=='Escape')return;
          event.preventDefault();
          event.stopPropagation();
          if(code!=='Escape')this.remap(action,code);
          draw();
          rows.children[Object.keys(defaults).indexOf(action)]?.querySelector('button')?.focus();
        };
        button.addEventListener('keydown',change);
        button.addEventListener('mousedown',change);
        button.addEventListener('contextmenu',event=>event.preventDefault());
        button.addEventListener('blur',()=>{if(button.hasAttribute('data-binding-capture'))draw();});
        row.append(text,button);
        rows.append(row);
      }
    };
    const reset=document.createElement('button');
    reset.type='button';reset.className='secondary';
    reset.textContent=local('還原預設','恢复默认','Reset bindings','初期設定に戻す');
    reset.addEventListener('click',()=>{
      this.current=normalizeBindings();
      try{localStorage.removeItem(key);}catch{}
      draw();
    });
    draw();
    root.append(title,rows,practice,reset,report);
    return root;
  }
}
