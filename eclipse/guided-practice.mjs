import {local} from './journey-copy.mjs';

const instructions=[
  ['橫移避開頭目。拖動空白位置，或用方向鍵走幾步。','横移避开首领。拖动空白区域，或用方向键移动几步。',
    'Move sideways to get out of the boss’s path. Drag an open area or use your movement keys.','ボスの進路から横にずれよう。何もない位置をドラッグするか、移動キーを押す。'],
  ['按住神器紋章，朝你想打嘅方向拖動，再放手施放。','按住神器图标，朝你想攻击的方向拖动，然后松手施放。',
    'Hold the relic button, drag toward your target, then release to cast.','神器ボタンを押し、狙う方向にドラッグして放す。'],
  ['走去石柱後面，引頭目沿紅線撞向石柱。起步前橫移避開。','走到石柱后面，引首领沿红线撞向石柱。冲锋前横移避开。',
    'Lure the boss toward a pillar. Step out of the marked charge lane after it locks in.','石柱の後ろからボスを誘導し、突進の予告が確定したら横に避ける。'],
];

export function guidedPractice(game,boss,weapon){
  if(!['practice-loadout','practice-result','pause'].includes(game.state)||!boss||!weapon?.spell)return;
  const original={...game.practiceDraft};
  game.setPracticeBoss(boss);
  game.setPracticeWeapon(weapon);
  Object.assign(game.practiceDraft,{phase:1,seed:null,ranks:new Map(),medalGoal:''});
  game.startPractice();
  Object.assign(game.practiceDraft,original);
  const run=game.practiceRun;
  if(!run)return;
  run.lesson={boss,weapon};

  const panel=document.createElement('aside');
  panel.className='practice-lesson';
  panel.hidden=true;
  const cue=document.createElement('div');
  cue.setAttribute('role','status');
  const exit=document.createElement('button');
  exit.type='button';
  exit.textContent=local('收起教學','收起教学','Dismiss lesson','ガイドを閉じる');
  panel.append(cue,exit);
  game.ui.hud.append(panel);
  let frame=0,step=0,entry,aimUntil=-Infinity,priorCooldown=0,played=false,completeAt=0;
  const update=()=>{
    cue.textContent=(step+1)+' / '+instructions.length+' · '+local(...instructions[step]);
  };
  const stop=()=>{cancelAnimationFrame(frame);panel.remove();};
  exit.addEventListener('click',stop);
  update();

  const tick=time=>{
    if(game.practiceRun!==run||completeAt&&time>=completeAt||['cover','practice-result','falling','win','loss'].includes(game.state)){stop();return;}
    frame=requestAnimationFrame(tick);
    const hero=game.hero;
    panel.hidden=game.state!=='play'||!hero;
    if(panel.hidden)return;
    if(!played){
      played=true;
      entry={x:hero.x,z:hero.z};
      priorCooldown=hero.spellCool;
    }
    if(step===0&&Math.hypot(hero.x-entry.x,hero.z-entry.z)>1.6&&Math.hypot(hero.vx,hero.vz)>.9){
      step=1;update();
    }else if(step===1){
      if(game.input.spellGesture?.dragged)aimUntil=time+1200;
      if(time<=aimUntil&&hero.spellCool>priorCooldown+.14){step=2;update();}
    }else if(step===2&&!completeAt&&(run.medals?.counter||run.damage.amounts.get('counter')?.hits)){
      cue.textContent=local('已完成。你可以繼續練習呢場頭目戰！','已完成。你可以继续练习这场首领战！',
        'Lesson complete. Keep fighting to practise the full boss battle.','練習完了。このままボスとの戦闘を続けられる。');
      completeAt=time+2700;
    }
    priorCooldown=hero.spellCool;
  };
  frame=requestAnimationFrame(tick);
}
