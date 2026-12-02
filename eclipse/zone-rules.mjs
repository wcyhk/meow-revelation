import {local} from './journey-copy.mjs';

export const zoneRules=[
  ['leaves',local('踏碎燼葉','踏碎烬叶','Crushing embers','残り火の落ち葉'),local(
    '重擊捲起燼葉，近處小怪會短暫露出破綻。','重击卷起烬叶，附近小怪会短暂露出破绽。',
    'Heavy attacks scatter hot leaves and briefly expose nearby minor enemies.','重撃で火の残る落ち葉が舞い、近くのザコ敵に隙が生まれる。')],
  ['echo',local('回音引路','回音引路','Echo lure','残響のおとり'),local(
    '重擊會喺原地留下回音。普通敵人會走向聲源，你可以趁機繞去出口。',
    '重击会在原地留下回声。普通敌人会走向声源，你可以趁机绕向出口。',
    'Heavy attacks leave an echo in place. Minor enemies follow the sound while you loop towards the exit.',
    '重撃を放った場所に残響が残る。ザコ敵が音へ寄る隙に出口へ回り込もう。')],
  ['frost',local('霜面滑步','霜面滑步','Frost glide','霜の滑走'),local(
    '薄霜令翻滾距離加長，留意唔好滑入下一道警示。','薄霜延长翻滚距离，注意别滑进下一道预警。',
    'The glazed floor extends your dodge. Watch where you land.','霜で回避距離が伸びる。着地点の攻撃予告に気をつけよう。')],
  ['embers',local('排爐卸熱','排炉卸热','Forge vent','炉の排熱'),local(
    '重擊震開冷卻氣閥，縮短少量剩餘技能冷卻。','重击震开冷却气阀，略微缩短剩余技能冷却。',
    'Heavy attacks shake open a cooling valve and shave time off your relic cooldown.','重撃で冷却弁が開き、神器スキルの残り待ち時間が少し短くなる。')],
  ['vigil',local('借碑護命','借碑护命','Gravestone vigil','墓碑の庇護'),local(
    '近身擊倒普通敵人時，碑火會短暫護住你。','近身击倒普通敌人时，碑火会短暂保护你。',
    'Defeat a nearby minor enemy to borrow a brief ward from the grave lights.','近くのザコ敵を倒すと、墓の灯が短時間だけ身を守ってくれる。')],
  ['rows',local('金庫扣押','金库扣押','Vault seizure','金庫の差し押さえ'),local(
    '拉動地底秤鏈嘅重擊會拖慢附近小怪。','拉动地下秤链的重击会减慢附近小怪。',
    'Heavy attacks pull the old weighing chains and slow nearby minor enemies.','重撃で床下の秤の鎖が動き、近くのザコ敵が鈍くなる。')],
  ['sand',local('借天窗照路','借天窗照路','Observatory skylight','天窓の光'),local(
    '沿場地中央光帶移動，提燈照得更遠。','沿场地中央光带移动，提灯照得更远。',
    'Cross the light shaft down the middle to make your lantern reach farther.','中央の光の帯を通ると、灯りが遠くまで届く。')],
  ['spores',local('孢塵翻滾','孢尘翻滚','Spore wake','胞子の尾'),local(
    '翻滾捲起孢塵，拖慢掠過嘅普通敵人。','翻滚卷起孢尘，减慢经过的普通敌人。',
    'Dodging scatters spores that slow minor enemies you pass.','回避で胞子が舞い、近くを通ったザコ敵の動きが鈍る。')],
  ['glass',local('彩窗疾步','彩窗疾步','Stained-glass step','彩窓の身かわし'),local(
    '喺彩窗投影嘅光帶內翻滾，收步更快，可以提早準備下次翻滾。',
    '在彩窗投影的光带内翻滚，能更早准备下一次翻滚。',
    'Dodge inside the stained-glass strip to make your next dodge ready sooner.','彩窓から差し込む帯の中で回避すると、次の回避が早く使える。')],
  ['crown',local('屏息守火','屏息守火','Stillness at dusk','静寂の守り火'),local(
    '光帶內站定兩秒，餘燼會回應守燈，短暫給你護身燈火。',
    '在光带内站定两秒，余烬会回应守灯，短暂给你护身灯火。',
    'Stand still in the light shaft for two seconds to earn a brief protective ember.',
    '光の帯の中で二秒静止すると、残り火が短時間だけ身を守ってくれる。')],
];

const ordinary=(unit,time)=>unit.hp>0&&unit.kind!=='boss'&&!unit.summoner&&!unit.possessed&&!(unit.turnedUntil>time);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const zoneInlay=chapter=>chapter===6?{x:0,width:2.28,color:0xffd391}
  :chapter===8?{x:-2.8,width:1.66,color:0xa5b7f6}
  :chapter===9?{x:2.8,width:1.60,color:0xef9767}:null;

function insideInlay(hero,chapter){
  const inlay=zoneInlay(chapter);
  return inlay&&Math.abs(hero.x-inlay.x)<inlay.width;
}

export class ZoneRules {
  constructor(game){
    this.game=game;
  }

  enter(stage){
    this.chapter=stage.chapter;
    this.kind=this.game.expeditionPace()&&!stage.boss?zoneRules[this.chapter]?.[0]:null;
    this.ready=0;
    this.still=0;
    this.echo=null;
    if(this.game.hero)this.game.hero.zoneLightFactor=1;
  }

  get active(){
    return !!this.kind&&this.game.state==='play'&&!this.game.discovery&&(!this.game.escape?.ready||this.kind==='echo');
  }

  exitPatrol(exit){
    const game=this.game;
    if(this.kind!=='echo'||game.stage.floor!==18)return null;
    const inward=Math.sign(-exit.z)||1;
    const flank=Math.sign(-exit.x)||1;
    const candidates=[{x:exit.x+flank*1.15,z:exit.z+inward*2.1},{x:exit.x-flank*1.3,z:exit.z+inward*2.8}];
    const point=candidates.find(candidate=>distance(candidate,game.hero)>2.4&&!game.isBlocked(candidate,.65));
    if(!point)return null;
    const unit=game.spawn(game.stage.zone.foes[1],point.x,point.z);
    unit.prowler=true;
    unit.cool=Math.max(unit.cool,1.48);
    return local('重擊留下回音，引開井邊巡衛再入門。','重击留下回声，引开井边巡卫再进门。',
      'Leave an echo with a heavy attack to draw the well guard away from the door.',
      '重撃の残響で井戸の見張りを引きつけ、扉へ入ろう。');
  }

  pulse(color,radius=.96,life=.5){
    const {hero,view}=this.game;
    view.shock(hero.x,hero.z,color,radius,life);
  }

  heavyStrike(){
    if(!this.active)return;
    const {hero,view,enemies,t}=this.game;
    if(t<this.ready)return;
    if(this.kind==='echo'){
      this.echo={x:hero.x,z:hero.z,until:t+2.65};
      this.ready=t+5.4;
      this.pulse(0x99ecff,2.8,.88);
      this.game.audio.play('well-echo');
      return;
    }
    if(this.kind==='embers'&&hero.spellCool>.25){
      hero.spellCool=Math.max(0,hero.spellCool-.68);
      this.ready=t+4.5;
      view.spark(hero.x,.55,hero.z,0xffbd81,8,.60,'fire');
      return;
    }
    if(this.kind!=='leaves'&&this.kind!=='rows')return;
    const leaves=this.kind==='leaves';
    let used=false;
    for(const unit of enemies){
      if(!ordinary(unit,t)||distance(hero,unit)>(leaves?2.35:3.1))continue;
      if(leaves)unit.exposed=Math.max(unit.exposed,1.10);
      else unit.chill=Math.max(unit.chill,1.30);
      used=true;
    }
    if(used){
      this.ready=t+4;
      this.pulse(leaves?0xf3a34c:0xd5b178,leaves?1.5:2.1,.53);
    }
  }

  lureFor(unit){
    const {t}=this.game;
    if(!this.active||!this.echo||this.echo.until<=t||!ordinary(unit,t))return null;
    const gap=distance(unit,this.echo);
    if(gap>8.4)return null;
    const pace=.50<gap?unit.spec.speed*.92/gap:0;
    return {dx:(this.echo.x-unit.x)*pace,dz:(this.echo.z-unit.z)*pace};
  }

  roll(){
    if(!this.active)return;
    const {hero}=this.game;
    if(this.kind==='frost'){
      hero.rollSpeed*=1.15;
      this.pulse(0xa6d8ff,.95,.35);
    }else if(this.kind==='glass'&&insideInlay(hero,this.chapter)){
      hero.rollCool*=.77;
      this.pulse(0xb3abff,1.1,.42);
    }
  }

  defeat(unit){
    if(!this.active||this.kind!=='vigil'||unit.kind==='boss'||unit.summoner)return;
    const {hero,t}=this.game;
    if(t<this.ready||distance(hero,unit)>2.65)return;
    hero.ward=Math.max(hero.ward,1.15);
    this.ready=t+9;
    this.pulse(0xf6c1de,1.4,.47);
  }

  tick(dt){
    if(!this.active)return;
    const {hero,enemies,t}=this.game;
    if(this.kind==='sand'){
      hero.zoneLightFactor=insideInlay(hero,this.chapter)?1.21:1;
    }else if(this.kind==='spores'&&hero.rolling>0){
      let affected=false;
      for(const unit of enemies){
        if(!ordinary(unit,t)||distance(hero,unit)>1.52)continue;
        unit.chill=Math.max(unit.chill,.86);
        affected=true;
      }
      if(affected&&t>this.ready){
        this.pulse(0xbddc8e,1.08,.43);
        this.ready=t+1.7;
      }
    }else if(this.kind==='crown'){
      const stopped=!hero.slash&&hero.rolling<=0&&Math.hypot(hero.vx,hero.vz)<.18;
      this.still=stopped&&insideInlay(hero,this.chapter)?this.still+dt:0;
      if(this.still>=2&&t>=this.ready){
        hero.ward=Math.max(hero.ward,1.18);
        this.pulse(0xffbb8b,1.38,.66);
        this.ready=t+14;
        this.still=0;
      }
    }
  }
}
