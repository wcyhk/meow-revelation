import {enemies} from './bestiary.mjs?v=nightfall-1';

export const difficulties={
  vigil:{id:'vigil',name:'巡燈',mark:'◇',detail:'敵人傷害與血量大幅提升，第 2 關起出現精英怪，過關回血減半。',gold:1,hp:1.45,damage:1.50,pace:1.22,heal:.50,depth:.10,eliteFrom:2,eliteEvery:2,reinforcements:1},
  blood:{id:'blood',name:'血月',mark:'♨',detail:'敵人極具壓迫感，出招更快、關關有精英，回血大幅減少。',gold:2,hp:1.70,damage:1.78,pace:1.32,heal:.35,depth:.26,eliteFrom:1,eliteEvery:1,reinforcements:2},
  abyss:{id:'abyss',name:'無月',mark:'☾',detail:'最高難度敵群與傷害，幾乎無喘息與回復空間。',gold:3,hp:1.98,damage:2.08,pace:1.42,heal:.22,depth:.42,eliteFrom:1,eliteEvery:1,reinforcements:3},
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
