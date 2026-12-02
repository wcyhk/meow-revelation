import {format,language,matchesSearch,searchTerms,t as textForLocale} from './locale.mjs';
import {blessingRankCap,blessings,schools} from './blessings.mjs?v=ascendant-1';
import {blessingIcon,abilityFilter,relicAbilities} from './relic-interface.mjs?v=forest-foundry-1';
import {seals} from './relic-gifts.mjs?v=ledger-1';
import {practiceHighlights} from './relic-vfx.mjs';
import {dailyBest,dailyLabels,dailyTime} from './daily-trial.mjs';
import {dailyTrialGold,practiceGold} from './progression.mjs?v=story-repair-1';
import {medalCopy,medalLimit,practiceMedals} from './practice-medals.mjs';
import {menuPanels} from './interface-navigation.mjs';
import {practiceLinkPanel} from './practice-link.mjs';
import {bookingTechnique} from './relic-tactics.mjs';
import {relicVariantCopy} from './relic-variants.mjs';

function element(tag,style,content){
  const item=document.createElement(tag);
  if(style)item.className=style;
  if(content)item.textContent=textForLocale(content);
  return item;
}

export function practiceLoadout(draft,{weapons,heads,icons,previewWeapon,previewBoss,describe,chooseWeapon,chooseBoss,tryWeapon,daily,startDaily,dailyGold,practicePaid,medalBook={},loadouts,masteryPanel,sharing,extras=[]}){
  const root=element('div','practice-loadout');
  let dailyPanel;
  if(daily?.boss){
    const panel=element('section','practice-daily');
    const info=element('div');
    const best=dailyBest(daily.date);
    info.append(element('h3',null,dailyLabels[0]),
      element('p',null,textForLocale(daily.boss.name)+' · '+textForLocale(daily.weapon.name)),
      element('small',null,`${daily.date} · ${best===null?dailyLabels[4]:`${dailyLabels[2]} ${dailyTime(best)}`}`),
      element('p','practice-reward',format(dailyGold===dailyTrialGold?'今日首勝金幣 +《0》':'再勝金幣 +《0》',dailyGold)));
    const start=element('button','primary',dailyLabels[1]);
    start.type='button';start.dataset.dailyTrial=daily.date;
    start.addEventListener('click',startDaily);
    panel.append(info,start);
    dailyPanel=panel;
  }
  const featured=element('section','practice-featured');
  const title={ja:'すぐに技を試す',en:'Quick skill practice','zh-Hans':'快速试招','zh-Hant':'快速試招'}[language];
  featured.append(element('h3',null,title));
  const shortcuts=element('div','practice-shortcuts');
  for(const id of practiceHighlights){
    const weapon=weapons.find(item=>item.id===id);
    const button=element('button','secondary');
    button.type='button';button.dataset.quickRelic=id;
    const icon=element('img');icon.alt='';icon.src=icons.get(id);
    const text=element('span');
    text.append(element('strong',null,weapon.skill),element('small',null,weapon.name));
    button.append(icon,text);
    button.addEventListener('click',()=>tryWeapon(weapon));
    shortcuts.append(button);
  }
  featured.append(shortcuts);
  const earnings=practicePaid?element('p','floor-receipt',format('每場練習勝利可獲金幣 +《0》',practiceGold)):null;
  const setup=element('div','practice-options');
  const formSelect=(parent,label,items,value,change)=>{
    const wrap=element('label');
    wrap.append(element('span',null,label));
    const select=element('select');
    for(const [id,name] of items){
      const option=element('option',null,name);
      option.value=id;
      select.append(option);
    }
    select.value=value;
    select.addEventListener('change',()=>change(select.value));
    wrap.append(select);
    parent.append(wrap);
    return select;
  };
  const enemyCard=element('section','practice-pick');
  const weaponCard=element('section','practice-pick');
  setup.append(enemyCard,weaponCard);
  const head=formSelect(enemyCard,'敵人',heads.map(entry=>[entry.id,entry.name]),draft.boss.id,id=>{
    chooseBoss(heads.find(entry=>entry.id===id));
    drawStart();
  });
  head.dataset.practice='boss';
  const quickFind=(card,select,items,placeholder,filter)=>{
    const find=element('input');
    find.type='search';
    find.placeholder=textForLocale(placeholder);
    find.setAttribute('aria-label',textForLocale(placeholder));
    const original=[...select.options];
    const update=()=>{
      const value=select.value;
      select.replaceChildren(...original.filter((option,index)=>option.value===value||
        (matchesSearch(items[index],find.value)&&(!filter||!filter.value||relicAbilities(weapons[index]).includes(filter.value)))));
      select.value=value;
    };
    find.addEventListener('input',update);
    filter?.addEventListener('change',update);
    card.prepend(find);
  };
  quickFind(enemyCard,head,heads.map(entry=>searchTerms([entry.name,entry.id,entry.source,String(entry.floor??'')])),'搜尋敵人');
  const arm=formSelect(weaponCard,'神器',weapons.map(weapon=>[weapon.id,weapon.name]),draft.weapon.id,id=>{
    chooseWeapon(weapons.find(weapon=>weapon.id===id));
    draw();
  });
  arm.dataset.practice='weapon';
  const skillFilter=abilityFilter();
  weaponCard.prepend(skillFilter);
  quickFind(weaponCard,arm,weapons.map(weapon=>searchTerms([weapon.name,weapon.skill,weapon.role,weapon.id])),'搜尋神器或技能',skillFilter);
  const enemyDetails=element('div','practice-pick-detail');
  const weakness=element('p');
  const bossInspect=element('button','secondary','預覽頭目');
  bossInspect.type='button';
  bossInspect.dataset.preview='boss';
  bossInspect.addEventListener('click',()=>previewBoss(draft.boss));
  enemyDetails.append(weakness,bossInspect);
  enemyCard.append(enemyDetails);
  const phase=formSelect(root,'起始階段',[],String(draft.phase),value=>{draft.phase=Number(value);drawMedals();});
  phase.parentElement.className='practice-phase';
  phase.dataset.practice='phase';
  const medalPanel=element('section','practice-medal-panel');
  const drawMedals=()=>{
    const copy=medalCopy(medalLimit(draft.boss));
    const bits=medalBook[draft.boss.id]??0;
    const status=element('ul','practice-medal-status');
    for(const [goal,flag] of Object.entries(practiceMedals)){
      const item=element('li',bits&flag?'earned':'',`${bits&flag?'✓':'◇'} ${copy[goal]}`);
      status.append(item);
    }
    medalPanel.replaceChildren(element('h3',null,copy.heading),status,element('p',null,copy.rule));
    const choice=formSelect(medalPanel,copy.choose,[['',copy.free],...Object.keys(practiceMedals).map(goal=>[goal,copy[goal]])],draft.medalGoal??'',goal=>{draft.medalGoal=goal;});
    choice.disabled=!!draft.phase;
    choice.dataset.practice='medal';
  };
  const drawStart=()=>{
    const dossier=describe(draft.boss);
    const {spec}=dossier;
    weakness.textContent=textForLocale('弱點 · '+dossier.weakness.name);
    phase.replaceChildren(...['起手','二段變身','三段變身'].slice(0,spec.phases.length+1).map((name,index)=>{
      const choice=element('option',null,name);
      choice.value=index;
      return choice;
    }));
    draft.phase=Math.min(draft.phase,spec.phases.length);
    phase.value=String(draft.phase);
    drawMedals();
  };
  const shown=element('div','practice-pick-detail');
  const icon=element('img');
  icon.alt='';
  const details=element('p');
  const inspect=element('button','secondary','預覽神器');
  inspect.type='button';
  inspect.dataset.preview='weapon';
  inspect.addEventListener('click',()=>previewWeapon(draft.weapon));
  shown.append(icon,details,inspect);
  weaponCard.append(shown);
  const variantDetail=element('small','practice-variant');
  const drawVariant=()=>{
    variantDetail.hidden=draft.spellTuning!=='variant';
    if(!variantDetail.hidden)variantDetail.textContent=relicVariantCopy(draft.weapon);
  };
  weaponCard.append(bookingTechnique(draft,drawVariant),variantDetail);
  const count=element('p','practice-summary');
  count.setAttribute('aria-live','polite');
  const summary=element('p','practice-build');
  const fusion=element('p','practice-fusion');
  const board=element('div','practice-boons');
  const query=element('input');
  query.type='search';
  query.placeholder=textForLocale('搜尋祝福或流派');
  query.setAttribute('aria-label',textForLocale(query.placeholder));
  const reset=element('button','secondary','清空祝福');
  reset.type='button';
  reset.addEventListener('click',()=>{draft.ranks.clear();draw();});
  const filter=element('button','secondary','只睇已揀');
  filter.type='button';
  let picked=false;
  filter.setAttribute('aria-pressed','false');
  filter.addEventListener('click',()=>{picked=!picked;filter.setAttribute('aria-pressed',String(picked));draw();});
  const toolbar=element('div','practice-filter');
  toolbar.append(query,filter,reset);
  const boonHeading=element('div','practice-boon-heading');
  boonHeading.append(element('h3',null,'祝福'),count);
  const draw=()=>{
    const {weapon,ranks}=draft;
    icon.src=icons.get(weapon.id);
    details.textContent=textForLocale(weapon.skill);
    drawVariant();
    const items=weapon.blessing?[weapon.blessing,...blessings]:blessings;
    const text=query.value.trim().toLowerCase();
    const totals=Object.keys(schools).map(key=>blessings.filter(item=>item.school===key)
      .reduce((sum,item)=>sum+(ranks.get(item.id)??0),0));
    count.textContent=textForLocale('已揀 '+items.reduce((total,item)=>total+(ranks.get(item.id)??0),0)+' 層祝福');
    summary.textContent=textForLocale(Object.values(schools).map((school,index)=>school.name+' '+totals[index]).join(' · '));
    const unlocked=Object.entries(schools).filter(([key])=>blessings.filter(item=>item.school===key&&ranks.has(item.id)).length>=3)
      .map(([,school])=>school.skill);
    const activeSeals=seals.filter(seal=>seal.needs.every(id=>ranks.has(id))).map(seal=>seal.name);
    fusion.textContent=textForLocale([unlocked.length?'自動技能 · '+unlocked.join('、'):'',
      activeSeals.length?'合印 · '+activeSeals.join('、'):''].filter(Boolean).join(' ／ '));
    fusion.hidden=!fusion.textContent;
    reset.disabled=!items.some(item=>ranks.has(item.id));
    board.replaceChildren(...items.filter(item=>{
      const labels=[item.name,item.detail,schools[item.school]?.name];
      return (!picked||ranks.has(item.id))&&[...labels,...labels.map(textForLocale)].join(' ').toLowerCase().includes(text);
    }).map(item=>{
      const rank=ranks.get(item.id)??0;
      const row=element('article','practice-boon');
      row.dataset.practiceBoon=item.id;
      const info=element('div');
      info.append(element('strong',null,item.name),element('small',null,item.detail));
      const stepper=element('div','practice-stepper');
      const cap=blessingRankCap(item);
      for(const [symbol,delta,label] of [['−',-1,'減少'],['＋',1,'增加']]){
        const button=element('button','secondary',symbol);
        button.type='button';button.dataset.rank=String(delta);
        button.setAttribute('aria-label',textForLocale(label+item.name));
        button.disabled=rank+delta<0||rank+delta>cap;
        button.addEventListener('click',()=>{
          const next=rank+delta;
          if(next)ranks.set(item.id,next);
          else ranks.delete(item.id);
          draw();
          const updated=board.querySelector(`[data-practice-boon="${item.id}"]`);
          const nextButton=updated?.querySelector(`[data-rank="${delta}"]:not(:disabled)`)
            ??updated?.querySelector('button:not(:disabled)')??filter;
          nextButton.focus({preventScroll:true});
        });
        if(delta>0)stepper.append(element('b',null,String(rank)));
        stepper.append(button);
      }
      row.classList.toggle('selected',rank>0);
      row.append(blessingIcon(item),info,stepper);
      return row;
    }));
    if(!board.children.length)board.append(element('p','practice-empty','搵唔到符合嘅祝福。'));
  };
  query.addEventListener('input',draw);
  const presets=loadouts?.panel(draft,{weapons,bosses:heads,describe,load:preset=>{
    Object.assign(draft,{weapon:preset.weapon,boss:preset.boss,ranks:preset.ranks,phase:preset.phase,seed:null,medalGoal:''});
    for(const find of setup.querySelectorAll('input[type=search]')){
      find.value='';
      find.dispatchEvent(new Event('input'));
    }
    head.value=draft.boss.id;
    arm.value=draft.weapon.id;
    drawStart();
    draw();
  }});
  const modes=element('div','practice-mode-actions');
  modes.append(...extras);
  root.append(menuPanels('setup',[
    ['setup',[setup,phase.parentElement,medalPanel,practiceLinkPanel(draft),earnings]],
    ['blessings',[boonHeading,summary,fusion,toolbar,board]],
    ['presets',[presets,masteryPanel,sharing?.ghosts]],
    ['challenges',[dailyPanel,featured,sharing?.challenges,extras.length?modes:null]],
  ]));
  drawStart();
  draw();
  return root;
}
