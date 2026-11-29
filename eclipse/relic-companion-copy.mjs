const summons={
  'oni-bow':["喚出噬契影","唤出噬契影","Call the Hollow Shade","影喰らいの召喚","召出噬契影優先追擊最強敵人。影翎由兩側交錯飛過敵群，命中可為你回復少量生命。","召出噬契影优先追击最强敌人。影羽从两侧交错飞过敌群，命中可为你恢复少量生命。","Summon a shade that hunts the strongest foe. Its crossing volleys can hit multiple enemies and restore a little of your health.","影を召喚し、最も強い敵を追わせる。交差する影羽は複数の敵を貫き、命中すると自分の体力を少し回復する。"],
  'turtle-bow':["召來鐘匣車","召来钟匣车","Deploy the Bell Chariot","鐘匣車の召喚","鐘匣車衝向最強敵人，把沿路普通敵人撞暈。對可破壞障礙物造成額外傷害。","钟匣车冲向最强敌人，撞晕沿途普通敌人，对可破坏障碍物造成额外伤害。","The bell chariot charges the strongest foe, stunning regular enemies along the way and dealing extra damage to breakable obstacles.","鐘匣車が最も強い敵へ突進し、道中の通常敵を気絶させ、壊せる障害物には追加ダメージを与える。"],
  'zhurong-axe':["喚出吐燼管","唤出吐烬管","Deploy the Cinder Forge","火種炉の召喚","吐燼管鎖定最強敵人噴火。同一目標累積三道火印，或者俾佢噴火擊倒，火印就會爆開。","吐烬管锁定最强敌人喷火。同一目标累积三道火印，或被它喷火击倒，火印便会爆开。","The forge scorches the strongest foe. Brands detonate after three hits on the same target or when a blast kills it.","火種炉は最も強い敵を炎で焼く。同じ敵に3回当てるか、炎で倒すと火の印が爆ぜる。"],
  'snake':["三段腐墨咬","三段腐墨咬","Three Bites of Blight","腐墨の三連噛み","三口墨牙追咬最強敵人。連咬同一目標三次就爆出墨毒，傷害同減慢附近敵人。","三口墨牙追咬最强敌人。连咬同一目标三次便爆出墨毒，伤害并减慢附近敌人。","Ink jaws hunt the strongest foe. Three bites on one target release blight that damages and slows nearby enemies.","墨の牙が最も強い敵を追う。同じ敵に3回噛みつくと毒墨が弾け、近くの敵にダメージと減速を与える。"],
  'western-rifle':["召喚紙衛","召唤纸卫","Summon a Paper Sentry","紙衛の召喚","紙衛先向最強敵人開槍留下封印，再次射中同一敵人就打出重擊。彈丸可以掠過沿路普通敵人。","纸卫先向最强敌人开枪留下封印，再次射中同一敌人便造成重击。弹丸可以掠过沿途普通敌人。","The paper sentry marks the strongest foe with its first shot, then lands a heavy hit on the next. Bullets can graze lesser enemies on their way.","紙衛は最も強い敵を撃って印を付け、同じ敵への次弾で強打する。弾は途中の通常敵をかすめて通り抜ける。"],
};
export const companionCopy=Object.fromEntries(Object.entries(summons).map(([id,row])=>[id,row[4]]));
export const companionTranslations=Object.fromEntries(Object.values(summons)
  .flatMap(row=>[row.slice(0,4),row.slice(4)]).map(([zh,...languages])=>[zh,languages]));
