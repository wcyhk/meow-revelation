import {enemies} from './bestiary.mjs?v=nightfall-1';

export const difficulties={
  vigil:{id:'vigil',name:'巡燈',mark:'◇',detail:'越深入，敵人同異變精英越多。',gold:1,hp:1,damage:1,pace:1,heal:1,depth:.0,eliteFrom:56,eliteEvery:4,reinforcements:0},
  blood:{id:'blood',name:'血月',mark:'♨',detail:'敵人更多、更耐打，出招更快，通關回血減少。',gold:2,hp:1.16,damage:1.17,pace:1.10,heal:.81,depth:.18,eliteFrom:12,eliteEvery:2,reinforcements:1},
  abyss:{id:'abyss',name:'無月',mark:'☾',detail:'敵群最大，攻擊更強，場地咒印更密。',gold:3,hp:1.31,damage:1.34,pace:1.18,heal:.65,depth:.35,eliteFrom:4,eliteEvery:1,reinforcements:2},
};

export const afflictions=[
  {id:'husk',name:'黑甲',detail:'蓄招時護甲更厚；重擊可破盾。',tint:0xf5b995},
  {id:'echo',name:'雙咒',detail:'蓄招完再留一個追身咒印。',tint:0xbca0fb},
  {id:'grudge',name:'遺怨',detail:'倒下後會留下延時爆裂。',tint:0xff758d},
  {id:'hunt',name:'飢獵',detail:'移動更快，半血後進一步狂暴。',tint:0xf27c60},
];

export function modeStage(stage,mode) {
  const tier=mode.reinforcements??0;
  const normalCap=12+tier*2;
  const bossCap=7+tier;
  const waves=stage.waves?.map((wave,index)=>{
    const bossWave=wave.includes('boss');
    const extra=bossWave?(stage.floor===100?tier:1+tier)
      :stage.floor===1?tier:2+tier*2+Number(stage.floor>=15);
    const count=Math.min(extra,Math.max(0,(bossWave?bossCap:normalCap)-wave.length));
    const pool=stage.zone.foes;
    return count?[...wave,...Array.from({length:count},(_,i)=>pool[(stage.floor+index+i)%pool.length])]:wave;
  });
  const positions=stage.positions??[];
  const required=waves?.reduce((max,wave)=>Math.max(max,wave.length),positions.length)??positions.length;
  const side=stage.chapter%2?-1:1;
  const flank=[
    [-7.3,-4.6],[7.3,-4.6],[0,-7.3],[-8.2,-1.4],[8.2,-1.4],[-6.8,3.6],
    [6.8,3.6],[-3.6,-6.8],[3.6,-6.8],[-8.4,1.6],[8.4,1.6],[0,-5.8],
  ];
  const extras=Array.from({length:Math.max(0,required-positions.length)},(_,i)=>{
    const [x,z]=flank[i%flank.length];
    return {x:x*side,z};
  });
  return {...stage,difficulty:mode,dread:Math.min(1.35,stage.dread+mode.depth),
    pressure:stage.pressure*mode.hp,pace:stage.pace*mode.pace,damage:stage.damage*mode.damage,waves,
    positions:[...positions,...extras]};
}

export function eliteOmen(stage,wave,seed,hasGuards) {
  const mode=stage.difficulty??difficulties.vigil;
  if (!hasGuards||stage.floor<mode.eliteFrom) return null;
  if ((stage.floor+wave)%mode.eliteEvery!==0) return null;
  const roll=(Math.imul(seed>>>0,31)+stage.floor*151+wave*37)>>>0;
  return afflictions[(roll^(roll>>>9))>>>0&3];
}

export function waveBeats(kinds,omen,stagger){
  const entries=kinds.map((kind,slot)=>({kind,slot,omen:null}));
  const guards=entries.filter(entry=>entry.kind!=='boss');
  const leaders=entries.filter(entry=>entry.kind==='boss');
  if(!stagger||guards.length<(leaders.length?1:4)){
    if(omen&&guards.length)guards[0].omen=omen;
    return {opening:entries,reserves:[]};
  }
  const elite=omen?guards.pop():null;
  if(elite)elite.omen=omen;
  guards.sort((a,b)=>Number(!!enemies[a.kind].ranged)-Number(!!enemies[b.kind].ranged));
  const opening=leaders.length?[]:guards.splice(0,Math.min(3,Math.ceil(guards.length*.5)));
  return {opening:[...leaders,...opening],reserves:elite?[...guards,elite]:guards};
}
