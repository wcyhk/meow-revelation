import {local} from './journey-copy.mjs';

const key='meow.gamepad.v1';
const defaults={strike:2,dodge:4,spell:5,interact:3,pause:9,journal:8,lantern:11,target:6};
const buttons=new Map([[0,'A / ×'],[1,'B / ○'],[2,'X / □'],[3,'Y / △'],
  [4,'LB / L1'],[5,'RB / R1'],[6,'LT / L2'],[7,'RT / R2'],[8,'View / Share'],[9,'Menu / Options'],
  [10,'L3'],[11,'R3']]);
const names={
  strike:()=>local('普攻','普攻','Attack','通常攻撃'),dodge:()=>local('翻滾','翻滚','Dodge','回避'),
  spell:()=>local('神器技能','神器技能','Relic skill','神器スキル'),
  interact:()=>local('互動','交互','Interact','調べる'),
  pause:()=>local('暫停','暂停','Pause','一時停止'),journal:()=>local('手記','手记','Journal','手記'),
  lantern:()=>local('提燈火力','提灯火力','Lantern flame','ランタンの火力'),
  target:()=>local('切換頭目鎖定','切换首领锁定','Switch boss lock','ボスのロック切替'),
};
const actions=Object.keys(defaults);
const dispatchActions=new Set(['pause','journal','lantern','target']);
const pressed=button=>button?.pressed||button?.value>.55;

export function padBindings(values){
  const valid=actions.every(action=>buttons.has(values?.[action]))
    &&new Set(actions.map(action=>values[action])).size===actions.length;
  return valid?Object.fromEntries(actions.map(action=>[action,values[action]])):{...defaults};
}

export function padAxis(x,z,deadzone=.25){
  const length=Math.hypot(x,z);
  if(!Number.isFinite(length)||length<=deadzone)return {x:0,z:0};
  const scale=(Math.min(length,1)-deadzone)/(1-deadzone)/length;
  return {x:x*scale,z:z*scale};
}

function selectable(root){
  return [...root.querySelectorAll('button:not(:disabled),a[href],select,input:not(:disabled),summary,[tabindex="0"]')]
    .filter(node=>!node.closest('[hidden],[inert]')&&node.getClientRects().length>0
      &&node.getAttribute('aria-disabled')!=='true');
}

export class GamepadControls {
  constructor(input,running,dispatch){
    this.input=input;
    this.running=running;
    this.dispatch=dispatch;
    this.previous=[];
    this.x=this.z=0;
    this.strike=false;
    globalThis.addEventListener?.('gamepadconnected',()=>{this.nextProbe=0;});
    this.bindings=padBindings();
    try {this.bindings=padBindings(JSON.parse(localStorage.getItem(key)));}
    catch { /* Allow controller use when settings storage is unavailable. */ }
  }

  update(buttons,axes,now){
    const held=Array.from(buttons,pressed);
    const edge=index=>held[index]&&!this.previous[index];
    const movement=padAxis(
      Number(Boolean(held[15]))-Number(Boolean(held[14]))+(axes[0]??0),
      Number(Boolean(held[13]))-Number(Boolean(held[12]))+(axes[1]??0),
    );
    const playing=this.running();
    this.x=playing?movement.x:0;
    this.z=playing?movement.z:0;
    this.strike=playing&&Boolean(held[this.bindings.strike]);
    const capture=this.bindingTarget;
    if(capture?.button.isConnected){
      const next=Array.from(held.keys()).find(index=>edge(index)&&buttons[index]&&index<=11);
      if(next!==undefined){
        const previous=actions.find(action=>this.bindings[action]===next);
        if(previous)this.bindings[previous]=this.bindings[capture.action];
        this.bindings[capture.action]=next;
        this.bindingTarget=null;
        this.save(capture.panel);
      }
      this.previous=held;
      return;
    }
    this.bindingTarget=null;
    if(playing){
      for(const action of actions)if(edge(this.bindings[action])){
        if(dispatchActions.has(action))this.dispatch(action);
        else this.input.actions.add(action);
      }
    }else this.menu(movement,now,edge);
    this.previous=held;
  }

  poll(now){
    if(this.nextProbe>now)return;
    let pads;
    try {pads=navigator.getGamepads?.();}
    catch { /* Embedded browsers can prevent access to controllers. */ }
    const pad=pads&&Array.prototype.find.call(pads,item=>item?.connected);
    if(!pad){
      this.nextProbe=now+240;
      this.previous=[];
      this.x=this.z=0;
      this.strike=false;
      this.direction=null;
      return;
    }
    this.nextProbe=0;
    this.update(pad.buttons,pad.axes,now);
  }

  menu(movement,now,edge){
    const native=document.querySelector('dialog[open]');
    const root=native??document.querySelector('#modal:not([hidden]),#cover:not([hidden])');
    if(!root)return;
    if(edge(1)){
      if(native)native.close();
      else this.dispatch('back');
      return;
    }
    const moving=Math.max(Math.abs(movement.x),Math.abs(movement.z))>.45;
    const horizontal=Math.abs(movement.x)>Math.abs(movement.z);
    const delta=Math.sign(horizontal?movement.x:movement.z);
    const direction=moving?(horizontal?'x':'z')+delta:null;
    const advance=direction&&(direction!==this.direction||now>=this.nextMove);
    if(advance||edge(0)){
      const controls=selectable(root);
      const active=document.activeElement;
      const index=controls.indexOf(active);
      if(advance){
        this.nextMove=now+(direction===this.direction?145:290);
        if(horizontal&&index>=0&&active.matches('select,input[type=range]')){
          if(active.tagName==='SELECT')active.selectedIndex=Math.max(0,Math.min(active.options.length-1,active.selectedIndex+delta));
          else if(delta>0)active.stepUp();
          else active.stepDown();
          active.dispatchEvent(new Event('input',{bubbles:true}));
          active.dispatchEvent(new Event('change',{bubbles:true}));
        }else{
          const next=controls[index<0?0:(index+delta+controls.length)%controls.length];
          next?.focus({preventScroll:true});
          next?.scrollIntoView({block:'nearest',inline:'nearest'});
        }
      }else if(index>=0)active.click();
      else controls[0]?.focus();
    }
    this.direction=direction;
  }

  save(panel){
    try {localStorage.setItem(key,JSON.stringify(this.bindings));}
    catch { /* The current settings still work for this session. */ }
    for(const button of panel.querySelectorAll('[data-pad-action]')){
      button.textContent=buttons.get(this.bindings[button.dataset.padAction]);
    }
  }

  panel(){
    const panel=document.createElement('details');
    panel.className='gamepad-settings';
    const summary=document.createElement('summary');
    summary.textContent=local('手掣設定','手柄设置','Controller settings','コントローラー設定');
    const help=document.createElement('p');
    help.textContent=local(
      '左搖桿移動，方向鍵揀選單。A／× 確認，B／○ 返回。撳一個掣名，再按手掣新按鍵。',
      '左摇杆移动，方向键选择菜单。A／× 确认，B／○ 返回。点击一个键名，再按手柄新按键。',
      'Move with the left stick. D-pad navigates menus, A / × confirms and B / ○ goes back. Select a binding, then press its new controller button.',
      '左スティックで移動、方向キーで選択、A／×で決定、B／○で戻ります。変更項目を選び、新しいボタンを押してください。',
    );
    const rows=document.createElement('div');
    for(const action of actions){
      const row=document.createElement('div');
      const label=document.createElement('span');
      label.textContent=names[action]();
      const button=document.createElement('button');
      button.type='button';
      button.dataset.padAction=action;
      button.textContent=buttons.get(this.bindings[action]);
      button.addEventListener('click',()=>{
        this.save(panel);
        this.bindingTarget={action,panel,button};
        button.textContent=local('等待按鍵…','等待按键…','Press a button…','ボタン待ち…');
      });
      row.append(label,button);
      rows.append(row);
    }
    const reset=document.createElement('button');
    reset.type='button';
    reset.textContent=local('還原預設','恢复默认','Reset bindings','初期設定に戻す');
    reset.addEventListener('click',()=>{this.bindingTarget=null;this.bindings=padBindings();this.save(panel);});
    panel.append(summary,help,rows,reset);
    return panel;
  }
}
