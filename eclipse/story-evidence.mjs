import {local} from './journey-copy.mjs';

const heading=local('證據簿','证据簿','Evidence Book','証拠帳');
const categories={
  witness:local('證人／證詞','证人／证词','Witness testimony','証言'),
  proof:local('實物證據','实物证据','Physical evidence','物証'),
  truth:local('已確認嘅真相','已确认的真相','Confirmed truth','確認できた真相'),
};

const cases=[
  {id:'ledger',title:local('救災點解未完？','赈灾为何没有结束？','Why did the famine pact continue?','救済の契約はなぜ終わらなかった？'),
    question:local('表面說法係糧食唔夠，所以需要繼續徵名。','官方说法是粮食不足，所以必须继续征名。','The official explanation was that the grain shortage made the levy necessary.','名を徴収し続ける理由は、食糧不足だとされていた。'),
    witnesses:[['守關人的回條',local('司刻透過帳簿投影，講述商會點樣用契印驅使守衛同運糧隊。','司刻透过账簿投影，说明商会如何用契印控制守卫与运粮队。','The timekeeper explains through the ledger how the guilds used seals to control the guards and grain convoys.','時守は帳簿を通じ、商会が印で衛兵と穀物輸送隊を従わせていたと語った。')]],
    proofs:[['缺頁的口糧簿',local('口糧簿上層係代領收據，底層係真名抵押條款。','口粮簿表面是代领收据，底层是真名抵押条款。','The ration register hides a true-name pledge beneath an ordinary receipt.','配給帳の受取書の下に、本当の名を担保とする条項が隠されていた。')],
      ['一袋無人領走的糧',local('金庫密帳顯示收成喺五年前已恢復，之後每月仍有新徵名同售糧分帳。','金库密账显示收成五年前已恢复，之后仍逐月征名并分配售粮收入。','The vault accounts show the harvest recovered five years ago, yet name seizures and grain profits continued every month.','金庫の裏帳簿によれば、収穫は5年前に回復したが、名の徴収と穀物の売上分配は毎月続いていた。')]],
    resolves:['缺頁的口糧簿','一袋無人領走的糧'],
    truth:local('飢荒已經完結。四商會用偽造欠據維持徵名，並靠轉售實物糧食分利。','饥荒已经结束。四商会用伪造欠据继续征名，并从转售实物粮食中牟利。','The famine had ended. The four guilds kept seizing names on forged debts so they could profit from grain sales.','飢饉は終わっていた。四商会は借用書を偽造して名を奪い続け、穀物の転売で利益を得ていた。')},
  {id:'glimmer',title:local('水道傳出小燈把聲','水道传来小灯的声音','Glimmer’s voice in the waterway','水路から聞こえたルゥの声'),
    question:local('聽到把聲嗰陣，小燈本人係咪仲喺附近？','听见声音时，小灯本人是否还在附近？','Was Glimmer nearby when you heard her voice?','声が聞こえた時、ルゥ本人は近くにいたのか？'),
    witnesses:[['水底的留聲燈',local('小燈喺被帶走前話，運送隊會帶佢去王座。盞燈只會重播同一段話。','小灯被带走前说，运送队会把她带往王座。灯只会重播同一段话。','Before she was taken, Glimmer said the convoy was taking her to the throne. The lamp only replays her message.','連れ去られる前、ルゥは輸送隊が自分を玉座へ連れていくと言った。灯は同じ声を繰り返す。')]],
    proofs:[['根下的童謠',local('菌絲保存嘅童謠同運送木牌，共用水道燈牌上嘅囚名庫編號。','菌丝保存的童谣与运送木牌，对应水道灯牌上的囚名库编号。','The song preserved in the roots and the shipment tag point to the same vault number as the waterway lantern.','根に残る歌と輸送札は、水路の灯札と同じ名庫番号を示している。')],
      ['王座下的契約',local('王座名燈嘅編號對上運送單，入面有一個仍然呼吸嘅身影。','王座名灯的编号与运送单一致，灯内的人仍在呼吸。','The lantern behind the throne has a matching shipment number. Someone inside is still breathing.','玉座裏の名灯には輸送札と同じ番号があり、中の人はまだ息をしている。')]],
    resolves:['水底的留聲燈','王座下的契約'],
    truth:local('水道同根下都係先前嘅留聲，小燈本人一直活着，被囚喺王座嘅名庫。','水道和根下的声音都是早前的留声，小灯本人一直活着，被囚禁在王座的名库。','The waterway and roots held recordings. Glimmer was alive the whole time, imprisoned in the name vault beneath the throne.','水路と根の声は過去の記録だった。ルゥは生きたまま玉座の下の名庫に閉じ込められていた。')},
  {id:'warden',title:local('守夜者係守約，定係被控制？','守夜者是在守约，还是被控制？','Did the Warden serve willingly?','守夜者は自ら望んで契約に従ったのか？'),
    question:local('宣誓話收成後放人，現場仍見守夜者把住囚名庫。','誓言说收成后放人，守夜者却仍看守囚名库。','The oath promised release after the harvest, yet the Warden still guarded the vault.','収穫後に解放すると誓ったのに、守夜者は今も名庫を守っている。'),
    witnesses:[['戴冠人的證詞',local('晶石重播七年前嘅誓言。守夜者當時答應暫代看庫，等下次收成就放人。','晶石重播七年前的誓言。守夜者答应暂时看守名库，等待下次收成后放人。','The crystal records the Warden agreeing seven years ago to guard the vault only until the next harvest.','七年前の晶石には、次の収穫までの間だけ名庫を守るという誓いが残っている。')]],
    proofs:[['戴冠人的證詞',local('續約頁只蓋上四枚商印，守夜者同領糧人冇簽名。','续约页只有四枚商印，守夜者和领粮人并未签名。','Only the four guild seals appear on the renewal. Neither the Warden nor the people receiving grain signed it.','更新書にあるのは四商会の印だけで、守夜者と配給を受けた人々の署名はない。')],
      ['王座下的契約',local('主契封蠟下寫住「晏燈」。續約把呢個真名同王冠嘅控制印扣埋一齊。','主契封蜡下写着「晏灯」。续约把这个真名与王冠的控制印锁在一起。','The original pact hides the Warden’s true name beneath its wax. The renewal binds it to the crown’s control seal.','原契約の封蝋の下に本当の名が残る。更新書はその名を王冠の支配印に結びつけている。')]],
    resolves:['戴冠人的證詞','王座下的契約'],
    truth:local('晏燈只同意暫時看庫。四商會強行續約，用王冠控制佢；要先破冠叫醒晏燈，再敲歸名鐘先可以解除主契。','晏灯只同意暂时看守名库。四商会强行续约，用王冠控制守夜者；要先破冠唤醒晏灯，再敲响归名钟才能解除主契。','The Warden agreed to a temporary duty. The guilds renewed it by force and used the crown to bind the Warden. Break the crown, call back the Warden, then ring the Bell of Returning Names to end the pact.','守夜者が承諾したのは一時的な務めだった。四商会は契約を強引に更新し、王冠で守夜者を支配した。冠を砕いて守夜者を呼び戻し、帰名の鐘を鳴らせば主契約を断てる。')},
];

export function evidenceEntries(journal){
  const acquired=new Set(journal.map(entry=>entry.title));
  return cases.map(item=>{
    const known=rows=>rows.filter(([requires])=>acquired.has(requires));
    const witnesses=known(item.witnesses),proofs=known(item.proofs);
    const witness=witnesses.map(([,detail])=>detail),proof=proofs.map(([,detail])=>detail);
    const resolved=item.resolves.every(requires=>acquired.has(requires));
    return {id:item.id,title:item.title,question:item.question,witness,proof,witnesses,proofs,resolved,truth:resolved?item.truth:null};
  }).filter(item=>item.witness.length||item.proof.length);
}

const node=(tag,className,text)=>{
  const element=document.createElement(tag);
  if(className)element.className=className;
  if(text)element.textContent=text;
  return element;
};

export function evidenceJournal(history,journal){
  const shell=node('div','evidence-shell');
  const panel=node('div','evidence-books');
  const tabs=node('div','evidence-tabs');
  const switchers=[node('button','secondary',heading),node('button','secondary',local('旅程手記','旅程手记','Journey Notes','旅の手記'))];
  const paint=key=>{
    panel.hidden=key!==0;
    history.hidden=key!==1;
    switchers.forEach((button,index)=>button.setAttribute('aria-pressed',String(index===key)));
  };
  switchers.forEach((button,index)=>{
    button.type='button';
    button.addEventListener('click',()=>paint(index));
    tabs.append(button);
  });
  const entries=evidenceEntries(journal);
  if(!entries.length)panel.append(node('p','evidence-empty',local('調查祭燈繼續故事，證詞同實物會記喺呢度。','调查祭灯推进故事，证词与实物会记录在这里。','Investigate story lanterns to gather testimony and physical evidence.','物語の祭灯を調べると、証言や物証がここに記録されます。')));
  for(const entry of entries){
    const card=node('article','evidence-card');
    card.dataset.case=entry.id;
    card.classList.toggle('resolved',entry.resolved);
    const label=entry.resolved?local('疑點已解','疑点已解','Contradiction resolved','矛盾解消'):local('查證中','查证中','Unresolved','調査中');
    card.append(node('small','evidence-status',label),node('h3','',entry.title),node('p','evidence-question',entry.question));
    for(const [key,group] of [['witness',entry.witness],['proof',entry.proof],['truth',entry.truth?[entry.truth]:[]]]){
      if(!group.length)continue;
      const section=node('section','evidence-section');
      section.dataset.evidenceKind=key;
      section.append(node('b','',categories[key]),...group.map(detail=>node('p','',detail)));
      card.append(section);
    }
    panel.append(card);
  }
  shell.append(tabs,panel,history);
  paint(0);
  return shell;
}
