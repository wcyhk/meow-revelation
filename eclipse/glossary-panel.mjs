import {local} from './journey-copy.mjs';

const terms=[
  [['守燈貓','守灯猫','Lantern Keeper','灯守の猫'],
    ['提燈入林、尋找小燈嘅主角。','提灯入林、寻找小灯的主角。','The cat who takes a lantern into the grove to find Glimmer.','灯籠を手に森へ入り、ルゥを探す主人公。']],
  [['神器','神器','Relic','神器'],
    ['改變普攻、蓄力同獨有技能嘅武器。','改变普攻、蓄力和专属技能的武器。','A weapon that defines your basic attacks, heavy strike and unique skill.','通常攻撃・溜め攻撃・固有技を決める武器。']],
  [['祝福','祝福','Blessing','祝福'],
    ['闖關時獲得嘅加成。同一祝福可以升級，部分流派會聯動。','闯关时获得的加成。同一祝福可以升级，部分流派会联动。','A run upgrade. It can rank up or interact with other schools.','旅の途中で獲得する強化。重ねて強化したり、異なる系統と連携したりする。']],
  [['接技合招','接技合招','Linked skill','連携技'],
    ['先用指定普攻命中，再喺提示期間施放技能。','先用指定普攻击中，再在提示期间施放技能。','Land the required basic attack, then cast while the link indicator is active.','指定の通常攻撃を当て、連携の表示中にスキルを使う。']],
  [['最佳命中位','最佳命中点','Sweet spot','有効打点'],
    ['利用槍尖、斧刃等主要受力位置打中，令威力同失衡更強。','利用枪尖、斧刃等主要受力位置击中，增强威力和失衡。','Connect with a relic’s strongest contact point, such as a spear tip or axe edge.','槍の穂先や斧の刃など、最も力が乗る部分を当てる。']],
  [['破防','破防','Guard break','ガード破壊'],
    ['壓過對手嘅防守後開出反擊空檔。','压过对手的防守后制造反击机会。','Overcome the enemy’s guard to open a window for a follow-up.','敵の防御を崩し、追撃できる隙を作る。']],
  [['場地反制','场地反制','Arena counter','地形反撃'],
    ['用石柱、裂縫或頭目所在場地嘅機關反擊。','用石柱、裂缝或首领所在场地的机关反击。','Use a pillar, fissure or other arena mechanism to turn a boss’s attack against it.','石柱や亀裂などの仕掛けを使い、ボスの攻撃を利用して反撃する。']],
  [['屬性地形','属性地形','Elemental terrain','属性地形'],
    ['水會導電，冰可以結橋，火可以燒斷部分藤蔓。','水会导电，冰可以结桥，火可以烧断部分藤蔓。','Water conducts lightning, ice makes a bridge, and fire can burn some vines.','水は電気を通し、氷は橋を作り、炎は一部のツタを焼く。']],
  [['神器追討','神器追讨','Relic hunter','神器の追手'],
    ['部分神器嘅追討者會喺旅程途中闖入。','部分神器的追讨者会在旅程途中闯入。','Some relics attract a hunter who can interrupt an expedition.','一部の神器を持つと、旅の途中で追手が乱入する。']],
  [['命印','命印','Life Seal','生命の印'],
    ['最終頭目後段用嚟封路同護身嘅場地構件。','最终首领后段用来封路和护身的场地构件。','Arena seals used by the final boss to cut off routes and protect itself.','最終ボスが道を塞ぎ、自らを守るために用いる仕掛け。']],
];
const languages=['zh-Hant','zh-Hans','en','ja'];
const plain=value=>value.normalize('NFKC').toLocaleLowerCase().trim();

export function glossaryPanel(){
  const panel=document.createElement('div');
  panel.className='game-glossary';
  const search=document.createElement('input');
  search.type='search';
  search.placeholder=local('用四種語言搜尋詞彙','用四种语言搜索词汇','Search terms in any language','4言語で用語を検索');
  search.setAttribute('aria-label',search.placeholder);
  const results=document.createElement('div');
  const empty=document.createElement('p');
  empty.textContent=local('搵唔到詞彙。','找不到词汇。','No matching terms.','一致する用語はありません。');
  empty.setAttribute('role','status');
  const rows=terms.map(([labels,descriptions])=>{
    const row=document.createElement('details');
    const title=document.createElement('summary');
    const meaning=document.createElement('p');
    const aliases=document.createElement('div');
    aliases.className='game-glossary-languages';
    title.textContent=local(...labels);
    meaning.textContent=local(...descriptions);
    for(const [index,text] of labels.entries()){
      const alias=document.createElement('span');
      alias.lang=languages[index];
      alias.textContent=text;
      aliases.append(alias);
    }
    row.append(title,meaning,aliases);
    results.append(row);
    return {row,text:plain([...labels,...descriptions].join(' '))};
  });
  const update=()=>{
    const query=plain(search.value);
    let found=false;
    for(const {row,text} of rows){
      row.hidden=!text.includes(query);
      if(!row.hidden)found=true;
    }
    empty.hidden=found;
  };
  search.addEventListener('input',update);
  panel.append(search,results,empty);
  update();
  return panel;
}
