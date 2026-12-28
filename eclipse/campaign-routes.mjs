import {local} from './journey-copy.mjs';
import {giantBosses} from './monster-bestiary.mjs?v=boss-foundry-1';

const forks=Object.freeze([10,20,30,40,50,60,70,80,90]);
const paths=['lantern','rift'];

export function restoreRouteBranches(saved){
  return Object.fromEntries(forks.filter(floor=>paths.includes(saved?.[floor])).map(floor=>[floor,saved[floor]]));
}

const copy={
  title:local('燈火分岔','灯火岔路','A Fork in the Lantern Road','灯火の分かれ道'),
  choose:local('揀補給長路或精英捷徑。路線影響下一區頭四層，固定頭目依然喺原先樓層。','选补给长路或精英捷径。路线影响下一区的前四层，固定首领仍在原有楼层。','Choose a supply trail or an elite shortcut. The next district’s first four floors change. Fixed bosses keep their original floors.','補給路か精鋭が待つ近道を選ぼう。次の地区の最初の4階が変わり、固定ボスは元の階で待つ。'),
  lantern:{name:local('守火徑','守火径','Lantern Watch','灯守の道'),
    danger:local('補給長路。多一波巡衛，守燈戰增長 3 秒。','补给长路。多一波巡卫，守灯战延长 3 秒。','Supply trail. Face an extra patrol and defend the lantern for 3 extra seconds.','補給路。巡回兵が一波増え、祭灯の防衛が3秒長くなる。'),
    reward:local('有額外補給。守住祭燈可以多揀一份祝福。','有额外补给。守住祭灯可额外选择一份祝福。','Find extra supplies. Save the lantern to choose another blessing.','補給が増え、祭灯を守り切ると祝福をもう1つ選べる。')},
  rift:{name:local('裂印徑','裂印径','Rift Trail','裂印の道'),
    danger:local('精英捷徑。普通敵人較少，兩層各有精英，祭壇前有額外頭目。','精英捷径。普通敌人较少，两层各有精英，祭坛前有额外首领。','Elite shortcut. Face fewer minor enemies, two elite fights and an extra boss before the altar.','精鋭が待つ近道。ザコは少ないが、精鋭戦が二つあり、祭壇前には追加ボスがいる。'),
    reward:local('擊倒額外頭目，獲得一次祝福重抽。','击败额外首领，获得一次祝福重抽。','Defeat the extra boss to earn a blessing reroll.','追加ボスを倒すと祝福を1回引き直せます。')},
  extra:local('守火額外祝福','守火额外祝福','Lantern Watch Bonus','灯守の追加祝福'),
  skip:local('繼續前進','继续前进','Continue onward','先へ進む'),
};

const original={
  choose:local('分岔會影響下一區頭四層，之後會返到主線。','岔路影响下一区的前四层，之后回到主线。','The path changes the next district’s first four floors before rejoining the main route.','道の選択で次の地区の最初の4階が変化します。その先で合流します。'),
  lantern:{
    danger:local('斷柱更密，守燈戰增長 3 秒，祭燈生命減少。','断柱更多，守灯战延长 3 秒，祭灯生命减少。','More cover. Defend a more fragile lantern for 3 extra seconds.','遮蔽物が増加。耐久力の低い祭灯を3秒長く守ります。'),
    reward:local('守住祭燈後，多揀一份祝福。','守住祭灯后，额外选择一份祝福。','Save the lantern to choose an extra blessing.','祭灯を守り切ると祝福をもう1つ選べます。'),
  },
  rift:{danger:local('側路多一批伏兵，祭壇前有額外頭目。','侧路多一批伏兵，祭坛前有额外首领。','Flanking ambushes and an extra boss before the altar.','側面からの待ち伏せと、祭壇前に追加のボスが待ちます。')},
};
export function routePathLabel(path){return copy[path]?.name??'';}
export function routeForkReady(branches,floor){return forks.includes(floor)&&!paths.includes(branches?.[floor]);}

export function stageForRoute(stage,branches,seed,supplyChoice=false){
  const path=branches?.[stage.chapter*10];
  if(!paths.includes(path)||stage.room>3||stage.boss)return stage;
  const side=stage.chapter%2===1?1:-1;
  const cover=path==='lantern'
    ?[{x:side*6.4,z:1.15,radius:.82,style:2,angle:.28},{x:-side*6.9,z:-2.55,radius:.67,style:1,angle:-.41}]
    :[{x:side*2.9,z:-7.1,radius:1.10,style:3,angle:-.31},{x:-side*6.4,z:3.35,radius:.59,style:0,angle:.36}];
  const anchors=[stage.spawn,stage.clue,stage.objective?.altar,...stage.props].filter(Boolean);
  const props=[...stage.props,...cover.filter(piece=>anchors.every(point=>Math.hypot(piece.x-point.x,piece.z-point.z)>piece.radius+(point.radius??.7)+.48))];
  const stageProps={...stage,props,routeBranch:path};
  if(path==='lantern'){
    if(!stage.objective){
      if(!supplyChoice)return stageProps;
      const foes=stage.zone.foes;
      const extra=stage.room===1?[Array.from({length:5},(_,i)=>foes[(i*2)%foes.length])]:[];
      return {...stageProps,chapterTravel:'supply',waves:[...stage.waves,...extra]};
    }
    const maxLight=Math.round(stage.objective.maxLight*.90);
    return {...stageProps,objective:{...stage.objective,props,duration:stage.objective.duration+3,maxLight},routePrize:'blessing'};
  }
  if(stage.objective)return stageProps;
  const objectiveRoom=stage.chapter%3===1?3:2;
  const visitorRoom=objectiveRoom===2?3:2;
  // Seeded pick stays stable across checkpoints and does not consume combat RNG.
  const entry=giantBosses[((seed>>>0)+Math.imul(stage.floor,997))%giantBosses.length];
  const isVisitor=stage.room===visitorRoom;
  const openings=stage.room<2;
  let waves=stage.waves;
  if(openings&&waves.length){
    const [lead,...rest]=waves;
    const foes=stage.zone.foes,ambush=(stage.chapter+stage.room+2)%foes.length;
    const maxWave=12+(stage.difficulty?.reinforcements??0)*2;
    waves=supplyChoice?[lead.slice(0,Math.max(2,lead.length-2)),...rest]:
      lead.length<maxWave
        ?[[...lead,...Array.from({length:Math.min(2,maxWave-lead.length)},(_,i)=>foes[(ambush+i)%foes.length])],...rest]
        :[lead,[foes[ambush],foes[(ambush+1)%foes.length]],...rest];
  }
  const required=waves.reduce((max,wave)=>Math.max(max,wave.length),stage.positions.length);
  const positions=required>stage.positions.length
    ?[...stage.positions,...Array.from({length:required-stage.positions.length},(_,i)=>({x:side*(7.6-i*.4),z:1.90-(i%3)*1.6}))]
    :stage.positions;
  return {...stageProps,waves,positions,hazard:stage.hazard==='cross'?'pounce':'cross',
    ...(openings&&supplyChoice?{chapterTravel:'expedient'}:{}),
    ...(isVisitor?{routeVisitor:entry,routePrize:'reroll'}:{})};
}

export function offerRouteFork(game,floor,go){
  if(!routeForkReady(game.routeBranches,floor)||game.practiceRun||game.duelMonster)return false;
  game.routeBranches??={};
  game.state='route-choice';
  const content=document.createElement('div');
  content.className='campaign-routes';
  const supplyChoice=game.campaign?.active();
  const buttons=paths.map((path,index)=>{
    const {name,danger,reward}=supplyChoice?copy[path]:{...copy[path],...original[path]};
    const card=document.createElement('article');
    const title=document.createElement('b'),detail=document.createElement('p'),prize=document.createElement('strong');
    title.textContent=name;
    detail.textContent=danger;
    prize.textContent=reward;
    card.dataset.campaignPath=path;
    card.append(title,detail,prize);
    content.append(card);
    const button=document.createElement('button');
    button.type='button';
    button.className=index===0?'primary':'secondary';
    button.dataset.campaignPath=path;
    button.textContent=name;
    button.addEventListener('click',()=>{
      if(game.state!=='route-choice'||!routeForkReady(game.routeBranches,floor))return;
      game.routeBranches[floor]=path;
      game.state='route-selected';
      game.cancelRoomPreparation();
      if(game.stage?.floor===floor)game.saveJourney();
      go();
    });
    return button;
  });
  game.openModal({kind:'route-choice',mark:'◇',kicker:'',title:copy.title,copy:supplyChoice?copy.choose:original.choose,content,buttons});
  return true;
}

export function routeReward(game){
  if(game.stage.routePrize!=='reroll')return null;
  game.redraws++;
  return {name:copy.rift.name,detail:copy.rift.reward};
}

export function offerRouteBlessing(game){
  if(game.stage.routePrize!=='blessing')return false;
  if(!game.blessingPool().length)return false;
  game.blessing(copy.extra,true,copy.extra);
  return true;
}
