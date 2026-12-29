import {local} from './journey-copy.mjs';

const labels={
  settings:['設定','设置','Settings','設定'],
  archive:['旅程紀錄','旅程记录','Journey log','旅の記録'],
  display:['顯示','显示','Display','表示'],
  sound:['聲音','声音','Sound','音声'],
  reading:['對話','对话','Dialogue','会話'],
  controls:['操作','操作','Controls','操作'],
  upgrades:['強化','强化','Upgrades','強化'],
  branch:['技能分支','技能分支','Skill paths','スキル系統'],
  camp:['營地','营地','Camp','野営地'],
  cosmetics:['外觀','外观','Appearance','外見'],
  overview:['總覽','总览','Overview','概要'],
  history:['挑戰歷史','挑战历史','Run history','挑戦履歴'],
  festival:['共燈活動','共灯活动','Lantern festival','灯籠祭'],
  glossary:['詞彙','词汇','Glossary','用語'],
  setup:['對手與神器','对手与神器','Opponent and relic','対戦相手・神器'],
  blessings:['祝福','祝福','Blessings','祝福'],
  presets:['練習配搭','练习搭配','Loadouts','練習セット'],
  challenges:['其他玩法','其他玩法','Other modes','その他のモード'],
  loadout:['入場配置','入场配置','Expedition setup','出発準備'],
  equipment:['裝備','装备','Gear','装備'],
  build:['今局配搭','当前搭配','Current build','現在の構成'],
  route:['路線','路线','Route','ルート'],
  advanced:['進階','进阶','Advanced','詳細'],
};

export const navLabel=id=>local(...labels[id]);

export function installCoverNavigation(openSettings){
  const settings=document.getElementById('game-settings');
  const journal=document.querySelector('.cover-journal');
  for(const label of document.querySelectorAll('[data-nav-copy]'))label.textContent=navLabel(label.dataset.navCopy);
  settings?.addEventListener('click',openSettings);
  if(journal){
    journal.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{journal.open=false;}));
    document.getElementById('cover').addEventListener('click',event=>{
      if(journal.open&&!journal.contains(event.target))journal.open=false;
    });
  }
}

let nextGroup=0;
export function menuPanels(title,groups){
  const root=document.createElement('div');
  root.className='menu-panels';
  const items=groups.map(([key,contents])=>[key,contents.flat().filter(Boolean)]).filter(([,contents])=>contents.length);
  const tabs=document.createElement('div');
  tabs.className='menu-tabs';
  tabs.style.setProperty('--tab-count',String(items.length));
  tabs.setAttribute('role','tablist');
  tabs.setAttribute('aria-label',navLabel(title));
  root.append(tabs);
  const id=++nextGroup;
  const buttons=[],panels=[];
  const select=(index,focus=false)=>{
    for(const [tabIndex,tab] of buttons.entries()){
      const active=tabIndex===index;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      panels[tabIndex].hidden=!active;
    }
    const scroll=root.closest('#modal-content');
    if(scroll&&root.getBoundingClientRect().top<scroll.getBoundingClientRect().top)
      root.scrollIntoView({block:'start'});
    if(focus)buttons[index].focus({preventScroll:true});
  };
  for(const [index,[key,contents]] of items.entries()){
    const tab=document.createElement('button');
    const panel=document.createElement('section');
    tab.type='button';
    tab.className='menu-tab';
    tab.dataset.menuTab=key;
    tab.id='menu-tab-'+id+'-'+key;
    tab.textContent=navLabel(key);
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls','menu-section-'+id+'-'+key);
    panel.id='menu-section-'+id+'-'+key;
    panel.dataset.menuPanel=key;
    panel.className='menu-pane';
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',tab.id);
    panel.append(...contents);
    tab.addEventListener('click',()=>select(index));
    buttons.push(tab);
    panels.push(panel);
    tabs.append(tab);
    root.append(panel);
  }
  if(buttons.length===1)tabs.hidden=true;
  tabs.addEventListener('keydown',event=>{
    const current=buttons.indexOf(event.target);
    if(current<0)return;
    const moves={ArrowRight:current+1,ArrowLeft:current-1,Home:0,End:buttons.length-1};
    if(!(event.key in moves))return;
    event.preventDefault();
    select((moves[event.key]+buttons.length)%buttons.length,true);
  });
  select(0);
  return root;
}

export function expeditionOptions(groups){
  const shell=document.createElement('details');
  shell.className='expedition-options';
  const title=document.createElement('summary');
  title.textContent=navLabel('loadout');
  shell.append(title,menuPanels('loadout',groups));
  return shell;
}

export function settingsGroups(game,{mobile=false,offline=false}={}){
  const setting=document.createElement('label');
  setting.className='reduced-effects';
  const box=document.createElement('input');
  box.type='checkbox';
  box.checked=game.view.feedback.subdued;
  box.addEventListener('change',()=>{
    game.view.feedback.setSubdued(box.checked);
    game.syncEffects();
  });
  setting.append(box,local('減少閃光與震動','减少闪光与震动','Reduce flashing and shake','点滅と揺れを抑える'));
  const options=[
    ['display',[game.hudAccessibility.panel(),game.comfort.panel('display'),setting]],
    ['sound',[game.comfort.panel('sound')]],
    ['reading',[game.comfort.panel('reading')]],
    ['controls',[game.combatAssist?.panel(),mobile&&game.input.mobileSettings(),game.input.controllerSettings(),game.input.desktopSettings()]],
  ];
  const diagnostics=offline&&document.getElementById('offline-preflight');
  if(diagnostics){
    const status=document.createElement('button');
    status.className='secondary';
    status.type='button';
    status.textContent=diagnostics.textContent;
    status.addEventListener('click',()=>diagnostics.click());
    options.push(['advanced',[status]]);
  }
  return options;
}

export function installReturnPause(game){
  const modal=game.ui.modal;
  let pending=false;
  let tick=0;
  let panel=null;
  const clear=()=>{
    clearTimeout(tick);tick=0;
    panel?.remove();panel=null;
  };
  const cancel=()=>{pending=false;clear();};
  const resume=()=>{
    cancel();
    if(!document.hidden&&game.state==='pause'&&modal.dataset.kind==='pause')game.togglePause();
  };
  const begin=()=>{
    if(panel||!pending||game.state!=='pause'||modal.dataset.kind!=='pause')return;
    const copy=document.createElement('output');
    copy.setAttribute('role','timer');
    const hold=document.createElement('button'),now=document.createElement('button');
    hold.type=now.type='button';
    hold.className=now.className='secondary';
    hold.textContent=local('保持暫停','保持暂停','Stay paused','一時停止を続ける');
    now.textContent=local('立即繼續','立即继续','Resume now','今すぐ再開');
    hold.addEventListener('click',cancel);
    now.addEventListener('click',resume);
    panel=document.createElement('aside');
    panel.className='resume-countdown';
    panel.append(copy,hold,now);
    game.ui['modal-content'].prepend(panel);
    const end=performance.now()+3000;
    const next=()=>{
      if(document.hidden||game.state!=='pause'||modal.dataset.kind!=='pause'){clear();return;}
      const seconds=Math.ceil((end-performance.now())/1000);
      if(seconds<=0){resume();return;}
      copy.textContent=local(`${seconds} 秒後繼續`,`${seconds} 秒后继续`,`Resuming in ${seconds}`,`${seconds}秒後に再開`);
      tick=setTimeout(next,Math.max(40,end-performance.now()-(seconds-1)*1000+8));
    };
    next();
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      clear();
      if(game.state==='play'){
        game.togglePause();
        pending=game.state==='pause';
      }
    }else{
      game.backdropDirty=true;
      begin();
    }
  });
  new MutationObserver(()=>{
    if(modal.hidden||modal.dataset.kind!=='pause')cancel();
  }).observe(modal,{attributes:true,attributeFilter:['hidden','data-kind']});
}
