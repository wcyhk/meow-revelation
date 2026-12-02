import {t as textForLocale} from './locale.mjs';
import {readComfort,readingDelay} from './comfort-settings.mjs';
const characters={
  narrator:'旁白',
  hero:'守燈貓',
  little:'小燈',
  keeper:'司刻',
  warden:'王冠守夜者',
};

const artPath=(folder,key)=>`./story-art/${folder}/${key}.webp?v=story-portraits-1`;

function element(tag,className,text) {
  const node=document.createElement(tag);
  node.className=className;
  if(text) node.textContent=textForLocale(text);
  return node;
}

function button(className,text) {
  const node=element('button',className,text);
  node.type='button';
  return node;
}

export function dialoguePanel({title,location,scene,finishLabel,onFinish,summary}) {
  const names={...characters,...scene.names};
  const root=element('div','vn');
  const illustration=element('img','vn-scene-art');
  illustration.alt='';
  illustration.decoding='async';
  illustration.hidden=true;
  root.append(illustration);
  if(scene.art) {
    root.classList.add('vn-ending');
    root.dataset.ending=scene.id;
    const art=element('img','vn-ending-art');
    art.alt='';
    art.src=scene.art;
    root.append(art);
  }
  const portraits=element('div','vn-cast');
  portraits.setAttribute('aria-hidden','true');
  const cast=['hero','little','keeper','warden'].map(id=>{
    const portrait=element('div','vn-portrait');
    portrait.dataset.character=id;
    portraits.append(portrait);
    return portrait;
  });
  const header=element('header','vn-header');
  const sceneName=element('div','vn-scene');
  sceneName.append(element('small','vn-location',location),element('p','vn-title',title));
  const historyButton=button('vn-tool','對話記錄');
  historyButton.setAttribute('aria-expanded','false');
  header.append(sceneName,historyButton);

  const dock=element('div','vn-dock');
  const options=element('div','vn-options');
  options.setAttribute('role','group');
  options.setAttribute('aria-label',textForLocale('選擇回應'));
  const box=element('div','vn-box');
  const speaker=element('span','vn-speaker');
  const speech=element('div','vn-speech');
  speech.setAttribute('aria-live','polite');
  speech.setAttribute('aria-atomic','true');
  const text=element('p','vn-line');
  const spoken=element('span','comfort-screen-reader');
  text.setAttribute('aria-hidden','true');
  speech.append(speaker,text,spoken);
  const controls=element('div','vn-controls');
  const skip=button('vn-tool vn-skip','快進');
  const next=button('vn-next','繼續');
  controls.append(skip,next);
  box.append(speech,controls);
  if(summary) dock.append(summary);
  dock.append(options,box);

  const history=element('section','vn-history');
  history.id='vn-history';
  history.hidden=true;
  history.setAttribute('aria-label',textForLocale('對話記錄'));
  historyButton.setAttribute('aria-controls',history.id);
  const logHeader=element('header','vn-history-head');
  const hideHistory=button('vn-tool','返回對話');
  logHeader.append(element('strong','vn-history-title','對話記錄'),hideHistory);
  const log=element('ol','vn-log');
  history.append(logHeader,log);
  root.append(portraits,header,dock,history);

  let lines=scene.intro;
  let index=0;
  let selected=null;
  let visible=scene.cast[0];
  let finished=false;
  const comfort=readComfort();
  let revealTimer,autoTimer,revealing=false,completeText='';
  const transcript=[];

  function atChoice() {
    return !selected&&scene.options?.length&&index===lines.length-1;
  }

  function clearTimers(){
    clearTimeout(revealTimer);
    clearTimeout(autoTimer);
  }

  function finishText(){
    clearTimeout(revealTimer);
    text.textContent=completeText;
    revealing=false;
  }

  function startText(copy){
    clearTimers();
    completeText=copy;
    spoken.textContent=copy;
    const delay=readingDelay(comfort.reading),chars=[...copy];
    let shown=0;
    const advance=()=>{
      if(comfort.auto&&!atChoice()&&index<lines.length-1){
        autoTimer=setTimeout(()=>{
          if(root.isConnected&&history.hidden&&!document.hidden&&!atChoice())next.click();
        },Math.max(1600,Math.min(5800,chars.length*48)));
      }
    };
    if(!delay||matchMedia('(prefers-reduced-motion: reduce)').matches){
      finishText();advance();return;
    }
    text.textContent='';
    revealing=true;
    const type=()=>{
      if(!root.isConnected)return;
      shown+=2;
      text.textContent=chars.slice(0,shown).join('');
      if(shown>=chars.length){revealing=false;advance();}
      else revealTimer=setTimeout(type,delay*2);
    };
    revealTimer=setTimeout(type,delay);
  }

  function render() {
    const entry=lines[index];
    const actors=entry.cast??scene.cast;
    visible=actors.includes(entry.speaker)?entry.speaker:actors.includes(visible)?visible:actors[0];
    root.dataset.cast=actors.length;
    root.dataset.speaker=entry.speaker;
    let slot=0;
    for(const portrait of cast) {
      const id=portrait.dataset.character;
      portrait.hidden=!actors.includes(id);
      if(!portrait.hidden) portrait.dataset.slot=++slot;
      portrait.dataset.active=String(id===visible);
      const mood=id===entry.speaker&&entry.mood?entry.mood:scene.moods?.[id];
      portrait.dataset.mood=mood??'neutral';
      portrait.style.setProperty('--portrait',mood?`url("${artPath('cast',id+'-'+mood)}")`:null);
    }
    const artwork=entry.illustration??scene.illustration;
    illustration.hidden=!artwork;
    if(artwork&&illustration.dataset.key!==artwork){
      illustration.dataset.key=artwork;
      illustration.src=artPath('scenes',artwork);
    }
    if(artwork||scene.art)root.dataset.view=entry.speaker==='narrator'?'illustration':'portrait';
    speaker.textContent=textForLocale(names[entry.speaker]);
    startText(textForLocale(entry.text));
    transcript.push({name:names[entry.speaker],text:entry.text});
    const choices=atChoice();
    options.hidden=!choices;
    next.hidden=Boolean(choices);
    skip.hidden=index===lines.length-1;
    next.textContent=textForLocale(index===lines.length-1?finishLabel:'繼續  ▾');
    if(choices) options.firstElementChild.focus({preventScroll:true});
  }

  function choose(option) {
    if(!atChoice()) return;
    selected=option;
    transcript.push({name:'你的選擇',text:option.label});
    const followUp=[...(option.reply??[]),...(scene.outro??[])];
    if(followUp.length) {
      lines=followUp;
      index=0;
      render();
    } else {
      // Keep the prompt visible and require the usual confirmation.
      options.hidden=true;
      next.hidden=false;
      next.textContent=textForLocale(finishLabel)+' · '+textForLocale(option.label);
    }
    next.focus({preventScroll:true});
  }

  for(const [i,option] of (scene.options??[]).entries()) {
    const pick=button('vn-choice');
    pick.dataset.choice=option.id;
    pick.append(element('span','vn-choice-key',String(i+1)),element('span','vn-choice-label',option.label));
    pick.firstChild.setAttribute('aria-hidden','true');
    pick.addEventListener('click',()=>choose(option));
    options.append(pick);
  }
  next.addEventListener('click',()=>{
    if(finished||atChoice()) return;
    if(revealing){finishText();return;}
    if(index===lines.length-1) {
      finished=true;
      clearTimers();
      onFinish(selected);
      return;
    }
    index++;
    render();
  });
  skip.addEventListener('click',()=>{
    for(const entry of lines.slice(index+1,-1)) transcript.push({name:names[entry.speaker],text:entry.text});
    index=lines.length-1;
    render();
    if(!atChoice()) next.focus({preventScroll:true});
  });

  function showHistory(open) {
    if(open) {
      clearTimers();
      finishText();
      log.replaceChildren(...transcript.map(entry=>{
        const row=element('li','vn-log-entry');
        row.append(element('strong','vn-log-name',entry.name),element('span','vn-log-line',entry.text));
        return row;
      }));
    }
    history.hidden=!open;
    dock.inert=open;
    header.inert=open;
    historyButton.setAttribute('aria-expanded',String(open));
    if(open) {
      log.scrollTop=log.scrollHeight;
      hideHistory.focus({preventScroll:true});
    } else {
      historyButton.focus({preventScroll:true});
    }
  }
  historyButton.addEventListener('click',()=>showHistory(true));
  hideHistory.addEventListener('click',()=>showHistory(false));
  root.addEventListener('keydown',event=>{
    if(event.repeat) return;
    if(event.key==='Escape'&&!history.hidden) {
      event.preventDefault();
      showHistory(false);
    }
    if(atChoice()&&history.hidden&&/^[1-9]$/.test(event.key)) {
      const pick=options.children[Number(event.key)-1];
      if(pick) {
        event.preventDefault();
        pick.click();
      }
    }
  });
  render();
  return root;
}
