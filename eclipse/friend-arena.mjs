import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {FriendArenaView} from './friend-arena-view.mjs';

const arenaSize=5.3;
const maxHp=840;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const hero=(x,z)=>({x,z,hp:100,attack:0,roll:0,lamp:0});
export const gateSites=[{x:-3.22,z:.35,leverZ:2.15},{x:3.22,z:.35,leverZ:2.15}];
const contribution=()=>({lures:0,revives:0,stops:0,damage:0});
const colorCopy=()=>({
  wait:local('等候第二位玩家加入…','等待第二位玩家加入…','Waiting for a second player…','もう一人の参加待ち…'),
  error:local('未能連線，請確認邀請碼同登入狀態。','无法连接，请确认邀请码与登录状态。','Could not connect. Check the code and your sign-in.','接続できません。コードとログイン状態を確認してください。'),
  signIn:local('連網並登入先可以開房或加入。','联网并登录后才能创建或加入。','Sign in and go online to create or join a room.','ログインしてオンラインに接続してください。'),
  won:local('頭目倒下 · 可開另一場','首领倒下 · 可开始下一场','Boss defeated · Start another match','ボス撃破・次の試合を開始できます'),
  lost:local('兩盞燈都熄滅咗','两盏灯都熄灭了','Both lanterns went out','二つの灯が消えた'),
  brace:local('隊友引直刺穿過石閘，喺另一邊操作機關。','队友引直刺穿过石闸，在另一边操作机关。','Have one player lure the thrust through a gate while the other operates the lever.','一人が門を通るように突きを誘い、もう一人がレバーを引く。'),
});

export const initialFriendMatch=()=>({
  time:0,boss:{x:0,z:-1,hp:maxHp,phase:0,age:0,recovery:0,intro:.7,stamp:0},heroes:[hero(-2.2,3.5),hero(2.2,3.5)],
  scores:[contribution(),contribution()],gates:gateSites.map(()=>({activeUntil:0,ready:0,owner:-1})),mark:null,result:'',
});

function stepHero(unit,input,dt,boss,score){
  unit.attack=Math.max(0,unit.attack-dt);unit.roll=Math.max(0,unit.roll-dt);unit.lamp=Math.max(0,unit.lamp-dt);
  if(unit.hp<=0)return;
  const dx=clamp(input.x,-1,1),dz=clamp(input.z,-1,1),length=Math.max(1,Math.hypot(dx,dz));
  if(input.roll&&unit.roll===0)unit.roll=1.05;
  const speed=unit.roll>.83?10.2:4.45;
  unit.x=clamp(unit.x+dx/length*speed*dt,-arenaSize,arenaSize);
  unit.z=clamp(unit.z+dz/length*speed*dt,-arenaSize,arenaSize);
  if(input.attack&&unit.attack===0){
    unit.attack=.33;
    if(distance(unit,boss)<2.62){
      const dealt=Math.min(boss.hp,boss.recovery>0?31:19);
      boss.hp-=dealt;boss.stamp+=1;score.damage+=dealt;
    }
  }
  if(input.lamp&&unit.lamp===0)unit.lamp=5.5;
}

export function stepFriendMatch(state,commands,dt,coop){
  if(state.result)return;
  state.time+=dt;
  const {boss,heroes}=state;
  const team=coop?heroes:[heroes[0]];
  team.forEach((unit,i)=>{
    const command=commands[i];
    stepHero(unit,command,dt,boss,state.scores[i]);
    if(!coop||unit.hp<=0||!command.gate)return;
    const gate=gateSites.findIndex(site=>Math.hypot(unit.x-site.x,unit.z-site.leverZ)<1.18);
    if(gate<0||state.gates[gate].ready>state.time)return;
    Object.assign(state.gates[gate],{owner:i,activeUntil:state.time+1.05,ready:state.time+2.8});
  });
  for(const [index,unit] of team.entries()){
    if(unit.lamp<=3.9)continue;
    for(const friend of team){
      if(distance(unit,friend)>=2.9)continue;
      if(friend!==unit&&friend.hp<=0)state.scores[index].revives++;
      friend.hp=Math.min(100,friend.hp+dt*(friend.hp>0?21:27));
    }
  }
  if(state.mark&&state.time>state.mark.until)state.mark=null;
  if(!boss.hp){state.result='won';return;}
  if(team.every(unit=>unit.hp<=0)){state.result='lost';return;}
  const phase=boss.hp<maxHp*.32?2:boss.hp<maxHp*.62?1:0;
  if(phase!==boss.phase){boss.phase=phase;boss.intro=1.2;boss.aim=null;}
  boss.intro=Math.max(0,boss.intro-dt);
  if(boss.intro>0)return;
  if(boss.aim){
    const attack=boss.aim;
    attack.left-=dt;
    if(attack.left>0)return;
    if(coop&&attack.kind==='line'){
      const index=gateSites.findIndex((site,i)=>{
        const gate=state.gates[i];
        if(gate.owner<0||gate.owner===attack.chased||gate.activeUntil<state.time)return false;
        const x=site.x-attack.x,z=site.z-attack.z;
        return Math.abs(x*attack.dz-z*attack.dx)<1.1&&x*attack.dx+z*attack.dz>.6;
      });
      if(index>=0){
        const site=gateSites[index],gate=state.gates[index],dealt=Math.min(boss.hp,150);
        state.scores[gate.owner].stops++;state.scores[gate.owner].damage+=dealt;
        boss.hp-=dealt;boss.stamp++;boss.aim=null;boss.recovery=1.82;
        gate.activeUntil=state.time+.32;
        boss.flash={...attack,kind:'circle',x:site.x,z:site.z,radius:1.27,until:state.time+.39};
        return;
      }
    }
    for(const unit of team){
      const offsetX=unit.x-attack.x,offsetZ=unit.z-attack.z;
      const hit=attack.kind==='line'
        ? Math.abs(offsetX*attack.dz-offsetZ*attack.dx)<.85&&offsetX*attack.dx+offsetZ*attack.dz>-.7
        : distance(unit,attack)<attack.radius;
      if(hit&&unit.roll<=.83&&unit.hp>0)unit.hp=Math.max(0,unit.hp-(21+boss.phase*7));
    }
    boss.flash={...attack,until:state.time+.42};
    boss.aim=null;boss.recovery=1.48-boss.phase*.24;
    return;
  }
  if(boss.recovery>0){boss.recovery-=dt;return;}
  const target=team.filter(unit=>unit.hp>0).sort((a,b)=>
    (distance(boss,a)-(a.lamp>3.9?2.1:0))-(distance(boss,b)-(b.lamp>3.9?2.1:0)))[0];
  const chased=team.indexOf(target);
  const dx=target.x-boss.x,dz=target.z-boss.z,gap=Math.hypot(dx,dz)||1;
  boss.heading=Math.atan2(dx,dz);
  if(gap>3.7){boss.x+=dx/gap*dt*(2.8+boss.phase*.28);boss.z+=dz/gap*dt*(2.8+boss.phase*.28);}
  boss.age+=dt;
  if(gap>3.7&&boss.age<1.8)return;
  const line=(boss.turn=(boss.turn??0)+1)%2===1;
  const lead=.98-boss.phase*.07;
  boss.aim={kind:line?'line':'circle',x:line?boss.x:target.x,z:line?boss.z:target.z,
    dx:dx/gap,dz:dz/gap,radius:2.45+boss.phase*.32,delay:lead,left:lead,chased};
  state.scores[chased].lures++;
  boss.age=0;
}

const el=(tag,text)=>{const item=document.createElement(tag);if(text)item.textContent=text;return item;};
const button=(text,fn)=>{const item=el('button',text);item.className='secondary';item.addEventListener('click',fn);return item;};
const neutral=()=>({x:0,z:0,attack:false,roll:false,lamp:false,gate:false});
const finite=value=>typeof value==='number'&&Number.isFinite(value);
const normalizeInput=value=>({x:finite(value?.x)?clamp(value.x,-1,1):0,z:finite(value?.z)?clamp(value.z,-1,1):0,
  attack:value?.attack===true,roll:value?.roll===true,lamp:value?.lamp===true,gate:value?.gate===true});

export function openFriendArena(players,atlas,dossier,subdued){
  const modal=el('dialog');modal.className='friend-arena';
  const top=el('header'),title=el('h2',local('好友頭目場','好友首领场','Private boss arena','フレンドボス闘技場'));
  const close=button(local('返回','返回','Back','戻る'),()=>modal.close());
  const settings=el('section'),mode=el('select'),code=el('input'),status=el('output');
  mode.setAttribute('aria-label',local('房間模式','房间模式','Room mode','部屋モード'));
  status.setAttribute('role','status');
  for(const [value,copy] of [
    ['coop',local('雙人共鬥','双人共斗','Duo co-op','二人協力')],['watch',local('私人觀戰','私人观战','Private spectating','プライベート観戦')],
  ]){const option=el('option',copy);option.value=value;mode.append(option);}
  code.maxLength=37;code.autocomplete='off';code.spellcheck=false;
  code.placeholder=local('貼上邀請碼','粘贴邀请码','Paste invite code','招待コードを入力');code.setAttribute('aria-label',code.placeholder);
  const copy=button(local('複製邀請','复制邀请','Copy invite','招待をコピー'),async()=>{code.select();try{await navigator.clipboard.writeText(code.value);}catch{}});
  const create=button(local('建立房間','创建房间','Create room','部屋を作る'),()=>connect(true));
  const join=button(local('加入房間','加入房间','Join room','部屋に入る'),()=>connect(false));
  settings.append(mode,code,create,join,copy);
  const stage=el('section'),canvas=el('canvas'),bars=el('div'),guide=el('small');
  const controls=el('div'),score=el('ol');
  score.className='friend-contributions';
  score.hidden=true;
  stage.className='friend-stage';stage.hidden=true;controls.className='friend-controls';
  const labels=[local('頭目生命','首领生命','Boss HP','ボスのHP'),local('玩家一生命','玩家一生命','Player 1 HP','プレイヤー1のHP'),
    local('玩家二生命','玩家二生命','Player 2 HP','プレイヤー2のHP')];
  const headings=['◆','Ⅰ','Ⅱ'].map((icon,i)=>{
    const row=el('label',icon),gauge=el('progress');gauge.setAttribute('aria-label',labels[i]);
    row.append(gauge);bars.append(row);return gauge;
  });
  headings[0].max=maxHp;headings[1].max=headings[2].max=100;
  const copyControls=local('拖動畫面移動 · 攻擊、翻滾或點燈','拖动画面移动 · 攻击、翻滚或点灯',
    'Drag the arena to move · Attack, dodge or light a lantern','画面をドラッグして移動・攻撃・回避・点灯');
  stage.append(bars,canvas,guide,controls,score);top.append(title,close);
  modal.append(top,settings,status,stage);document.body.append(modal);modal.showModal();
  let room,view,state,role,kind,peer=false,animation=0,last=0,sendAt=0,heardAt=0,pointer,closed=false,connecting=false,subscribed=false;
  let activeTicket=null,retryAt=0,retryCount=0,resumeAt=0,linking=false;
  let input=neutral(),remote=neutral();
  const keyMap={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',
    KeyJ:'attack',Space:'roll',KeyQ:'lamp',KeyE:'gate'};
  const held=new Set();
  const setSteer=()=>{if(pointer?.active)return;input.x=Number(held.has('right'))-Number(held.has('left'));input.z=Number(held.has('down'))-Number(held.has('up'));};
  const keyDown=event=>{
    if(event.target.closest('input,select,button')||!keyMap[event.code]||!role)return;
    event.preventDefault();held.add(keyMap[event.code]);setSteer();
    if(keyMap[event.code] in input)input[keyMap[event.code]]=true;
  };
  const keyUp=event=>{const key=keyMap[event.code];if(!key)return;held.delete(key);if(key in input)input[key]=false;setSteer();};
  const release=()=>{held.clear();pointer=null;input=neutral();};
  modal.addEventListener('keydown',keyDown);addEventListener('keyup',keyUp);addEventListener('blur',release);
  const send=payload=>{if(subscribed)room.send({type:'broadcast',event:'arena',payload}).catch(()=>{});};
  for(const [action,copyText] of [
    ['attack',local('攻擊','攻击','Attack','攻撃')],['roll',local('翻滾','翻滚','Dodge','回避')],
    ['lamp',local('點燈','点灯','Lantern','灯籠')],
    ['gate',local('落閘','落闸','Gate','門を落とす')],
  ]){
    const control=button(copyText,ev=>{if(ev.detail===0){input[action]=true;setTimeout(()=>input[action]=false,180);}});
    control.dataset.friendAction=action;
    control.addEventListener('pointerdown',ev=>{control.setPointerCapture(ev.pointerId);input[action]=true;});
    for(const name of ['pointerup','pointercancel','lostpointercapture'])
      control.addEventListener(name,()=>{setTimeout(()=>input[action]=false,100);});
    controls.append(control);
  }
  canvas.addEventListener('pointerdown',event=>{
    if(kind==='watch'&&role==='guest'){
      const p=view.onFloor(event);
      if(p)send({kind:'mark',x:p.x,z:p.z});
      return;
    }
    if(pointer)return;
    canvas.setPointerCapture(event.pointerId);pointer={id:event.pointerId,x:event.clientX,y:event.clientY,active:true};
  });
  canvas.addEventListener('pointermove',event=>{
    if(pointer?.id!==event.pointerId)return;
    input.x=clamp((event.clientX-pointer.x)/45,-1,1);input.z=clamp((event.clientY-pointer.y)/45,-1,1);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])
    canvas.addEventListener(name,event=>{if(pointer?.id===event.pointerId){pointer=null;setSteer();}});
  const onPacket=({payload})=>{
    if(!payload||typeof payload!=='object'||!view)return;
    if(role==='host'){
      if(payload.kind==='hello'||payload.kind==='input'&&kind==='coop'){
        const now=performance.now();
        if(peer&&now-heardAt>3500)resumeAt=now+3000;
        peer=true;heardAt=now;
        if(payload.kind==='input')remote=normalizeInput(payload.input);
        else send({kind:'world',state});
      }
      if(payload.kind==='mark'&&kind==='watch'&&finite(payload.x)&&finite(payload.z)&&Math.abs(payload.x)<=6&&Math.abs(payload.z)<=6)
        state.mark={x:payload.x,z:payload.z,until:state.time+3.2};
    }else if(payload.kind==='world'){
      const sample=payload.state;
      if(!finite(sample?.time)||!finite(sample?.boss?.hp)||sample.heroes?.length!==2||
        !sample.heroes.every(unit=>finite(unit.x)&&finite(unit.z)&&finite(unit.hp))||
        !Array.isArray(sample.gates)||!Array.isArray(sample.scores))return;
      state=sample;heardAt=performance.now();
    }
  };
  const draw=now=>{
    if(!view)return;
    if(activeTicket&&!room&&!linking&&navigator.onLine&&now>=retryAt)attach(activeTicket);
    const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
    const connected=now-heardAt<=3500;
    if(role==='host'&&subscribed&&(kind==='watch'||peer&&connected&&now>=resumeAt))
      stepFriendMatch(state,[input,remote],dt,kind==='coop');
    if(now-sendAt>92){
      sendAt=now;
      if(role==='host')send({kind:'world',state:{...state,resuming:kind==='coop'?Math.max(0,Math.ceil((resumeAt-now)/1000)):0}});
      else if(kind==='coop')send({kind:'input',input});
      else if(!connected)send({kind:'hello'});
      headings[0].value=state.boss.hp;headings[1].value=state.heroes[0].hp;headings[2].value=state.heroes[1].hp;
      stage.toggleAttribute('data-safe-mark',!!state.mark);
      const ending=kind==='coop'&&!!state.result;
      if(ending===score.hidden){
        score.hidden=!ending;
        score.replaceChildren(...(ending?state.scores.map(stats=>el('li',local(
          `引敵 ${stats.lures} · 救援 ${stats.revives} · 斷招 ${stats.stops} · 傷害 ${stats.damage}`,
          `引敌 ${stats.lures} · 救援 ${stats.revives} · 断招 ${stats.stops} · 伤害 ${stats.damage}`,
          `Lures ${stats.lures} · Revives ${stats.revives} · Stops ${stats.stops} · Damage ${stats.damage}`,
          `誘導 ${stats.lures} · 救援 ${stats.revives} · 迎撃 ${stats.stops} · ダメージ ${stats.damage}`))):[]));
      }
      const seconds=role==='host'?Math.max(0,Math.ceil((resumeAt-now)/1000)):state.resuming;
      const pausedCopy=seconds>0?local('連線已恢復 · '+seconds,'连接已恢复 · '+seconds,
        'Reconnected · '+seconds,'再接続しました · '+seconds):null;
      status.textContent=colorCopy()[state.result]??(!subscribed?local('連線中斷 · 正在重試','连接中断 · 正在重试',
        'Connection interrupted · Retrying','接続が切れました・再接続中'):pausedCopy??
        (kind==='coop'&&(!peer||!connected)&&role==='host'||role==='guest'&&!connected?colorCopy().wait:t(dossier.spec.name)));
    }
    view.render(state,role==='guest'?1:0,kind==='coop',dt);
    animation=requestAnimationFrame(draw);
  };
  const stop=()=>{
    cancelAnimationFrame(animation);
    activeTicket=null;retryAt=retryCount=resumeAt=0;
    subscribed=false;
    if(room)players.client.removeChannel(room).catch(()=>{});
    room=null;view?.dispose();view=null;stage.hidden=true;
  };
  async function attach(ticket){
    if(linking||room||ticket!==activeTicket||closed)return;
    linking=true;
    try{
      if(players.accessToken&&players.client.realtime)await players.client.realtime.setAuth(players.accessToken);
      if(closed||ticket!==activeTicket)return;
      const channel=players.client.channel('meow:'+ticket,{config:{private:true,broadcast:{self:false}}});
      room=channel;
      channel.on('broadcast',{event:'arena'},onPacket).subscribe(result=>{
        if(closed||channel!==room)return;
        if(result==='SUBSCRIBED'){
          subscribed=true;retryCount=0;if(role==='guest')send({kind:'hello'});
          return;
        }
        if(!['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(result))return;
        subscribed=false;linking=true;
        room=null;
        retryAt=performance.now()+Math.min(10000,1500*++retryCount);
        players.client.removeChannel(channel).catch(()=>{}).finally(()=>{linking=false;});
      });
    }catch{
      retryAt=performance.now()+Math.min(10000,1500*++retryCount);
    }finally{linking=false;}
  }
  async function connect(make){
    if(connecting)return;
    if(!players.user||!navigator.onLine){status.textContent=colorCopy().signIn;return;}
    const value=code.value.trim().toLowerCase();
    const requestMode=make?mode.value:value.startsWith('mw-')?'watch':value.startsWith('mc-')?'coop':null;
    const ticket=make?crypto.randomUUID().replaceAll('-',''):value.slice(3);
    if(!requestMode||!/^[a-f0-9]{32}$/u.test(ticket)){status.textContent=colorCopy().error;return;}
    if(!make&&activeTicket===ticket&&view){
      retryAt=0;
      if(room&&subscribed)send({kind:'hello'});
      else if(!room)attach(ticket);
      return;
    }
    stop();connecting=true;create.disabled=join.disabled=true;
    try{
      const {data,error}=await players.client.rpc('meow_arena_ticket',{p_ticket:ticket,p_mode:requestMode,p_create:make})
        .abortSignal(AbortSignal.timeout(10000));
      if(closed)return;
      if(error||!['host','guest'].includes(data))throw Error('Not invited');
      role=data;kind=requestMode;state=initialFriendMatch();peer=false;last=0;sendAt=0;heardAt=0;remote=neutral();input=neutral();
      mode.value=kind;code.value=(kind==='watch'?'MW-':'MC-')+ticket;
      stage.hidden=false;controls.hidden=kind==='watch'&&role==='guest';headings[2].parentElement.hidden=kind==='watch';
      controls.querySelector('[data-friend-action=gate]').hidden=kind!=='coop';
      controls.classList.toggle('duo',kind==='coop');
      guide.textContent=controls.hidden?local('點地面為朋友標出安全位置。','点击地面为好友标出安全位置。',
        'Tap the floor to mark a safe route for your friend.','床をタップして安全な場所を示す。'):copyControls+(kind==='coop'?' · '+colorCopy().brace:'');
      view=new FriendArenaView(canvas,atlas,dossier,subdued,kind==='coop'?gateSites:[]);
      activeTicket=ticket;
      await attach(ticket);
      if(closed)return;
      if(!subscribed)status.textContent=local('連線中…','连接中…','Connecting…','接続中…');
      canvas.tabIndex=0;canvas.focus({preventScroll:true});
      animation=requestAnimationFrame(draw);
    }catch{stop();status.textContent=colorCopy().error;}
    finally{connecting=false;create.disabled=join.disabled=false;}
  }
  modal.addEventListener('close',()=>{closed=true;stop();removeEventListener('keyup',keyUp);removeEventListener('blur',release);modal.remove();},{once:true});
}
