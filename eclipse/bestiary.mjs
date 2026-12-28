import {bossMoveName} from './boss-vfx.mjs';

export const enemies = {
  imp: {name:'裂石妖',frame:3,height:1.71,hp:34,speed:3.3,reach:1.65,radius:1.48,time:.58,hurt:10,mass:.70,attacks:['burst','pounce'],effect:'stone',tint:0xffbb82},
  cultist: {name:'提燈祭徒',frame:4,height:2.02,hp:42,speed:2.1,reach:6.5,radius:1.42,time:1.02,hurt:11,mass:.95,attacks:['marked','barrage'],ranged:4.3,effect:'fire',tint:0xffb267},
  knight: {name:'荊甲衛',frame:5,height:2.58,hp:70,speed:2.05,reach:2.75,radius:2.05,time:.85,hurt:16,mass:1.65,attacks:['burst','cleave'],guard:true,effect:'stone',tint:0xd2c099},
  stalker: {name:'赤爪影',frame:18,height:1.82,hp:44,speed:4.0,reach:4.3,radius:1.38,time:.69,hurt:13,mass:.83,attacks:['pounce','cleave'],effect:'blood',tint:0xff7659},
  wisp: {name:'洗名遊魂',frame:19,height:1.89,hp:38,speed:2.96,reach:5.3,radius:1.49,time:.91,hurt:10,mass:.68,attacks:['barrage','gravity'],ranged:3.4,float:.21,effect:'water',tint:0x8df1e0},
  sentinel: {name:'斬印衛',frame:20,height:2.47,hp:77,speed:2.39,reach:5.35,radius:1.9,time:.96,hurt:17,mass:1.78,attacks:['lance','cross'],guard:true,effect:'ice',tint:0x85cfff},
  oracle: {name:'裂月巫',frame:21,height:2.25,hp:59,speed:2.29,reach:6.7,radius:1.6,time:1.09,hurt:15,mass:1.09,attacks:['marked','blink','prison'],ranged:4.15,effect:'void',tint:0xd0a2ff},
  scarab: {name:'冰棘甲蟲',frame:22,height:1.58,hp:54,speed:3.12,reach:4.9,radius:1.24,time:.84,hurt:12,mass:1.15,attacks:['icicles','burst'],effect:'ice',tint:0xb1e9ff},
  salamander: {name:'餘火螈',frame:23,height:1.83,hp:48,speed:3.33,reach:5.1,radius:1.49,time:.82,hurt:14,mass:1.08,attacks:['cinders','pounce'],effect:'fire',tint:0xff9953},
  weaver: {name:'縫墓蛛',frame:24,height:1.69,hp:47,speed:2.75,reach:6,radius:1.63,time:.96,hurt:11,mass:.81,attacks:['web','prison'],ranged:4.05,effect:'web',tint:0xe0abf2},
  drummer: {name:'催糧鼓手',frame:25,height:2.1,hp:49,speed:2.5,reach:4.8,radius:1.66,time:.88,hurt:11,mass:1.16,attacks:['rally','burst'],effect:'gold',tint:0xffd889},
  crane: {name:'紙羽刃鶴',frame:26,height:2.04,hp:40,speed:3.13,reach:7.15,radius:1.47,time:.88,hurt:12,mass:.80,attacks:['feathers','lance'],ranged:4.6,float:.12,effect:'feather',tint:0xf8e0b2},
  spriggan: {name:'菌根童',frame:27,height:2.15,hp:52,speed:2.72,reach:5.6,radius:1.54,time:.97,hurt:13,mass:1.23,attacks:['roots','spiral'],effect:'root',tint:0x88f8bf},
  coin: {name:'銅面秤鬼',frame:28,height:1.95,hp:64,speed:2.5,reach:6.0,radius:1.42,time:.88,hurt:15,mass:1.4,attacks:['coins','cleave'],guard:true,effect:'gold',tint:0xffc565},
  kite: {name:'蝕羽夜魘',frame:29,height:2.12,hp:58,speed:3.26,reach:6.7,radius:1.51,time:.87,hurt:14,mass:.93,attacks:['blink','feathers','gravity'],ranged:4.4,float:.23,effect:'void',tint:0xc3a2ff},
  veil: {name:'無面討債人',frame:21,effigy:'veil',height:2.39,hp:64,speed:2.83,reach:6.38,radius:1.52,time:.94,hurt:14,mass:.93,attacks:['jaws','blink','marked'],ranged:4.5,float:.17,effect:'void',tint:0xd0a8f2},
  coffin: {name:'背棺債衛',frame:5,effigy:'coffin',height:2.80,hp:94,speed:1.98,reach:3.68,radius:1.89,time:1.0,hurt:19,mass:2.12,attacks:['jaws','cleave','lance'],guard:true,effect:'stone',tint:0xe2ae91},
  wax: {name:'裂腹蠟童',frame:3,effigy:'wax',height:1.68,hp:49,speed:3.39,reach:3.1,radius:1.41,time:.76,hurt:14,mass:.84,attacks:['toll','burst'],deathOmen:true,effect:'fire',tint:0xffaa7e},
  toller: {name:'倒鐘看守',frame:25,effigy:'toller',height:2.59,hp:74,speed:2.32,reach:7.18,radius:1.88,time:1.10,hurt:15,mass:1.30,attacks:['toll','rally','gravefan'],ranged:4.62,effect:'ice',tint:0x99ddd1},
  eyes: {name:'百眼蛹',frame:24,effigy:'eyes',height:2.20,hp:62,speed:2.49,reach:6.83,radius:1.59,time:1.05,hurt:15,mass:1.14,attacks:['gravefan','spiral','jaws'],ranged:4.35,float:.12,effect:'blood',tint:0xff969f},
  hound: {name:'枯井骨犬',frame:18,effigy:'hound',height:1.93,hp:57,speed:4.05,reach:4.65,radius:1.49,time:.74,hurt:15,mass:.99,attacks:['pounce','jaws','cleave'],effect:'blood',tint:0xff8b7c},
};

export const regionalEnemies = [
  ['imp','cultist','wax','stalker','knight','crane'],
  ['wisp','crane','cultist','coin','veil','imp'],
  ['scarab','sentinel','knight','toller','crane','stalker'],
  ['salamander','wax','sentinel','stalker','coffin','scarab'],
  ['weaver','oracle','veil','hound','stalker','knight'],
  ['coin','coffin','sentinel','oracle','salamander','toller'],
  ['crane','kite','coffin','coin','hound','oracle'],
  ['spriggan','weaver','kite','eyes','toller','cultist'],
  ['kite','veil','toller','weaver','eyes','coffin'],
  ['oracle','wax','coffin','eyes','hound','toller'],
];

export const wardens = [
  {name:'糧簿山羊',frame:30,signature:'封道重斬',form:'索名獄角',effect:'gold',tint:0xffcc7e,attacks:['cleave','rally','pounce','coins']},
  {name:'白鱗渡守',frame:31,signature:'斷槳迴潮',form:'沉河露骨',effect:'water',tint:0x80e8d8,attacks:['gravity','ring','lance','cross']},
  {name:'鳴霜角將',frame:32,signature:'霜鐘落棘',form:'冰骨開冠',effect:'ice',tint:0xa5dfff,attacks:['icicles','lance','burst','ring']},
  {name:'鑄火螈將',frame:33,signature:'流炭裂地',form:'裂爐暴骨',effect:'fire',tint:0xff9152,attacks:['cinders','cleave','burst','sweep']},
  {name:'紙墓送靈者',frame:34,signature:'引魂飛頁',form:'送葬骨翅',effect:'feather',tint:0xead5ff,attacks:['feathers','blink','web','prison']},
  {name:'庫門重鎧',frame:35,signature:'回旋刀錢',form:'熔金長齒',effect:'gold',tint:0xffd36e,attacks:['coins','lance','pounce','rally']},
  {name:'銅晷刃衛',frame:36,signature:'斬時三線',form:'晷針穿影',effect:'blood',tint:0xff9b63,attacks:['lance','cleave','blink','sweep']},
  {name:'青根蜿龍',frame:37,signature:'群根合圍',form:'蠕根寄生',effect:'root',tint:0xa1f0a7,attacks:['roots','gravity','spiral','pounce']},
  {name:'碎彩窗守門者',frame:38,signature:'碎彩飛翎',form:'殘窗鬼翼',effect:'void',tint:0xd3b4ff,attacks:['feathers','cross','icicles','eclipse']},
  {name:'緋刃行刑官',frame:39,signature:'緋刃三刑',form:'血刃無面',effect:'blood',tint:0xff7959,attacks:['cleave','blink','lance','cinders','cross']},
];

export const chapterAttacks = [
  {effect:'feather',form:'赤羽吞月',finishing:'feathers',moveLabels:{feathers:bossMoveName('feathers',{effect:'feather'})},attacks:['feathers','pounce','marked','cross']},
  {effect:'water',form:'溺骨出水',finishing:'ring',moveLabels:{ring:bossMoveName('ring',{effect:'water'})},attacks:['ring','gravity','barrage','cross']},
  {effect:'ice',form:'鐘聲無面',finishing:'cross',lastFinishing:'lance',moveLabels:{cross:bossMoveName('cross',{effect:'ice'}),lance:bossMoveName('lance',{effect:'ice'})},attacks:['icicles','cross','lance','ring']},
  {effect:'fire',form:'熔骨火魔',finishing:'cinders',lastFinishing:'sweep',moveLabels:{cinders:bossMoveName('cinders',{effect:'fire'}),sweep:bossMoveName('sweep',{effect:'fire'})},attacks:['cinders','sweep','burst','summon']},
  {effect:'web',form:'白面千絲',finishing:'web',lastFinishing:'prison',moveLabels:{web:bossMoveName('web',{effect:'web'}),prison:bossMoveName('prison',{effect:'web'})},attacks:['web','prison','summon','spiral']},
  {effect:'gold',form:'空甲噬骨',finishing:'coins',lastFinishing:'ring',moveLabels:{coins:bossMoveName('coins',{effect:'gold'}),ring:bossMoveName('ring',{effect:'gold'})},attacks:['coins','ring','summon','sweep']},
  {effect:'blood',form:'吞日空殼',finishing:'eclipse',lastFinishing:'lance',moveLabels:{eclipse:bossMoveName('eclipse',{effect:'blood'}),lance:bossMoveName('lance',{effect:'blood'})},attacks:['pounce','lance','gravity','eclipse']},
  {effect:'root',form:'枯骨蔓生',finishing:'spiral',lastFinishing:'roots',moveLabels:{spiral:bossMoveName('spiral',{effect:'root'}),roots:bossMoveName('roots',{effect:'root'})},attacks:['roots','spiral','gravity','summon']},
  {effect:'void',form:'百眼展翼',finishing:'eclipse',lastFinishing:'gravefan',moveLabels:{eclipse:bossMoveName('eclipse',{effect:'void'}),gravefan:bossMoveName('gravefan',{effect:'void'})},attacks:['eclipse','blink','feathers','prison','gravefan']},
  {effect:'blood',form:'血冠裂面',finishing:'eclipse',lastFinishing:'moonSlash',phaseTransition:[2.1,2.65],finalWarden:true,
    entrance:{tint:0xc0e4ff,effect:'gold'},
    moveLabels:{
      eclipse:bossMoveName('eclipse',{effect:'blood',finalWarden:true},0),
      cinders:bossMoveName('cinders',{effect:'blood',finalWarden:true},0),
      moonSlash:bossMoveName('moonSlash',{effect:'blood',finalWarden:true},2),
      moonPincer:bossMoveName('moonPincer',{effect:'blood',finalWarden:true},2),
      wardenSummon:bossMoveName('wardenSummon',{effect:'blood',finalWarden:true},2),
    },
    attacks:['eclipse','cleave','spiral','summon','sweep','lance','jaws','toll','cinders']},
];
