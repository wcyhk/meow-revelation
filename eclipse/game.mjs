import './page-locale.mjs';
import {expeditionOptions,installCoverNavigation,installReturnPause,menuPanels,navLabel,settingsGroups} from './interface-navigation.mjs';
import {glossaryPanel} from './glossary-panel.mjs';
import {guidedPractice} from './guided-practice.mjs';
import {practiceEntry} from './practice-link.mjs';
import {format, language, t as textForLocale} from './locale.mjs';
import {bossMoveName,bossMoveNameMap} from './boss-vfx.mjs';
import {bossMoveNames,monsterBattle,monsterCatalogue} from './monster-bestiary.mjs?v=boss-foundry-1';
import {EncounterPlan} from './encounter-plan.mjs';
import {BossTargeting,bossTargetHeading,isHostileBoss} from './boss-targeting.mjs';
import {FieldLantern,lampRadius,noticeFoe} from './field-lantern.mjs';
import {FieldFormation} from './field-formation.mjs';
import {BattleTechniques,bodyPart,damagedBossPattern} from './battle-techniques.mjs';
import {AdvancedCombat,ledgeLift} from './advanced-combat.mjs';
import {cancelRecovery,readyRecovery} from './recovery-dodge.mjs';
import {chaseMomentum,handlingMove,movementWhileAiming,paintReprisal,phaseMarks,prepareReprisal,reclaimHealth,recoilOil,setImpactChain} from './weapon-handling.mjs';
import {armorSeam,clearRelicReservation,openingRelics,readRelicReservation,relicTechnique,relicTip,reservationButton,shoulderedForm,skinTechnique} from './relic-tactics.mjs';
import {RelicSkillDraw,alternateRelic,relicVariantAssets,relicVariantName} from './relic-variants.mjs';
import {CombatAssist} from './combat-assist.mjs';
import {expeditionAdvice,passiveControls,skipSchool} from './expedition-advice.mjs';
import {chooseEncounterPattern,disarmEncounter,encounterPrompt,interceptBossFall,mirrorEncounter,movingPlate,plateDamage,
  prepareEncounterSeals,resolveEncounterElement,separateFlame,stepDeathRite,stepEncounterClimb,useEncounterPrompt} from './boss-encounter-choices.mjs';
import {bossDossier,bossDossiers,drillEncounter} from './boss-dossiers.mjs?v=twin-rig-2';
import {practiceLoadout} from './catalogue.mjs?v=expedition-complete-1';
import {PracticeLoadouts} from './practice-loadouts.mjs';
import {ComboDrill,WeaponMastery} from './weapon-mastery.mjs';
import {conversionChapter,conversionCopy,conversionPanel,convertBlessings} from './blessing-conversion.mjs';
import {WeaponViewer} from './weapon-viewer.mjs?v=expedition-complete-1';
import {damageHud,damageReport,PracticeDamage} from './practice-damage.mjs?v=dojo-1';
import {completedMedals,medalCopy,medalLimit,medalReport} from './practice-medals.mjs';
import {Scenery} from './scenery.mjs?v=forest-foundry-1';
import {HudAccessibility} from './hud-accessibility.mjs';
import {ComfortSettings} from './comfort-settings.mjs';
import {DamageReadout} from './damage-readout.mjs';
import {soundObscured} from './field-acoustics.mjs';
import {selectedSlot,slotOptions,slotStores} from './local-expedition-slots.mjs';
import {CommunityVenture} from './community-venture.mjs';
import {CloudJourney} from './cloud-journey.mjs';
import {BestRoute,MirrorMemory,isRelayBreak,mirrorName,relayHandOff,relayPicker,relayTitle} from './journey-modes.mjs';
import {BattleReadability,FrameNotebook} from './battle-readability.mjs';
import {ExpeditionSummary,WeeklyRelicRules,expeditionScoreCard,weeklyPicker} from './expedition-extras.mjs';
import {ExpeditionKit,expeditionKitPicker} from './expedition-kit.mjs';
import {ExpeditionWorkshop,nearAttackScale,SchoolOrder,SummonFocus} from './expedition-workshop.mjs';
import {OnlinePlayer} from './online-player.mjs';
import {PlayerUI} from './player-ui.mjs';
import {ActiveRunClock} from './challenge-records.mjs';
import {challengeArenaSeed,challengeEntry,decodeChallenge,newChallengeSeed} from './challenge-code.mjs';
import {HighlightRecorder,highlightButton} from './highlight-replay.mjs?v=forest-foundry-1';
import {FusionTracker} from './fusion-tracker.mjs';
import {slowMotionRate} from './battle-closeup.mjs';
import {traffic} from './traffic.mjs';
import {InterfaceMotion} from './interface-motion.mjs?v=lantern-ui-1';
import {StoryDepth} from './story-depth.mjs?v=afterglow-1';
import {epilogueLines,expeditionDialogue,StoryExpedition} from './story-expedition.mjs';
import {ForestCampaign} from './forest-campaign.mjs';
import {ExpeditionSharing} from './expedition-sharing.mjs';
import {videoGuide} from './boss-video-guide.mjs';
import {bossPolishPoll} from './boss-polish-poll.mjs';
import {WorldExpedition} from './world-expedition.mjs';
import {ZoneRules} from './zone-rules.mjs';
import {titleFlare} from './title-flare.mjs?v=golden-veil-1';
import {heroFrames} from './actor-art.mjs?v=ascendant-1';
import {Audio} from './audio.mjs?v=forest-foundry-1';
import {Input} from './input.mjs?v=forest-foundry-1';
import {Soundtrack} from './soundtrack.mjs?v=forest-foundry-1';
import {installUiAudio} from './ui-audio.mjs';
import {arms} from './armory.mjs?v=emberlight-1';
import {ending,storyPrimer} from './campaign.mjs?v=story-repair-1';
import {enemySpec, patterns, stages} from './expedition.mjs?v=expedition-complete-1';
import {blessingHealing, blessingRankCap, blessings, buildStats, projectBlessing, relicBlessingCast, relicBlessingHit, schoolProgress, schools} from './blessings.mjs?v=journey-handoff-1';
import {advanceThreats, telegraph, withinThreat} from './threats.mjs?v=journey-handoff-1';
import {basicReach, dischargeFusion, finishLinkedRush, invokeArm, invokeLinkedArm, reflectHit, rushHit, skillFootprint, strikeTravel, strikeWith, targetCenter} from './combat.mjs?v=journey-handoff-1';
import {RoomObjective,fieldNotes} from './objectives.mjs?v=expedition-beats-1';
import {flushSchools,invokeSchool} from './schools.mjs?v=expedition-complete-1';
import {BossArena} from './boss-arena.mjs?v=execution-guards-1';
import {canUseFeint,feintAttacks,feintFinish,feintLead} from './boss-feint.mjs';
import {BossReversal,bossDamageScale} from './boss-reversal.mjs?v=expedition-complete-1';
import {drawBossEncounter} from './arena-draw.mjs?v=shifting-2';
import {bossArenas} from './arena-layouts.mjs?v=bestiary-1';
import {bossWeaknesses} from './boss-weaknesses.mjs?v=counter-1';
import {advanceReaction, blendPose, enemyPose, heroAction, heroPose, reactionPose, reactionTime, recoil} from './combat-motion.mjs?v=journey-expansion-1';
import {relicPerformances} from './relic-performances.mjs?v=forged-arsenal-1';
import {dailyTrial,dailyLabels,dailyBest,dailyTime,recordDailyBest,makeDailyShare} from './daily-trial.mjs';
import {comboMove, comboTiming, linkWindow, skillLinks} from './weapon-combos.mjs?v=weapon-audit-1';
import {linkResonances, resonanceMarks, resonancePreview, resonanceText} from './link-blessings.mjs?v=resonance-1';
import {fusionChoices, pickFusion} from './link-fusions.mjs?v=nightfall-1';
import {ultimateProgress, ultimateRank} from './ultimate-recipes.mjs?v=nightfall-1';
import {clearUltimates, launchUltimate, updateUltimates} from './ultimate-combat.mjs?v=afterglow-1';
import {afflictions,difficulties,eliteOmen,modeStage,waveBeats} from './nightfall.mjs?v=expedition-beats-1';
import {giftCast,giftFinisher,giftHurt,giftKill,giftRoll,seals} from './relic-gifts.mjs?v=ledger-1';
import {inExitThreshold,isTwinFloor,roomBounds,routeLayout,twinSpec} from './lantern-route.mjs?v=twin-rig-2';
import {actorMotion} from './actor-kinetics.mjs?v=forgelight-4';
import {floorGold,formatTime,milestones,moonlessLantern,moonlessTitle,practiceReward,training} from './progression.mjs?v=journey-expansion-1';
import {branchPicker,recordsPanel,setFracture,trainingPanel} from './progression-ui.mjs?v=story-repair-1';
import {BranchCombat} from './branch-combat.mjs?v=story-repair-1';
import {chapterInterlude,openingPayoff} from './dialogue-scenes.mjs?v=journey-1';
import {dialoguePanel} from './dialogue.mjs?v=story-repair-1';
import {endingFor} from './endings.mjs?v=story-repair-1';
import {RelicHunt,relicHunterSpec} from './relic-hunt.mjs?v=journey-expansion-1';
import {relicCounter,updateRelicCompanions} from './relic-cast.mjs?v=skill-choreography-1';
import {blessingComparison,blessingIcon,blessingLedger,paintBlessingHud,weaponCatalogue,weaponPicker} from './relic-interface.mjs?v=boss-borrow-1';
import {activeAwakening,awakeningMoveFootprint,castAwakeningMove,clearAwakenings,hunterFormReady,startBossForm,syncAwakening,updateAwakenings,updateTurnedEnemy} from './relic-awakenings.mjs?v=forged-arsenal-1';
import {downingBlow,downingBlowText} from './downing-recap.mjs';
import {dodgeCopy,rehearsalEscape} from './dodge-rehearsal.mjs';
import {moonSlashDuration,moonSlashPattern,queueMoonSlash} from './warden-moon-slash.mjs';
import {moonPincerPreview} from './warden-moon-assist.mjs';
import {RewardedRevive} from './rewarded-revive.mjs';
import {chapterBreak,chapterStage,isCheckpoint} from './journey-checkpoints.mjs?v=journey-handoff-1';
import {offerRouteBlessing,offerRouteFork,restoreRouteBranches,routePathLabel,routeReward,stageForRoute} from './campaign-routes.mjs';
import {PursuitLamp} from './pursuit-lamp.mjs';
import {evidenceJournal} from './story-evidence.mjs';
import {blessingDetails,blessingSummary,briefingLines,colorExplanation,effectDetails,local,mechanismHint,mechanismProgress,
  weaponDetailRows,weaponSummary,weaponTheme,weaponThemeInk} from './journey-copy.mjs';
import {dismissWardenReinforcements,isWardenSummoner,resolveWardenSummon,rewardWardenReinforcement,
  wardenBoon,wardenReinforcementSpecs,wardenSummonPattern,wardenSummonReady} from './warden-reinforcements.mjs';
import {beginBossTransform,idleInput,isBossTransforming,lockHeroDuringTransform,verticalMoveScale} from './boss-transform.mjs';

const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
const twinArrivalDelay=.42;
const clamp = (x, low, high) => Math.max(low,Math.min(x,high));
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const overlapsObstacle=(point,obstacle,margin)=>{
  const reach=obstacle.radius+margin;
  const dx=point.x-obstacle.x,dz=point.z-obstacle.z;
  return Math.abs(dx)<reach&&Math.abs(dz)<reach&&Math.hypot(dx,dz)<reach;
};
const setHidden=(element,hidden)=>{
  if(element.hidden!==hidden)element.hidden=hidden;
};
const blend = (speed,dt) => 1-Math.exp(-speed*dt);
const fixed = value => Math.max(0, Math.ceil(value));
const random = (low,high) => low + Math.random() * (high-low);
const actionIds = ['dodge','spell'];
const skillButtonLabel=local('技能','技能','Skill','スキル');
const linkButtonLabel=local('接技','接技','Follow-up','連携技');
const weaponById=new Map(arms.map(weapon=>[weapon.id,weapon]));
const blessingById=new Map([...blessings,...arms.flatMap(weapon=>weapon.blessing?[weapon.blessing]:[])]
  .map(blessing=>[blessing.id,blessing]));
const afterPaint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const rewardMusicStates=new Set(['blessing','twin-reward','twin-inventory','twin-swap','pursuit-reward','route-choice','transition','world-interlude']);
const pauseMusicStates=new Set(['pause','journal','run-blessings']);
const testTraining=Object.fromEntries(training.map(({id,costs})=>[id,costs.length]));

function phaseBanner(spec,phase,terrain,aftershock){
  const form=phase===2?'最後攻勢':spec.form;
  const title=aftershock?'場地再變':terrain?.title;
  return [spec.name,form+(title?' · '+title:''),terrain?.hint??spec.signature];
}

function testBlessings(){
  const book=[...blessings,...arms.flatMap(weapon=>weapon.blessing?[weapon.blessing]:[])];
  return book.flatMap(blessing=>Array(blessingRankCap(blessing)).fill(blessing));
}

function shuffle(list) {
  const mixed = [...list];
  for (let i = mixed.length-1; i > 0; i--) {
    const index = Math.floor(Math.random()*(i+1));
    [mixed[i],mixed[index]] = [mixed[index],mixed[i]];
  }
  return mixed;
}

function makeHero() {
  return {
    x:0,z:7.7,hp:100,maxHp:100,face:1,dx:0,dz:-1,vx:0,vz:0,move:0,
    invulnerable:0,flash:0,atk:0,atkTotal:1,attackAge:1,slash:null,combo:0,comboLeft:0,
    rolling:0,rollCool:0,rollX:0,rollZ:-1,rollDuration:.30,rollSpeed:13.6,spellCool:0,
    ward:0,surge:0,rush:null,snared:0,reaction:null,motion:null,
    link:null,linkFlash:0,linkWard:false,rushLink:null,linkGuard:null,linkFusion:null,
  };
}

function makeButton(label, callback, style='secondary') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = style;
  button.textContent = textForLocale(label);
  button.addEventListener('click',callback);
  return button;
}

export class Game {
  constructor(view, audio) {
    this.view = view;
    this.audio = audio;
    this.rewardedRevive=new RewardedRevive(document.querySelector('meta[name="meow-adsense-client"]')?.content??'');
    this.state = 'cover';
    this.players=new OnlinePlayer();
    this.community=new CommunityVenture(this.players);
    this.playerUI=new PlayerUI(this,this.players);
    this.runClock=new ActiveRunClock();
    const journeyStorage={
      getItem:key=>localStorage.getItem(key),
      setItem:(key,value)=>localStorage.setItem(key,value),
    };
    this.journeyStorage=journeyStorage;
    this.useSlot(selectedSlot(journeyStorage));
    this.cloudJourney=new CloudJourney(this.players,journeyStorage);
    let cloudToken=null;
    this.players.addEventListener('change',()=>{
      if(this.state==='cover')this.updateCheckpointMenu();
      const token=this.players.accessToken;
      if(token!==cloudToken){cloudToken=token;if(token)this.cloudJourney.sync();}
    });
    this.difficulty=difficulties.vigil;
    this.branchCombat=new BranchCombat(view);
    this.weaponViewer=new WeaponViewer(view,(preview,weapon,kind)=>makeWeaponPractice(preview,weapon,kind,this.audio));
    this.practiceDraft={boss:bossDossiers[0],weapon:arms[0],ranks:new Map(),phase:0,seed:null};
    const practiceStorage={getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)};
    this.practiceLoadouts=new PracticeLoadouts(practiceStorage);
    this.weaponMastery=new WeaponMastery(practiceStorage);
    this.weaponViewer.masteryCaption=id=>this.weaponMastery.caption(id);
    this.practiceRun=null;
    this.testMode=false;
    this.testRun=false;
    this.titleTaps=[];
    this.arenaSeed=Math.floor(Math.random()*0x100000000);
    this.level = 0;
    this.wave = 0;
    this.enemies = [];
    this.fallen = [];
    this.hazards = [];
    this.pickups = [];
    this.relics = [];
    this.journal = [];
    this.storyChoices = Object.create(null);
    this.rituals = [];
    this.ultimateFields = [];
    this.relicWalls=[];
    this.discovery = null;
    this.elapsed = 0;
    this.t = 0;
    this.hitstop = 0;
    this.hitstopCooldown = 0;
    this.hitstopTier = 0;
    this._uiCache = Object.create(null);
    this.announceLeft = 0;
    this.damageFlash = 0;
    this.startDelay = Infinity;
    this.clearDelay = 0;
    this.kills = 0;
    this.buffered = {dodge:0,spell:0,strike:0,dodgeDirection:null,spellAim:null};
    this.previousTime = performance.now();
    this.storyDepth=new StoryDepth(view.canvas);
    this.storyExpedition=new StoryExpedition(this,{getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)});
    this.campaign=new ForestCampaign(this);
    this.expeditionSharing=new ExpeditionSharing(this,arms,bossDossiers);
    this.worldExpedition=new WorldExpedition(this,{getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)});
    this.worldExpedition.exploration.mountHud();
    this.zoneRules=new ZoneRules(this);
    this.syncEffects=()=>view.canvas.parentElement.classList.toggle('subdued-effects',view.feedback.subdued);
    this.syncEffects();
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',this.syncEffects);
    this.ui = Object.fromEntries(['cover','cover-title','cover-mute','test-mode-status','hud','modal','begin','pause','mute','objective','boss-hud','boss-fill','hp-fill','hp-number',
      'relic-icons','route-name','route-floor','route-dots','boss-name','damage-vignette','announce','announce-kicker','announce-title','announce-line',
      'mission-status','mission-title','mission-text','mission-track','mission-fill','mission-pins','school-toast','boss-arena-hint','boss-weakness','skill-link',
      'boss-primary','boss-echo','boss-echo-name','boss-echo-fill','run-kills','run-time','run-gold','entry-gold','training','records','bestiary','time-fracture',
      'modal-kicker','modal-title','modal-copy','modal-mark','modal-content','modal-actions','journal','inspect','equipped','field-support','spell-cooldown','weekly-charge','practice-edit','attack-status',...actionIds].map(id=>[id,$(id)]));
    this.meter = this.ui['hp-fill'].parentElement;
    this.spellCaption=this.ui.spell.querySelector('em');
    this.hudAccessibility=new HudAccessibility(this.ui.hud,{onChange:settings=>this.view.setHudAccessibility(settings)});
    this.schoolOrder=new SchoolOrder();
    this.summonFocus=new SummonFocus(this);
    this.input = new Input(view.canvas,action=>{
      if(this.weaponViewer.open)return;
      if(action==='journal')this.showJournal();
      else if(action==='target')this.bossTargeting?.cycle();
      else if(action==='pause'&&!this.ui.cover.hidden&&!this.ui.modal.hidden&&
        ['armory','training','settings','checkpoint-menu','records','practice-loadout','chapter-memory','account','leaderboard'].includes(this.state))this.showCover();
      else if(action==='pause'||this.state==='pause'||this.state==='journal'||this.state==='run-blessings')this.togglePause();
    },()=>this.state==='play'&&!this.weaponViewer.open);
    this.bossTargeting=new BossTargeting(this,this.ui.hud);
    this.fieldLantern=new FieldLantern(this);
    this.battleTechniques=new BattleTechniques(this.ui.hud);
    this.advancedCombat=new AdvancedCombat(this);
    this.combatAssist=new CombatAssist(this);
    this.fieldFormation=new FieldFormation(this);
    this.fusionTracker=new FusionTracker();
    this.highlights=new HighlightRecorder();
    this.bestRoute=new BestRoute(this,journeyStorage);
    this.battleReadability=new BattleReadability(this);
    this.frameNotebook=new FrameNotebook();
    this.damageReadout=new DamageReadout(this.ui.hud);
    const shared=new URL(location.href).searchParams.has('challenge')?decodeChallenge(location.href,arms):null;
    this.ui.begin.addEventListener('click',()=>{
      if(!shared||this.testMode){this.prepare();return;}
      this.difficulty=difficulties[shared.difficulty];
      this.prepare(false,shared);
    });
    $('journey-checkpoint').addEventListener('click',()=>this.openCheckpoints());
    window.addEventListener('storage',event=>{
      if(this.state!=='cover'||event.storageArea!==localStorage)return;
      if(event.key===this.progress.key){
        this.progress.refresh();
        this.updateEntryBalance();
      }else if(event.key===this.checkpoints.key||event.key===this.weeklyCheckpoints.key)this.updateCheckpointMenu();
    });
    window.addEventListener('pageshow',event=>{
      if(!event.persisted||this.state!=='cover')return;
      this.progress.refresh();
      this.updateEntryBalance();
    });
    const reminiscence=$('story-reminiscence');
    reminiscence.textContent=local('章節追憶','章节追忆','Memories','回想');
    reminiscence.addEventListener('click',()=>this.storyExpedition.archive());
    this.flashTitle=titleFlare($('title-flare'));
    this.ui['cover-title'].addEventListener('click',event=>this.tapTitle(event.timeStamp));
    this.ui.training.addEventListener('click',()=>this.openTraining());
    this.ui.records.addEventListener('click',()=>this.openRecords());
    installCoverNavigation(()=>this.openSettings());
    $('player-account').addEventListener('click',()=>this.playerUI.openAccount());
    $('leaderboard').addEventListener('click',()=>this.playerUI.openLeaderboard());
    this.ui.bestiary.addEventListener('click',()=>this.openPracticeLoadout());
    this.ui['practice-edit'].addEventListener('click',()=>this.openPracticeLoadout());
    this.paintDamage=damageHud($('practice-damage'));
    this.updateEntryBalance();
    this.ui.pause.addEventListener('click',()=>this.togglePause());
    this.soundtrack=audio.soundtrack=new Soundtrack(audio);
    this.uiAudio=installUiAudio(audio);
    audio.installUnlock(window);
    this.comfort=new ComfortSettings(settings=>{
      this.view.comfort=settings;
      this.view.renderer.toneMappingExposure=settings.outdoor?1.54:1.14;
      audio.configureMix(settings);
      this.backdropDirty=true;
    });
    this.cornerShot=document.createElement('div');
    this.cornerShot.className='combat-corner-shot';
    this.cornerShot.hidden=true;
    this.cornerShot.setAttribute('aria-hidden','true');
    this.cornerShot.append(document.createElement('img'));
    this.ui.hud.append(this.cornerShot);
    const toggleMute=()=>{
      const muted=audio.toggle();
      this.ui.mute.setAttribute('aria-pressed',String(muted));
      this.ui['cover-mute']?.setAttribute('aria-pressed',String(muted));
    };
    this.ui.mute.addEventListener('click',toggleMute);
    this.ui['cover-mute']?.addEventListener('click',toggleMute);
    this.ui.inspect.addEventListener('click',()=>this.interact());
    this.ui.journal.addEventListener('click',()=>this.showJournal());
    this.ui['relic-icons'].addEventListener('click',()=>this.showRunBlessings());
    addEventListener('resize',()=>{
      this.view.resize();
      this.backdropDirty=true;
    });
    this.view.canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();
      this.graphicsInterrupted=true;
      this.input.reset();
      if(this.state==='play')this.togglePause();
    });
    this.view.canvas.addEventListener('webglcontextrestored',()=>{
      this.graphicsInterrupted=false;
      this.view.resize();
      this.backdropDirty=true;
      if(this.state==='pause')this.ui['modal-kicker'].textContent=local(
        '畫面已重建 · 可以繼續','画面已重建 · 可以继续','Graphics restored · Ready to resume','画面を復旧しました・再開できます');
    });
    installReturnPause(this);
    this.loop = this.loop.bind(this);
    this.interfaceMotion=new InterfaceMotion({subdued:()=>this.view.feedback.subdued});
  }

  tapTitle(now) {
    if(this.state!=='cover')return;
    this.titleTaps=this.titleTaps.filter(tap=>now-tap<=900);
    this.titleTaps.push(now);
    if(this.titleTaps.length!==3)return;
    this.titleTaps.length=0;
    this.testMode=!this.testMode;
    this.ui.cover.toggleAttribute('data-ascendant',this.testMode);
    this.flashTitle(this.view.feedback.subdued);
    this.ui['cover-title'].setAttribute('aria-pressed',String(this.testMode));
    const status=this.ui['test-mode-status'];
    status.textContent=textForLocale(this.testMode?'無敵測試模式 · 已開啟':'無敵測試模式 · 已關閉');
    status.hidden=false;
    clearTimeout(this.testStatusTimer);
    if(!this.testMode)this.testStatusTimer=setTimeout(()=>{status.hidden=true;},2100);
    this.updateCheckpointMenu();
  }

  updateEntryBalance() {
    this.ui['entry-gold'].textContent=format('金幣 《0》',this.progress.data.gold.toLocaleString(language));
    this.updateCheckpointMenu();
  }

  updateCheckpointMenu(){
    this.checkpoints.refresh();
    this.weeklyCheckpoints.refresh();
    $('journey-checkpoint').hidden=this.testMode||!(this.checkpoints.data.latest||this.checkpoints.recovery()||this.weeklyCheckpoints.data.latest
      ||this.profileSlot==='main'&&(this.cloudJourney.uid||this.cloudJourney.latest()));
    const status=$('storage-status');
    const notice=this.storageNotice();
    if(status){
      status.hidden=!notice;
      if(status.textContent!==notice)status.textContent=notice;
    }
  }

  storageNotice(){
    if(![this.progress,this.checkpoints,this.weeklyCheckpoints].some(store=>store?.storagePending))return '';
    return local('暫時未能寫入本機存檔。新進度留喺呢個分頁，請保持開啟。',
      '暂时无法写入本地存档。新进度保留在当前标签页，请保持打开。',
      'Local saves are unavailable. Keep this tab open to retain your latest progress.',
      'ローカルセーブに書き込めません。進行状況を保つため、このタブを開いたままにしてください。');
  }

  openCheckpoints(){
    if(this.state!=='cover')return;
    this.checkpoints.refresh();
    const {latest,chapterTwo}=this.checkpoints.data;
    const recovery=this.checkpoints.recovery();
    this.weeklyCheckpoints.refresh();
    const weekly=this.weeklyCheckpoints.data.latest;
    if(!latest&&!weekly&&!recovery&&!(this.profileSlot==='main'&&(this.cloudJourney.uid||this.cloudJourney.latest())))return;
    const buttons=[];
    if(latest)buttons.push(makeButton(local(`由第 ${latest.floor+1} 層續玩`,`从第 ${latest.floor+1} 层继续`,
      `Continue at floor ${latest.floor+1}`,`${latest.floor+1}階から再開`),()=>this.resumeJourney(latest,false),'primary'));
    if(weekly)buttons.push(makeButton(local(`每週規則 · 由第 ${weekly.floor+1} 層續玩`,`每周规则 · 从第 ${weekly.floor+1} 层继续`,
      `Weekly rules · Continue at floor ${weekly.floor+1}`,`週替わりルール · ${weekly.floor+1}階から再開`),()=>this.resumeJourney(weekly,false)));
    if(chapterTwo)buttons.push(makeButton(local('第二章試煉 · 第 51–100 層','第二章试炼 · 第 51–100 层',
      'Chapter II Trial · Floors 51–100','第2章の試練 · 51〜100階'),()=>this.resumeJourney(chapterTwo,true)));
    buttons.push(makeButton('返回入口',()=>this.showCover()));
    this.state='checkpoint-menu';
    const content=this.profileSlot==='main'?
      this.cloudJourney.panel(latest,id=>textForLocale(weaponById.get(id)?.name??id),save=>this.resumeJourney(save,false)):document.createElement('div');
    if(recovery){
      const fallback=document.createElement('details');
      const label=document.createElement('summary');
      label.textContent=local('更新前嘅備份','更新前的备份','Pre-update backup','更新前のバックアップ');
      fallback.append(label,makeButton(local('由備份第 '+(recovery.floor+1)+' 層開始',
        '从备份第 '+(recovery.floor+1)+' 层开始','Play backup from floor '+(recovery.floor+1),
        'バックアップの'+(recovery.floor+1)+'階から再開'),()=>this.resumeJourney(recovery,false)));
      content.append(fallback);
    }
    const recap=this.campaign?.recap(latest??weekly);
    if(recap)content.prepend(recap);
    this.openModal({kind:'checkpoint-menu',mark:'◇',
      kicker:difficulties[(latest??weekly)?.difficulty]?.name??'',
      title:local('旅程存檔','旅程存档','Journey checkpoints','旅の記録'),
      content,
      copy:local('續玩會保留當時嘅神器、祝福同劇情選擇。續玩同第二章試煉各自獨立於排行榜及金幣獎勵。',
        '续玩会保留当时的神器、祝福和剧情选择。续玩和第二章试炼独立于排行榜与金币奖励。',
        'Continue with your saved relic, blessings, and story choices. Checkpoint runs and the chapter trial are separate from rankings and gold rewards.',
        '神器・祝福・物語の選択を引き継ぎます。再開と第2章の試練はランキング・コイン報酬の対象外です。'),buttons});
  }

  async resumeJourney(saved,reprise){
    if(this.state!=='checkpoint-menu')return;
    const weapon=weaponById.get(saved.weapon);
    if(!weapon||saved.relics.some(id=>!blessingById.has(id)))return;
    this.difficulty=difficulties[saved.difficulty];
    this.audio.start().catch(()=>{});
    this.showRoomTransition(saved.floor);
    await afterPaint();
    if(this.state==='transition'&&this.ui.modal.dataset.kind==='transition')return this.start(weapon,saved,reprise);
  }

  saveJourney(){
    if(this.testRun||this.practiceRun||this.duelMonster||this.sharedChallenge||this.storyRun==='chapter')return;
    const snapshot=this.journeySnapshot();
    if(this.relayMode)return;
    if(this.profileSlot==='main'&&!this.weeklyRules?.rule)this.cloudJourney?.capture(snapshot);
    if(!isCheckpoint(this.stage.floor))return;
    const save=this.weeklyRules?.rule?this.weeklyCheckpoints:this.checkpoints;
    save.save(snapshot);
  }

  resumeRelay(save){
    const relic=weaponById.get(save.weapon);
    if(this.state!=='armory'||!relic||save.relics.some(id=>!blessingById.has(id)))return false;
    this.difficulty=difficulties[save.difficulty];
    this.showRoomTransition(save.floor);
    afterPaint().then(()=>{
      if(this.state==='transition')this.start(relic,save,false,null,false,null,true);
    });
    return true;
  }

  journeySnapshot(){
    return {floor:this.stage.floor,difficulty:this.difficulty.id,weapon:this.weapon.id,
      hp:this.hero.hp,ms:this.runClock.milliseconds,kills:this.kills,redraws:this.redraws,
      routeSeed:this.routeSeed,arenaSeed:this.arenaSeed,relics:this.relics.map(relic=>relic.id),hunted:[...this.huntedWeapons],
      pendingHunt:this.relicHunt?.checkpoint()??null,
      weeklyRule:this.weeklyRules?.rule,expeditionSummary:this.expeditionSummary?.snapshot(),
      mirrorActions:this.mirrorMemory?.actions,
      expeditionKit:this.expeditionKit?.snapshot(),
      ...(this.legacySpellTuning?{spellTuning:this.legacySpellTuning}:{}),
      pausedSchools:[...this.disabledSchools],
      guardedLanterns:this.guardedLanterns??0,
      workshop:this.workshop?.snapshot(),
      routeBranches:{...this.routeBranches},pursuitEchoes:this.pursuitLamp?.checkpoint()??[],
      convertedChapters:[...this.convertedChapters],
      defeatedHunters:[...this.defeatedHunters],bossMemory:this.latestBoss?.reference,
      flags:{...this.storyChoices},journal:this.journal.map(entry=>({...entry})),
      storyWitness:this.storyExpedition.witness,
      forestCampaign:this.campaign?.snapshot(),
      worldChoices:{...this.worldExpedition.choices},
      exploration:this.worldExpedition.exploration.snapshot(),
      training:{...this.training},technique:this.hero.technique,lantern:this.hero.lanternStyle,
      branch:this.branchCombat.branch?.id??null,skills:[...this.branchCombat.skills],medic:this.branchCombat.reviveReady,
      fusionPin:this.fusionPin,reviveOffered:this.reviveOffered,relicDetours:[...this.relicDetours],
      rewardedFloors:[...this.rewardedFloors],savedAt:Date.now()};
  }

  useSlot(id){
    const stores=slotStores(this.journeyStorage,id);
    this.profileSlot=stores.id;
    this.checkpoints=stores.checkpoints;
    this.weeklyCheckpoints=stores.weekly;
    this.progress=stores.progress;
  }

  openSettings() {
    if(this.state!=='cover')return;
    this.state='settings';
    const groups=settingsGroups(this,{mobile:true,offline:true});
    const group=groups.find(entry=>entry[0]==='advanced');
    const profiles=slotOptions(this.journeyStorage,this.profileSlot,id=>{this.useSlot(id);this.showCover();});
    if(group)group[1].push(profiles);else groups.push(['advanced',[profiles]]);
    this.openModal({kind:'settings',mark:'',kicker:'',title:navLabel('settings'),copy:'',
      content:menuPanels('settings',groups),
      buttons:[makeButton('返回入口',()=>this.showCover(),'primary')]});
  }

  openTraining() {
    if (this.state!=='cover') return;
    this.progress.refresh();
    this.state='training';
    const content=trainingPanel(this.progress,()=>this.updateEntryBalance());
    const part=id=>content.querySelector(`[data-training-section="${id}"]`);
    const people=this.storyExpedition.camp(()=>{this.state='cover';this.openTraining();});
    content.append(menuPanels('upgrades',[
      ['upgrades',[part('upgrades'),part('moves')]],
      ['branch',[part('branch'),this.schoolOrder.panel()]],
      ['camp',[people,this.worldExpedition.exploration.camp()]],
      ['cosmetics',[part('lantern'),part('title'),this.community.masteryPanel(()=>this.paintMasteryPortrait())]],
    ]));
    this.openModal({kind:'training',mark:'♨',kicker:'林門外',title:'守燈訓練所',
      copy:'用帶返入口嘅金幣練成能力，下次入林就會生效。',
      content,
      buttons:[makeButton('返回入口',()=>this.showCover(),'primary')]});
  }

  openRecords() {
    if (this.state!=='cover') return;
    this.progress.refresh();
    this.state='records';
    const content=menuPanels('archive',[
      ['overview',[recordsPanel(this.progress,Object.values(difficulties)),this.expeditionSharing?.conditionPanel()]],
      ['history',[this.playerUI.historyPanel()]],
      ['festival',[this.community.eventPanel(),bossPolishPoll(this.players,bossDossiers,
        entry=>bossDossier(entry,this.difficulty),this.view.atlas)]],
      ['glossary',[glossaryPanel()]],
    ]);
    this.openModal({kind:'records',mark:'◇',kicker:'司刻嘅帳簿',title:'個人紀錄',
      copy:'抵達同通過嘅樓層會即時記下。敲響歸名鐘先計通關時間。',
      content,
      buttons:[makeButton('返回入口',()=>this.showCover(),'primary')]});
  }

  setPracticeBoss(entry) {
    const draft=this.practiceDraft;
    if(draft.boss===entry)return;
    draft.boss=entry;
    draft.seed=null;
    draft.phase=Math.min(draft.phase,bossDossier(entry,this.difficulty).spec.phases.length);
  }

  paintMasteryPortrait(){
    const portrait=this.ui.hud.querySelector('.portrait');
    const ink=this.community.ink;
    portrait.style.setProperty('--relic-mastery-ink',ink?'#'+ink.toString(16):'transparent');
  }

  setPracticeWeapon(weapon) {
    const draft=this.practiceDraft;
    draft.weapon=weapon;
  }

  previewPracticeBoss(entry) {
    const dossier=bossDossier(entry,this.difficulty);
    const names=bossMoveNameMap(dossier.spec);
    this.weaponViewer.dialog.querySelector('.boss-video-guide')?.remove();
    this.weaponViewer.showBoss(dossier,names,
      (view,dossier,action,signal)=>makeBossPractice(view,dossier,action,signal,this.audio));
    const guide=videoGuide(entry.floor,names);
    if(guide){
      this.weaponViewer.attacks.after(guide);
      this.weaponViewer.dialog.addEventListener('close',()=>guide.remove(),{once:true});
    }
  }

  openPracticeLoadout() {
    if(!['cover','practice-loadout'].includes(this.state)&&!this.practiceRun)return;
    const canResume=this.practiceCanResume=['play','pause'].includes(this.state);
    this.state='practice-loadout';
    this.syncMusicState();
    const describe=entry=>bossDossier(entry,this.difficulty);
    const tryWeapon=weapon=>{this.setPracticeWeapon(weapon);this.startPractice();};
    const daily=dailyTrial(bossDossiers,arms);
    this.progress.refresh();
    const extras=[
      makeButton(local('操作教學','操作教学','Controls lesson','操作ガイド'),()=>guidedPractice(this,
        bossDossiers.find(entry=>entry.floor===5),this.practiceDraft.weapon.spell?this.practiceDraft.weapon:arms.find(weapon=>weapon.spell))),
      makeButton(local('同好友挑戰頭目','与好友挑战首领','Play with a friend','フレンドとボス戦'),
        ()=>import('./friend-arena.mjs').then(module=>{
          if(this.state==='practice-loadout')module.openFriendArena(this.players,this.view.atlas,
            bossDossier(bossDossiers.find(entry=>entry.floor===100),this.difficulty),this.view.feedback.subdued);
        })),
      makeButton({ja:'エフェクト試演',en:'Effect Lab','zh-Hans':'特效演练','zh-Hant':'特效演練'}[language],
        ()=>import('./effect-lab.mjs?v=library-coverage-2').then(module=>{
          if(this.state!=='practice-loadout')return;
          module.openEffectLab(id=>tryWeapon(arms.find(weapon=>weapon.id===id)),()=>{
            this.setPracticeBoss(bossDossiers.find(entry=>entry.floor===100));
            this.practiceDraft.phase=1;
            this.startPractice();
          });
        })),
    ];
    const content=practiceLoadout(this.practiceDraft,{weapons:arms,heads:bossDossiers,icons:this.view.armIcons,
      previewWeapon:weapon=>this.weaponViewer.show(weapon),describe,
      previewBoss:entry=>this.previewPracticeBoss(entry),
      chooseWeapon:weapon=>this.setPracticeWeapon(weapon),chooseBoss:entry=>this.setPracticeBoss(entry),tryWeapon,
      daily,startDaily:()=>this.startPractice(dailyTrial(bossDossiers,arms)),
      dailyGold:practiceReward(this.progress.data,daily.date),practicePaid:!this.testMode,medalBook:this.progress.data.practiceMedals,
      loadouts:this.practiceLoadouts,extras,sharing:this.expeditionSharing?.practicePanel(this.practiceDraft,
        trial=>this.applyPracticeTrial(trial),entry=>describe(entry).spec.phases.length),
      masteryPanel:this.weaponMastery.panel(this.practiceDraft,arms,(weapon,goal)=>this.startComboDrill(weapon,goal))});
    this.openModal({kind:'practice-loadout',mark:'◇',kicker:'',title:'練習場',copy:'',content,
      buttons:[makeButton('返回入口',()=>this.showCover()),
        ...(canResume?[makeButton('繼續本場',()=>this.togglePause())]:[]),
        makeButton('開始練習',()=>this.startPractice(),'primary')]});
    this.ui['modal-content'].scrollTop=0;
  }

  startPractice(daily=null) {
    if(!['practice-loadout','practice-result','pause'].includes(this.state))return;
    if(daily){
      this.practiceDifficulty??=this.difficulty;
      this.difficulty=difficulties.vigil;
      this.duelMonster=daily.boss;
      this.practiceRun={daily,phase:0,seed:daily.seed,relics:[],damage:new PracticeDamage()};
      this.audio.start().catch(()=>{});
      this.start(daily.weapon);
      return;
    }
    this.restorePracticeDifficulty();
    const draft=this.practiceDraft;
    const {weapon,boss,phase,ranks}=draft;
    const trail=this.expeditionSharing?.imported;
    if(!this.activePracticeTrial&&trail?.id===boss.id&&trail.difficulty&&difficulties[trail.difficulty]){
      this.practiceDifficulty=this.difficulty;
      this.difficulty=difficulties[trail.difficulty];
    }
    draft.seed??=Math.floor(Math.random()*0x100000000);
    const pool=weapon.blessing?[...blessings,weapon.blessing]:blessings;
    const relics=pool.flatMap(item=>Array.from({length:ranks.get(item.id)??0},()=>item));
    this.duelMonster=boss;
    const limit=medalLimit(boss);
    const goal=phase?'':(draft.medalGoal??'');
    const medals={goal,label:goal?medalCopy(limit)[goal]:'',limit,counter:false,hit:false};
    this.practiceRun={phase,seed:draft.seed,relics,damage:new PracticeDamage(),medals,custom:!!this.activePracticeTrial};
    this.audio.start().catch(()=>{});
    this.start(weapon);
  }

  retryPractice(){
    const lesson=this.practiceRun?.lesson;
    if(lesson)return guidedPractice(this,lesson.boss,lesson.weapon);
    return this.startPractice(this.practiceRun?.daily);
  }

  applyPracticeTrial(trial){
    if(this.state!=='practice-loadout')return;
    if(!trial){
      this.activePracticeTrial=null;
      this.practiceDraft.phase=0;
      this.practiceDraft.seed=this.expeditionSharing?.imported?.seed??null;
      this.openPracticeLoadout();
      return;
    }
    const boss=bossDossiers.find(entry=>entry.id===trial.id);
    const weapon=weaponById.get(trial.weapon);
    if(!boss||!weapon)return;
    Object.assign(this.practiceDraft,{boss,weapon,phase:trial.phase,seed:trial.seed,ranks:new Map(trial.ranks),medalGoal:''});
    this.activePracticeTrial=trial;
    this.startPractice();
  }

  startComboDrill(weapon,goal){
    if(!['practice-loadout','pause'].includes(this.state))return;
    this.restorePracticeDifficulty();
    this.duelMonster=bossDossiers[0];
    this.practiceRun={phase:0,relics:[],damage:new PracticeDamage(),coach:new ComboDrill(goal)};
    this.audio.start().catch(()=>{});
    this.start(weapon);
  }

  restorePracticeDifficulty(){
    if(!this.practiceDifficulty)return;
    this.difficulty=this.practiceDifficulty;
    this.practiceDifficulty=null;
  }

  startMonsterDuel() {
    const rehearsal=this.practiceRun?.rehearsal;
    const {stage:source,layout,spec}=rehearsal?{stage:rehearsal.stage}:bossDossier(this.duelMonster,this.difficulty);
    const coach=this.practiceRun?.coach;
    const title=coach?local('神器訓練場','神器训练场','Relic training yard','神器の訓練場')
      :rehearsal?dodgeCopy().title:this.practiceRun?.daily?dailyLabels[0]:this.practiceRun?'頭目練習場':'頭目試戰';
    const stage={...source,name:title,clue:null,objective:null,hazard:null};
    this.stage=stage;
    this.clearActors();
    this.clearThreats();
    this.rituals.length=0;
    this.bossArena=this.mission=this.escape=null;
    this.floorBossesDefeated=0;
    this.startDelay=Infinity;
    this.pins=[];
    this.ui['mission-pins'].replaceChildren();
    this.ui.hud.dataset.mission='';
    this.hero.x=stage.spawn.x;
    this.hero.z=stage.spawn.z;
    this.hero.invulnerable=1.15;
    this.view.setStage(stage);
    this.view.setMission(null);
    this.view.setBossArena(null);
    this.view.lanternArt.set(null);
    this.branchCombat.enter(this);
    this.placeStory(null);
    if(rehearsal){
      this.beginDodgeRehearsal(rehearsal,title);
      return;
    }
    if(coach){
      this.startComboTargets(coach);
      this.objective('');
      this.ui['route-name'].textContent=textForLocale(title);
      this.ui['route-floor'].textContent=textForLocale(this.weapon.name);
      this.ui['route-dots'].replaceChildren();
      this.ambientClock=Infinity;
      this.audio.danger=false;
      this.renderUI();
      return;
    }
    const boss=this.spawn('boss',0,-3.2,null,spec);
    this.arenaSeed=(this.arenaSeed+0x9e3779b9)>>>0;
    this.bossArena=new BossArena(this,layout,boss,this.practiceRun?.seed??this.arenaSeed);
    this.view.setBossArena(this.bossArena);
    if(this.practiceRun&&!this.practiceRun.daily)this.expeditionSharing?.mountGhost(this.duelMonster);
    boss.phaseGuard=1.12;
    boss.recover=1.10;
    this.ui['route-name'].textContent=textForLocale(title);
    this.ui['route-floor'].textContent=textForLocale(this.difficulty.name);
    this.ui['route-dots'].replaceChildren();
    this.ui['boss-name'].textContent=textForLocale(spec.name);
    this.audio.danger=true;
    this.audio.dread=stage.dread;
    this.ambientClock=Infinity;
    this.audio.boss(spec.effect);
    const phase=this.practiceRun?.phase??0;
    if(phase){
      if(phase===2){boss.bossPhase=1;this.bossArena.transform(1);}
      boss.hp=spec.hp*spec.phases[phase-1];
      this.advanceBossPhase(boss);
    }else{
      this.view.bossCue(boss,'entrance');
      this.objective('擊敗 '+spec.name);
      this.announce(title,spec.name,spec.signature,1.9);
    }
    this.renderUI();
  }

  startComboTargets(coach){
    const {hero,stage}=this;
    let resetPending=false;
    coach.mount(this.ui.hud,()=>{
      if(this.state!=='play'||this.practiceRun?.coach!==coach||resetPending)return;
      resetPending=true;
      this.state='pause';
      this.startComboDrill(this.weapon,coach.goal);
    });
    this.ui.inspect.hidden=true;
    const kind=stage.zone.foes[0], base=enemySpec(stage,kind);
    const guard=coach.goal==='qilin';
    const spots=coach.goal==='stormbow'?[[0,-2.35],[2.15,-3.45],[-2.18,-3.45]]
      :coach.goal==='flameblade'?[[0,-1.78],[1.74,-1.88]]:[[0,-1.72]];
    for(const [dx,dz] of spots){
      const target=this.spawn(kind,hero.x+dx,hero.z+dz,null,{...base,hp:100000,guard,time:1});
      target.age=1;
      if(guard){
        target.attack={time:1,windup:1,pattern:'sweep',dx:0,dz:1};
        this.view.libraryCast('prism-guard','area',target,.94,0xffcf9d,'gold',{duration:.53});
      }
    }
    this.ui.announce.classList.remove('visible');
  }

  stepComboTargets(dt){
    for(const target of this.enemies){
      target.guardOpen=Math.max(0,target.guardOpen-dt);
      target.exposed=Math.max(0,target.exposed-dt);
      target.flash=Math.max(0,target.flash-dt*4);
      target.kx=target.kz=0;
    }
  }

  rehearseDowning(blow,stage=this.stage){
    if(!blow?.rehearsal)return;
    const loadout=this.practiceRun?.rehearsal?.loadout??{
      weapon:this.weapon,relics:[...this.relics],
    };
    this.clearDodgeProjectile();
    this.practiceRun={rehearsal:{blow,stage,loadout},relics:loadout.relics};
    this.duelMonster=null;
    this.start(loadout.weapon);
  }

  beginDodgeRehearsal(rehearsal,title){
    const {blow}=rehearsal;
    const {origin,mark,launch,attacker}=blow.rehearsal;
    const duration=mark.delay;
    Object.assign(rehearsal,{duration,remaining:duration,mark:{...mark},shot:launch?{...launch}:null});
    Object.assign(this.hero,origin,{invulnerable:0});
    if(attacker){
      const foe=this.spawn(attacker.kind,attacker.x,attacker.z,null,attacker.spec);
      foe.age=1;
      foe.bossPhase=attacker.bossPhase;
      const angle=Math.atan2(origin.z-foe.z,origin.x-foe.x);
      foe.attack={pattern:mark.pattern,time:duration,windup:duration,dx:Math.cos(angle),dz:Math.sin(angle)};
      rehearsal.mark.owner=foe;
      rehearsal.mark.source={x:attacker.x,z:attacker.z};
    }
    if(attacker?.kind!=='boss')this.view.warning(mark.kind,mark.x,mark.z,mark.radius,duration,-mark.angle,
      mark.width+(mark.kind==='line'?.13:0),mark.tint);
    const route=rehearsalEscape(blow.rehearsal,point=>this.isBlocked(point,.43));
    if(route)this.view.moonEscapeGuide(route,duration);
    const instruction=route?dodgeCopy().guide:dodgeCopy().timing;
    this.objective(instruction);
    this.ui['route-name'].textContent=title;
    this.ui['route-floor'].textContent=downingBlowText(blow);
    this.ui['route-dots'].replaceChildren();
    this.announce(title,blow.move?textForLocale(blow.move):downingBlowText(blow),instruction,duration);
    this.audio.play('warning');
    this.renderUI();
  }

  stepDodgeRehearsal(drill,dt,input){
    this.buffered.dodge=input.dodge?.39:this.buffered.dodge-dt;
    if(input.dodge)this.buffered.dodgeDirection=input.dodgeDirection??null;
    this.t+=dt;
    this.updateHero(dt,input);
    const {mark,shot}=drill;
    const previous=drill.remaining;
    drill.remaining-=dt;
    const owner=mark.owner;
    if(previous>0){
      if(owner?.attack)owner.attack.time=drill.remaining;
      if(drill.remaining<=0){
        if(owner){
          const {dx,dz}=owner.attack;
          owner.motion={pattern:mark.pattern,dx,dz,age:0};
          owner.attack=null;
        }
        if(shot){
          const {x,z,dx,dz}=shot;
          shot.visual=this.view.makeProjectile(x,z,mark.tint,mark.effect,mark.pattern);
          this.view.bossSpell?.({...mark,kind:'release',x,z,angles:[Math.atan2(dz,dx)]});
        }else{
          this.view.threatImpact(mark);
          drill.hit=withinThreat(this.hero,mark)&&this.hero.invulnerable<=0;
          drill.settle=.32;
        }
      }
    }else if(shot&&!drill.settle){
      shot.x+=shot.dx*shot.speed*dt;
      shot.z+=shot.dz*shot.speed*dt;
      this.view.moveProjectile(shot.visual,shot.x,shot.z,mark.angle);
      shot.delay-=dt;
      if(shot.delay<=0||distance(this.hero,shot)<.64&&this.hero.invulnerable<=0){
        drill.hit=shot.delay>0;
        this.view.removeProjectile(shot.visual);
        shot.visual=null;
        drill.settle=.32;
      }
    }
    if(owner?.motion)owner.motion.age+=dt;
    if(drill.settle>0){
      if(drill.hit&&!drill.flinched){
        this.impact(this.hero,shot??mark,'heavy',mark.tint);
        drill.flinched=true;
      }
      drill.settle-=dt;
      if(drill.settle<=0)this.finishDodgeRehearsal(drill);
    }
    this.animateActors(dt);
  }

  finishDodgeRehearsal({blow,stage,hit}){
    this.state='practice-result';
    const copy=dodgeCopy();
    this.openModal({kind:'dodge-result',mark:hit?'◇':'✧',kicker:copy.title,title:hit?copy.failure:copy.success,
      copy:copy.result,buttons:[makeButton(copy.retry,()=>this.rehearseDowning(blow,stage),'primary'),
        makeButton('返回入口',()=>this.showCover())]});
  }

  clearDodgeProjectile(){
    const shot=this.practiceRun?.rehearsal?.shot;
    if(!shot?.visual)return;
    this.view.removeProjectile(shot.visual);
    shot.visual=null;
  }

  finishMonsterDuel() {
    if(this.practiceRun){this.finishPractice(true);return;}
    this.state='duel-win';
    this.syncMusicState();
    this.clearThreats();
    this.rituals.length=0;
    this.ui.announce.classList.remove('visible');
    this.openModal({kind:'duel-win',mark:'✧',kicker:'頭目試戰',title:format('已擊敗 《0》',this.duelMonster.name),
      copy:'用時 '+formatTime(this.elapsed),buttons:[makeButton('返回練習場',()=>{
        this.showCover();this.openPracticeLoadout();
      },'primary')]});
  }

  finishPractice(won) {
    const run=this.practiceRun;
    if(!run||run.finished)return;
    run.finished=true;
    this.state='practice-result';
    this.syncMusicState();
    this.clearThreats();
    this.rituals.length=0;
    this.ui.announce.classList.remove('visible');
    const {daily,damage,medals}=run;
    const ms=Math.round(this.elapsed*1000);
    const earned=won&&!this.testRun&&!run.custom?this.progress.rewardPractice(daily?.date,{id:this.duelMonster.id,bits:completedMedals(run,ms)}):null;
    const gold=(earned?.gold??0)+(earned?.bonus??0);
    let copy='用時 '+formatTime(this.elapsed);
    if(daily){
      const score=won?recordDailyBest(daily.date,ms):{best:dailyBest(daily.date),improved:false};
      const best=score.best===null?dailyLabels[4]:`${score.improved?dailyLabels[3]:dailyLabels[2]} ${dailyTime(score.best)}`;
      copy=`${daily.date} · ${dailyTime(ms)} · ${best}`;
    }
    if(gold)copy+=' · '+format('本次金幣 +《0》',gold);
    const report=damageReport(damage);
    if(earned?.earned)report.prepend(medalReport(earned.earned,medals.limit,earned.bonus));
    const blow=!won&&this.hero.downingBlow;
    const recap=blow&&downingBlowText(blow);
    if(recap){
      const note=document.createElement('p');
      note.textContent=recap;
      report.prepend(note);
    }
    this.openModal({kind:'practice-result',mark:'✧',kicker:daily?dailyLabels[0]:'頭目練習場',
      title:won?format('已擊敗 《0》',this.duelMonster.name):'練習結束',copy,
      content:report,
      buttons:[makeButton(daily?dailyLabels[5]:'原配搭再試',()=>this.retryPractice(),'primary'),
        ...(blow?.rehearsal?[makeButton(dodgeCopy().action,()=>this.rehearseDowning(blow))]:[]),
        ...(daily&&won?[makeDailyShare(daily,ms,report)]:[]),
        makeButton('換配搭',()=>{this.activePracticeTrial=null;this.openPracticeLoadout();}),
        makeButton('返回入口',()=>this.showCover())]});
  }

  prepare(milestone=false,shared=null) {
    this.audio.start().catch(() => {});
    this.state='armory';
    this.syncMusicState();
    const comparison=milestone&&this.weapon?{equipped:this.weapon,floor:this.stage.floor,
      relics:this.relics,training:this.training,fusionPin:this.fusionPin}:null;
    if(this.testRun||(!milestone&&this.testMode&&!shared)){
      const content=document.createElement('div');
      content.className='ascendant-arsenal';
      if(!milestone)content.append(this.difficultyPicker());
      content.append(weaponCatalogue(arms,this.view.armIcons,weapon=>this.weaponViewer.show(weapon,
        item=>milestone?this.swapWeapon(item):this.start(item),comparison)));
      const back=milestone?makeButton('保留目前神器',()=>{
        this.advanceAfterReward();
      }):makeButton('返回主畫面',()=>this.showCover());
      this.openModal({kind:'armory',mark:'✷',kicker:'無敵測試模式 · '+arms.length+' 件神器',
        title:milestone?'更換神器':'選擇神器',copy:'全技能同滿級祝福已啟用。',content,buttons:[back]});
      this.weaponViewer.watchSelection(content,[],id=>weaponById.get(id));
      return;
    }
    const grid=document.createElement('div');
    grid.className='armory-grid';
    const pool=shuffle(milestone?arms.filter(arm=>arm.id!==this.weapon.id):arms);
    const reservation=!milestone&&!shared?readRelicReservation():null;
    const choices=shared?shared.weapons.map(id=>weaponById.get(id)):openingRelics(pool,reservation);
    if(!milestone&&!shared&&!choices.some(arm=>arm.spell))choices[2]=pool.find(arm=>arm.spell);
    const seed=shared?.seed??newChallengeSeed();
    const getChallenge=()=>({seed,difficulty:this.difficulty.id,weapons:choices.map(weapon=>weapon.id)});
    let weeklyChoice=null,relayChoice=false;
    const kitDraft=!milestone&&!shared&&!this.duelMonster&&!this.practiceRun?{}:null;
    const select=weapon=>this.weaponViewer.show(weapon,milestone?item=>this.swapWeapon(item):item=>{
      if(reservation)clearRelicReservation(reservation);
      this.start(item,null,false,getChallenge(),!!shared,relayChoice?null:weeklyChoice,relayChoice,kitDraft);
    },comparison);
    for (const weapon of choices) {
      const choice=makeButton('',()=>select(weapon),'arm-card');
      choice.dataset.arm=weapon.id;
      choice.style.setProperty('--arm-ink',weaponThemeInk(weapon));
      const image=document.createElement('img');
      image.src=this.view.armIcons.get(weapon.id);
      image.alt='';
      image.decoding='async';
      const portrait=document.createElement('div');
      portrait.className='arm-portrait';
      portrait.append(image);
      const text=document.createElement('div');
      text.className='arm-text';
      const role=document.createElement('small'), name=document.createElement('b');
      const short=document.createElement('span');
      const brief=weaponSummary(weapon);
      role.textContent=weaponTheme(weapon);
      name.textContent=textForLocale(weapon.name);
      short.className='arm-summary';
      short.textContent=brief.attack;
      const effect=document.createElement('span');
      effect.className='arm-skill-detail';
      effect.textContent=brief.effect;
      text.append(role,name,short,effect);
      const details=effectDetails();
      for(const [label,copy] of weaponDetailRows(weapon)){
        const title=document.createElement('strong'), body=document.createElement('span');
        title.textContent=label;
        body.textContent=copy;
        details.append(title,body);
      }
      const signature={qilin:'wind',flameblade:'fire',stormbow:'thunder',turtle:'ward'}[weapon.id];
      const fusion=milestone?pickFusion(fusionChoices(weapon,this.hero.resonance),this.fusionPin):null;
      const secret=milestone?ultimateProgress(weapon,this.hero.resonance):null;
      if (fusion||milestone&&signature&&this.hero.resonance[signature]) {
        const resonance=document.createElement('span');
        resonance.className='arm-resonance';
        resonance.textContent=textForLocale(fusion?fusion.mark+' '+fusion.name+'｜'+fusion.detail
          :linkResonances[signature].mark+' 已有共鳴｜'+resonanceText(weapon,signature,this.hero.resonance[signature]));
        details.append(resonance);
      }
      if (secret?.known&&!secret.ready) {
        const clue=document.createElement('span');
        clue.className='arm-resonance';
        clue.textContent=textForLocale('隱藏合招｜'+this.ultimateClue(secret));
        details.append(clue);
      }
      choice.append(portrait,text);
      const card=document.createElement('article');
      card.className='selection-card';
      const tip=document.createElement('small');
      tip.className='art-choice-tip';tip.textContent=relicTip(weapon);tip.title=relicTechnique(weapon);
      card.append(choice,tip,details);
      if(!milestone&&!shared)card.append(reservationButton(weapon));
      grid.append(card);
    }
    const content=document.createElement('div');
    let fieldOptions;
    if(!milestone) {
      this.progress.refresh();
      const branch=!shared?branchPicker(this.progress):null;
      if(!shared)content.append(this.difficultyPicker());
      const sharePanel=this.duelMonster?null:challengeEntry({getChallenge,arms,shared:!!shared,onStart:code=>{
        this.difficulty=difficulties[code.difficulty];
        this.prepare(false,code);
      }});
      const extras=!shared&&sharePanel&&!this.practiceRun;
      const weekly=extras?weeklyPicker(rule=>{
        weeklyChoice=rule;
        sharePanel.hidden=!!rule||relayChoice;
      }):null;
      const relay=extras?relayPicker(save=>this.resumeRelay(save),enabled=>{
        relayChoice=enabled;
        sharePanel.hidden=enabled||!!weeklyChoice;
        weekly.hidden=enabled;
      }):null;
      fieldOptions=expeditionOptions([
        ['branch',[branch]],
        ['equipment',kitDraft?[expeditionKitPicker(arms,kitDraft)]:[]],
        ['challenges',[weekly,sharePanel,relay,extras&&this.bestRoute.panel()]],
      ]);
      if(shared)fieldOptions.open=true;
    }
    const legend=document.createElement('p');
    legend.className='weapon-theme-legend';
    legend.textContent=colorExplanation();
    content.append(legend);
    content.append(grid);
    if(!milestone&&!shared)content.append(weaponPicker(arms,this.view.armIcons,select));
    if(fieldOptions)content.append(fieldOptions);
    this.openModal({kind:'armory',mark:'◇',
      kicker:milestone?'第 '+this.stage.floor+' 關 · '+this.stage.zone.name:'神獸遺物',
      title:milestone?'領取頭目遺物':this.duelMonster?'試戰 · '+this.duelMonster.name:'選擇神器',
      copy:milestone?local('可以保留目前神器，或者帶走一件新神器。已獲得嘅祝福繼續生效。',
        '可以保留当前神器，或带走一件新神器。已获得的祝福继续生效。',
        'Keep the current relic or take a new one. Your blessings carry forward.',
        '現在の神器を使い続けるか、新しい神器を選べます。獲得済みの祝福は引き継がれます。')
        :'點選神器查看模型與招式，再帶一件出發。',content,
      buttons:milestone?[makeButton(local('保留目前神器','保留当前神器','Keep current relic','現在の神器を使い続ける'),
        ()=>{if(this.state==='armory')this.advanceAfterReward();})]:[makeButton(this.duelMonster?'返回練習場':'返回主畫面',()=>{
        const back=!!this.duelMonster;this.showCover();if(back)this.openPracticeLoadout();
      })]});
    this.weaponViewer.watchSelection(content,choices,id=>weaponById.get(id));
  }

  difficultyPicker() {
    const root=document.createElement('div');
    root.className='difficulty-picker';
    root.setAttribute('role','group');root.setAttribute('aria-label',textForLocale('選擇難度'));
    const heading=document.createElement('strong');
    heading.textContent=textForLocale('選擇難度');
    const controls=document.createElement('div'),detail=document.createElement('small'),goals=document.createElement('small');
    goals.className='difficulty-rewards';
    const refresh=()=>{
      for(const button of controls.children) button.setAttribute('aria-pressed',String(button.dataset.difficulty===this.difficulty.id));
      detail.textContent=textForLocale(this.difficulty.detail+' 每層金幣 ×'+this.difficulty.gold);
      goals.textContent=milestones[this.difficulty.id].map(reward=>format('第 《0》 關 · 《1》',reward.floor,reward.name)).join('　');
      goals.hidden=!goals.textContent;
    };
    for(const mode of Object.values(difficulties)) {
      const button=makeButton(mode.mark+' '+mode.name,()=>{this.difficulty=mode;refresh();},'difficulty-choice');
      button.dataset.difficulty=mode.id;
      controls.append(button);
    }
    root.append(heading,controls,detail,goals);refresh();return root;
  }

  start(weapon,saved=null,reprise=false,challenge=null,shared=false,weeklyRule=null,relay=null,kitDraft=null) {
    this.recordChallenge('abandoned');
    this.expeditionSharing?.reset();
    this.cloudJourney.begin();
    this.activeChallenge=challenge;
    this.sharedChallenge=shared;
    this.floorHighlight=null;
    this.bossHighlight=null;
    if (this.heroVisual) this.view.removeEquippedActor(this.heroVisual);
    this.hero = makeHero();
    this.expeditionKit=new ExpeditionKit(saved?.expeditionKit??kitDraft,weapon.id,id=>weaponById.get(id));
    this.legacySpellTuning=saved?.spellTuning==='focused'?'focused':undefined;
    this.disabledSchools=skipSchool(saved?.pausedSchools);
    this.guardedLanterns=saved?.guardedLanterns??0;
    this.expeditionKit.mount(this);
    this.workshop?.clearStall();
    this.workshop=new ExpeditionWorkshop(this,saved?.workshop);
    this.storyRun=saved?(reprise?'chapter':'resume'):null;
    this.rareEncounterFloor=null;
    this.relayMode=!!relay;
    this.relayShown=new Set();
    this.mirrorMemory=new MirrorMemory(saved?.mirrorActions);
    this.mirrorSpawned=false;
    this.testRun=!saved&&!shared&&this.testMode&&!this.practiceRun?.daily&&!this.practiceRun?.rehearsal&&!this.practiceRun?.coach;
    this.ui.hud.querySelector('#combo-drill')?.remove();
    this.weeklyRules=new WeeklyRelicRules(!this.testRun&&!this.practiceRun&&!this.duelMonster&&!shared?(saved?.weeklyRule??weeklyRule):null);
    this.expeditionSummary=this.testRun||this.practiceRun||this.duelMonster?null:new ExpeditionSummary(saved?.expeditionSummary);
    this.hero.ascendant=this.testRun;
    this.ui.hud.toggleAttribute('data-ascendant',this.testRun);
    this.progress.refresh();
    const kit=saved?{branch:saved.branch,branchSkills:saved.skills,disabledBranchSkills:[]}:this.progress.data;
    this.branchCombat.start(this.practiceRun||shared?{...kit,branch:null}:kit,this.testRun);
    if(saved)this.branchCombat.reviveReady&&=!!saved.medic;
    this.training=saved?{...saved.training}:this.testRun?testTraining:this.practiceRun||shared?{}:{...this.progress.data.training};
    this.hero.technique=saved?saved.technique:this.testRun?'stride':this.practiceRun||shared?null:this.progress.data.technique;
    this.hero.lanternStyle=saved?.lantern??(this.testRun?'moonless':this.progress.data.lantern);
    this.hero.masteryInk=this.community.ink;
    this.paintMasteryPortrait();
    this.runGold=0;
    this.redraws=saved?.redraws??0;
    this.altar=null;
    this.twinReward=null;
    this.failure=null;
    this.combatCloseup=null;
    this.reviveOffered=!!saved?.reviveOffered;
    this.relicDetours=new Set(saved?.relicDetours);
    this.rewardedFloors=new Set(saved?.rewardedFloors??Array.from({length:saved?.floor??0},(_,i)=>i+1));
    this.convertedChapters=new Set(saved?.convertedChapters);
    this.pendingDetour=null;
    if(!this.testRun&&!this.practiceRun&&!this.duelMonster&&!this.storyRun&&!shared&&!this.weeklyRules.rule)this.rewardedRevive.prepare();
    this.heroVisual = this.view.createActor(0,2.68,true);
    this.relics=saved?saved.relics.map(id=>blessingById.get(id)):this.testRun?testBlessings():this.practiceRun?[...this.practiceRun.relics]:[];
    this.huntedWeapons=new Set(saved?.defeatedHunters===undefined?[]:saved.hunted);
    this.defeatedHunters=new Set(saved?.defeatedHunters);
    this.latestBoss=this.restoreBossMemory(saved?.bossMemory,saved?.floor);
    this.fusionPin=saved?.fusionPin??null;
    this.routeSeed=saved?.routeSeed??challenge?.seed??Math.floor(Math.random()*0x100000000);
    this.relicSkillDraw=new RelicSkillDraw(Math.random,{seed:this.routeSeed});
    this.encounterPlan=new EncounterPlan(this.routeSeed);
    if(saved||challenge)this.arenaSeed=saved?.arenaSeed??challengeArenaSeed(challenge.seed);
    this.routeBranches=restoreRouteBranches(saved?.routeBranches);
    this.pursuitLamp?.clear();
    this.pursuitLamp=new PursuitLamp(this,saved?.pursuitEchoes);
    this.journal=saved?.journal.map(entry=>({...entry}))??[];
    this.storyChoices=Object.assign(Object.create(null),saved?.flags);
    this.storyExpedition.start(saved);
    this.campaign?.start(saved);
    this.worldExpedition.start(saved);
    this.learned=new Set();
    this.autoReady=new Map();
    this.schoolToast=0;
    this.ui['school-toast'].hidden=true;
    paintBlessingHud(this.ui['relic-icons'],this.relics);
    this.elapsed=(saved?.ms??0)/1000;
    this.kills=saved?.kills??0;
    this.runClock.reset();
    this.runClock.milliseconds=saved?.ms??0;
    this.challengeRunId=this.profileSlot!=='main'||this.testRun||this.practiceRun||this.storyRun||shared||
      this.relayMode||this.weeklyRules.rule?null:crypto.randomUUID();
    this.bestRoute.begin(this.routeSeed,this.difficulty.id,!this.testRun&&!this.practiceRun&&!this.duelMonster&&!saved&&!this.relayMode&&!this.weeklyRules.rule);
    if(this.challengeRunId){
      traffic?.beginRun(()=>this.runClock.milliseconds);
      this.players.begin(this.challengeRunId,{difficulty:this.difficulty.id,test_mode:false,practice:false,
        weapon_id:weapon.id,branch:this.branchCombat.branch?.id??null});
    }
    this.hitstop = 0;
    this.hitstopCooldown = 0;
    this.hitstopTier = 0;
    this._uiCache = Object.create(null);
    this.damageFlash = 0;
    this.buffered = {dodge:0,spell:0,strike:0,dodgeDirection:null,spellAim:null};
    this.level=saved?.floor??0;
    this.wave = 0;
    this.equip(weapon,saved?.pendingHunt);
    this.learned=new Set(Object.keys(schools).filter(school=>schoolProgress(this.ranks,school).distinct>=3));
    this.hero.hp=Math.min(this.hero.maxHp,saved?.hp??this.hero.maxHp);
    this.ui.cover.hidden = true;
    this.ui.hud.hidden = false;
    this.ui.hud.toggleAttribute('data-rehearsal',!!this.practiceRun?.rehearsal);
    this.ui['practice-edit'].hidden=!this.practiceRun||!!this.practiceRun.daily||!!this.practiceRun.rehearsal||!!this.practiceRun.coach;
    this.paintDamage(this.practiceRun?.coach?null:this.practiceRun?.damage);
    if(saved){this.syncMusicState();return this.continueAfterReward(this.level);}
    this.state = 'play';
    this.syncMusicState();
    this.closeModal();
    if(this.duelMonster||this.practiceRun?.rehearsal)this.startMonsterDuel();
    else this.enter(this.level);
    if(this.ui.modal.hidden)this.view.canvas.focus({preventScroll:true});
  }

  equip(weapon,pendingHunt,preserveHunt=false) {
    this.weapon=weapon;
    if(!preserveHunt)this.relicHunt=pendingHunt!==null&&!this.practiceRun&&weapon.spell&&!this.huntedWeapons?.has(weapon.id)
      ?new RelicHunt(this,weapon,pendingHunt):null;
    this.hero.projectileAim=null;
    this.view.equip(this.heroVisual,weapon);
    for(const id of relicVariantAssets(weapon,this.relicSkillDraw?.poolFor(weapon.id)))this.view.combatSpellFx.load(id);
    this.input.touch.setWeapon(weapon);
    const floor=this.practiceRun?(this.practiceRun.rehearsal?.stage.floor??this.duelMonster?.floor??12):this.level+1;
    this.ranks=buildStats(this.hero,weapon,floor,this.relics,this.training);
    skinTechnique(this.hero,this.legacySpellTuning);
    this.ui.equipped.textContent=textForLocale(weapon.name);
    this.ui.equipped.style.color=weaponThemeInk(weapon);
    this.action('spell',this.expeditionKit?.skillLabel(this,null)??skillButtonLabel,weapon.mark,weapon.ink);
    this.refreshFusion();
    this.hero.link=null;
  }

  refreshFusion() {
    this.fusions=fusionChoices(this.weapon,this.hero.resonance);
    this.fusion=pickFusion(this.fusions,this.fusionPin);
    const hint=local('第三擊命中後接技','第三击命中后接技','Use the skill after your third attack hits','3撃目を当ててスキルで追撃');
    this.ui.spell.title=this.fusion?hint+' · '+textForLocale(this.fusion.name):hint;
  }

  ultimateClue(progress,school) {
    return progress.rite.schools.map(id=>linkResonances[id].name+' '+Math.min(6,schoolProgress(this.ranks,id).total+Number(id===school))+'/6').join(' · ');
  }

  fusionForLink(link) {
    if (this.weapon.id==='qilin'&&this.fusion?.id==='frostlance'
        &&!link.contacts.some(mark=>mark.kind==='break'&&mark.unit.hp>0&&mark.unit.phaseGuard<=0)) return null;
    return this.fusion;
  }

  swapWeapon(weapon) {
    if (this.state!=='armory') return;
    this.expeditionKit?.replace(this.weapon,weapon);
    this.equip(weapon);
    this.state='play';
    this.syncMusicState();
    this.audio.play('blessing');
    this.advanceAfterReward();
  }

  action(id,label,mark,tone) {
    const control=this.ui[id];
    control.setAttribute('aria-label',textForLocale(label));
    control.title=textForLocale(label);
    control.querySelector('em').textContent=textForLocale(label);
    control.querySelector('span').textContent=textForLocale(mark);
    control.style.setProperty('--action-ink',tone);
  }

  clearActors(options) {
    this.clearReversal();
    this.battleTechniques?.clear(this.hero);
    this.advancedCombat?.clear();
    this.bossTargeting?.clear();
    this.waveArrival=null;
    this.twinArrival=null;
    clearAwakenings(this);
    this.relicCompanions=[];
    this.branchCombat.activeMaw?.clearVisuals();
    const actors = new Set([...this.enemies,...this.fallen,...this.pickups]);
    for (const unit of actors) this.view.removeActor(unit.visual,options);
    this.enemies.length = this.fallen.length = this.pickups.length = 0;
  }

  clearReversal() {
    if(this.roomReversal)this.view.arenaArt.setReversals(null);
    this.roomReversal=null;
    this.reversalPending=false;
  }

  enter(level) {
    this.combatCloseup=null;
    this.workshop?.enter();
    this.turnedSummonUntil=0;
    const pending=this.roomPreparation;
    const prepared=pending?.level===level&&pending.hero===this.hero&&pending.stage.difficulty===this.difficulty?pending:null;
    this.relicStake=null;
    this.pendingDetour=null;
    // Late actors from the previous room must not evict the already-warmed twin wave.
    this.clearActors({reuseRig:!isTwinFloor(prepared?.stage.floor)});
    this.clearThreats();
    this.rituals.length=0;
    this.level = level;
    this.wave = 0;
    this.clearDelay = 0;
    this.counterCueAt=-Infinity;
    this.weeklyRules?.resetCharge();
    if(!prepared)this.cancelRoomPreparation();
    const stage=this.stage=prepared?.stage??this.journeyStage(level);
    this.floorHighlight=null;
    this.bossHighlight=null;
    if(!this.practiceRun&&!this.testRun)this.highlights.reset(stage);
    this.bestRoute.enter(stage,this.t);
    this.clearStageEncounter();
    this.stageEncounter=prepared?.encounter;
    if(!this.testRun&&!this.storyRun&&!this.sharedChallenge&&!this.relayMode&&!this.weeklyRules?.rule)this.progress.reach(this.difficulty.id,stage.floor);
    this.bossBriefed=false;
    this.floorBossesDefeated=0;
    this.wardenSummonDeck=null;
    this.wardenRewardSound=null;
    this.escape=routeLayout(stage,this.routeSeed);
    this.floorReward=null;
    this.storyExpedition.enter();
    this.zoneRules.enter(stage);
    this.bossArena=null;
    this.mission=stage.objective ? new RoomObjective(this,stage.objective) : null;
    this.ui.hud.dataset.mission=this.mission?.plan.type??'';
    const h = this.hero;
    const oldMax=h.maxHp;
    this.expeditionKit?.enter(this,stage.floor);
    this.ranks=buildStats(h,this.weapon,stage.floor,this.relics,this.training);
    skinTechnique(h,this.legacySpellTuning);
    h.hp=Math.min(h.maxHp,h.hp+Math.max(0,h.maxHp-oldMax));
    h.trainingWardSpent=false;
    h.braceOil=1;
    h.braceDown=null;
    h.reprisal=null;
    h.echoDecoy=null;
    h.perched=null;
    h.echoReady=0;
    h.relicCounter=h.relicHaste=h.projectileAim=h.poseGait=null;
    h.relicGiantUntil=0;
    h.lanternOut=0;
    h.recoveryDodge=0;
    h.wardenBoonStacks=h.wardenBoonUntil=0;
    h.skillContact=null;
    h.snuffCooldown=0;
    h.x = stage.spawn.x; h.z = stage.spawn.z; h.vx = h.vz = 0;
    h.visualMotion=null;
    h.invulnerable = 1;
    h.rolling = h.atk = h.rollCool = h.spellCool = h.ward = h.surge = h.combo = h.comboLeft = h.snared = 0;
    if(h.combatMemory&&this.guardedLanterns>=3)h.ward=1.8;
    h.slash = h.rush = null;
    h.link=null;
    h.linkFlash=0;
    h.linkWard=false;
    h.rushLink=h.linkGuard=h.linkFusion=null;
    h.rollOrigin=null;
    h.sutureUsed=false;
    h.gravefireAt=h.votiveAt=0;
    h.reaction=h.motion=null;
    h.attackAge=1;
    h.dx = 0; h.dz = -1;
    this.ambientClock=(4.1+(stage.room%4)*.47)/this.difficulty.pace;
    this.view.setStage(stage,prepared?.fixtures);
    if(prepared){
      prepared.fixtures=null;
      prepared.encounter=null;
      this.cancelRoomPreparation();
    }
    this.branchCombat.enter(this);
    this.view.lanternArt.set(this.escape);
    this.view.setMission(this.mission);
    this.view.setBossArena(null);
    this.worldExpedition.enter(()=>this.stageEncounter?.layout??
      drawBossEncounter(stage,bossArenas.get(stage.floor),(this.arenaSeed+0x9e3779b9)>>>0));
    this.campaign?.enter();
    this.advancedCombat?.enter(stage);
    this.setupMissionPins();
    this.audio.danger = stage.boss;
    this.audio.dread=stage.dread;
    this.ui['boss-hud'].hidden = true;
    this.ui['boss-echo'].hidden=true;
    this.ui['route-name'].textContent = textForLocale(stage.name);
    const floorLabel=this.difficulty.id==='vigil'
      ? format('第 《0》 / 100 關',stage.floor)
      : format('第 《0》 / 100 關 · 《1》',stage.floor,this.difficulty.name);
    this.ui['route-floor'].textContent=[floorLabel,routePathLabel(stage.routeBranch)].filter(Boolean).join(' · ');
    this.ui['route-dots'].replaceChildren(...Array.from({length:10},(_,index) => {
      const gem = document.createElement('i');
      gem.className = 'route-gem '+(index===stage.chapter?'current':index<stage.chapter?'done':'');
      return gem;
    }));
    const clue=stage.clue;
    this.placeStory(null);
    this.objective(this.mission?.plan.hint??(stage.boss?'迎戰 '+stage.guardian.name:patterns[stage.hazard]+' · 留意地面預警'));
    const arrival=this.mission?.plan.title??(stage.boss?stage.guardian.name:patterns[stage.hazard]);
    this.announce(format('《0》 · 第 《1》 關',stage.zone.name,stage.floor),stage.name,arrival,2.15);
    this.startDelay=this.expeditionPace()&&!stage.boss?.42:.70;
    if(clue&&!this.journal.some(entry=>!entry.hiddenClue&&entry.chapter===stage.zone.name)){
      this.discover(clue);
    }
    this.pursuitLamp?.place(stage);
    this.renderUI();
  }

  journeyStage(level){
    const stage=chapterStage(modeStage(stages[level],this.difficulty),this.storyRun==='chapter');
    const route=stageForRoute(stage,this.routeBranches,this.routeSeed,this.campaign?.active());
    return this.campaign?.stage(route)??route;
  }

  plannedVisitor(stage){
    if(stage.routeVisitor)return stage.routeVisitor;
    if(this.encounterPlan?.seed!==(this.routeSeed>>>0))this.encounterPlan=new EncounterPlan(this.routeSeed);
    return this.encounterPlan.visitor(stage);
  }

  openingPace(){
    return this.stage.floor<=10&&this.expeditionPace();
  }

  expeditionPace(){
    return !this.practiceRun&&!this.duelMonster;
  }

  announce(kicker,title,line,duration=2) {
    this.ui['announce-kicker'].textContent = textForLocale(kicker);
    this.ui['announce-title'].textContent = textForLocale(title);
    this.ui['announce-line'].textContent = textForLocale(line);
    this.ui.announce.classList.add('visible');
    this.announceLeft = duration;
  }

  objective(line) {
    const label = textForLocale(line);
    const el = this.ui.objective;
    const changed = label !== el.textContent;
    if (changed) el.textContent = label;
    if (!label) {
      clearTimeout(this.objectiveTimer);
      delete el.dataset.flash;
      return;
    }
    if (!changed) return;
    el.dataset.flash = 'true';
    clearTimeout(this.objectiveTimer);
    const hold = /出口|祭燈|調查|Exit|Altar|Inspect|出口|祭灯|調べ/.test(label) ? 4500 : 2400;
    this.objectiveTimer = setTimeout(() => { delete el.dataset.flash; }, hold);
  }

  placeStory(clue) {
    this.discovery=clue;
    this.view.placeClue(clue);
    this.ui.inspect.hidden=true;
    if (clue) this.objective('沿燈火尋找 · '+clue.title);
  }

  closeToClue() {
    return this.discovery && distance(this.hero,this.discovery)<1.82;
  }

  interact() {
    if (this.state!=='play') return;
    if (this.discovery) {
      if(!this.readClue())this.worldExpedition?.interact();
      return;
    }
    if(this.storyExpedition?.rescue())return;
    if(this.campaign?.interact(false))return;
    if(this.worldExpedition?.interact())return;
    if(useEncounterPrompt(this))return;
    if(this.relicStake?.until>this.t&&distance(this.hero,this.relicStake)<1.18){
      this.hero.spellCool=Math.max(0,this.hero.spellCool-1.35);
      this.relicStake=null;
      this.audio.play('blessing');
      return;
    }
    if(this.escape?.ready)return;
    if(this.pursuitLamp?.interact())return;
    if(this.roomReversal?.cutNearby())return;
    const arenaPoint=this.bossArena?.nearby(this.hero);
    if(arenaPoint)this.bossArena.interact(arenaPoint);
  }

  readClue() {
    if (this.state!=='play' || !this.closeToClue()) return false;
    this.discover(this.discovery);
    return true;
  }

  discover(clue) {
    this.placeStory(null);
    this.state='story';
    this.audio.play('blessing');
    const final=clue===ending;
    const opening=this.level===0&&!final;
    const hero=this.hero,stage=this.stage;
    const current=()=>this.hero===hero&&this.stage===stage&&(this.state==='story'||this.state==='transition');
    let preparation;
    if(opening||this.presentingRoom){
      this.poseHero(0);
      preparation=this.storyPreparation={current,pending:true};
      const hunter=opening&&this.waitingHunterFor(stage);
      const huntReady=hunter?this.prepareHunter(hunter,stage,current):Promise.resolve();
      preparation.promise=huntReady.then(()=>this.view.prepareBattlefield(hero,this.enemies,current,!opening,this.weapon))
        .catch(error=>console.warn('Story battlefield preparation deferred',error))
        .finally(()=>{
          preparation.pending=false;
          if(this.storyPreparation===preparation)this.storyPreparation=null;
        });
    }
    if(!final&&this.expeditionPace()){
      const reading=()=>this.state==='story'&&this.hero===hero&&this.stage===stage;
      void (preparation?.promise??afterPaint()).then(()=>this.prepareStoryArrival(stage,reading))
        .catch(error=>console.warn('Story encounter preparation deferred',error));
    }
    const scene=expeditionDialogue(clue,this.storyChoices,final?undefined:stage.chapter);
    this.openDialogue(clue.title,final?'尾聲':this.stage.zone.name,this.worldExpedition.addDialogue(scene),
      final?'聽鐘聲':'收起線索',async selected=>{
      if (selected) this.storyChoices[clue.title]=selected.id;
      if (clue.record) this.journal.push({title:clue.title,record:clue.record,chapter:this.stage.zone.name,note:selected?.note});
      this.storyExpedition.remember(clue.title,selected);
      if(preparation?.pending){
        this.state='transition';
        const next=this.ui['modal-content'].querySelector('.vn-next');
        if(next){next.disabled=true;next.textContent=textForLocale('燈火引路⋯⋯');}
        await preparation.promise;
        if(!current()||this.state!=='transition')return;
      }
      this.closeModal();
      if (final) {
        this.finish(true);
        return;
      }
      this.state='play';
      this.view.canvas.focus({preventScroll:true});
      this.objective(this.level===0?'敵影將至 · 紅印亮起時可翻滾':this.mission?.plan.hint??'前方的封印正在鬆動');
      this.startDelay=.72;
    });
    this.storyDepth.setActive(opening);
    return true;
  }

  async prepareStoryArrival(stage,valid){
    if(!valid())return;
    const currentHunter=this.waitingHunterFor(stage);
    // Keep only the nearest planned arrival warm while dialogue is already on screen.
    for(let level=stage.floor;level<Math.min(stages.length,stage.floor+4);level++){
      const future=this.journeyStage(level);
      const visitor=this.plannedVisitor(future);
      const hunter=this.waitingHunterFor(future);
      const spec=visitor?monsterBattle(visitor,future.floor,this.difficulty):
        hunter&&hunter!==currentHunter?hunter.specFor(future):future.boss?enemySpec(future,'boss'):null;
      if(!spec)continue;
      await this.view.prepareEncounters([spec],valid,new Set([spec]));
      if(valid())await this.view.warmBossAttacks([spec],valid);
      return;
    }
  }

  recordFieldNotes() {
    const {chapter,room,zone}=this.stage;
    if(room!==7)return;
    const [title,record,secondTitle,secondRecord]=fieldNotes(chapter);
    if(!this.journal.some(entry=>entry.hiddenClue&&entry.title===title)){
      this.journal.push({title,record:record+' '+secondTitle+'。'+secondRecord,chapter:zone.name,hiddenClue:true});
    }
  }

  openDialogue(title,location,scene,finishLabel,onFinish,summary) {
    const content=dialoguePanel({title,location,scene,finishLabel,onFinish,summary});
    const focus=content.querySelector('.vn-next:not([hidden]), .vn-options:not([hidden]) .vn-choice');
    this.openModal({kind:'dialogue',mark:'',kicker:'',title,copy:'',content,focus});
  }

  showJournal() {
    if (this.state!=='play'||this.practiceRun?.rehearsal) return;
    this.state='journal';
    this.syncMusicState();
    const journal=document.createElement('div');
    journal.className='journal-entries';
    const entries=[...storyPrimer.map(([title,record])=>({title,record,chapter:'旅程提要'})),...this.journal];
    for (const clue of entries) {
      const entry=document.createElement('article');
      const heading=document.createElement('b'), record=document.createElement('p');
      const remembered=this.worldExpedition.exploration.journalEntry(clue);
      heading.textContent=remembered?textForLocale(clue.chapter)+' · '+remembered.title:textForLocale(clue.chapter+' · '+clue.title);
      record.textContent=remembered?.record??textForLocale(clue.record);
      entry.append(heading,record);
      if (clue.note) {
        const note=document.createElement('p');
        note.className='journal-choice';
        note.textContent=textForLocale('你嘅選擇 · '+clue.note);
        entry.append(note);
      }
      journal.append(entry);
    }
    const evidence=evidenceJournal(journal,this.journal);
    const additions=this.campaign?.journal();
    if(additions)evidence.append(additions);
    this.openModal({kind:'story',mark:'◇',kicker:'尋名記',title:'探索手記',
      copy:'',content:evidence,
      buttons:[makeButton('收起手記',()=>this.togglePause(),'primary')]});
  }

  spawn(kind,x,z,omen=null,override=null) {
    const base=override??enemySpec(this.stage,kind);
    const bodyScale=kind==='boss'?(base.bodyScale??2):1;
    const spec=bodyScale>1||omen?{...base,height:base.height*bodyScale}:base;
    if(omen){
      spec.hp=Math.round(spec.hp*1.22);spec.tint=omen.tint;spec.name=spec.name+' · '+omen.name;
      if(omen.id==='husk')spec.guard=true;
      if(omen.id==='hunt'){spec.speed*=1.16;spec.hurt*=1.12;}
    }
    const unit = {
      kind,spec,base,bodyScale,x,z,omen,hp:spec.hp,face:x>0?-1:1,phase:random(0,TAU),attack:null,cool:random(.55,1.22),
      kx:0,kz:0,stun:0,flash:0,age:0,step:0,recover:0,move:0,chill:0,exposed:0,bossPhase:0,phaseGuard:0,summons:0,morale:0,
      guardOpen:0,reaction:null,motion:null,frozen:0,
      visual:this.view.createActor(spec.frame,spec.height),
    };
    if(spec.mirrorEcho)this.view.equip(unit.visual,spec.mirrorWeapon);
    else if (kind==='boss'||spec.model||spec.bestiary) this.view.prepareBoss(unit.visual,spec,kind==='boss');
    else if(spec.effigy)this.view.prepareEffigy(unit.visual,spec.effigy);
    if(kind==='boss'&&this.battleTechniques&&!this.practiceRun?.rehearsal)unit.combatPart=bodyPart(unit);
    this.bound(unit);
    const clearance=.45*bodyScale;
    if (this.isBlocked(unit,clearance)) {
      const angle=this.stage.bearing;
      for (let index=0;index<8;index++) {
        const turn=angle+index*TAU/8;
        unit.x=x+Math.cos(turn)*2.05;
        unit.z=z+Math.sin(turn)*2.05;
        this.bound(unit);
        if (!this.isBlocked(unit,clearance)) break;
      }
    }
    this.enemies.push(unit);
    this.expeditionSharing?.notice(unit);
    if(kind==='boss'&&!this.roomReversal)this.reversalPending=true;
    this.view.spark(unit.x,.27,unit.z,spec.tint,12,.68,spec.effect);
    return unit;
  }

  startWave() {
    const {waves,guardian,floor}=this.stage;
    this.worldExpedition?.exploration.wave(this.wave);
    this.campaign?.field.wave();
    const units = shuffle(waves[this.wave]);
    const omen=eliteOmen(this.stage,this.wave,this.arenaSeed,units.some(kind=>kind!=='boss'))??
      (this.stage.chapterTravel==='expedient'&&this.wave===0&&units.some(kind=>kind!=='boss')?afflictions[floor%afflictions.length]:null);
    const staged=this.expeditionPace()&&floor>1;
    const {opening,reserves}=waveBeats(units,omen,staged);
    let head,elite;
    for(const entry of opening){
      const unit=this.spawnWaveEntry(entry);
      if (unit.kind==='boss') head=unit;
      if(unit.omen)elite=unit;
    }
    const visitor=this.wave===waves.length-1?this.plannedVisitor(this.stage):null;
    this.waveArrival=reserves.length?{entries:reserves,next:this.t+(head?1.25:1.05),announceElite:!head&&!visitor}:null;
    if(visitor){
      this.rareEncounterFloor=this.stage.floor;
      this.audio.danger=true;
      const unit=this.spawn('boss',-2.8,-4.0,null,monsterBattle(visitor,this.stage.floor,this.difficulty));
      unit.phaseGuard=.75;
      unit.recover=1.16;
      this.ui['boss-echo-name'].textContent=textForLocale(visitor.name);
      this.view.bossCue(unit,'entrance');
      this.announce('契約異象',visitor.name,unit.spec.signature,2.1);
      this.audio.boss(unit.spec.effect);
    }
    this.startDelay = Infinity;
    this.wave++;
    const boss=!!head;
    this.objective(boss ? '擊敗 '+guardian.name : '清除敵人 · '+this.wave+' / '+waves.length+
      (guardian?' · 頭目尚未現身':visitor?' · '+visitor.name:' · '+patterns[this.stage.hazard])+(elite?' · '+elite.omen.name:''));
    if(this.stage.floor===1&&this.wave===1&&this.openingPace()){
      const tip=this.ui['school-toast'];
      tip.textContent=textForLocale('連按攻擊，第三擊命中後按技能接招。');
      tip.hidden=false;
      this.schoolToast=5;
    }
    if(elite&&!boss&&!visitor)this.announce('夜祭異變',elite.spec.name,elite.omen.detail,1.75);
    if (boss) {
      this.arenaSeed=(this.arenaSeed+0x9e3779b9)>>>0;
      const prepared=this.stageEncounter;
      this.bossArena=new BossArena(this,bossArenas.get(this.stage.floor),head,this.arenaSeed,
        prepared?.seed===this.arenaSeed?prepared.layout:undefined);
      const visuals=prepared?.seed===this.arenaSeed?prepared:null;
      if(visuals)this.stageEncounter=null;
      else this.clearStageEncounter();
      this.view.setBossArena(this.bossArena,visuals);
      prepareEncounterSeals(this,head);
      head.phaseGuard=1.17;
      head.recover=1.04;
      this.ui['boss-name'].textContent=textForLocale(guardian.name);
      this.ui['boss-primary'].hidden=false;
      this.ui['boss-hud'].hidden = false;
      const extra=twinSpec(this.stage);
      if(extra){
        if(staged)this.twinArrival={spec:extra,next:this.t+twinArrivalDelay};
        else this.spawnTwin(extra);
        this.objective('擊敗兩名頭目 · 全數擊倒後出口會打開');
      }
      this.view.bossCue(head,'entrance');
      this.audio.boss(guardian.effect);
      this.announce('第 '+this.stage.floor+' 關 · '+(extra?'雙頭目':'頭目'),guardian.name,extra?'同行：'+extra.name:guardian.signature,2.35);
    }
    this.worldExpedition?.followup();
  }

  spawnWaveEntry({kind,slot,omen}){
    const positions=this.stage.positions;
    const {x,z}=kind==='boss'?{x:0,z:-3.2}:
      this.worldExpedition?.exploration.wavePosition(slot)??positions[slot%positions.length];
    return this.spawn(kind,x+random(-.46,.46),z+random(-.46,.46),omen);
  }

  spawnTwin(spec,offset=0){
    const side=this.escape.x>0?1:-1;
    const echo=this.spawn('boss',this.escape.x*.65+side*3.45,-4.95,null,spec);
    echo.phaseGuard=1.30-offset;echo.recover=2.35-offset;echo.cool=2.65-offset;
    this.ui['boss-echo'].hidden=false;
    this.ui['boss-echo-name'].textContent=textForLocale(spec.name);
    this.view.bossCue(echo,'entrance');
  }

  advanceWaveArrival(){
    const twin=this.twinArrival, wave=this.waveArrival;
    if(!twin&&!wave)return;
    if(this.enemies.some(unit=>unit.phaseChange))return;
    if(twin){
      if(this.t<twin.next)return;
      this.twinArrival=null;
      this.spawnTwin(twin.spec,twinArrivalDelay);
      return;
    }
    if(!this.enemies.length)wave.next=Math.min(wave.next,this.t+.21);
    if(this.t<wave.next)return;
    const unit=this.spawnWaveEntry(wave.entries.shift());
    if(unit.omen&&wave.announceElite)this.announce('夜祭異變',unit.spec.name,unit.omen.detail,1.45);
    if(wave.entries.length)wave.next=this.t+.21;
    else this.waveArrival=null;
  }

  briefBoss(){
    const stage=this.stage;
    const content=document.createElement('div');
    content.className='boss-briefing';
    const lines=briefingLines(bossArenas.get(stage.floor));
    const chamber=this.worldExpedition?.chamberHint();
    if(chamber)lines.push(chamber);
    if(feintAttacks(enemySpec(stage,'boss')).length)lines.push([
      local('留意變招','留意变招','Read the follow-up','派生技を見極める'),
      local('抬手後見金光同升調，向側面避直突。見紅光同沉音，就離開橫掃範圍。',
        '抬手后出现闪金和升调，向侧面躲开直刺。出现红光和低音，离开横扫范围。',
        'A gold glint and rising note signal a thrust. Dodge sideways. A red glint and low note signal a sweep. Step back to avoid the sweep.',
        '金色の光と上がる音は突き。横へ回避。赤い光と低い音は薙ぎ払い。後ろに下がってかわそう。'),
    ]);
    for(const [title,copy] of lines){
      const section=document.createElement('section');
      const label=document.createElement('b'), instruction=document.createElement('p');
      label.textContent=title;
      instruction.textContent=copy;
      section.append(label,instruction);
      content.append(section);
    }
    this.ui.announce.classList.remove('visible');
    this.state='boss-briefing';
    const begin=makeButton(local('開始戰鬥','开始战斗','Start battle','戦闘開始'),()=>{
      if(this.state!=='boss-briefing'||this.stage!==stage)return;
      this.bossBriefed=true;
      this.state='play';
      this.closeModal();
      this.startWave();
      this.renderUI();
      this.view.canvas.focus({preventScroll:true});
    },'primary');
    this.openModal({kind:'boss-briefing',mark:'◇',kicker:local('頭目戰前提示','首领战前提示','Before the boss fight','戦闘前のヒント'),
      title:stage.guardian.name,content,buttons:[begin],focus:begin});
  }

  screenDirection(x,y,center=this.view.project(this.hero.x,.8,this.hero.z)) {
    const h = this.hero;
    const right=this.view.project(h.x+1,.8,h.z);
    const down=this.view.project(h.x,.8,h.z+1);
    const rx=right.x-center.x,ry=right.y-center.y,zx=down.x-center.x,zy=down.y-center.y;
    const det=rx*zy-ry*zx;
    if(Math.abs(det)<=.01)return null;
    const dx=(x*zy-y*zx)/det,dz=(rx*y-ry*x)/det;
    const length=Math.hypot(dx,dz);
    return length>0?[dx/length,dz/length]:null;
  }

  skillAim(drag,eligible=null) {
    const h=this.hero, form=activeAwakening(this);
    const range=form?(form.host??form.figure.unit).spec.reach:h.spellRadius;
    let direction,reach=range;
    if(drag){
      direction=this.screenDirection(drag.x,drag.y);
      reach*=drag.strength;
    }else{
      const selected=this.bossTargeting?.unit();
      const lock=!eligible||eligible(selected)?bossTargetHeading(h,selected):null;
      if(lock){
        direction=[lock.dx,lock.dz];
        reach=Math.min(lock.gap,range);
      }else{
        let nearest=Infinity;
        for(const enemy of this.enemies){
          const unavailable=eligible?!eligible(enemy):enemy.hp<=0||enemy.possessed||enemy.turnedUntil>this.t||enemy.age<.23;
          if(unavailable)continue;
          const x=enemy.x-h.x,z=enemy.z-h.z,gap=Math.hypot(x,z);
          const maxGap=range+(enemy.kind==='boss'?.65*(enemy.bodyScale??1):.22);
          if(gap<=.03||gap>=nearest||!eligible&&gap>maxGap)continue;
          nearest=gap;
          direction=[x/gap,z/gap];
          reach=Math.min(gap,range);
        }
      }
    }
    const [dx,dz]=direction??(drag||eligible?[h.dx,h.dz]:this.aim({},range));
    const center={x:h.x+dx*reach,z:h.z+dz*reach};
    this.bound(center);
    return {dx,dz,center};
  }

  aim(input, range=basicReach(this)+.86) {
    const h = this.hero;
    const sigil=this.advancedCombat?.target;
    if(input.aim){
      const center=this.view.project(h.x,.8,h.z);
      const x=input.aim.x-center.x,y=input.aim.y-center.y;
      const direction=Math.hypot(x,y)>7?this.screenDirection(x,y,center):null;
      if(direction)return direction;
    }else{
      const rope=this.roomReversal?.rope;
      const ropeAim=rope?.hp>0&&distance(h,rope)<2.1?bossTargetHeading(h,rope):null;
      if(ropeAim)return [ropeAim.dx,ropeAim.dz];
      const coreAim=sigil&&distance(h,sigil)<Math.min(1.47,range)?bossTargetHeading(h,sigil):null;
      if(coreAim)return [coreAim.dx,coreAim.dz];
      const target=this.bossTargeting?.unit();
      const part=this.battleTechniques?.aimPart(this,range,target);
      const lock=bossTargetHeading(h,part??target);
      if(lock)return [lock.dx,lock.dz];
    }
    let nearest = null;
    let shortest = Infinity;
    const anchors=this.bossArena?.targets??[];
    for (const foe of [...anchors,...this.enemies,...this.breakables(),...(sigil?[sigil]:[])]) {
      const d = distance(h,foe);
      const priority=foe.kind==='arenaAnchor'?.50:foe.kind==='breakable'?1.35:foe===sigil?.52:1;
      if (foe.hp>0&&!foe.possessed&&!(foe.turnedUntil>this.t) && d*priority<shortest && d<range+(foe.kind==='boss'?.65*(foe.bodyScale??1):0)) {
        nearest = foe;
        shortest = d*priority;
      }
    }
    if (nearest) {
      const gap=distance(h,nearest);
      if (gap>.03) return [(nearest.x-h.x)/gap,(nearest.z-h.z)/gap];
    }
    return [h.dx,h.dz];
  }

  updateHero(dt,input) {
    const h = this.hero;
    h.atk -= dt;
    h.comboLeft -= dt;
    h.attackAge += dt;
    h.rollCool -= dt;
    h.spellCool -= dt;
    h.linkFlash -= dt;
    if (h.link?.until>0 && h.link.until<=this.t) h.link=null;
    h.invulnerable -= dt;
    h.ward -= dt;
    if (h.ward<=0) {h.linkWard=false;h.relicCounter=null;}
    if (h.linkGuard&&(h.linkGuard.left-=dt)<=0) h.linkGuard=null;
    h.surge -= dt;
    h.snared-=dt;
    h.lanternOut=Math.max(0,h.lanternOut-dt);
    h.snuffCooldown-=dt;
    h.flash = Math.max(0,h.flash-dt*4.3);
    if(stepEncounterClimb(this,input))return;
    if(h.braceDown){
      h.braceDown.time-=dt;
      if(h.braceDown.time<=0)h.braceDown=null;
      else if(this.buffered.dodge>0)recoilOil(h);
      else return;
    }
    const movement = Math.hypot(input.x,input.z);
    if (movement>.07 && h.rolling<=0 && !h.slash) {
      h.dx = input.x/movement; h.dz = input.z/movement;
      if (Math.abs(h.dx)>.14) h.face = Math.sign(h.dx);
    }
    if (this.buffered.dodge>0 && h.rollCool<=0 && h.rolling<=0) {
      const direction=this.buffered.dodgeDirection;
      const early=cancelRecovery(h,this.t);
      this.battleTechniques?.armedRoll(h,this.t);
      this.buffered.dodge=0;
      this.buffered.dodgeDirection=null;
      const short=direction?.[2]===.58;
      h.rolling = h.rollDuration = short?.19:early?.23:.30;
      h.rollSpeed=13.6*.30/h.rollDuration*(short?.58:1)*(h.technique==='stride'?1.18:1);
      h.rollCool = h.rollTime;
      h.invulnerable = Math.max(h.invulnerable,short?.23:.35);
      h.rollX = direction?.[0]??(movement>.07 ? input.x/movement : h.dx);
      h.rollZ = direction?.[1]??(movement>.07 ? input.z/movement : h.dz);
      if(direction) {
        h.dx=h.rollX; h.dz=h.rollZ;
        if(Math.abs(h.dx)>.14) h.face=Math.sign(h.dx);
      }
      h.rollOrigin={x:h.x,z:h.z};
      if(h.echoReady>this.t){
        h.echoDecoy={...h.rollOrigin,until:this.t+1.4};
        h.echoReady=0;
        this.view.libraryCast('smoke-puff','area',h.echoDecoy,.82,0xbcbaff,'void');
      }
      this.zoneRules?.roll();
      if(!this.testRun&&!this.practiceRun&&!this.duelMonster)this.highlights?.mark('roll',this.t,h);
      if (h.slash) h.atk=Math.min(h.atk,.20);
      this.interruptLink();
      h.slash = null;
      h.attackAge = 1;
      h.motion=null;
      this.audio.play('roll');
      this.view.spark(h.x,.2,h.z,early?0xffe4a8:0xe5b17b,13,.6);
    }
    if (h.rolling>0) {
      const previous=h.rush?{x:h.x,z:h.z}:null;
      this.moveUnit(h,h.rollX*h.rollSpeed*dt,h.rollZ*h.rollSpeed*verticalMoveScale*dt,.38);
      if (previous) rushHit(this,previous);
      h.rolling -= dt;
      h.vx = h.rollX * 4; h.vz = h.rollZ * 4 * verticalMoveScale;
      const rehearsal=this.practiceRun?.rehearsal;
      if (h.rolling<=0) {
        if(h.rollOrigin&&!rehearsal)giftRoll(this,h.rollOrigin);
        h.rollOrigin=null;
        if (h.rushLink) finishLinkedRush(this);
        h.rush=null;
        h.rushLink=null;
      }
      if (h.rolling<=0 && h.ember && !rehearsal) {
        this.view.libraryCast('fire-explosion','area',h,2.10,0xff783c,'fire',{duration:.68,primary:false});
        for (const foe of this.enemies) if (distance(h,foe)<2.1) this.hit(foe,h.ember,h,.6,undefined,undefined,undefined,'blessing');
      }
      if (h.rolling<=0 && !rehearsal) this.view.feedback.addTrauma?.(.08);
    } else {
      const haste=h.relicHaste?.until>this.t?h.relicHaste.speed:1;
      const handling=h.slash?movementWhileAiming(h.slash.move,h.attackAge,h.slash.timing.hits[0].at,h.combo===3):h.attackAge<.18?.65:1;
      const speed = h.moveSpeed*haste*handling*(h.snared>0?.57:1)*(input.guardSpeed??1);
      const drag = blend(movement>.07?18:22,dt);
      h.vx += (input.x*speed-h.vx)*drag;
      h.vz += (input.z*speed*verticalMoveScale-h.vz)*drag;
      this.moveUnit(h,h.vx*dt,h.vz*dt,.38);
      const canFight=!this.discovery;
      while (h.slash?.timing&&h.attackAge>=h.slash.timing.hits[h.slash.next].at) this.landSlash();
      const spellAim=this.buffered.spellAim;
      const manual=this.buffered.spell>0&&!!spellAim?.drag;
      const detonate=this.expeditionKit?.canDetonate(this.t);
      const ready=manual||detonate?null:this.readyLink();
      const waitForHit=!manual&&h.link?.pending&&!h.link.contacts.length;
      const queuesFinisher=!manual&&!ready&&h.combo===2&&h.comboLeft>0&&h.atk<=.12&&this.buffered.strike>0;
      const form=activeAwakening(this);
      const formReady=form&&(form.figure||h.atk<=0)&&this.t>=form.deck.next&&!(form.host??form.figure.unit).attack;
      const cast=canFight&&!h.slash&&this.buffered.spell>0&&(form?formReady:detonate||h.spellCool<=0&&!waitForHit&&!queuesFinisher);
      if (cast) {
        this.buffered.spell=0;
        this.buffered.spellAim=null;
        this.cast({...input,spellAim},ready);
      } else if (canFight && !h.slash && this.buffered.strike>0
          && (form?formReady:h.atk<=0&&!(waitForHit&&this.buffered.spell>0&&h.spellCool<=0))) {
        this.buffered.strike=0;
        this.attack(input);
      }
    }
    this.bound(h);
    if(this.advancedCombat?.ledge)h.terrainLift=ledgeLift(this.advancedCombat.ledge,h);
    h.move += (Math.min(1,Math.hypot(h.vx,h.vz)/5)-h.move)*blend(14,dt);
    syncAwakening(this);
    if (this.discovery) {
      const near=this.closeToClue();
      if(!near&&this.worldExpedition?.prompt(input))return;
      this.ui.inspect.hidden=!near;
      if (near) {
        this.ui.inspect.querySelector('span').textContent=textForLocale(this.discovery.action);
        if (input.interact) this.interact();
      }
      return;
    }
    if(this.storyExpedition?.updateRescuePrompt(input))return;
    if(this.campaign?.interact(true)){
      if(input.interact)this.campaign.interact(false);
      return;
    }
    if(this.relicStake?.until>this.t&&distance(h,this.relicStake)<1.18){
      this.ui.inspect.hidden=false;
      this.ui.inspect.querySelector('span').textContent=local('拔返長針','拔回长针','Retrieve the javelin','投げ槍を回収');
      if(input.interact)this.interact();
      return;
    }
    const encounterAction=encounterPrompt(this);
    if(encounterAction){
      this.ui.inspect.hidden=false;
      this.ui.inspect.querySelector('span').textContent=encounterAction[1];
      if(input.interact)useEncounterPrompt(this);
      return;
    }
    if(this.worldExpedition?.prompt(input)||this.roomReversal?.updatePrompt(input))return;
    if(this.escape?.ready){
      this.ui.inspect.hidden=true;
      return;
    }
    if(this.pursuitLamp?.near(h)){
      this.ui.inspect.hidden=false;
      this.ui.inspect.querySelector('span').textContent=this.pursuitLamp.label();
      if(input.interact)this.interact();
      return;
    }
    const arenaPoint=this.bossArena?.nearby(h);
    if (arenaPoint) {
      this.ui.inspect.hidden=false;
      this.ui.inspect.querySelector('span').textContent=textForLocale(this.bossArena.label(arenaPoint));
      if (input.interact) this.interact();
      return;
    }
    this.ui.inspect.hidden=true;
  }

  bound(unit) {
    unit.z=clamp(unit.z,roomBounds.minZ,roomBounds.maxZ);
    unit.x=clamp(unit.x,roomBounds.minX,roomBounds.maxX);
  }

  breakables() {return this.escape?.barricades.filter(item=>item.hp>0)??[];}

  isBlocked(unit,margin,previous) {
    return this.stage.props.some(prop=>overlapsObstacle(unit,prop,margin))
      ||!!this.view.landscape?.solid.some(prop=>overlapsObstacle(unit,prop,margin))
      ||!!this.escape?.barricades.some(item=>item.hp>0&&overlapsObstacle(unit,item,margin))
      || !!this.worldExpedition?.blocked(unit,margin,previous)
      || !!this.campaign?.blocked(unit,margin,previous)
      || !!this.bossArena?.blocks(unit,margin,previous)
      || !!this.roomReversal?.blocks(unit,margin,previous);
  }

  moveUnit(unit,dx,dz,margin) {
    const oldX=unit.x, oldZ=unit.z;
    if(dx===0&&dz===0&&oldX>=roomBounds.minX&&oldX<=roomBounds.maxX
      &&oldZ>=roomBounds.minZ&&oldZ<=roomBounds.maxZ)return 0;
    unit.x+=dx;
    this.bound(unit);
    if (this.isBlocked(unit,margin,{x:oldX,z:oldZ})) unit.x=oldX;
    const nextX=unit.x;
    unit.z+=dz;
    this.bound(unit);
    if (this.isBlocked(unit,margin,{x:nextX,z:oldZ})) unit.z=oldZ;
    return Math.hypot(unit.x-oldX,unit.z-oldZ);
  }

  weaponShot(dx,dz,target) {
    const hero=this.hero;
    const fallback={x:hero.x,y:.92,z:hero.z,dx,dz};
    if(!this.heroVisual?.weapon?.mount)return fallback;
    hero.projectileAim={dx,dz,until:this.t+.14};
    this.poseHero(0);
    const shot=this.view.weaponOrigin(this.heroVisual,dx,dz,target)??fallback;
    hero.projectileAim={dx:shot.dx,dz:shot.dz,until:this.t+.14};
    return shot;
  }

  aimedWeaponShot(target) {
    const hero=this.hero;
    const distance=Math.hypot(target.x-hero.x,target.z-hero.z);
    const origin=distance>.08?this.weaponShot((target.x-hero.x)/distance,(target.z-hero.z)/distance,target)
      :this.weaponShot(hero.dx,hero.dz,target);
    const {dx,dz}=origin;
    const reach=Math.max(.08,(target.x-origin.x)*dx+(target.z-origin.z)*dz);
    return {origin,dx,dz,reach};
  }

  attack(input) {
    const h = this.hero;
    const formAim=!input.aim&&activeAwakening(this)&&this.bossTargeting?.unit()?this.skillAim():null;
    if(castAwakeningMove(this,input,formAim))return;
    h.projectileAim=null;
    h.recoveryDodge=0;
    const [dx,dz] = this.aim(input);
    h.dx = dx; h.dz = dz;
    if (Math.abs(dx)>.12) h.face = Math.sign(dx);
    h.combo = h.comboLeft>0 ? h.combo%3+1 : 1;
    this.practiceRun?.coach?.attack(h.combo);
    const baseMove=handlingMove(this,comboMove(this.weapon,h.combo),h,dx,dz);
    const charge=this.advancedCombat?.charge()??0;
    const move=charge?{...baseMove,stanceCharge:charge,
      wind:baseMove.wind*(charge===1?.56:.72),cycle:baseMove.cycle*(charge===1?1.03:.91),
      force:baseMove.force*(1+charge*.80),step:baseMove.step+charge*.17}:baseMove;
    this.mirrorMemory?.remember(this.weapon,'strike',move.shape);
    const speed=(this.branchCombat.activeMaw?.speed??1)*(h.relicHaste?.until>this.t?h.relicHaste.speed:1);
    const timing=comboTiming(this.weapon,move,h.attackPeriod/speed);
    h.comboLeft=timing.cycle+.57;
    h.atk=h.atkTotal=timing.cycle;
    h.attackAge = 0;
    h.slash={dx,dz,move,timing,next:0,step:h.combo,confirmed:false};
    if (h.combo===3) {
      h.link={pending:true,until:0,window:linkWindow+linkResonances.wind.window[h.resonance.wind],contacts:[],dx,dz};
      h.slash.link=h.link;
    }
    heroAction(h,'strike',move,timing);
    this.audio.attack(this.weapon.id,h.combo,'wind');
  }

  landSlash() {
    const h=this.hero, strike=h.slash;
    const {dx,dz}=strike;
    const move=strike.move??comboMove(this.weapon,h.combo);
    const step=strike.step??h.combo;
    const index=strike.next??0;
    const pulse=strike.timing?.hits[index];
    if (!strike.timing||++strike.next>=strike.timing.hits.length) h.slash=null;
    if (index===0&&move.step) this.moveUnit(h,dx*move.step,dz*move.step,.38);
    const final=step===3;
    if(final&&index===0)this.zoneRules?.heavyStrike();
    const link=strike.link;
    const confirm=hits=>{
      if (!hits||this.state!=='play') return;
      this.triggerHitstop(final?.071:.029,final?'heavy':'light');
      this.view.feedback.kick(final?.184:.043,final?.235:.16,Math.atan2(dz,dx));
      if (final&&!strike.confirmed) invokeSchool(this,'wind');
      strike.confirmed=true;
    };
    this.audio.attack(this.weapon.id,step,'release',index);
    if(move.stanceCharge===1&&index===0){
      this.view.spark(h.x+dx*.75,.56+(h.terrainLift??0),h.z+dz*.75,this.weapon.tone,this.view.mobile?6:12,.94,'gold',Math.atan2(dz,dx));
      this.view.feedback.kick(.074,.16,Math.atan2(dz,dx));
    }
    confirm(strikeWith(this,dx,dz,move,pulse?.power??1,confirm,(unit,kind)=>{
      if(kind==='block')this.audio.weaponContact?.('glance');
      else if(readyRecovery(this,strike,unit)&&!this.view.feedback.subdued)
        this.view.spark(h.x+dx*.55,1.02,h.z+dz*.55,0xffeec0,this.view.mobile?4:8,.58,'gold');
      if(link){
        this.confirmLink(link,unit,kind);
        giftFinisher(this,strike,unit,kind);
      }
    },strike));
    if(!strike.timing||index===strike.timing.hits.length-1){
      const elapsed=strikeTravel(move,basicReach(this)*move.reach,true);
      const miss=()=>{
        if(strike.confirmed)return;
        this.audio.weaponContact?.('miss');
        if(h.steadiedEdge&&this.enemies.some(unit=>unit.hp>0&&distance(unit,h)<basicReach(this)+1.7))
          h.emptyStep=Math.min(2,(h.emptyStep??0)+1);
      };
      if(elapsed)this.schedule(elapsed+.005,miss);
      else miss();
    }
    if (link) {
      const travel=strikeTravel(move,basicReach(this)*move.reach,true);
      const settle=()=>{
        link.pending=false;
        if(!link.contacts.length)this.practiceRun?.coach?.miss();
        if (h.link===link&&!link.contacts.length) h.link=null;
      };
      if (travel) this.schedule(travel+.001,settle);
      else settle();
    }
  }

  confirmLink(link,unit,kind) {
    const h=this.hero;
    if (h.link!==link||link.contacts.some(mark=>mark.unit===unit)) return;
    if(h.spellCool>link.window){
      this.practiceRun?.coach?.cooling(unit);
      return;
    }
    const first=link.contacts.length===0;
    if (link.contacts.length===6&&kind==='break'&&!link.contacts.some(mark=>mark.kind==='break')) link.contacts.pop();
    if (link.contacts.length<6) link.contacts.push({unit,kind,x:unit.x,z:unit.z});
    if (first) {
      link.until=this.t+link.window;
      if (h.spellCool<=0) this.audio.link(this.weapon.id,false);
    }
    this.practiceRun?.coach?.arm(link,unit,kind);
    if (this.weapon.id==='flameblade'&&link.contacts.length<=3) {
      this.view.libraryCast('burning-ground','area',unit,.72,this.weapon.tone,'fire',{duration:.92,primary:false});
    }
    if (this.weapon.id==='stormbow'&&first) this.view.spark(unit.x,1.04,unit.z,this.weapon.tone,9,.79);
  }

  readyLink() {
    const h=this.hero;
    return h.spellCool<=0&&h.link?.until>this.t?h.link:null;
  }

  interruptLink() {
    if (this.hero.link?.pending&&!this.hero.link.contacts.length) {
      this.practiceRun?.coach?.miss();
      this.hero.link=null;
      this.buffered.spell=0;
    }
  }

  cast(input,link=this.readyLink()) {
    const h = this.hero;
    this.practiceRun?.coach?.cast(link,this.t);
    const aim=link?null:input.spellAim?.resolved??((input.spellAim||!input.aim&&this.bossTargeting?.unit())
      ?this.skillAim(input.spellAim?.drag):null);
    this.view.releaseSigil();
    if(castAwakeningMove(this,input,aim))return;
    if(this.expeditionKit?.detonate(this))return;
    const originalCool=h.spellTime;
    const paired=link&&this.expeditionKit?.exchange(this.weapon);
    if(paired)this.equip(paired,null,true);
    const weapon=this.weapon, performance=relicPerformances[weapon.id];
    const mod=this.expeditionKit?.modified(weapon);
    const hunter=!mod&&(this.pursuitLamp?.consumeEcho(weapon)
      ||this.defeatedHunters?.has(weapon.id)&&hunterFormReady(this.defeatedHunters,weapon,Math.random()));
    const fusion=link&&!hunter&&!mod?this.fusionForLink(link):null;
    const variant=hunter||mod||fusion?.ultimate?null:alternateRelic(this,this.relicSkillDraw?.take(weapon.id));
    if(h.relicAugments?.burn||h.relicAugments?.drain){
      const landing=aim?.center??link?.contacts.at(-1)?.unit??this.skillAim().center;
      relicBlessingCast(this,{x:landing.x,z:landing.z},this.weapon);
    }
    const direction=aim?[aim.dx,aim.dz]:this.aim(input,Math.max(h.reach+.8,h.spellRadius+.55));
    const target=aim?.center??targetCenter(this,...direction,h.spellRadius);
    this.bound(target);
    const visualAim=aim??{dx:direction[0],dz:direction[1],center:target};
    const cost=paired?Math.max(originalCool,h.spellTime):h.spellTime;
    h.spellCool=this.weeklyRules?.cooldown(cost,this.t)??cost;
    this.mirrorMemory?.remember(weapon,'skill',weapon.spell?.action);
    h.link=null;
    const sustained=['boss','form','berserk','mirror','convert','summon'].includes(weapon.awakening?.kind);
    const cue=hunter?null:{weapon,aim:visualAim,source:link?'link':'skill',variant:!!variant,
      name:variant?relicVariantName(weapon,variant):weapon.skill,
      until:this.t+(sustained||weapon.spell?.action==='minion'?8:4.6)};
    h.skillContact=cue;
    const release=(heading,look)=>{
      this.worldExpedition?.exploration.react(look.center,weapon.element,Math.min(h.spellRadius,.93));
      this.view.castElements(h,weapon,heading);
      if(hunter)this.view.relicArea(weapon,h,1.7,{asset:'astral-gate'});
    };
    if(mod){
      const direction=link?[link.dx,link.dz]:[visualAim.dx,visualAim.dz];
      const center=link?.contacts.at(-1)?.unit??visualAim.center;
      const mark={dx:direction[0],dz:direction[1],center:{x:center.x,z:center.z}};
      h.dx=mark.dx;h.dz=mark.dz;
      if(Math.abs(h.dx)>.12)h.face=Math.sign(h.dx);
      h.attackAge=0;
      const wind=.13,recovery=.38;
      heroAction(h,link?'link':'cast',link?skillLinks[weapon.id]:null,{cycle:recovery,hits:[{at:wind}]},performance);
      h.atk=h.atkTotal=recovery;
      h.combo=h.comboLeft=0;
      h.linkFlash=link ? .6 : 0;
      h.linkFusion=null;
      this.audio.skillAnticipation(weapon.id,wind);
      this.schedule(wind,()=>{
        if(this.hero!==h||this.weapon!==weapon)return;
        this.expeditionKit.invoke(this,mark,!!link);
        this.audio.arm(weapon.id);
        if(link)giftCast(this,link);
        invokeSchool(this,'fire');
      });
      return;
    }
    if(hunter){
      release(direction,visualAim);
      const spec=relicHunterSpec(this.weapon,this.stage.floor,this.difficulty);
      startBossForm(this,{spec,phase:1},h.spellDamage,link?'link':'skill');
      h.atk=Math.max(h.atk,.16);
      this.audio.arm(this.weapon.id);
    }else if (link) {
      const profile=skillLinks[weapon.id];
      const wind=profile.wind+(fusion?.ultimate?.065:0);
      const recovery=.22-linkResonances.wind.recovery[h.resonance.wind];
      const linkAim={dx:link.dx,dz:link.dz,center:link.contacts.at(-1)?.unit??visualAim.center};
      if(cue)cue.aim=linkAim;
      this.view.prepareSkill(h,weapon,linkAim,this.heroVisual,wind);
      const perform=direction=>{
        release(direction,linkAim);
        this.audio.link(weapon.id,true);
      };
      if (fusion?.ultimate) {
        if(cue)cue.variant=false;
        h.dx=link.dx;h.dz=link.dz;
        if(Math.abs(h.dx)>.12)h.face=Math.sign(h.dx);
        h.attackAge=0;
        this.schedule(wind,()=>perform([link.dx,link.dz]));
        launchUltimate(this,link,wind,fusion);
      } else {
        invokeLinkedArm(this,link,wind,fusion,perform,variant);
      }
      if (!h.rush) heroAction(h,'link',profile,{cycle:wind+recovery,hits:[{at:wind}]},performance);
      h.atk=h.rush ? .26 : wind+recovery;
      h.atkTotal=h.atk;
      h.combo=h.comboLeft=0;
      h.linkFlash=fusion?.ultimate?1.13:.77;
      h.linkFusion=fusion;
      if (h.resonance.ward) {
        h.linkGuard={left:2.8,scale:1-linkResonances.ward.guard[h.resonance.ward],fusion:fusion?.id==='counter'?fusion:null};
        this.view.libraryCast('ice-shield-study','area',h,1.34,0xa9eee0,'ice',
          {duration:.75,follow:h,primary:false});
      }
      giftCast(this,link);
    } else {
      const wind=Math.min(.13,Math.max(.067,(performance?.recovery??.36)*.23));
      h.dx=visualAim.dx;h.dz=visualAim.dz;
      if(Math.abs(h.dx)>.12)h.face=Math.sign(h.dx);
      h.attackAge=0;
      heroAction(h,'cast',null,{cycle:performance?.recovery??.36,hits:[{at:wind}]},performance);
      h.atk=Math.max(h.atk,.16+wind);
      this.view.prepareSkill(h,weapon,visualAim,this.heroVisual,wind);
      this.audio.skillAnticipation(weapon.id,wind);
      this.schedule(wind,()=>{
        if(this.weapon!==weapon||this.hero!==h)return;
        release(direction,visualAim);
        const age=h.attackAge;
        invokeArm(this,input,visualAim,variant);
        if(!h.rolling)h.attackAge=age;
        this.audio.arm(weapon.id);
        invokeSchool(this,'fire');
      });
      return;
    }
    invokeSchool(this,'fire');
  }

  schedule(delay, fire) {
    this.rituals.push({delay,fire});
  }

  awakeningBossSpec(kind) {
    return enemySpec(modeStage(stages[kind==='goat'?4:69],this.difficulty??difficulties.vigil),'boss');
  }

  awakeningMinionSpec(index){
    return enemySpec(this.stage,this.stage.zone.foes[(this.stage.chapter+index)%this.stage.zone.foes.length]);
  }

  rememberBoss(unit){
    const spec=unit.base??unit.spec;
    if(spec.mirrorEcho)return;
    const reference={floor:spec.sourceFloor??this.stage.floor,phase:unit.bossPhase??0};
    if(spec.relicWeapon)reference.hunter=spec.relicWeapon.id;
    if(spec.bestiary)reference.visitor=spec.bestiary.id;
    if(spec.reinforcement)reference.reinforcement=true;
    else if(spec.secondary&&!spec.bestiary)reference.twin=true;
    if(spec.chapterTrial)reference.reprise=true;
    this.latestBoss={spec,phase:reference.phase,reference};
  }

  restoreBossMemory(reference,checkpointFloor){
    if(!reference&&isCheckpoint(checkpointFloor)){
      const spec=enemySpec(modeStage(stages[checkpointFloor-1],this.difficulty),'boss');
      const phase=spec.phases.length;
      return {spec,phase,reference:{floor:checkpointFloor,phase}};
    }
    if(!reference)return null;
    const {floor,phase,hunter,visitor,twin,reinforcement,reprise}=reference;
    const stage=stages[floor-1],mode=this.difficulty;
    if(!stage)return null;
    const weapon=hunter&&arms.find(arm=>arm.id===hunter&&arm.guardian);
    const entry=visitor&&monsterCatalogue.find(monster=>monster.id===visitor);
    let spec;
    if(weapon)spec=relicHunterSpec(weapon,floor,mode);
    else if(entry)spec=monsterBattle(entry,floor,mode);
    else if(reinforcement)spec=wardenReinforcementSpecs(mode).find(copy=>copy.sourceFloor===floor);
    else if(twin)spec=twinSpec(modeStage(stage,mode));
    else if(!hunter&&!visitor)spec=enemySpec(modeStage(chapterStage(stage,reprise),mode),'boss');
    return spec?{spec,phase,reference}:null;
  }

  releaseEnemyForAwakening(unit) {
    if(unit.attack)unit.attack.interrupted=true;
    unit.attack=unit.motion=null;
    unit.frozen=unit.kx=unit.kz=0;
    this.hazards=(this.hazards??[]).filter(hazard=>{
      if(hazard.owner!==unit)return true;
      if(hazard.windup)hazard.windup.interrupted=true;
      if(hazard.visual)this.view.removeProjectile(hazard.visual);
      return false;
    });
  }

  queueRelicDetour() {
    if(this.state!=='play'||this.stage.boss||this.relicDetours.has(this.stage.floor)||this.pendingDetour
      ||this.practiceRun||this.duelMonster||this.discovery||this.enemies.some(u=>u.kind==='boss'&&u.hp>0))return false;
    const from=this.level;
    const choices=[];
    if(from>0&&!stages[from-1].boss)choices.push(from-1);
    if(from+1<stages.length)choices.push(from+1);
    if(!choices.length)return false;
    const destination=choices[Math.floor(Math.random()*choices.length)];
    this.pendingDetour={stage:this.stage,destination,at:this.t+.46};
    this.hero.invulnerable=Math.max(this.hero.invulnerable,.72);
    return true;
  }

  advanceRelicDetour() {
    const pending=this.pendingDetour;
    if(!pending||this.t<pending.at)return false;
    this.pendingDetour=null;
    if(pending.stage!==this.stage||this.discovery||this.enemies.some(u=>u.kind==='boss'&&u.hp>0))return false;
    this.relicDetours.add(pending.stage.floor);
    this.continueAfterReward(pending.destination);
    this.announce('神器覺醒',this.weapon.skill,'翻頁歧途已啟動，挑戰繼續計入排行榜。',2.6);
    return true;
  }

  updateRituals(dt) {
    const pending=this.rituals;
    this.rituals=[];
    for (const event of pending) {
      event.delay-=dt;
      if (event.delay>0) this.rituals.push(event);
      else event.fire();
    }
  }

  triggerHitstop(duration,tier='medium') {
    if(this.view?.feedback?.subdued||duration<=0)return false;
    const rank=tier==='break'?4:tier==='counter'?4:tier==='heavy'?3:tier==='medium'?2:1;
    const capped=Math.min(.11,duration);
    if(this.hitstopCooldown>0&&rank<=this.hitstopTier)return false;
    this.hitstop=Math.max(this.hitstop,capped);
    this.hitstopCooldown=.095;
    this.hitstopTier=Math.max(this.hitstopTier,rank);
    return true;
  }

  impact(unit,origin,kind,tint) {
    if (kind==='break'&&unit.attack) {
      if(['pounce','counterCharge','lance'].includes(unit.attack.pattern)&&unit.kind!=='boss'){
        unit.kx+=(unit.attack.dx??0)*3.4;unit.kz+=(unit.attack.dz??0)*3.4;
        unit.gravelSlide=this.t+.25;
      }
      unit.attack.interrupted=true;
      unit.attack=null;
      unit.motion=null;
    }
    recoil(unit,origin,kind);
    this.view.impact(unit,origin,kind,tint,unit===this.hero?this.heroVisual:unit.visual);
    const material=unit.spec?.guard||unit.visual?.bestiary?.pao?'armor':unit.spec?.effect==='stone'?'stone':'hide';
    this.audio.impact(kind,material);
    if (kind==='break') this.triggerHitstop(.083,'break');
  }

  counterFeedback(unit,source,exposed,weakness){
    if(this.practiceRun?.medals&&unit.kind==='boss')this.practiceRun.medals.counter=true;
    if(unit.kind==='boss'){
      if(exposed)disarmEncounter(this,unit);
      if(this.expeditionSummary?.counter(this.t))this.weeklyRules?.counter(this.hero);
    }
    if(!this.expeditionPace()||unit.kind!=='boss')return false;
    if(exposed)unit.counterStagger=this.t;
    if(this.t-(this.counterCueAt??-Infinity)<.24)return true;
    this.counterCueAt=this.t;
    if(!this.testRun)this.highlights?.mark('counter',this.t,Number.isFinite(source?.x)?source:unit);
    this.triggerHitstop(.09,'counter');
    this.audio.counterBeat?.(source.kind==='mirror'||weakness==='mirror');
    if(!unit.phaseChange){
      const prompt=this.stage.floor===5?'依家追擊！第三擊命中後按技能。':'趁頭目失衡追擊。';
      this.announce('場地反制',exposed?'頭目失衡':'反制成功',exposed?prompt:'',exposed?1.75:.95);
    }
    return true;
  }

  presentSkillContact(unit,origin,source){
    const cue=this.hero.skillContact;
    if(!cue||cue.source!==source||cue.until<=this.t)return;
    this.hero.skillContact=null;
    if(!this.testRun&&!this.practiceRun&&!this.duelMonster)this.highlights?.mark('skill',this.t,unit,
      cue.name??cue.weapon.skill);
    this.view.skillContact?.(unit,cue.weapon,source==='link',origin);
    if(!cue.variant)this.view.relicImpactVfx(cue,unit);
    if(!cue.variant&&cue.weapon.id==='han-spear'&&this.weapon===cue.weapon&&this.state==='play'){
      const stake=this.relicStake={x:unit.x,z:unit.z,until:this.t+3.65};
      this.view.warning('aura',unit.x,unit.z,.74,3.65,0,0,0x83e9cf,
        ()=>this.relicStake===stake&&stake.until>this.t);
    }
    if(!this.view.feedback.subdued&&this.state==='play')this.triggerHitstop(source==='link'?.047:.030,source==='link'?'medium':'light');
    this.audio.skillContact?.(cue.weapon.id,source==='link');
  }

  hit(unit,amount,origin,knock,tint=this.weapon.tone,weight,report,source,school,strike) {
    if(this.practiceRun?.rehearsal||this.isBossTransforming())return false;
    const crossfire=source==='crossfire';
    const boon=source==='counter'||crossfire?0:wardenBoon(this.hero,this.t);
    const remembered=this.hero.combatMemory&&(this.expeditionSummary?.counters??0)>=3&&this.t-(unit.counterStagger??-Infinity)<1.3;
    const damage=crossfire?amount:amount*(this.branchCombat.activeMaw?.damage??1)*(1+boon*.15)*(remembered?1.14:1)*nearAttackScale(this.hero,unit,origin,source);
    if (unit.kind==='arenaAnchor') return this.bossArena?.hit(unit,damage)??false;
    if (unit.kind==='arenaRope') return this.roomReversal?.cutRope(unit)??false;
    if (unit.kind==='bossPart') return this.battleTechniques?.hitPart(this,unit,damage)??false;
    if (unit.kind==='expandingSigil') return this.advancedCombat?.hitSigil(unit,damage)??false;
    if (unit.kind==='breakable') {
      if(unit.hp<=0)return false;
      unit.hp=Math.max(0,unit.hp-damage);
      const stone=unit.style==='urn'||unit.style==='stone',metal=unit.style==='chain'||unit.style==='gate';
      const grit=stone?0xb8ac9d:metal?0xffd579:0xbb8758;
      this.view.spark(unit.x,.42,unit.z,grit,unit.hp?5:14,metal?1.08:.81,metal?'flare':'stone');
      if(!unit.hp){this.view.lanternArt.smash(unit);this.audio.impact('break',unit.style==='urn'?'stone':'hide');}
      return true;
    }
    if (unit.hp<=0 || unit.possessed || unit.age<.23 || unit.phaseGuard>0 || unit.turnedUntil>this.t) return false;
    const boss=unit.kind==='boss';
    const primary=this.bossArena?.boss===unit;
    if (primary&&this.bossArena.locked) {
      this.bossArena.rejectHit(origin);
      return false;
    }
    const phaseBoundary=boss ? unit.spec.phases[unit.bossPhase]??0 : 0;
    const nextPhaseHp=phaseBoundary*unit.spec.hp;
    const heavy=weight==='heavy'||(!weight&&(Math.abs(knock)>=1.21||amount>=this.hero.damage*1.44));
    const adapted=this.advancedCombat?.adapt(unit,origin,source,strike,heavy)??1;
    const guard=!heavy&&source==='basic'&&this.fieldFormation?.coveringUnit(unit,origin);
    const seam=armorSeam(this.weapon,unit,origin,source);
    const shield=!seam&&unit.spec.guard&&unit.guardOpen<=0&&unit.attack&&unit.attack.time>unit.spec.time*.34;
    const before=unit.hp;
    unit.hp -= damage*adapted*bossDamageScale(unit,source,this.testRun)*plateDamage(unit,origin,source)
      *(unit.exposed>0?1.24:1)*(guard?.44:shield?(unit.omen?.id==='husk'&&!heavy?.55:.73):1);
    if (phaseBoundary) unit.hp=Math.max(nextPhaseHp,unit.hp);
    if(unit.hp<=0&&boss&&interceptBossFall(this,unit))return true;
    this.practiceRun?.damage?.record(source,before,unit.hp);
    if(source==='blessing')this.expeditionSummary?.damageBlessing(before,unit.hp,school);
    const kind=unit.hp<=0?'fall':heavy&&(shield||unit.attack?.moonAssist)?'break':shield||guard?'block':heavy?'heavy':'light';
    if(this.comfort?.current.damageReadout)this.damageReadout.add(unit,before-Math.max(0,unit.hp),kind,this.t);
    if(guard)this.view.spark(guard.x,guard.spec.height*.5,guard.z,0xf3d788,5,.67,'gold');
    if (kind==='break') {
      if(this.hero.decoyBlessing&&source==='basic')this.hero.echoReady=this.t+2.25;
      unit.guardOpen=1.48;
      unit.exposed=Math.max(unit.exposed,1.48);
    }
    const support=source==='support';
    if (!support||kind==='fall') {
      this.impact(unit,origin,kind,tint);
      unit.stun=Math.max(unit.stun,unit.kind==='boss'?.033:kind==='break'?.31:.14);
    } else this.view.spark(unit.x,unit.spec.height*.48,unit.z,tint,4,.65,'flare');
    if(source==='skill'||source==='link'){
      relicBlessingHit(this.hero,unit,before-Math.max(0,unit.hp));
    }
    const coach=this.practiceRun?.coach;
    if(source==='link'&&coach?.hit(unit)&&coach.goal)coach.newSeal=this.weaponMastery.award(coach.goal);
    if(this.hero.skillContact&&unit.hp<before)this.presentSkillContact(unit,origin,source);
    if (unit.raider && distance(this.hero,unit)<4.8) unit.lured=1.45;
    const len = Math.max(.05,distance(unit,origin));
    unit.kx += (unit.x-origin.x)/len*knock*4.4/unit.spec.mass;
    unit.kz += (unit.z-origin.z)/len*knock*4.4/unit.spec.mass;
    setImpactChain(this,unit,knock,heavy,source);
    const claimed=reclaimHealth(this.hero,unit,this.t,source,strike);
    if(claimed&&this.expeditionSummary)this.expeditionSummary.reclaimed=(this.expeditionSummary.reclaimed??0)+claimed;
    if (phaseBoundary && unit.hp<=nextPhaseHp) {
      this.advanceBossPhase(unit);
    }
    if(boss)this.expeditionSharing?.hit(unit,source,before,unit.hp);
    if (unit.hp<=0) {
      this.kills++;
      this.zoneRules?.defeat(unit);
      if(boss&&!unit.summoner){
        this.floorBossesDefeated++;
        if(!this.testRun&&!this.practiceRun&&!this.duelMonster&&this.highlights){
          this.highlights.mark('finish',this.t,unit);
          this.highlights.record(this.t,this.hero,this.enemies,this.hazards,this.bossArena,true);
          this.bossHighlight=this.highlights.finish()??this.bossHighlight;
        }
      }
      const h = this.hero;
      const beforeLeech=h.hp;
      h.hp = Math.min(h.maxHp,h.hp+h.leech);
      if(h.hp>beforeLeech)this.expeditionSummary?.blessingAid('star',{heal:h.hp-beforeLeech});
      if(unit.summoner)rewardWardenReinforcement(this);
      if(primary&&unit.spec.finalWarden)dismissWardenReinforcements(this,unit);
      this.fallen.push(unit);
      this.branchCombat.activeMaw?.defeat(this,unit);
      giftKill(this,unit);
      if(unit.spec.deathOmen||unit.omen?.id==='grudge')this.deathOmen(unit);
      if (boss) {
        this.rememberBoss(unit);
        this.view.bossCue(unit,'defeat');
        if(!unit.summoner&&this.startCombatCloseup(unit))this.view.bossFinishImpact(unit,origin);
      }
      unit.hunt?.defeat();
      if (unit.kind!=='boss' && (this.kills%4===0 || Math.random()<.10)) this.drop(unit);
    }
    report?.(unit,kind);
    if((source==='skill'||source==='link')&&unit.hp<before)
      this.worldExpedition?.exploration.react(unit,this.weapon.element,.34);
    return true;
  }

  isBossTransforming() {
    return isBossTransforming(this.enemies);
  }

  advanceBossPhase(unit) {
    const primary=this.bossArena?.boss===unit;
    unit.bossPhase++;
    unit.step=Math.max(unit.step,unit.bossPhase);
    const change=beginBossTransform(unit,primary,this.hero,this.buffered);
    this.hazards=this.hazards.filter(hazard=>{
      if(hazard.owner!==unit)return true;
      if(hazard.windup)hazard.windup.interrupted=true;
      if(hazard.visual)this.view.removeProjectile(hazard.visual);
      return false;
    });
    if(primary)this.bossArena.transform(unit.bossPhase);
    if(change.cinematic){
      this.objective(change.phase===1?'銀輪正在碎裂':'血冠正在崩裂');
      this.audio.impact('heavy','armor');
    }else{
      this.view.bossCue(unit,'phase');
      const terrain=primary?this.bossArena?.plan:null;
      this.announce(...phaseBanner(unit.spec,unit.bossPhase,terrain,primary&&this.bossArena?.aftershock),2.0);
      this.audio.boss(unit.spec.effect,true);
    }
  }

  tickBossTransform(unit,dt) {
    const change=unit.phaseChange;
    if(!change)return false;
    const previous=change.progress;
    change.elapsed+=dt;
    change.progress=Math.min(1,change.elapsed/change.duration);
    if(change.cinematic){
      const fracture=change.phase===2?.24:.12;
      if(previous<fracture&&change.progress>=fracture){
        this.audio.impact('break','armor');
        this.view.feedback.kick(.11,.28,Math.PI*.63);
      }
    }
    if(change.progress>=1){
      const primary=this.bossArena?.boss===unit;
      unit.phaseChange=null;
      unit.phaseGuard=change.cinematic?.91:.35;
      if(primary)this.bossArena.showMechanisms();
      this.releaseBossPhase(unit,primary,!change.cinematic);
    }
    return true;
  }

  releaseBossPhase(unit,primary,alreadyAnnounced=false) {
    separateFlame(this,unit);
    resolveEncounterElement(this,unit);
    const finisher=unit.bossPhase===2?unit.spec.lastFinishing??unit.spec.finishing:unit.spec.finishing;
    this.beginEnemyAttack(unit,finisher??unit.spec.attacks[0]);
    if(!alreadyAnnounced){
      this.view.bossCue(unit,'phase');
      const terrain=primary?this.bossArena?.plan:null;
      this.announce(...phaseBanner(unit.spec,unit.bossPhase,terrain,primary&&this.bossArena?.aftershock),2.0);
      this.audio.boss(unit.spec.effect,true);
    }
  }

  deathOmen(unit) {
    if(this.hazards.filter(hazard=>hazard.deathOmen).length>=3)return;
    const {x,z}=unit,delay=.67,radius=unit.omen?.id==='grudge'?2.19:1.83;
    const tint=0xff7d7f;
    this.hazards.push({kind:'circle',x,z,radius,delay,damage:unit.spec.hurt*.69,owner:null,tint,effect:'fire',pattern:'burst',deathOmen:true});
    if(unit.kind!=='boss')this.view.warning('circle',x,z,radius,delay,0,0,tint);
  }

  drop(unit) {
    const pickup = {x:unit.x,z:unit.z,life:13,visual:this.view.createActor(8,.91)};
    this.pickups.push(pickup);
    this.view.spark(unit.x,.38,unit.z,0xffdfa5,12,.74);
  }

  hurt(amount,x,z,attacker,pattern,hazard) {
    const h = this.hero;
    this.battleTechniques?.chargeCounter(this,amount,hazard);
    if (h.invulnerable>0 || activeAwakening(this)?.host || this.state!=='play') return false;
    if(this.worldExpedition?.exploration.absorb())return false;
    if(this.testRun){
      h.invulnerable=.20;
      if(attacker){
        if(!h.trainingWardSpent){
          h.trainingWardSpent=true;
          this.view.libraryCast('prism-parry','area',h,1.65,0xffba7b,'gold',{duration:.63,primary:false});
        }
        invokeSchool(this,'ward',attacker);
        this.view.spark(h.x,1.24,h.z,0xffd991,this.view.mobile?5:9,.49,'light');
      }
      return false;
    }
    if(this.expeditionKit?.blocksShot(this,x,z,hazard))return true;
    if(attacker?.flameBearing?.hp>0)amount*=.71;
    if(attacker?.powerDrainedUntil>this.t)amount*=.76;
    if(attacker?.rageRestored)amount*=1.15;
    if(this.advancedCombat){
      const adjusted=this.advancedCombat.hurt(amount,{x,z},attacker,pattern,hazard);
      if(adjusted===0&&amount>0)return true;
      amount=adjusted;
    }
    const guarded=h.ward>0;
    const barrier=h.linkGuard;
    h.linkGuard=null;
    const trained=h.technique==='ward'&&!h.trainingWardSpent&&amount>0;
    if (trained) h.trainingWardSpent=true;
    const beforeHp=h.hp;
    const incoming=amount*(guarded?.24:1)*(barrier?.scale??1)*(trained?.55:1);
    h.hp = Math.max(0,h.hp-incoming*(1-h.armor));
    if(h.armor>0&&incoming>0){
      const shield=Math.min(incoming,beforeHp)-(beforeHp-h.hp);
      this.expeditionSummary?.blessingAid('shell',{shield,save:incoming>=beforeHp&&h.hp>0});
    }
    if(h.hp>0)this.advancedCombat?.markSpore(attacker,beforeHp-h.hp);
    this.expeditionSummary?.hurt(this.stage.floor,beforeHp-h.hp,h.maxHp,h.hp===0);
    if(this.practiceRun?.medals&&h.hp<beforeHp)this.practiceRun.medals.hit=true;
    if (h.hp===0&&this.branchCombat.revive(this)) return true;
    const downedAt=h.hp===0?{x:h.x,z:h.z}:null;
    h.invulnerable = .64;
    if (h.hp>0&&h.snuffCooldown<=0&&pattern==='marked'&&(attacker?.kind==='cultist'||attacker?.kind==='oracle')) {
      h.lanternOut=2.15;
      h.snuffCooldown=11;
      this.announce('提燈熄滅','小心埋伏','燈火即將自行重燃',1.7);
      this.audio.play('snuff');
    }
    const heavy=['cleave','pounce','lance','burst','counterCharge','sweep','arenaBait'].includes(pattern)
      || amount>=h.maxHp*.15;
    const origin=Math.hypot(h.x-x,h.z-z)<.18&&attacker ? attacker : {x,z};
    const blocked=guarded||barrier||trained;
    if(!blocked&&h.hp>0&&beforeHp>h.hp){
      prepareReprisal(h,attacker,beforeHp,h.hp,this.t);
      if(heavy&&beforeHp-h.hp>=h.maxHp*.21&&h.braceOil>0)
        h.braceDown={time:.38};
    }
    const kind=h.hp===0?'fall':blocked?'block':heavy?'heavy':'light';
    this.impact(h,origin,kind,blocked?0x91eee0:0xffad7d);
    if (barrier||trained) this.view.libraryCast('prism-parry','area',h,1.65,trained?0xffba7b:0xa9eee0,
      trained?'gold':'ice',{duration:.63,primary:false});
    const len = Math.max(.15,Math.hypot(h.x-x,h.z-z));
    this.moveUnit(h,(h.x-x)/len*.48,(h.z-z)/len*.48,.38);
    this.interruptLink();
    h.slash = null;
    h.motion=null;
    if(h.perched){h.perched=null;h.terrainLift=0;}
    this.bound(h);
    this.damageFlash = blocked?.24:heavy?.70:.42;
    this.triggerHitstop(heavy?.061:.032,heavy?'heavy':'medium');
    if (guarded&&this.weapon.id==='turtle') reflectHit(this,attacker);
    if(guarded&&h.hp>0)relicCounter(this,attacker);
    if (barrier?.fusion&&h.hp>0) dischargeFusion(this,attacker,barrier.fusion);
    giftHurt(this,guarded,barrier);
    if (h.hp>0) invokeSchool(this,'ward',attacker);
    if (h.hp===0) {
      this.expeditionSharing?.down();
      h.downingBlow=downingBlow(attacker,pattern,hazard,downedAt);
      clearUltimates(this);
      h.rolling=0;
      h.ward=0;
      h.move=0;
      this.state='falling';
      this.startCombatCloseup(h,true);
      this.audio.active=false;
      this.input.reset();
      this.ui.inspect.hidden=true;
    }
    return true;
  }

  lanternTarget() {
    return this.mission?.started && !this.mission.finished && this.mission.light>0 ? this.mission.plan.altar : null;
  }

  enemyTarget(unit) {
    return unit.raider && !(unit.lured>0) ? this.lanternTarget()??this.hero : this.hero;
  }

  beginEnemyAttack(unit,forcedPattern) {
    const spec=unit.spec;
    const boss=unit.kind==='boss';
    const phase=unit.bossPhase;
    let index=unit.step++;
    if (!boss) index+=this.stage.room+this.wave;
    const finisher=phase===2?spec.lastFinishing??spec.finishing:spec.finishing;
    const signature=index%2===0?spec.reinforcementMove:null;
    let pattern=forcedPattern??signature??(finisher&&phase&&index%3===2?finisher:spec.attacks[index%spec.attacks.length]);
    if(pattern==='summon'&&isWardenSummoner(this,unit))pattern=wardenSummonReady(this,unit)?wardenSummonPattern:'cleave';
    if(pattern===moonSlashPattern){
      if(queueMoonSlash(this,unit))return;
      pattern='cinders';
    }
    if (unit.kind==='oracle'&&this.stage.room>=6&&unit.step%4===0) {
      pattern=this.stage.enemyPattern==='summon'?'marked':this.stage.enemyPattern;
    }
    if (pattern==='summon'&&unit.summons>=2) pattern='prison';
    pattern=damagedBossPattern(unit,chooseEncounterPattern(this,unit,pattern,index,!!forcedPattern));
    if(!forcedPattern&&canUseFeint(unit,index,pattern)){
      const h=this.enemyTarget(unit),d=Math.max(.05,distance(unit,h));
      const dx=(h.x-unit.x)/d,dz=(h.z-unit.z)/d;
      if(Math.abs(dx)>.1)unit.face=Math.sign(dx);
      unit.attack={pattern:'lance',time:feintLead,windup:feintLead,dx,dz,feint:{index}};
      return;
    }
    this.armEnemyAttack(unit,pattern,index,!!forcedPattern);
  }

  armEnemyAttack(unit,pattern,index,forced,fromFeint=false){
    pattern=damagedBossPattern(unit,pattern);
    const target=this.enemyTarget(unit),{spec,bossPhase:phase}=unit;
    const h=this.fieldFormation?.spellTarget(unit,target,pattern)??target;
    const d=Math.max(.05,distance(unit,h));
    const dx=(h.x-unit.x)/d,dz=(h.z-unit.z)/d;
    if(Math.abs(dx)>.1)unit.face=Math.sign(dx);
    const boss=unit.kind==='boss';
    const windup=spec.time*(1-phase*.12);
    const time=pattern===wardenSummonPattern?1.18:fromFeint?Math.max(.78,windup):windup;
    unit.attack={pattern,time,windup:time,dx,dz,feintFinish:fromFeint};
    if(!this.advancedCombat?.armSigil(unit,h,pattern))
      unit.attack.landing=telegraph(this,pattern,unit,h,{delay:time,damage:spec.hurt+phase*5,radius:spec.radius,owner:unit,phase});
    const reflected=mirrorEncounter(this,unit,pattern,index,h);
    if(reflected)telegraph(this,pattern,reflected.origin,reflected.target,
      {delay:time+.36,damage:spec.hurt*.67,radius:spec.radius*.74,owner:unit,phase});
    unit.hunt?.signature(unit.attack,forced);
    if(unit.omen?.id==='echo'&&this.hazards.length<13)telegraph(this,'marked',unit,h,{delay:time+.46,damage:spec.hurt*.58,radius:1.27,owner:unit});
    if (boss && phase>=1 && index%3===2&&pattern!==wardenSummonPattern) {
      const echo=damagedBossPattern(unit,spec.attacks[(index+1)%spec.attacks.length]);
      telegraph(this,['summon','blink','rally'].includes(echo)?'marked':echo,unit,h,
        {delay:time+.52,damage:spec.hurt*.72,radius:spec.radius*.72,owner:unit,phase});
    }
    if(fromFeint){
      const thrust=pattern==='lance';
      const tint=thrust?0xffe294:0xff8e92;
      this.view.spark(unit.x+dx*.46,spec.height*(thrust?.52:.32),unit.z+dz*.46,tint,this.view.mobile?5:9,.42,thrust?'light':'blood');
      this.audio.play(thrust?'thrust-tell':'sweep-tell');
    }else this.warnEnemyAttack(unit);
  }

  warnEnemyAttack(unit) {
    if(unit.spec.finalWarden)this.audio.wardenStrike(unit.bossPhase,'charge');
    else if(soundObscured(this.hero,unit,this.stage.props)||soundObscured(this.hero,unit,this.bossArena?.pillars))
      this.audio.behindStone(()=>this.audio.play('warning'));
    else this.audio.play('warning');
  }

  stepEnemyAttack(unit,dt) {
    const attack=unit.attack;
    const previous=attack.time;
    const readyLead=attack.readyLead??.17;
    attack.time-=dt;
    if(attack.feint&&attack.time<=0){
      const index=attack.feint.index;
      if(attack.interrupted){unit.attack=null;return;}
      const pattern=feintFinish(unit,this.enemyTarget(unit),index,this.routeSeed);
      this.armEnemyAttack(unit,pattern,index,false,true);
      return;
    }
    if(attack.time<=0)this.resolveEnemyAttack(unit);
    else if(unit.spec.finalWarden&&!attack.interrupted&&previous>readyLead&&attack.time<=readyLead)
      this.audio.wardenStrike(unit.bossPhase,'ready');
  }

  resolveEnemyAttack(unit) {
    const attack=unit.attack;
    const boss=unit.kind==='boss';
    unit.attack=null;
    if(attack.reversal){
      this.roomReversal?.release(unit,attack);
      return;
    }
    unit.motion={pattern:attack.pattern,dx:attack.dx,dz:attack.dz,age:0,moonStroke:attack.moonSlash?.index};
    unit.recover=boss?.56-unit.bossPhase*.08:.29;
    unit.cool=Math.max(.32,((boss?.98-unit.bossPhase*.17:1.02/this.stage.pace)+random(.08,.32))/Math.sqrt(Math.max(1,this.stage.pace*.95)));
    if (attack.pattern==='pounce') {
      const impulse=boss?19:15;
      unit.kx=attack.dx*impulse;
      unit.kz=attack.dz*impulse;
    }
    if (attack.landing) {
      const {x,z}=attack.landing;
      this.view.libraryCast('smoke-puff','area',unit,1.3,unit.spec.tint,'void',
        {boss,duration:.48,primary:false});
      unit.x=x;
      unit.z=z;
      this.view.libraryCast('spatial-smear','area',{x,z},1.5,unit.spec.tint,'void',
        {boss,duration:.65,angle:Math.atan2(attack.dz,attack.dx),primary:false});
    }
    if(boss)this.view.bossSkillRelease(unit,Math.atan2(attack.dz,attack.dx));
    if(unit.spec.finalWarden)this.audio.wardenStrike(unit.bossPhase,'release');
    else this.audio.release(attack.pattern,boss,unit.spec.bestiary?.id);
    if(attack.pattern===wardenSummonPattern)resolveWardenSummon(this,unit,attack);
    if (boss) {
      if(this.bossArena?.boss===unit)this.bossArena.counters.resolveAttack(attack);
      if(!attack.moonAssist)this.view.feedback.kick(.11,.21,Math.atan2(attack.dz,attack.dx));
    }
  }

  updateEnemies(dt,drill) {
    const eye=this.branchCombat.skills.has('black-goat-eye')?this.branchCombat.eye:null;
    let echoCasting=this.bossArena?.phase===2&&(this.hazards.some(mark=>mark.moonSlash||mark.owner?.summoner)
      ||this.enemies.some(unit=>unit.summoner&&unit.hp>0&&unit.attack));
    this.fieldFormation?.prepare();
    for (const unit of this.enemies) {
      if (unit.hp<=0) continue;
      if(unit.spec.sourceFloor===60)unit.plateBearing=movingPlate(this,unit);
      if(stepDeathRite(this,unit))continue;
      const spec=unit.spec;
      unit.age+=dt;
      if (unit.motion&&!unit.possessed) unit.motion.age+=dt;
      unit.guardOpen-=dt;
      unit.flash=Math.max(0,unit.flash-dt*5);
      unit.stun-=dt;
      unit.recover-=dt;
      unit.cool-=dt;
      unit.chill-=dt;
      unit.exposed-=dt;
      unit.phaseGuard-=dt;
      unit.morale-=dt;
      if(unit.possessed||updateTurnedEnemy(this,unit,dt))continue;
      if(this.tickBossTransform(unit,dt))continue;
      if(this.roomReversal?.dash?.unit===unit)continue;
      if (unit.lured>0) unit.lured-=dt;
      if (unit.frozen>0) {
        unit.frozen-=dt;
        unit.move=unit.kx=unit.kz=0;
        continue;
      }
      const arena=this.bossArena?.boss===unit?this.bossArena:null;
      if (arena?.counters.stagger>0||arena?.counters.moveCharge(dt)) continue;
      const bodyScale=unit.bodyScale??1;
      const clearance=.35*bodyScale;
      chaseMomentum(this,unit,dt,clearance);
      this.moveUnit(unit,unit.kx*dt,unit.kz*dt,clearance);
      const friction=unit.gravelSlide>this.t?4.2:10;
      unit.kx*=Math.exp(-dt*friction); unit.kz*=Math.exp(-dt*friction);
      unit.move*=Math.exp(-dt*13);
      if (unit.attack) {
        if(!unit.attack.moonSlash&&!unit.attack.moonAssist)this.stepEnemyAttack(unit,dt);
        continue;
      }
      if (unit.age<.38 || unit.stun>0 || unit.recover>0) continue;
      const decoy=this.hero.echoDecoy;
      if(decoy?.until>this.t&&unit.kind!=='boss'&&!unit.raider){
        const gap=distance(unit,decoy);
        if(gap<.84){this.hero.echoDecoy=null;unit.stun=.58;this.audio.impact('light','hide');continue;}
        if(gap<4.9){
          const move=dt*spec.speed/Math.max(.1,gap);
          if(this.moveUnit(unit,(decoy.x-unit.x)*move,(decoy.z-unit.z)*move,clearance)>.012)continue;
        }
      }
      if(!drill&&this.campaign?.field.divert(unit,dt,clearance))continue;
      const noise=this.zoneRules?.lureFor(unit);
      if(noise){this.moveUnit(unit,noise.dx*dt,noise.dz*dt,clearance);continue;}
      if(!drill&&!noticeFoe(this.hero,unit,this.t))continue;
      const h=this.enemyTarget(unit);
      const dist = Math.max(.045,distance(h,unit));
      const dx=(h.x-unit.x)/dist, dz=(h.z-unit.z)/dist;
      if (Math.abs(dx)>.14) unit.face=Math.sign(dx);
      const attackRange=h===this.hero ? spec.reach : Math.min(spec.reach,spec.ranged??1.85);
      const exercise=arena?drill:null;
      if(!drill&&unit.kind==='boss'&&unit.cool<=0&&this.roomReversal?.tryLure(unit))continue;
      if (unit.cool<=0&&arena) {
        if(!exercise?.focused&&wardenSummonReady(this,unit)){
          this.beginEnemyAttack(unit,wardenSummonPattern);
          continue;
        }
        if (arena.counters.tryCharge(dist)) continue;
        if (!exercise?.focused&&dist<attackRange+3.2&&arena.tactics.tryAttack()) continue;
      }
      const canCast=!unit.summoner||(!echoCasting&&!unit.summoner.attack?.moonSlash);
      if (canCast&&dist<attackRange&&unit.cool<0&&(!exercise?.focused||exercise.attack)) {
        if(!exercise&&this.fieldFormation&&!this.fieldFormation.claimAttackSlot(unit,this.t)){
          unit.cool=.22+random(0,.18);
        }else{
          this.beginEnemyAttack(unit,exercise?.attack);
          if(unit.summoner)echoCasting=true;
          continue;
        }
      }
      const target = h!==this.hero ? attackRange*.64 : exercise?.followRange??spec.ranged??(unit.kind==='boss'?2.8:spec.reach*.67);
      const direction = dist>target ? 1 : spec.ranged&&dist<target*.63 ? -.82 : 0;
      let sx=0,sz=0;
      for (const other of this.enemies) {
        if (unit===other || other.hp<=0) continue;
        const spacing=.65*(bodyScale+(other.bodyScale??1));
        const offsetX=unit.x-other.x,offsetZ=unit.z-other.z;
        if(Math.abs(offsetX)>=spacing||Math.abs(offsetZ)>=spacing)continue;
        const between=Math.hypot(offsetX,offsetZ);
        if (between>.02 && between<spacing) {
          sx+=offsetX/between*(spacing-between)*2.3;
          sz+=offsetZ/between*(spacing-between)*2.3;
        }
      }
      const boss=unit.kind==='boss';
      const chilled=unit.chill>0?(boss?.81:.57):1;
      const marked=eye?.contains(this.hero,unit)?(boss?.84:.65):1;
      const aggression = (1+unit.bossPhase*.17)*Math.min(chilled,marked)*(unit.morale>0?1.31:1)
        *(unit.omen?.id==='hunt'&&unit.hp<unit.spec.hp*.5?1.31:1);
      const formation=h===this.hero&&!drill?this.fieldFormation?.movement(unit,h,dx,dz,direction):null;
      const pace=formation?.pace??direction;
      const maxStep=spec.speed*aggression*dt;
      const advance=pace*maxStep;
      const moveX=formation?.heading[0]??dx,moveZ=formation?.heading[1]??dz;
      // Priority truncation: apply separation first, spend remaining budget on seek/flank.
      let sepX=sx*dt,sepZ=sz*dt;
      const sepLen=Math.hypot(sepX,sepZ);
      let seekScale=1;
      if(sepLen>=maxStep&&sepLen>0){
        sepX=sepX/sepLen*maxStep;
        sepZ=sepZ/sepLen*maxStep;
        seekScale=0;
      }else if(sepLen>0&&Math.abs(advance)>0){
        seekScale=Math.min(1,(maxStep-sepLen)/Math.abs(advance));
      }
      const desiredX=moveX*advance*seekScale+sepX;
      const desiredZ=moveZ*advance*seekScale+sepZ;
      const traveled=this.moveUnit(unit,desiredX,desiredZ,clearance);
      if (Math.abs(advance)>.005 && traveled<Math.abs(advance)*.35) {
        unit.stuckTime=(unit.stuckTime??0)+dt;
        if(!unit.stuckSide)unit.stuckSide=unit.phase>Math.PI?-1:1;
        if(unit.stuckTime>=1.6){
          unit.stuckSide=-unit.stuckSide;
          unit.stuckTime=0;
        }
        const sidestep=Math.abs(advance)*unit.stuckSide;
        if (this.moveUnit(unit,-moveZ*sidestep,moveX*sidestep,clearance)<Math.abs(sidestep)*.35) {
          this.moveUnit(unit,moveZ*sidestep,-moveX*sidestep,clearance);
        }
      } else {
        unit.stuckTime=0;
      }
      unit.move=Math.min(1,unit.move+Math.abs(pace)*dt*9);
    }
    this.enemies = this.enemies.filter(unit=>unit.hp>0);
  }

  updateHazards(dt) {
    if (this.stage.hazard && this.enemies.length) {
      this.ambientClock-=dt;
      if (this.ambientClock<=0) {
        const {zone,room,bearing,damage,hazard}=this.stage;
        const origin={x:Math.cos(bearing)*4.9,z:-3.8+Math.sin(bearing)*1.8};
        telegraph(this,hazard,origin,this.hero,{delay:1.05+(room%4)*.11,damage:(7+zone.frame*.39)*damage,radius:1.34+room*.08});
        this.ambientClock=Math.max(3.05,(7.1-room*.19-this.stage.chapter*.13)/this.difficulty.pace);
      }
    }
    advanceThreats(this,dt);
  }

  clearThreats() {
    this.clearDodgeProjectile();
    clearUltimates(this);
    this.relicWalls.length=0;
    for(const unit of this.enemies){
      if(unit.attack?.wardenPortal||unit.attack?.moonAssist)unit.attack=null;
    }
    for (const hazard of this.hazards) {
      if (hazard.visual) this.view.removeProjectile(hazard.visual);
      if(hazard.moonSlash&&hazard.windup&&hazard.owner.attack===hazard.windup)hazard.owner.attack=null;
    }
    this.hazards.length=0;
  }

  updatePickups(dt) {
    this.pickups = this.pickups.filter(item=>{
      item.life-=dt;
      const h=this.hero;
      const d=distance(h,item);
      if (d<.78 || item.life<=0) {
        if (d<.78) {
          this.expeditionKit?.sip(this);
          h.hp=Math.min(h.maxHp,h.hp+11);
          this.audio.play('blessing');
          this.view.spark(item.x,.56,item.z,0xffdd9a,12,.65);
        }
        this.view.removeActor(item.visual);
        return false;
      }
      if (d<2.2) {
        item.x+=(h.x-item.x)*dt*3.4;
        item.z+=(h.z-item.z)*dt*3.4;
      }
      return true;
    });
  }

  updateFlow(dt) {
    if(this.duelMonster){
      if(!this.enemies.some(unit=>unit.kind==='boss'&&unit.hp>0))this.finishMonsterDuel();
      return;
    }
    if (this.discovery) return;
    const exit=this.escape;
    if(exit&&!exit.found&&this.hero.lanternOut<=0&&distance(this.hero,exit)<lampRadius(this.stage,this.hero)*.96){
      exit.found=true;
      if(exit.ready)this.audio.play('blessing');
    }
    if(exit?.ready){if(!exit.passed)this.updateEscape(dt);return;}
    if (this.startDelay !== Infinity) {
      this.startDelay-=dt;
      if (this.startDelay<=0) {
        if (this.mission) {
          this.startDelay=Infinity;
          this.mission.start();
        } else if(!this.testRun&&!this.bossBriefed&&this.stage.waves[this.wave]?.includes('boss')) {
          this.briefBoss();
        } else this.startWave();
      }
      return;
    }
    if (this.mission?.started) {
      this.mission.tick(dt);
      return;
    }
    this.advanceWaveArrival();
    if(this.twinArrival||this.waveArrival)return;
    if (this.enemies.length) return;
    this.clearDelay+=dt;
    const anotherWave=this.wave<this.stage.waves.length;
    const quick=this.expeditionPace();
    if (this.clearDelay<(quick?(anotherWave?.29:.23):(anotherWave?.55:.65))) return;
    this.clearDelay=0;
    this.clearThreats();
    this.rituals.length=0;
    if (anotherWave) {
      this.announce('結界再起','下一波','月蝕正在召喚更多的影子。',.78);
      this.startDelay=quick?.49:.72;
    } else if(!this.spawnMirror()) {
      this.completeRoom();
    }
  }

  spawnMirror(){
    const seed=this.routeSeed>>>0;
    const floor=[null,92,94,91][seed%4];
    if(this.mirrorSpawned||!this.expeditionPace()||this.stage.boss||this.stage.floor!==floor)return false;
    this.mirrorSpawned=true;
    const {weapon,difficulty}=this;
    const spec={name:mirrorName(),frame:0,height:2.68,tint:weapon.tone,effect:weapon.effect??'void',
      mirrorWeapon:weapon,mirrorEcho:true,speed:3.23,reach:Math.max(3.8,weapon.reach+.9),radius:2.2,
      hp:Math.round((280+floor*6.3)*difficulty.hp*.76),time:1.03/Math.sqrt(difficulty.pace),hurt:(14+floor*.14)*difficulty.damage,
      mass:2.8,attacks:this.mirrorMemory.moves(weapon),phases:[],
      signature:local('佢識你用開嘅連招。','它熟悉你常用的连招。','It knows your usual combo.','使い慣れた連撃を覚えている。')};
    const shadow=this.spawn('boss',this.hero.x>0?-3.4:3.4,-3.2,null,spec);
    shadow.phaseGuard=.62;
    shadow.recover=1.0;
    this.view.bossCue(shadow,'entrance');
    this.announce('',spec.name,spec.signature,1.65);
    return true;
  }

  completeRoom(message,retreat=false) {
    if (this.state!=='play'||this.escape?.ready) return;
    if(!this.testRun&&!this.practiceRun&&!this.duelMonster)this.floorHighlight=this.bossHighlight??this.highlights.finish();
    this.pursuitLamp?.clear();
    if (this.mission) this.mission.finished=true;
    this.recordFieldNotes();
    this.ui.inspect.hidden=true;
    this.ui['mission-status'].hidden=true;
    this.ui['boss-hud'].hidden=true;
    this.clearThreats();
    this.rituals.length=0;
    if (retreat) {
      for (const enemy of this.enemies) this.view.spark(enemy.x,.55,enemy.z,this.stage.zone.color,10,.48);
      this.clearActors();
    }
    this.bossArena=null;
    this.clearReversal();
    this.audio.danger=false;
    this.view.setBossArena(null);
    this.ui.hud.dataset.mission='escape';
    const exit=this.escape;
    const guided=this.expeditionPace();
    exit.ready=true;
    exit.opening=guided?.16:.24;
    exit.message=message;
    exit.found||=guided||this.hero.lanternOut<=0&&distance(this.hero,exit)<lampRadius(this.stage,this.hero)*.96;
    this.setupMissionPins();
    this.storyExpedition?.roomCleared(message);
    this.worldExpedition?.roomCleared();
    this.campaign?.onClear();
    if(this.stage.chapterTravel==='supply'&&this.stage.room===1&&this.campaign?.active())
      this.drop({x:this.hero.x,z:this.hero.z});
    for(const gate of exit.barricades){
      if(!gate.gate||gate.hp<=0)continue;
      gate.hp=0;
      this.view.lanternArt.smash(gate);
      this.view.spark(gate.x,.42,gate.z,exit.frame.light,8,.85,'flare');
    }
    const patrolHint=this.zoneRules?.exitPatrol(exit);
    this.announce('封印解除','出口已開',patrolHint??'行入拱門就可以前往下一層。',patrolHint?2.45:1.95);
    if(guided)this.prepareNextRoom();
    this.updateEscape(0);
  }

  exitOpen() {
    return this.escape?.ready&&!this.escape.passed;
  }

  useExit() {
    if(this.state!=='play'||!this.exitOpen()||this.escape.opening>0||!inExitThreshold(this.hero,this.escape))return false;
    this.escape.passed=true;
    this.pendingDetour=null;
    this.clearThreats();this.rituals.length=0;this.clearActors();
    this.ui.inspect.hidden=true;
    if(this.testRun){
      this.hero.hp=this.hero.maxHp;
      this.leaveAltar();
      return true;
    }
    if(this.rewardedFloors.has(this.stage.floor)){
      this.continueAfterReward();
      return true;
    }
    this.rewardedFloors.add(this.stage.floor);
    if(this.mission?.started&&this.mission.light>0&&this.mission.finished)
      this.guardedLanterns=(this.guardedLanterns??0)+1;
    this.worldExpedition?.exploration.floorExit();
    this.expeditionKit?.clearFloor(this,this.stage.floor,this.mission);
    const reward=milestones[this.difficulty.id].find(item=>item.floor===this.stage.floor);
    const gold=this.storyRun||this.sharedChallenge||this.relayMode||this.weeklyRules?.rule?0:floorGold(this.stage);
    const unlocked=!this.storyRun&&!this.sharedChallenge&&!this.relayMode&&!this.weeklyRules?.rule&&this.progress.clear(this.difficulty.id,this.stage.floor,gold,reward?.id==='crimson');
    this.bestRoute.finish(this.t);
    this.recordChallenge('active',this.stage.floor);
    this.community.afterFloor(this,this.stage.floor);
    this.runGold+=gold;
    this.workshop?.earn(gold);
    if (reward?.id==='redraw') this.redraws++;
    if (unlocked) this.hero.lanternStyle='crimson';
    if (reward?.id==='twins'&&this.floorBossesDefeated>=2) this.twinReward={offers:new Map()};
    const notice=routeReward(this)??(unlocked||reward?.id==='redraw'||this.twinReward ? reward : null);
    this.floorReward={gold,notice};
    this.blessing(this.escape.message);
    return true;
  }

  updateEscape(dt) {
    const exit=this.escape;
    exit.opening=Math.max(0,exit.opening-dt);
    if(this.useExit())return;
    exit.searchTime+=dt;
    const dx=exit.x-this.hero.x,dz=exit.z-this.hero.z;
    const compass=(Math.abs(dx)>2?(dx<0?'西':'東'):'')+(Math.abs(dz)>2?(dz<0?'北':'南'):'');
    const direction=compass?format('往《0》',compass):'';
    const next=exit.found?this.campaign?.next():'';
    this.objective(exit.found
      ?[format('出口已開 · 《0》',direction||'行入拱門'),next].filter(Boolean).join(' · ')
      :format('提燈找出口 · 《0》',exit.searchTime>7&&direction?direction:'沿北面牆搜尋'));
    if(exit.found)return;
    exit.clock-=dt;
    if(exit.clock>0||this.enemies.length>=4)return;
    const count=this.stage.floor>=35?2:1;
    const visibility=lampRadius(this.stage,this.hero);
    const prowlRadius=visibility+1.25;
    let spawned=false;
    exit.clock=Math.max(2.0,4.5-this.stage.floor*.019)/this.difficulty.pace;
    for(let i=0;i<count;i++){
      let spot;
      for(let attempt=0;attempt<9;attempt++){
        const a=exit.seed+(exit.prowls+i)*2.399+attempt*.78;
        const p={x:this.hero.x+Math.cos(a)*prowlRadius,z:this.hero.z+Math.sin(a)*prowlRadius};
        this.bound(p);
        if(distance(this.hero,p)>visibility+.32&&!this.isBlocked(p,.68)){spot=p;break;}
      }
      if(!spot)continue;
      const zone=this.stage.zone.foes;
      const kind=zone[(this.stage.room+exit.prowls+i*2)%zone.length];
      const unit=this.spawn(kind,spot.x,spot.z);
      unit.prowler=true;
      spawned=true;
    }
    if(spawned)this.audio.play('warning');
    exit.prowls+=count;
  }

  setupMissionPins() {
    const arena=this.bossArena?.phase>0;
    const points=arena ? this.bossArena.points : [];
    this.pins=points.map(point=>{
      const element=document.createElement('i');
      element.textContent=textForLocale(point.symbol??'✧');
      element.hidden=true;
      if (arena) element.classList.add('arena-pin');
      return {point,element};
    });
    this.exitPin=null;
    if(this.exitOpen()&&this.expeditionPace()){
      const pin=document.createElement('i');
      pin.className='exit-pin';
      pin.setAttribute('aria-hidden','true');
      const arrow=document.createElement('span');
      arrow.textContent='➜';
      pin.append(arrow);
      this.exitPin={pin,arrow};
    }
    this.ui['mission-pins'].replaceChildren(...this.pins.map(pin=>pin.element),...(this.exitPin?[this.exitPin.pin]:[]));
  }

  updateMissionPins() {
    this.pursuitLamp?.paint();
    this.storyExpedition?.updatePin();
    this.campaign?.paint();
    if(this.exitPin){
      const {pin,arrow}=this.exitPin;
      pin.hidden=!this.exitOpen()||distance(this.hero,this.escape)<3.2;
      if(!pin.hidden){
        const {width,height}=this.view;
        const exit=this.view.project(this.escape.x,.95,this.escape.z);
        const hero=this.view.project(this.hero.x,.90,this.hero.z);
        const angle=Math.atan2(exit.y-hero.y,exit.x-hero.x);
        const x=clamp(exit.x,28,width-28);
        const y=clamp(exit.y,Math.min(132,height*.32),Math.max(height-144,height*.70));
        pin.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
        arrow.style.transform='rotate('+angle+'rad)';
      }
    }
    if (this.bossArena?.phase>0) {
      const {width,height}=this.view;
      const arena=this.bossArena;
      for (const {point,element} of this.pins) {
        element.hidden=!arena.locked||point.done||arena.boss.hp<=0;
        if (element.hidden) continue;
        const screen=this.view.project(point.x,arena.plan.mode==='hold'?.52:1.35,point.z);
        const x=clamp(screen.x,24,width-24);
        const y=clamp(screen.y,Math.min(136,height*.32),Math.max(height-150,height*.72));
        element.classList.toggle('edge',x!==screen.x||y!==screen.y);
        element.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
      }
    }
  }

  poseHero(dt) {
    const h=this.hero, t=this.t;
    const isRoll=h.rolling>0;
    const action=heroPose(h);
    const knockedDown=h.reaction?.kind==='fall';
    const gait=dt?(h.poseGait=actorMotion(h,dt,t,true)):(h.poseGait??{weight:0,width:1,sway:0,bob:0,tilt:0,compression:0,lag:0});
    const running=gait.weight>.26;
    const bracing=h.reaction&&h.reaction.age<.16;
    const striking=action&&(h.attackAge>.055||h.motion?.kind!=='strike');
    const pose=knockedDown||bracing?heroFrames.recoil:isRoll?heroFrames.run:striking?heroFrames.attack
      :running?heroFrames.run:heroFrames.idle;
    const rollPhase=isRoll?clamp(1-h.rolling/h.rollDuration,0,1):0;
    const tuck=Math.sin(rollPhase*Math.PI);
    const movingLimbs=!action&&!bracing&&!isRoll;
    const stance=this.advancedCombat?.pose()??0;
    const heroFrame={
      dt,shot:!isRoll&&h.projectileAim?.until>t?h.projectileAim:null,
      stance,
      recovery:h.recoveryDodge>t||h.counterUntil>t,
      frame:pose,modelScale:h.relicGiantUntil>t?2:1,poseSize:(isRoll?.92:pose===heroFrames.run?.93:1)*(h.relicGiantUntil>t?2:1),face:action?.face??h.face,
      bob:isRoll?.024+tuck*.26:.037+gait.bob+Math.sin(t*4.1)*.018,
      carry:running&&!striking&&shoulderedForm(this.weapon)?gait.weight:0,
      tilt:isRoll?0:-gait.tilt,
      squash:isRoll?1-tuck*.32:1-gait.compression*.7,
      stretch:gait.width*(1+tuck*.13),
      sway:gait.sway,lag:gait.lag+(action?.grip.sweep??0)*.017,
      compression:isRoll?tuck*.071:gait.compression,
      stride:movingLimbs?gait.swing:0,footLift:movingLimbs?gait.footLift:0,
      feet:movingLimbs&&running?gait.foot:null,
      armReach:action?clamp((action.grip.reach-.25)*.13,-.075,.12):stance*.064,
      armLift:action?clamp((action.grip.raise-.26)*.21,-.10,.17):stance*.143,
      roll:isRoll&&!h.rush?-h.face*rollPhase*TAU:0,
      flash:h.flash,fade:h.awakeningForm?.until>t&&(!h.awakeningForm.host||h.awakeningForm.host.hp>0)?0:
        !h.ascendant&&h.invulnerable>0&&!isRoll&&Math.sin(t*33)<-.35?.74:1,
      aura:h.ascendant?.86:h.ward>0||h.surge>0?.55:.24,rim:h.ascendant?0xffcc6e:this.weapon.tone,
    };
    this.view.actor(this.heroVisual,h,blendPose(blendPose(heroFrame,action),reactionPose(h)));
  }

  poseEnemy(unit,dt) {
    const t=this.t;
    advanceReaction(unit,dt);
    const boss=unit.kind==='boss';
    const primary=this.bossArena?.boss===unit;
    const shielded=primary&&this.bossArena?.locked;
    const staggered=boss&&(unit.stun>.20||primary&&this.bossArena?.counters.stagger>0);
    const frozen=unit.frozen>0;
    const wind=unit.attack ? 1-clamp(unit.attack.time/(unit.attack.windup??unit.spec.time),0,1) : 0;
    const gait=actorMotion(unit,dt,t);
    const turned=unit.turnedUntil>t;
    const target=unit.possessed?{x:unit.x+unit.dx,z:unit.z+unit.dz}:(turned?unit.turnedTarget:null)??this.enemyTarget(unit);
    const xToTarget=target.x-unit.x,zToTarget=target.z-unit.z;
    const targetHeading=unit.attack?.feintFinish?Math.atan2(unit.attack.dx,unit.attack.dz):
      Math.hypot(xToTarget,zToTarget)>.09?Math.atan2(xToTarget,zToTarget):undefined;
    const stepping=!unit.attack&&!unit.reaction&&!staggered&&!frozen;
    const fierce=unit.bossPhase>0;
    const sinceCounter=t-(unit.counterStagger??-Infinity);
    const dip=staggered&&sinceCounter<1.65?clamp(Math.min(sinceCounter/.14,(1.65-sinceCounter)/.35),0,1):0;
    const owlDive=!unit.visual.bestiary&&unit.spec.frame===6&&(wind>.42||unit.recover>.37);
    const frame={
      frame:owlDive?7:unit.spec.frame,face:unit.face,flash:unit.flash,ink:unit.spec.ink,
      poseSize:owlDive?.84:1,
      modelScale:unit.campaignFed?1.15:1,
      bob:gait.bob+(boss?.035:0),fade:Math.min(1,unit.age*4.5),
      fall:unit.deathRite?Math.min(.73,(unit.deathRite.until-t)*1.65):dip*.31,
      squash:1-gait.compression,
      stretch:gait.width,
      tilt:staggered?unit.face*-.25+gait.step*.052:-gait.tilt,
      sway:gait.sway-unit.face*wind*.036,
      lag:gait.lag+Math.sin(wind*Math.PI)*.037,
      compression:gait.compression+Math.sin(wind*Math.PI)*.045,
      stride:stepping?gait.swing:0,footLift:stepping?gait.footLift:0,
      feet:stepping&&gait.weight>.34?gait.foot:null,
      warm:fierce?.42:0,
      aura:turned?.96:frozen?.90:staggered?.82:unit.phaseGuard>0||shielded?.65:unit.omen?.61:unit.chill>0||unit.exposed>0?.38:unit.attack||boss?.25:.09,
      rim:turned?0xa4ffcf:frozen?0xb9f9ff:staggered?0x9ff4e4:shielded?this.bossArena.terrain.ink:unit.omen?.tint??(unit.chill>0?0x8de2de:unit.morale>0?0xffd48b:unit.exposed>0?0xff8255:unit.spec.tint),
      phase:unit.bossPhase,
      gaitPhase:gait.phase,stepWeight:gait.weight,heading:gait.heading,targetHeading,dt,
    };
    this.view.actor(unit.visual,unit,blendPose(blendPose(frame,staggered?null:enemyPose(unit)),reactionPose(unit,boss)));
    if(unit.combatPart?.hp>0)this.battleTechniques?.updatePart(unit.combatPart);
  }

  animateActors(dt) {
    const h=this.hero, t=this.t;
    const maw=this.branchCombat.activeMaw;
    advanceReaction(h,dt);
    if(h.reaction?.kind==='fall')this.playLanding(h);
    this.poseHero(dt);
    this.view.setWard(h);
    for (const unit of this.enemies) {
      if (unit.hp<=0) continue;
      this.poseEnemy(unit,dt);
    }
    this.fallen=this.fallen.filter(unit=>{
      if(unit.maw&&maw) {
        const visible=maw.poseVictim(unit,t);
        if(!visible) this.view.removeActor(unit.visual);
        return visible;
      }
      advanceReaction(unit,dt);
      this.playLanding(unit);
      if (unit.reaction.age>=reactionTime.fall) {
        this.view.removeActor(unit.visual);
        return false;
      }
      this.view.actor(unit.visual,unit,blendPose({frame:unit.spec.frame,face:unit.face,flash:0,
        fade:1,squash:1,tilt:0,bob:0,aura:.03,phase:unit.bossPhase},reactionPose(unit)));
      return true;
    });
    for (const item of this.pickups) this.view.actor(item.visual,item,{frame:8,bob:.34+Math.sin(t*4.4)*.15,aura:.55,rim:0xffbf78});
  }

  playLanding(unit) {
    const reaction=unit.reaction;
    if (reaction.age<.32||reaction.landed) return;
    reaction.landed=true;
    this.view.fallDust(unit);
  }

  step(dt,input) {
    if (this.state==='fracture'||this.state==='gm') {
      this.updateFailure(dt);
      return;
    }
    if (this.state==='falling') {
      this.animateActors(dt);
      if (this.hero.reaction.age>=reactionTime.fall) this.offerRevive();
      return;
    }
    if(this.practiceRun?.rehearsal){
      this.stepDodgeRehearsal(this.practiceRun.rehearsal,dt,input);
      return;
    }
    const h=this.hero;
    const coach=this.practiceRun?.coach;
    if(this.isBossTransforming()){
      input=idleInput;
      lockHeroDuringTransform(h,this.buffered,.25);
    }else{
      input=this.worldExpedition?.limitInput(input,this.buffered)??input;
      const form=activeAwakening(this);
      input=this.advancedCombat?.input(dt,input,form)??input;
      input=this.combatAssist?.apply(input,{form})??input;
      this.buffered.dodge = input.dodge ? .39 : this.buffered.dodge-dt;
      if(input.dodge) this.buffered.dodgeDirection=input.dodgeDirection??null;
      if(input.spell)coach?.tap(this.readyLink(),!!input.spellAim?.drag,this.t);
      const finishing=h.link?.pending||(h.combo===2&&h.comboLeft>0&&h.atk<.14&&(input.strike||this.buffered.strike>0));
      this.buffered.spell = input.spell ? (form?.51:finishing?.96:.35) : this.buffered.spell-(this.hitstop>0?0:dt);
      if(input.spell)this.buffered.spellAim=input.spellAim??null;
      this.buffered.strike = input.strike ? Math.max(form?.51:.23,h.atk+.09) : this.buffered.strike-dt;
    }
    this.hitstopCooldown=Math.max(0,(this.hitstopCooldown??0)-dt);
    if(this.hitstopCooldown<=0)this.hitstopTier=0;
    if (this.hitstop>0) {
      this.fieldLantern?.tick(dt,{presses:input.attackPresses});
      this.hitstop-=dt;
      return;
    }
    if(!this.runClock)this.elapsed+=dt;
    this.t+=dt;
    this.branchCombat.activeMaw?.expire(this.t);
    const previousX=h.x,previousZ=h.z;
    this.updateHero(dt,input);
    this.fieldLantern?.tick(dt,{presses:input.attackPresses,moving:Math.hypot(h.x-previousX,h.z-previousZ)>.005});
    this.worldExpedition?.carryAfterMove();
    this.worldExpedition?.exploration.step();
    if (this.state!=='play') return;
    if(this.advanceRelicDetour())return;
    this.updateRituals(dt);
    if (this.state!=='play') return;
    if(coach){
      this.stepComboTargets(dt);
      this.updateHazards(dt);
      this.animateActors(dt);
      coach.paint(this.t);
      return;
    }
    updateAwakenings(this,dt);
    updateRelicCompanions(this,dt);
    if (this.ultimateFields.length) updateUltimates(this,dt);
    this.branchCombat.update(this,dt);
    if(this.reversalPending){
      this.reversalPending=false;
      this.roomReversal=new BossReversal(this);
      this.view.arenaArt.setReversals(this.roomReversal);
    }
    this.roomReversal?.tick(dt);
    if(this.state!=='play')return;
    this.zoneRules?.tick(dt);
    this.campaign?.field.step(dt);
    this.expeditionSharing?.tick(dt);
    this.updateEnemies(dt);
    this.relicHunt?.tick(dt);
    if(this.relicWalls.length)this.relicWalls=this.relicWalls.filter(wall=>wall.until>this.t);
    this.bossArena?.tick(dt);
    this.advancedCombat?.tick(dt);
    if(this.state!=='play')return;
    this.updateHazards(dt);
    if (this.state==='play'&&!this.discovery&&this.enemies.length) invokeSchool(this,'thunder');
    flushSchools(this);
    if (this.state==='play'&&!this.combatCloseup) {
      this.updatePickups(dt);
      this.updateFlow(dt);
    }
    this.animateActors(dt);
  }

  renderUI() {
    if(this.practiceRun&&!this.practiceRun.coach)this.paintDamage(this.practiceRun.damage);
    this.expeditionKit?.paint(this);
    const h=this.hero;
    const maw=this.branchCombat.activeMaw;
    const stacks=maw?.stacks??0;
    let support=this.testRun?(stacks?`✷ 無敵 · 噬食 ×${stacks}`:'✷ 無敵'):stacks?`噬食 ×${stacks} · ${Math.ceil(maw.remaining(this.t))} 秒`
      :this.branchCombat.skills.has('medic')?(this.branchCombat.reviveReady?'✚ 急救可用':'✚ 急救已用')
      :this.branchCombat.skills.has('radar')?'◉ 雷達運作中':'';
    if(this.practiceRun?.medals?.label)support='◇ '+this.practiceRun.medals.label;
    const boon=wardenBoon(h,this.t);
    if(boon)support+=(support?' · ':'')+format('殘影增傷 +《0》% · 《1》 秒',boon*15,Math.ceil(h.wardenBoonUntil-this.t));
    const form=activeAwakening(this);
    const nextMove=form?.deck.moves[form.deck.index%form.deck.moves.length];
    const unit=form&&(form.host??form.figure.unit);
    const moveName=nextMove&&(bossMoveName(nextMove,unit.spec,unit.bossPhase??0)
      ||unit.spec.moveLabels?.[nextMove]||bossMoveNames[nextMove]||patterns[nextMove]||nextMove);
    if(form)support=format('《0》 · 《1》 秒 · 下一招 《2》',textForLocale(unit.spec.name),
      Math.ceil(form.until-this.t),textForLocale(moveName??''));
    const badge=this.ui['field-support'];
    badge.classList.toggle('maw-stacks',stacks>0);
    if(badge.textContent!==textForLocale(support)) badge.textContent=textForLocale(support);
    setHidden(badge,!support);
    const hp=fixed(h.hp);
    const label=hp+' / '+h.maxHp;
    if (this.ui['hp-number'].textContent!==textForLocale(label)) {
      this.ui['hp-number'].textContent=textForLocale(label);
      this.ui['hp-fill'].style.transform='scaleX('+h.hp/h.maxHp+')';
      this.meter.setAttribute('aria-valuemax',h.maxHp);
      this.meter.setAttribute('aria-valuenow',hp);
    }
    const arena=this.bossArena;
    const independentBoss=unit=>isHostileBoss(unit,this.t);
    const boss=independentBoss(arena?.boss)&&this.enemies.includes(arena.boss)
      ?arena.boss:this.enemies.find(unit=>independentBoss(unit)&&!unit.spec.secondary);
    const echo=this.enemies.find(unit=>unit!==boss&&independentBoss(unit));
    let summons=0,echoHp=0,echoMax=0;
    for(const unit of this.enemies)if(unit.summoner&&unit.hp>0){
      summons++;
      echoHp+=unit.hp;
      echoMax+=unit.spec.hp;
    }
    const bossHUD=this.ui['boss-hud'];
    setHidden(bossHUD,!boss&&!echo&&!summons);
    setHidden(this.ui['boss-primary'],!boss);
    setHidden(this.ui['boss-echo'],!echo&&!summons);
    const cache=this._uiCache??=Object.create(null);
    const echoRatio=echo?echo.hp/echo.spec.hp:(echoMax?echoHp/echoMax:0);
    if(echo||summons){
      const name=echo?textForLocale(echo.spec.name):format('殘影頭目 ×《0》',summons);
      if(this.ui['boss-echo-name'].textContent!==name)this.ui['boss-echo-name'].textContent=name;
      const echoPct=Math.round(clamp(echoRatio,0,1)*500);
      if(cache.echoPct!==echoPct){
        cache.echoPct=echoPct;
        this.ui['boss-echo-fill'].style.transform='scaleX('+(echoPct/500)+')';
      }
    }
    const kills=String(this.kills),clockSec=Math.floor(this.elapsed),gold=String(this.runGold??0);
    paintReprisal(this.meter,h,this.t);
    phaseMarks(this.ui['boss-fill']?.parentElement,boss);
    phaseMarks(this.ui['boss-echo-fill']?.parentElement,echo);
    if(cache.kills!==kills){
      cache.kills=kills;
      this.ui['run-kills'].textContent=textForLocale(kills);
    }
    if(cache.clockSec!==clockSec){
      cache.clockSec=clockSec;
      this.ui['run-time'].textContent=textForLocale(formatTime(clockSec));
    }
    if(cache.gold!==gold){
      cache.gold=gold;
      this.ui['run-gold'].textContent=textForLocale(gold);
    }
    if (boss) {
      const name=textForLocale(boss.spec.name);
      if(this.ui['boss-name'].textContent!==name)this.ui['boss-name'].textContent=name;
      const bossPct=Math.round(clamp(boss.hp/boss.spec.hp,0,1)*500);
      if(cache.bossPct!==bossPct){
        cache.bossPct=bossPct;
        this.ui['boss-fill'].style.transform='scaleX('+(bossPct/500)+')';
      }
    }
    this.bossTargeting.update(boss,echo);
    const arenaHint=this.ui['boss-arena-hint'];
    setHidden(arenaHint,!boss||!arena?.phase||!!boss.phaseChange);
    arenaHint.classList.toggle('tactic',!!boss&&arena?.tactics.cueTime>0);
    this.ui['boss-hud'].classList.toggle('shielded',!!boss&&!!arena?.locked);
    if (!arenaHint.hidden) {
      const line=arena.status();
      if (arenaHint.textContent!==textForLocale(line)) arenaHint.textContent=textForLocale(line);
    }
    const weakness=this.ui['boss-weakness'];
    const reversal=this.roomReversal;
    setHidden(weakness,arenaHint.hidden&&(!reversal||(!boss&&!echo&&!summons)||!!boss?.phaseChange));
    if (!weakness.hidden) {
      const counter=arena?.counters;
      const usingDevice=reversal&&(reversal.windup||reversal.dash||reversal.nearby()||reversal.closeToRope()||!counter?.active);
      const hint=usingDevice?reversal.cue:counter?.hint??'';
      weakness.classList.toggle('open',!!boss&&boss.exposed>0);
      weakness.classList.toggle('windup',!!(reversal?.windup||reversal?.dash)||counter?.chargeHint>0);
      if (weakness.textContent!==textForLocale(hint)) weakness.textContent=textForLocale(hint);
    }
    const cooldowns=[h.rollCool/h.rollTime,form?Math.max(0,form.deck.next-this.t)/.44:h.spellCool/h.spellTime];
    const ready=this.readyLink();
    const queued=h.link?.pending&&!ready&&this.buffered.spell>0&&h.spellCool<=0;
    const linkState=ready?'ready':queued?'queued':h.linkFlash>0?'cast':'';
    const spell=this.ui.spell, hint=this.ui['skill-link'];
    const fusion=ready?this.fusionForLink(ready):linkState==='cast'?h.linkFusion:null;
    const kitLabel=!form?this.expeditionKit?.skillLabel(this,ready):null;
    const name=kitLabel??fusion?.name;
    if (spell.dataset.link!==linkState||spell.dataset.fusion!==(fusion?.id??'')||spell.dataset.kitLabel!==(kitLabel??'')) {
      spell.dataset.link=linkState;
      spell.dataset.fusion=fusion?.id??'';
      spell.dataset.kitLabel=kitLabel??'';
      spell.classList.toggle('ultimate-ready',!!fusion?.ultimate);
      if (fusion) spell.style.setProperty('--fusion-ink',fusion.ink);
      else spell.style.removeProperty('--fusion-ink');
      hint.hidden=!linkState;
      const marks=resonanceMarks(h.resonance);
      const suffix=fusion?' '+fusion.mark:marks?' '+marks:'';
      if(linkState){
        const display=name?textForLocale(name):linkButtonLabel;
        hint.textContent=linkState==='queued'?textForLocale('等候命中')
          :(ready&&name?linkButtonLabel+' · '+display:display)+(ready?'':'！')+suffix;
      }
    }
    if (ready) spell.style.setProperty('--link-left',Math.round((ready.until-this.t)/ready.window*360)+'deg');
    const detonate=!form&&this.expeditionKit?.canDetonate(this.t);
    const seconds=form||detonate?0:Math.ceil(Math.max(0,h.spellCool));
    const hideSpell=this.state!=='play'||!!this.discovery;
    const disabled=String(hideSpell||seconds>0);
    const countdown=this.ui['spell-cooldown'];
    const count=seconds?String(seconds):'';
    const weeklyCharge=this.ui['weekly-charge'];
    const charges=this.weeklyRules?.rule?.id==='double-charge'&&!form?this.weeklyRules.charges(this.t):null;
    if(weeklyCharge.hidden!==(charges===null))weeklyCharge.hidden=charges===null;
    if(charges!==null&&weeklyCharge.textContent!==String(charges))weeklyCharge.textContent=String(charges);
    const standaloneLabel=kitLabel??skillButtonLabel;
    const spellLabel=form?moveName:ready?kitLabel??(name?linkButtonLabel+' · '+textForLocale(name):linkButtonLabel)
      :seconds?format('《0》，冷卻 《1》 秒',standaloneLabel,seconds):standaloneLabel;
    const shown=textForLocale(form?moveName:standaloneLabel);
    if(this.spellCaption.textContent!==shown)this.spellCaption.textContent=shown;
    if(spell.hidden!==hideSpell) spell.hidden=hideSpell;
    if(spell.getAttribute('aria-disabled')!==disabled) spell.setAttribute('aria-disabled',disabled);
    if(spell.getAttribute('aria-label')!==textForLocale(spellLabel)) spell.setAttribute('aria-label',textForLocale(spellLabel));
    if(countdown.textContent!==textForLocale(count)) {
      countdown.textContent=textForLocale(count);
      countdown.hidden=!seconds;
      this.input.touch.prompt.dataset.cooldown=String(!!seconds);
    }
    actionIds.forEach((id,index)=>{
      const style=this.ui[id].style;
      const angle=Math.round(Math.max(0,cooldowns[index])*360)+'deg';
      if(style.getPropertyValue('--cool')!==angle)style.setProperty('--cool',angle);
    });
    const flashVal=this.damageFlash<=.004?0:this.damageFlash;
    if(cache.damageFlash===undefined||Math.abs(cache.damageFlash-flashVal)>.004||(flashVal===0&&cache.damageFlash!==0)){
      cache.damageFlash=flashVal;
      this.ui['damage-vignette'].style.opacity=String(flashVal);
    }
    const mission=this.mission;
    setHidden(this.ui['mission-status'],!mission?.started||!!mission.finished);
    if (mission?.started&&!mission.finished) {
      const {text,fill}=mission.status();
      this.ui['mission-status'].dataset.mode=mission.plan.type;
      if (this.ui['mission-title'].textContent!==textForLocale(mission.plan.title)) this.ui['mission-title'].textContent=textForLocale(mission.plan.title);
      if (this.ui['mission-text'].textContent!==textForLocale(text)) this.ui['mission-text'].textContent=textForLocale(text);
      setHidden(this.ui['mission-track'],fill===null);
      if (fill!==null) this.ui['mission-fill'].style.transform='scaleX('+fill+')';
    }
  }

  loop(now) {
    this.worldExpedition?.exploration.sync();
    requestAnimationFrame(this.loop);
    if(!document.hidden)this.input.controller.poll(now);
    const frameDelta=now-this.previousTime;
    const frameTime=clamp(frameDelta/1000,0,.10);
    const dt=Math.min(.045,frameTime);
    this.previousTime=now;
    const closeup=this.combatCloseup;
    const filming=closeup&&(this.state==='play'||this.state==='falling');
    if(this.hero)this.elapsed=this.runClock.tick(now,this.state==='play'&&!filming&&!document.hidden&&!this.weaponViewer.open&&!this.discovery)/1000;
    if(document.hidden||this.weaponViewer.open||this.graphicsInterrupted)return;
    if(!this.ui.cover.hidden)return;
    if(!this.hero)return;
    this.frameNotebook.note(now,frameDelta,this);
    if(this.state!=='play')this.battleReadability.hide();
    this.syncMusicState();
    if(this.storyDepth.render(this.view.renderer,dt,this.view.feedback.subdued))return;
    if(this.storyPreparation?.pending&&this.storyPreparation.current())return;
    if(this.state==='transition'&&this.presentingRoom)return;
    if (this.state==='fracture'||this.state==='gm') this.updateFailure(dt);
    const freezeWarnings=this.hitstop>0;
    if (this.state==='play'||this.state==='falling') {
      if(filming){
        closeup.age+=frameTime;
        if(this.state==='play')this.input.read();
        this.animateActors(frameTime*slowMotionRate);
        if(closeup.age>=closeup.duration)this.combatCloseup=null;
      }else this.step(dt,this.state==='play'?this.input.read():null);
      if(this.state==='play'&&!this.testRun&&!this.practiceRun&&!this.duelMonster&&!this.escape?.ready)
        this.highlights.record(this.t,this.hero,this.enemies,this.hazards,this.bossArena);
      if(this.state==='play'&&!this.discovery&&!filming)this.bestRoute.tick(this.t,this.hero,this.view);
      this.damageFlash=Math.max(0,this.damageFlash-dt*1.74);
      this.announceLeft-=dt;
      if (this.announceLeft<=0) this.ui.announce.classList.remove('visible');
      if (this.schoolToast>0) {
        this.schoolToast-=dt;
        if (this.schoolToast<=0) this.ui['school-toast'].hidden=true;
      }
      this.renderUI();
      this.audio.update();
    }
    const paused=this.state!=='play'&&this.state!=='falling';
    // A modal only needs another backdrop draw after something changes it.
    if(paused&&!this.ui.modal.hidden&&!this.backdropDirty&&!this.view.backdropDirty)return;
    this.backdropDirty=false;
    this.view.previewSkill(this.hero,this.state==='play'&&!this.combatCloseup?this.input.touch.preview:0,dt);
    const drag=this.input.spellGesture?.drag;
    const form=activeAwakening(this);
    const aiming=drag&&this.state==='play'&&!this.combatCloseup&&!this.discovery&&(form||this.hero.spellCool<=0);
    const aim=aiming?this.skillAim(drag):null;
    this.view.previewAim(!aim?null:form?awakeningMoveFootprint(this,aim)
      :this.expeditionKit?.footprint(this.hero,this.weapon,aim)??skillFootprint(this,aim),form?(form.host??form.figure.unit).spec.tint:this.weapon.tone);
    const shot=paused?null:this.combatCloseup;
    const corner=this.comfort.current.steady&&!paused?(shot?.subject??this.enemies.find(unit=>unit.phaseChange?.cinematic)):null;
    this.cornerShot.hidden=!corner;
    if(corner){
      const frame=corner.spec?.frame??heroFrames.recoil;
      const image=this.view.atlas[frame]?.image?.src;
      if(image&&this.cornerShot.firstElementChild.getAttribute('src')!==image)this.cornerShot.firstElementChild.src=image;
      this.cornerShot.style.setProperty('--shot-ink','#'+(corner.spec?.tint??0xffd68b).toString(16).padStart(6,'0'));
    }
    this.advancedCombat?.paint();
    this.view.render(shot?frameTime*slowMotionRate:dt,this.hero,paused,!shot&&freezeWarnings&&this.state==='play',this.enemies,shot,frameTime);
    if(this.damageReadout.hits.size)this.damageReadout.update(this.view,this.t,this.state==='play'&&this.comfort.current.damageReadout);
    this.battleReadability.render(now);
    this.branchCombat.render(this);
    this.summonFocus.paint();
    this.battleTechniques?.paint(this);
    this.updateMissionPins();
  }

  startCombatCloseup(subject,downed=false){
    if(!this.runClock||this.view.feedback.subdued||(!downed&&(this.state!=='play'||this.combatCloseup)))return;
    this.combatCloseup={subject,downed,height:downed?2.68:subject.spec.height,duration:downed?.94:.82,age:0};
    return true;
  }

  openModal({mark,kicker,title,copy,content,buttons,kind='',focus}) {
    if(this.weaponViewer.open)this.weaponViewer.dialog.close();
    this.weaponViewer.stopSelection();
    if(this.ui.modal.hidden){
      this.returnFocusTo=document.activeElement instanceof HTMLElement?document.activeElement:null;
    }
    this.input.reset();
    this.buffered = {dodge:0,spell:0,strike:0,dodgeDirection:null,spellAim:null};
    this.ui['modal-mark'].textContent=textForLocale(mark);
    this.ui['modal-kicker'].textContent=textForLocale(kicker);
    this.ui['modal-title'].textContent=textForLocale(title);
    const message=[textForLocale(copy),this.storageNotice()].filter(Boolean).join(' ');
    this.ui['modal-copy'].textContent=message;
    this.ui['modal-copy'].hidden=!message;
    this.ui.modal.dataset.kind=kind;
    this.ui['modal-content'].replaceChildren(...(content?[content]:[]));
    this.ui['modal-actions'].replaceChildren(...(buttons||[]));
    this.ui.modal.hidden=false;
    this.ui['modal-content'].scrollTop=0;
    this.ui['modal-content'].parentElement.scrollTop=0;
    this.backdropDirty=true;
    this.ui.hud.inert=true;
    this.ui.cover.inert=true;
    (focus??this.ui.modal.querySelector('button'))?.focus({preventScroll:true});
    this.interfaceMotion.enter(this.ui.modal);
  }

  closeModal() {
    this.weaponViewer.stopSelection();
    this.storyDepth.setActive(false);
    this.ui.modal.hidden=true;
    this.ui.hud.inert=false;
    this.ui.cover.inert=false;
    this.input.reset();
    if(this.state==='cover'&&this.returnFocusTo?.isConnected&&!this.returnFocusTo.disabled){
      this.returnFocusTo.focus({preventScroll:true});
    }
    this.returnFocusTo=null;
  }

  syncMusicState() {
    const inRun=this.state==='play'
      ||rewardMusicStates.has(this.state)
      ||(this.state==='armory'&&this.ui.cover.hidden&&!!this.hero);
    this.audio.setMusicScene(this.state,this.enemies,this.t,{inRun});
    this.audio.active=!pauseMusicStates.has(this.state)&&this.state!=='falling'&&this.state!=='fracture';
  }

  showRunBlessings() {
    if(this.state!=='play')return;
    this.state='run-blessings';
    this.syncMusicState();
    const content=document.createElement('div');
    content.append(expeditionAdvice(this),passiveControls(this),blessingLedger(this.relics,this.weapon,this.hero,this.training,this.stage.floor));
    this.openModal({kind:'run-blessings',mark:'✧',kicker:'本次旅程',title:'已獲祝福',copy:'',content,
      buttons:[makeButton('返回戰鬥',()=>this.togglePause(),'primary')]});
  }

  blessingPool() {
    const special=this.weapon.blessing;
    const cap=this.defeatedHunters?.has(this.weapon.id)?3:2;
    return special&&(this.ranks.get(special.id)??0)<cap?[...blessings,special]:blessings;
  }

  drawBlessings(pool=this.blessingPool()) {
    const eligible=pool.filter(boon=>boon.weaponId||(this.ranks.get(boon.id)??0)<blessingRankCap(boon));
    const shuffled=shuffle(eligible.length?eligible:pool);
    const signature=shuffled.find(boon=>boon.weaponId);
    const starter=this.stage.floor<=3&&this.openingPace()&&!this.fusion?shuffled.find(boon=>!boon.weaponId&&!this.hero.resonance[boon.school]):null;
    const suggested=starter??signature??shuffled.find(boon=>!this.ranks.has(boon.id)&&schoolProgress(this.ranks,boon.school).distinct>0);
    const options=[];
    const defend=this.hero.hp<this.hero.maxHp*.42?shuffled.find(boon=>boon.school==='ward'):null;
    for (const boon of [defend,suggested,signature,...shuffled].filter(Boolean)) {
      if (!options.some(other=>other.school===boon.school)) options.push(boon);
      if (options.length===3) break;
    }
    return shuffle(options);
  }

  blessing(message,bonus=false,bonusTitle=null) {
    const h=this.hero;
    const before=h.hp;
    if (!bonus) {
      const baseRate=this.stage.boss?.36:.14;
      const heal=Math.round(h.maxHp*(baseRate+h.recovery)*this.difficulty.heal);
      h.hp=Math.min(h.maxHp,h.hp+heal);
      if(h.recovery>0){
        const withoutSpring=Math.min(h.maxHp,before+Math.round(h.maxHp*baseRate*this.difficulty.heal));
        this.expeditionSummary?.blessingAid('spring',{heal:h.hp-withoutSpring});
      }
    }
    this.altar={message,heal:Math.round(h.hp-before),bonus,bonusTitle,options:this.drawBlessings()};
    this.workshop?.prepareAltar(this.altar);
    this.audio.play('blessing');
    this.showBlessing();
    this.prepareNextRoom();
  }

  clearStageEncounter(){
    this.view.arenaArt.disposePreparation(this.stageEncounter);
    this.stageEncounter=null;
  }

  cancelRoomPreparation(){
    const pending=this.roomPreparation;
    this.roomPreparation=null;
    if(pending?.fixtures)this.view.disposeFixtures(pending.fixtures);
    this.view.arenaArt.disposePreparation(pending?.encounter);
    if(pending)this.view.clearEncounterReserve(this.stage);
  }

  prepareNextRoom(level=this.level+1){
    const hero=this.hero;
    if(level>=stages.length)return null;
    const ready=this.roomPreparation;
    if(ready?.level===level&&ready.hero===hero&&ready.stage.difficulty===this.difficulty)return ready;
    this.cancelRoomPreparation();
    const stage=this.journeyStage(level);
    const preparation={level,hero,stage,pending:true};
    this.roomPreparation=preparation;
    const valid=()=>this.roomPreparation===preparation&&this.hero===hero&&this.state!=='cover';
    preparation.promise=this.prepareRoom(preparation,valid)
      .catch(error=>console.warn('Room preparation deferred',error))
      .finally(()=>{preparation.pending=false;});
    return preparation;
  }

  waitingHunterFor(stage){
    const hunter=this.relicHunt;
    return (hunter?.state==='waiting'&&stage.floor>=hunter.floor&&!stage.boss&&!stage.objective||this.pursuitLamp?.eligible(stage,hunter))?hunter:null;
  }

  async prepareHunter(hunter,stage,valid){
    await this.view.prepareEncounters([hunter.specFor(stage)],valid)
      .catch(error=>console.warn('Relic hunter preparation deferred',error));
  }

  async prepareRoom(preparation,valid){
    await afterPaint();
    if(!valid())return;
    if(typeof requestIdleCallback==='function')await new Promise(resolve=>requestIdleCallback(resolve,{timeout:90}));
    if(!valid())return;
    const {stage}=preparation;
    const specs=[];
    const hunter=this.waitingHunterFor(stage);
    const waveCounts=new Map();
    for(const wave of stage.waves){
      const counts=new Map();
      for(const kind of wave)counts.set(kind,(counts.get(kind)??0)+1);
      for(const [kind,count] of counts){
        waveCounts.set(kind,Math.max(count,waveCounts.get(kind)??0));
      }
    }
    if(stage.objective)for(const kind of stage.zone.foes)if(!waveCounts.has(kind))waveCounts.set(kind,1);
    for(const [kind,count] of waveCounts){
      if(kind==='boss')continue;
      const spec=enemySpec(stage,kind);
      for(let i=0;i<count;i++)specs.push(spec);
    }
    const bosses=[];
    if(stage.boss){
      bosses.push(enemySpec(stage,'boss'));
      const layout=bossArenas.get(stage.floor),seed=(this.arenaSeed+0x9e3779b9)>>>0;
      preparation.encounter={seed,layout:drawBossEncounter(stage,layout,seed)};
    }
    const twin=twinSpec(stage);
    if(twin)bosses.push(twin);
    const visitor=this.plannedVisitor(stage);
    if(visitor)bosses.push(monsterBattle(visitor,stage.floor,this.difficulty));
    const summons=bosses.some(spec=>spec.finalWarden)?wardenReinforcementSpecs(stage.difficulty):[];
    // Warm deferred summons first, then the guards and the bosses visible at entry.
    const frameBosses=new Set([...summons,...bosses]);
    const modelSpan=this.frameNotebook?.begin('model-and-shader-preload',this,String(stage.floor));
    try{await this.view.prepareEncounters([...summons,...specs,...bosses],valid,frameBosses);}
    finally{modelSpan?.();}
    if(!valid())return;
    if(hunter){
      await this.prepareHunter(hunter,stage,valid);
      if(!valid())return;
      preparation.hunter=hunter;
    }
    const fixtures=await this.view.prepareFixtures(stage,valid);
    if(!valid()){
      if(fixtures)this.view.disposeFixtures(fixtures);
      return;
    }
    preparation.fixtures=fixtures;
    if(preparation.encounter){
      const lamps=await this.view.prepareArenaLamps(preparation.encounter.layout,valid);
      if(!valid()){
        if(lamps)this.view.arenaArt.clear(lamps.root);
        return;
      }
      preparation.encounter.lamps=lamps;
      const phases=await this.view.prepareArenaPhases(stage,preparation.encounter.layout,valid);
      if(!valid()){
        this.view.arenaArt.disposePreparation({phases});
        return;
      }
      preparation.encounter.phases=phases;
    }
    if(bosses.length)await this.view.prepareBossEntrances(bosses,stage,valid);
    if(isTwinFloor(stage.floor)&&valid()){
      await this.warmPhaseHud(stage,bosses,preparation.encounter.layout.first,valid);
    }
  }

  async warmPhaseHud(stage,bosses,plan,valid){
    const labels=[];
    const bannerIds=['announce-kicker','announce-title','announce-line'];
    for(const [index,boss] of bosses.entries()){
      const banner=phaseBanner(boss,1,index===0?plan:null,false);
      for(const [part,id] of bannerIds.entries())labels.push([this.ui[id],banner[part]]);
    }
    const weakness=bossArenas.get(stage.floor).weakness??bossWeaknesses[stage.floor];
    labels.push([this.ui.objective,mechanismHint(plan)],
      [this.ui['boss-arena-hint'],mechanismProgress(plan.mode,0,plan.sites.length)],
      [this.ui['boss-weakness'],'弱點 · '+weakness.hint],
      [this.ui['spell-cooldown'],String(Math.ceil(this.hero.spellTime))]);
    const pin=document.createElement('i');
    pin.className='arena-pin';
    pin.hidden=true;
    this.ui['mission-pins'].append(pin);
    for(const {symbol} of plan.sites)labels.push([pin,symbol??'✧']);

    const probe=document.createElement('div');
    probe.inert=true;
    // Prime the real localized text runs without adding anything to the visible HUD.
    probe.style.cssText='position:fixed;left:-100vw;top:0;width:100vw;contain:layout;visibility:hidden';
    try{
      for(const [source,text] of labels){
        if(!text)continue;
        const style=getComputedStyle(source);
        const line=document.createElement('span');
        line.style.cssText='display:block;width:max-content;max-width:100%';
        for(const property of ['fontFamily','fontSize','fontStyle','fontWeight','letterSpacing','textTransform',
          'wordBreak','lineBreak','whiteSpace','lineHeight'])line.style[property]=style[property];
        line.textContent=textForLocale(text);
        probe.append(line);
      }
      pin.remove();
      document.body.append(probe);
      probe.getBoundingClientRect();
      if(document.fonts?.status==='loading'){
        await document.fonts.ready;
        if(valid())probe.getBoundingClientRect();
      }
    }finally{
      pin.remove();
      probe.remove();
    }
  }

  redrawBlessings() {
    if (this.state!=='blessing'||!this.altar||this.altar.bonus||this.redraws<=0) return;
    const pool=this.blessingPool().filter(relic=>!this.altar.options.includes(relic));
    this.redraws--;
    const options=this.drawBlessings(pool);
    this.altar.options=this.workshop?.decorateOffers(options)??options;
    this.audio.play('blessing');
    this.showBlessing();
  }

  showBlessing() {
    this.state='blessing';
    const {message,heal,bonus,bonusTitle,options}=this.altar;
    const h=this.hero;
    const grid=document.createElement('div');
    grid.className='relic-grid';
    const trackedCards=[];
    const secret=ultimateProgress(this.weapon,h.resonance);
    for (const relic of options) {
      const button=makeButton('',()=>this.reviewBlessing(relic),'relic');
      trackedCards.push({button,relic});
      button.dataset.blessing=relic.id;
      const mark=blessingIcon(relic), name=document.createElement('b'), detail=document.createElement('span');
      if(this.workshop?.isOverflow(relic)){
        name.textContent=textForLocale(relic.name);
        detail.textContent=this.workshop.overflowLabel();
        const card=document.createElement('article');
        card.className='selection-card';
        button.append(mark,name,detail);
        card.append(button);
        grid.append(card);
        continue;
      }
      const branch=document.createElement('small'), resonance=document.createElement('small');
      const rank=this.ranks.get(relic.id)||0;
      const school=schools[relic.school];
      const {distinct:count,total}=schoolProgress(this.ranks,relic.school);
      branch.className='relic-school';
      branch.style.color=school.ink;
      const next=Math.min(3,count+Number(rank===0&&!relic.weaponId));
      branch.textContent=textForLocale(school.name+' '+next+'/3'+(next===3?' · '+school.skill:''));
      branch.title=textForLocale(school.detail);
      name.textContent=textForLocale(relic.name+(rank?' · '+rank+' → '+(rank+1):''));
      detail.textContent=blessingSummary(relic);
      const preview=resonancePreview(this.weapon,relic.school,total);
      resonance.className='relic-resonance'+(preview.upgrade?' upgrade':'');
      resonance.style.setProperty('--resonance-ink',school.ink);
      resonance.textContent=textForLocale(preview.text);
      if (next===3&&count<3) branch.textContent+=textForLocale('（解鎖）');
      button.append(mark,name,detail);
      const extra=document.createElement('p');
      extra.textContent=blessingDetails(relic);
      const details=effectDetails(...(extra.textContent&&extra.textContent!==detail.textContent?[extra]:[]));
      const card=document.createElement('article');
      card.className='selection-card';
      card.append(button,details);
      const projected=projectBlessing(h,this.weapon,this.stage.floor,this.relics,this.training,relic);
      const numbers=blessingComparison(projected,this.weapon);
      if(numbers)button.append(numbers);
      if(relic.weaponId){
        grid.append(card);
        continue;
      }
      details.append(resonance);
      if(count<3&&next===3){
        branch.classList.add('blessing-combo');
        button.append(branch);
      }else details.append(branch);
      const loadout=projected.after.resonance;
      const future=fusionChoices(this.weapon,loadout);
      const active=pickFusion(future,this.fusionPin);
      const changed=future.filter(fusion=>fusion.rank>(this.fusions.find(old=>old.id===fusion.id)?.rank??0));
      if (changed.length) {
        const lead=changed.find(fusion=>fusion.ultimate)??changed.find(fusion=>fusion.id===active?.id)??changed[0];
        const unlock=!this.fusions.some(fusion=>fusion.id===lead.id);
        const weave=document.createElement('small');
        weave.className='relic-fusion'+(lead.ultimate?' ultimate-clue':'');
        weave.style.setProperty('--fusion-ink',lead.ink);
        if(unlock){
          weave.classList.add('blessing-combo');
          weave.textContent=format('解鎖合招 · 《0》',textForLocale(lead.name));
          const effect=document.createElement('small');
          effect.textContent=textForLocale(lead.detail);
          weave.append(effect);
          button.append(weave);
        }else{
          weave.textContent=textForLocale((lead.ultimate?'覺醒 ':unlock?'解鎖 ':'升階 ')+lead.name+(changed.length>1?' ＋'+(changed.length-1):'')+'｜'+lead.detail);
          details.append(weave);
        }
      } else if (secret?.known&&!secret.ready&&secret.rite.schools.includes(relic.school)&&total<6) {
        const clue=document.createElement('small');
        clue.className='relic-fusion ultimate-clue';
        clue.style.setProperty('--fusion-ink',secret.rite.ink);
        clue.textContent=textForLocale('隱藏合招｜'+this.ultimateClue(secret,relic.school));
        details.append(clue);
      }
      for(const seal of seals){
        if(h.seals.has(seal.id)||!seal.needs.includes(relic.id)||!seal.needs.some(id=>id!==relic.id&&this.ranks.has(id)))continue;
        const clue=document.createElement('small');
        clue.className='relic-fusion ultimate-clue blessing-combo';clue.style.setProperty('--fusion-ink',seal.ink);
        clue.textContent=local('解鎖秘印','解锁秘印','Unlocks seal','秘印を解放')+' · '+textForLocale(seal.name);
        clue.title=textForLocale(seal.detail);
        button.append(clue);
      }
      grid.append(card);
    }
    const content=document.createElement('div');
    const reward=this.floorReward;
    const kit=this.expeditionKit?.offers(this,bonus,stages);
    if(kit)content.append(kit);
    if (!bonus&&reward) {
      if(reward.gold||heal){
        const receipt=document.createElement('p');
        receipt.className='floor-receipt';
        receipt.textContent=textForLocale([reward.gold?'金幣 +'+reward.gold:'',heal?'回復 '+heal+' 生命':''].filter(Boolean).join(' · '));
        content.append(receipt);
      }
      if (reward.notice) {
        const notice=document.createElement('p');
        notice.className='milestone-notice';
        notice.textContent=textForLocale(reward.notice.name+' · '+reward.notice.detail);
        content.append(notice);
      }
    }
    const replay=highlightButton(this.floorHighlight,this.view,[this.heroVisual]);
    if(replay&&!bonus)content.append(replay);
    content.append(this.fusionTracker.panel(this.weapon,this.relics,trackedCards),grid);
    const workshop=this.workshop?.altarPanel();
    if(workshop)content.append(workshop);
    const buttons=[];
    if (!bonus&&this.redraws>0) {
      const redraw=makeButton(format('重抽祝福 · 剩 《0》 次',this.redraws),()=>this.redrawBlessings());
      redraw.id='blessing-redraw';
      buttons.push(redraw);
    }
    if(!bonus&&this.relics.length>=2&&!this.convertedChapters.has(conversionChapter(this.stage.floor))){
      buttons.push(makeButton(conversionCopy().title,()=>this.openBlessingConversion()));
    }
    this.openModal({kind:'blessing',mark:'✧',kicker:format('第 《0》 關 · 《1》',this.stage.floor,message??'已完成'),
      title:bonusTitle??(bonus?'雙頭目遺贈':'亡者的祝福'),copy:bonus?'揀多一份祝福，帶入餘下樓層。':'揀一份祝福。累積唔同流派可以解鎖合招。',content,buttons});
  }

  reviewBlessing(relic){
    if(this.state!=='blessing'||!this.altar?.options.includes(relic))return;
    if(this.workshop?.isOverflow(relic)){this.workshop.overflow(relic);return;}
    const content=document.createElement('div');
    content.className='blessing-review';
    const summary=document.createElement('p');
    summary.textContent=blessingSummary(relic);
    content.append(blessingIcon(relic),summary);
    this.openModal({kind:'blessing-review',mark:'✧',title:relic.name,copy:relic.detail,
      content,buttons:[makeButton(local('返去揀過','返回重选','Choose another','選び直す'),()=>this.showBlessing()),
        makeButton(local('帶住祝福繼續','带上祝福继续','Take blessing and continue','祝福を受け取る'),()=>this.choose(relic),'primary')]});
  }

  choose(relic) {
    if (this.state!=='blessing'||!this.altar?.options.includes(relic)) return;
    if(this.workshop?.isOverflow(relic)){this.workshop.overflow(relic);return;}
    this.applyBlessing(relic);
    this.completeBlessing(this.altar.bonus);
  }

  completeBlessing(bonus){
    this.altar=null;
    if (!bonus&&this.twinReward) {
      this.showTwinReward();
      return;
    }
    if(!bonus&&offerRouteBlessing(this))return;
    if(this.pursuitLamp?.offerPrize(()=>this.leaveAltar()))return;
    this.leaveAltar();
  }

  openBlessingConversion(){
    const chapter=conversionChapter(this.stage.floor);
    if(this.state!=='blessing'||!this.altar||this.altar.bonus||this.convertedChapters.has(chapter)||this.relics.length<2)return;
    const altar=this.altar;
    const copy=conversionCopy();
    const content=conversionPanel(this.relics,(slots,school,replacement)=>{
      if(this.state!=='blessing'||this.altar!==altar||this.convertedChapters.has(chapter))return;
      const next=convertBlessings(this.relics,slots,school,replacement);
      if(!next)return;
      this.convertedChapters.add(chapter);
      this.relics=next;
      this.applyBlessing(replacement);
      const intact=altar.options.filter(boon=>(this.ranks.get(boon.id)??0)<blessingRankCap(boon));
      if(intact.length<altar.options.length){
        const additions=this.drawBlessings(this.blessingPool().filter(boon=>!intact.includes(boon)));
        altar.options=[...intact,...additions.slice(0,altar.options.length-intact.length)];
      }
      this.showBlessing();
    });
    this.openModal({kind:'blessing-conversion',mark:'✧',title:copy.title,copy:copy.detail,content,
      buttons:[makeButton(copy.back,()=>this.showBlessing())]});
  }

  applyBlessing(relic,slot=null) {
    if (slot===null) this.relics.push(relic);
    else this.relics[slot]=relic;
    const h=this.hero;
    const oldMax=h.maxHp;
    const oldHp=h.hp;
    const previous=this.fusion;
    const oldSeals=h.seals;
    const knownUltimate=this.fusions.some(fusion=>fusion.ultimate);
    this.ranks=buildStats(h,this.weapon,this.stage.floor,this.relics,this.training);
    skinTechnique(h,this.legacySpellTuning);
    this.refreshFusion();
    h.hp=blessingHealing(relic,h,oldMax);
    if(h.hp>oldHp&&(relic.id==='flower'||relic.id==='spring'))
      this.expeditionSummary?.blessingAid(relic.id,{heal:h.hp-oldHp});
    const branch=relic.school;
    const activeSchools=new Set(Object.keys(schools).filter(school=>schoolProgress(this.ranks,school).distinct>=3));
    const learned=!this.learned.has(branch)&&activeSchools.has(branch);
    this.learned=activeSchools;
    const awakened=!knownUltimate&&this.fusions.find(fusion=>fusion.ultimate);
    const newSeal=seals.find(seal=>h.seals.has(seal.id)&&!oldSeals.has(seal.id));
    if (awakened) {
      const note=this.ui['school-toast'];
      note.textContent=textForLocale('隱藏合招覺醒 · '+awakened.name+'｜'+awakened.detail);
      note.hidden=false;
      this.schoolToast=4.2;
    } else if(newSeal){
      const note=this.ui['school-toast'];
      note.textContent=textForLocale('秘印 · '+newSeal.name+'｜'+newSeal.detail);
      note.hidden=false;
      this.schoolToast=3.8;
    } else if (learned) {
      const note=this.ui['school-toast'];
      note.textContent=textForLocale('解鎖 '+schools[branch].skill+' · '+schools[branch].detail);
      note.hidden=false;
      this.schoolToast=3.2;
    } else if (this.fusion&&this.fusion.id!==previous?.id) {
      const note=this.ui['school-toast'];
      note.textContent=this.openingPace()&&!previous
        ?format('《0》已解鎖 · 第三擊命中後按技能',textForLocale(this.fusion.name))
        :textForLocale('接技合招 · '+this.fusion.name+'｜'+this.fusion.detail);
      note.hidden=false;
      this.schoolToast=3.2;
    }
    paintBlessingHud(this.ui['relic-icons'],this.relics);
    this.audio.play('blessing');
    this.interfaceMotion.reward({id:relic.id,name:relic.name,rank:this.ranks.get(relic.id)||1,ink:schools[relic.school].ink,icon:blessingIcon(relic)});
  }

  showTwinReward() {
    this.state='twin-reward';
    const extra=makeButton('多揀一份祝福',()=>{
      if (this.state==='twin-reward'&&this.twinReward) this.blessing('雙頭目已擊敗',true);
    },'primary');
    extra.id='twin-extra';
    const replace=makeButton('更換一份祝福',()=>this.showTwinInventory());
    replace.id='twin-replace';
    this.openModal({kind:'twin-reward',mark:'✶',kicker:'無月 · 第 75 關',title:'雙頭目遺贈',
      copy:'兩名頭目都已倒下。你可以多揀一份祝福，或者換走一份已有祝福，補齊另一個流派。',buttons:[extra,replace]});
  }

  showTwinInventory() {
    if (!this.twinReward) return;
    this.state='twin-inventory';
    const list=document.createElement('div');
    list.className='twin-inventory';
    for (const relic of new Set(this.relics)) {
      const button=makeButton(`${relic.name} · ${schools[relic.school].name} ×${this.ranks.get(relic.id)}`,()=>this.showTwinSwap(relic));
      button.dataset.replace=relic.id;
      button.prepend(blessingIcon(relic));
      list.append(button);
    }
    this.openModal({kind:'twin-reward',mark:'✶',kicker:'雙頭目遺贈',title:'揀要換走嘅祝福',content:list,
      buttons:[makeButton('返回',()=>this.showTwinReward())]});
  }

  showTwinSwap(previous) {
    if (this.state!=='twin-inventory'||!this.twinReward) return;
    this.state='twin-swap';
    const slot=this.relics.indexOf(previous);
    const offers=this.twinReward.offers;
    if (!offers.has(previous.id)) offers.set(previous.id,this.drawBlessings(blessings.filter(relic=>relic.school!==previous.school)));
    const list=document.createElement('div');
    list.className='relic-grid';
    const trackedCards=[];
    for (const relic of offers.get(previous.id)) {
      const card=makeButton('',()=>{
        if (this.state!=='twin-swap'||this.relics[slot]!==previous) return;
        this.applyBlessing(relic,slot);
        this.leaveAltar();
      },'relic');
      card.dataset.blessing=relic.id;
      trackedCards.push({button:card,relic,slot});
      const name=document.createElement('b'),detail=document.createElement('span'),school=document.createElement('small');
      name.textContent=textForLocale(relic.name);
      detail.textContent=blessingSummary(relic);
      school.textContent=textForLocale(schools[relic.school].name);
      school.style.color=schools[relic.school].ink;
      card.append(blessingIcon(relic),name,detail,school);
      const projected=projectBlessing(this.hero,this.weapon,this.stage.floor,this.relics,this.training,relic,slot);
      const numbers=blessingComparison(projected,this.weapon);
      if(numbers)card.append(numbers);
      list.append(card);
    }
    const content=document.createElement('div');
    content.append(this.fusionTracker.panel(this.weapon,this.relics,trackedCards),list);
    this.openModal({kind:'twin-reward',mark:'✶',kicker:'雙頭目遺贈',title:'換入另一流派',copy:'將會換走 '+previous.name+' ×1。',content,
      buttons:[makeButton('返回',()=>this.showTwinInventory())]});
  }

  leaveAltar() {
    this.twinReward=null;
    if (this.stage.boss) {
      this.prepare(true);
      return;
    }
    this.advanceAfterReward();
  }

  async advanceAfterReward() {
    const floor=this.stage.floor;
    this.saveJourney();
    if(floor===chapterBreak&&!this.testRun&&!this.practiceRun&&!this.duelMonster){
      this.state='chapter-break';
      this.prepareNextRoom();
      const next=selected=>{
        if(this.state!=='chapter-break')return;
        this.storyExpedition.remember('vault-gate',selected);
        if(selected?.id==='return'&&!this.relayMode)this.showCover();
        else this.continueAfterReward();
      };
      this.openDialogue(local('第一章完 · 金庫門前','第一章完 · 金库门前','Chapter I Clear · The Vault Gate','第1章完・金庫の門'),
        local('第 50 層','第 50 层','Floor 50','50階'),chapterInterlude(this.storyChoices),
        local('確認去向','确认去向','Confirm choice','行き先を決める'),next);
      return;
    }
    return this.continueAfterReward();
  }

  showRoomTransition(level){
    this.state='transition';
    this.openModal({kind:'transition',mark:'◇',kicker:format('第 《0》 關',level+1),
      title:'燈火引路',copy:'正在準備下一層⋯⋯'});
  }

  async continueAfterReward(level=this.level+1){
    if(this.relayMode&&level===this.level+1&&isRelayBreak(level)&&!this.relayShown.has(level)){
      this.relayShown.add(level);
      this.state='relay-break';
      this.openModal({kind:'relay-break',mark:'◇',kicker:format('第 《0》 關',level),title:relayTitle(),
        content:relayHandOff(this.journeySnapshot()),
        buttons:[makeButton('返回入口',()=>this.showCover()),
          makeButton(local('自己繼續','自己继续','Continue myself','自分で続ける'),()=>this.continueAfterReward(level),'primary')]});
      return;
    }
    if(level<stages.length){
      if(offerRouteFork(this,level,()=>this.continueAfterReward(level)))return;
      const previous=this.level;
      const preparation=this.prepareNextRoom(level);
      if(this.state!=='transition'||this.ui.modal.dataset.kind!=='transition'||this.ui.modal.hidden)this.showRoomTransition(level);
      await afterPaint();
      await preparation.promise;
      const currentPreparation=()=>this.roomPreparation===preparation&&this.level===previous&&this.state==='transition';
      if(!currentPreparation())return;
      // The relic choice follows the blessing, so the next room may already
      // have been prepared with a different hunter.
      const hunter=this.waitingHunterFor(preparation.stage);
      if(hunter&&hunter!==preparation.hunter){
        await this.prepareHunter(hunter,preparation.stage,currentPreparation);
        if(!currentPreparation())return;
      }
      this.presentingRoom=preparation;
      try{
        this.enter(level);
        if(this.state!=='transition')return;
        const current=()=>this.presentingRoom===preparation&&this.hero===preparation.hero&&this.state==='transition';
        this.poseHero(0);
        await this.view.prepareBattlefield(this.hero,this.enemies,current,true,this.weapon)
          .catch(error=>console.warn('Room rendering preparation deferred',error));
        if(!current())return;
        this.state='play';
        this.closeModal();
      }finally{
        if(this.presentingRoom===preparation)this.presentingRoom=null;
      }
      return;
    }
    this.state='play';
    this.closeModal();
    this.placeStory(ending);
    this.announce('王冠主印已破',ending.title,'叫回晏燈，再敲下最後一聲鐘。',2.0);
  }

  togglePause() {
    if (['pause','journal','run-blessings','practice-loadout'].includes(this.state)) {
      if(this.state==='practice-loadout'&&!this.practiceCanResume)return;
      const fromBlessings=this.state==='run-blessings';
      this.state='play';
      this.syncMusicState();
      this.closeModal();
      if(fromBlessings)this.ui['relic-icons'].focus({preventScroll:true});
      return;
    }
    if (this.state!=='play') return;
    this.state='pause';
    this.syncMusicState();
    const rehearsal=this.practiceRun?.rehearsal;
    const coach=this.practiceRun?.coach;
    const buttons=rehearsal?[makeButton('繼續練習',()=>this.togglePause(),'primary'),
      makeButton(dodgeCopy().retry,()=>this.rehearseDowning(rehearsal.blow,rehearsal.stage)),makeButton('返回入口',()=>this.showCover())]
      :coach?[makeButton('繼續練習',()=>this.togglePause(),'primary'),
        makeButton('換配搭',()=>this.openPracticeLoadout()),makeButton('原配搭再試',()=>this.startComboDrill(this.weapon,coach.goal)),
        makeButton('返回入口',()=>this.showCover())]
      :this.practiceRun?[makeButton('繼續練習',()=>this.togglePause(),'primary'),
      makeButton('換配搭',()=>this.openPracticeLoadout()),makeButton(this.practiceRun.daily?dailyLabels[5]:'原配搭再試',
        ()=>this.retryPractice()),
      makeButton('返回入口',()=>this.showCover())]
      :[makeButton('繼續旅程',()=>this.togglePause(),'primary'),this.testRun
        ?makeButton('返回入口',()=>this.showCover())
        :makeButton('結束本次挑戰',()=>this.finish(false,'leave'))];
    const content=this.fusionMenu();
    const openJournal=()=> {
      if(this.state!=='pause')return;
      this.state='play';
      this.showJournal();
    };
    const openMap=()=> {
      this.worldExpedition?.exploration?.openMap?.();
    };
    const routeExtras=document.createElement('div');
    routeExtras.className='practice-mode-actions';
    if(!rehearsal){
      routeExtras.append(makeButton(local('探索手記','探索手记','Journal','探索手記'),openJournal,'secondary'));
      if(this.worldExpedition?.exploration?.openMap){
        routeExtras.append(makeButton(local('探索地圖','探索地图','Map','探索マップ'),openMap,'secondary'));
      }
    }
    const statsBar=document.createElement('div');
    statsBar.className='pause-run-stats';
    const floorNow=this.stage?.floor??(this.level+1);
    const statsParts=[
      format('第 《0》 關',floorNow),
      format('擊倒 《0》',this.kills??0),
      local('用時 ','用时 ','Time ','時間 ')+formatTime(this.elapsed??0),
      format('金幣 《0》',this.runGold??0),
    ];
    for(const part of statsParts){
      const chip=document.createElement('span');
      chip.textContent=part;
      statsBar.append(chip);
    }
    const pauseContent=document.createElement('div');
    pauseContent.append(statsBar,menuPanels('settings',[
      ['build',[content,this.schoolOrder.panel(),!rehearsal&&this.fusionTracker.panel(this.weapon,this.relics)]],
      ['route',[routeExtras.childElementCount?routeExtras:null,this.storyExpedition.zoneNote(),!rehearsal&&this.bestRoute.panel(),
        this.activeChallenge&&!this.weeklyRules?.rule&&challengeEntry({getChallenge:()=>this.activeChallenge,arms,shared:this.sharedChallenge})]],
      ['settings',[menuPanels('settings',settingsGroups(this,{mobile:this.input.touchMode}))]],
      ['advanced',[!rehearsal&&this.frameNotebook.button(),!rehearsal&&this.frameNotebook.copyButton(),
        !rehearsal&&this.frameNotebook.benchmarkPanel(()=>this.togglePause())]],
    ]));
    this.openModal({kind:'pause',mark:'☾',kicker:'月蝕之夜',title:'稍作休息',
      copy:rehearsal?dodgeCopy().timing:this.input.touchMode?'拖住畫面移動，點一下普攻，快撥翻滾。移動時可用另一隻手指點畫面普攻。點紋章自動瞄準，拖住紋章瞄準後放手施技。'
        :'WASD 移動，J 普通攻擊，空白鍵翻滾，Q 放神器技能，E 調查。',
      content:pauseContent,
      buttons});
  }

  fusionMenu() {
    if (!this.fusions.length) return null;
    const panel=document.createElement('div');
    panel.className='fusion-menu';
    const title=document.createElement('b'), detail=document.createElement('p');
    title.textContent=textForLocale('接技合招');
    detail.className='fusion-summary';
    const paint=()=>{
      const pinned=this.fusions.some(fusion=>fusion.id===this.fusionPin)?this.fusionPin:'auto';
      for (const option of panel.querySelectorAll('button')) option.setAttribute('aria-pressed',String(option.dataset.fusionChoice===pinned));
      detail.textContent=textForLocale('目前：'+this.fusion.name+(this.fusion.ultimate?' · 終極':' '+this.fusion.rank+'階')+'｜'+this.fusion.detail);
    };
    const select=id=>{
      this.fusionPin=id;
      this.refreshFusion();
      paint();
    };
    const options=document.createElement('div');
    options.className='fusion-options';
    for (const fusion of [null,...this.fusions]) {
      const name=fusion?fusion.mark+' '+fusion.name:'隨神器自動配搭';
      const option=makeButton(name,()=>select(fusion?.id??null),'fusion-option'+(fusion?.ultimate?' ultimate-clue':''));
      option.dataset.fusionChoice=fusion?.id??'auto';
      option.style.setProperty('--fusion-ink',fusion?.ink??'#ecd6a3');
      options.append(option);
    }
    panel.append(title,options,detail);
    const secret=ultimateProgress(this.weapon,this.hero.resonance);
    if (secret?.known&&!secret.ready) {
      const clue=document.createElement('p');
      clue.className='fusion-secret';
      clue.textContent=textForLocale('隱藏合招 · 三個指定流派各達 '+ultimateRank+' 階：'+this.ultimateClue(secret));
      panel.append(clue);
    }
    for(const seal of seals)if(this.hero.seals.has(seal.id)){
      const entry=document.createElement('p');entry.className='fusion-secret';entry.style.color=seal.ink;
      entry.textContent=textForLocale('秘印 · '+seal.name+'｜'+seal.detail);
      panel.append(entry);
    }
    paint();
    return panel;
  }

  offerRevive(){
    if(this.reviveOffered||this.testRun||this.practiceRun||this.duelMonster||this.storyRun||this.sharedChallenge||!this.rewardedRevive.available){
      this.finish(false);
      return;
    }
    this.reviveOffered=true;
    this.state='revive-offer';
    const hero=this.hero;
    let restoreSound=false;
    this.rewardedRevive.offer({
      prompt:(watch,decline)=>{
        if(this.state!=='revive-offer'||this.hero!==hero){decline();return;}
        const accept=makeButton('睇 1 個廣告復活',()=>{
          accept.disabled=leave.disabled=true;
          watch();
        },'primary');
        const leave=makeButton('結束本局',decline);
        this.openModal({kind:'revive-offer',mark:'✦',kicker:'第 '+this.stage.floor+' 關',title:'再點一盞燈',
          copy:'睇完 1 個廣告可原地復活，回復一半生命。本局只可用一次，遠征排行以倒地前嘅成績為準。',
          buttons:[accept,leave],focus:leave});
      },
      playing:()=>{
        restoreSound=!this.audio.muted;
        if(restoreSound)this.audio.toggle();
      },
      complete:reward=>{
        if(restoreSound&&this.audio.muted)this.audio.toggle();
        if(this.state!=='revive-offer'||this.hero!==hero)return;
        this.closeModal();
        if(!reward){this.finish(false);return;}
        this.recordChallenge('failed');
        hero.hp=Math.ceil(hero.maxHp*.5);
        hero.downingBlow=null;
        hero.invulnerable=2.4;
        hero.reaction=null;
        hero.snared=hero.vx=hero.vz=0;
        this.damageFlash=this.hitstop=0;
        this.state='play';
        this.syncMusicState();
        this.view.libraryCast('revival-bloom','area',hero,2.3,0x9bffd2,'light',{duration:1.2});
        this.audio.play('branch-revive');
        this.announce('守燈貓','燈火重燃','已回復一半生命 · 本局廣告復活已用',2.1);
        this.view.canvas.focus({preventScroll:true});
      },
    });
  }

  finish(won,reason) {
    if (['cover','fracture','gm','won'].includes(this.state)) return;
    if(this.practiceRun){this.finishPractice(won);return;}
    this.recordChallenge(won?'completed':'failed');
    if (!won) {
      this.audio.active=false;
      this.worldExpedition?.rememberDown(reason);
      this.state='fracture';
      this.failure={remaining:.94,reason,blow:reason?null:this.hero?.downingBlow};
      this.input.reset();
      this.ui.inspect.hidden=true;
      this.ui.announce.classList.remove('visible');
      setFracture(this.ui['time-fracture'],formatTime(this.elapsed));
      this.audio.play('fracture');
      return;
    }
    this.state='won';
    this.syncMusicState();
    this.expeditionSharing?.saveWin();
    const unlocked=!this.testRun&&!this.storyRun&&!this.sharedChallenge&&!this.relayMode&&!this.weeklyRules?.rule&&this.progress.win(this.difficulty.id,Math.round(this.elapsed*1000));
    const finale=endingFor(this.branchCombat.branch,this.branchCombat.skills);
    this.audio.play('blessing');
    const payoff=openingPayoff(this.storyChoices);
    const closing=[...epilogueLines(this.storyExpedition.witness),...this.campaign?.ending()??[]];
    const scene={...finale,intro:[...finale.intro.slice(0,-1),...(payoff?[payoff]:[]),...finale.intro.slice(-1),...closing]};
    const route=this.storyRun==='chapter'?local('第二章試煉','第二章试炼','Chapter II Trial','第2章の試練'):finale.route;
    this.openDialogue(finale.title,route,scene,'查看通關結果',()=>{
      const kicker=[textForLocale(this.difficulty.name),format('第 《0》 關',100),textForLocale(route)].join(' · ');
      const results=this.runResults(true);
      const replay=highlightButton(this.floorHighlight,this.view,[this.heroVisual]);
      if(replay)results.append(replay);
      this.openModal({kind:'win',mark:'✷',kicker,title:finale.title,
        copy:unlocked?format('已永久解鎖「《0》」及稱號「《1》」，可到訓練所換上。',moonlessLantern.name,moonlessTitle.name):'',
        content:results,buttons:[makeButton('返回入口',()=>this.showCover(),'primary')]});
    });
  }

  runResults(includeClues=false) {
    const results=document.createElement('div');
    results.className='results';
    const record=this.progress.data.records[this.difficulty.id];
    const best=record.cleared?format('第 《0》 關',record.cleared):'—';
    const campaignRecord=this.storyRun==='resume'
      ?local('已續關 · 個人遠征紀錄 '+best,'已续关 · 个人远征纪录 '+best,
        'Resumed · Personal expedition record '+best,'再開プレイ・遠征の個人記録 '+best)
      :format('最高通過 《0》',best);
    const lines=[format('擊倒 《0》',this.kills),format('用時 《0》',formatTime(this.elapsed)),
      format('本次金幣 +《0》',this.runGold),campaignRecord];
    if (includeClues) {
      const hiddenClues=this.journal.filter(entry=>entry.hiddenClue).length;
      const mainClues=this.journal.filter(entry=>!entry.hiddenClue&&!entry.explorationId).length;
      lines.unshift(textForLocale(this.weapon.name));
      lines.push(format('主線線索 《0》/10',mainClues),format('隱藏線索 《0》/10',hiddenClues));
    }
    for (const line of lines) {
      const item=document.createElement('span');
      item.textContent=line;
      results.append(item);
    }
    if(this.expeditionSummary)results.append(expeditionScoreCard(this.expeditionSummary,this.weeklyRules));
    if(this.expeditionSharing?.active())results.append(this.expeditionSharing.report((boss,weapon)=>{
      this.showCover();this.setPracticeBoss(boss);this.setPracticeWeapon(weapon);this.openPracticeLoadout();
    },includeClues));
    if(this.expeditionSummary?.reclaimed>0){
      const hitBack=Math.round(this.expeditionSummary.reclaimed);
      const line=document.createElement('p');line.className='battle-reprisal-summary';
      line.textContent=local('反擊搶返生命 '+hitBack,'反击夺回生命 '+hitBack,'HP reclaimed by retaliation: '+hitBack,'反撃で取り戻したHP '+hitBack);
      results.append(line);
    }
    if(Number.isFinite(this.routeSeed)&&this.stage?.floor){
      const seedHex=(this.routeSeed>>>0).toString(16).toUpperCase().padStart(8,'0');
      const seedLine=document.createElement('p');
      seedLine.className='run-seed-summary';
      seedLine.style.fontVariantNumeric='tabular-nums';
      seedLine.textContent=local(
        `種子碼 · ${seedHex} · 第 ${this.stage.floor} / 100 關`,
        `种子码 · ${seedHex} · 第 ${this.stage.floor} / 100 关`,
        `Seed · ${seedHex} · Floor ${this.stage.floor} / 100`,
        `シード · ${seedHex} · 第 ${this.stage.floor} / 100 層`
      );
      results.append(seedLine);
    }
    return results;
  }

  updateFailure(dt) {
    if (!this.failure) return;
    this.failure.remaining-=dt;
    if (this.failure.remaining>0) return;
    if (this.state==='gm') {
      this.showCover();
      return;
    }
    this.ui['time-fracture'].hidden=true;
    this.state='gm';
    this.syncMusicState();
    const {reason,blow}=this.failure;
    this.failure.remaining=blow?.rehearsal?25:10;
    const event=reason==='lantern'?'祭燈熄咗。':reason==='leave'?'呢段挑戰到此為止。':'呢一輪時間碎咗。';
    const scene={cast:['keeper'],intro:[{speaker:'keeper',
      text:'螢幕前嗰位，我見到你。'+event+'我只夠把守燈貓帶返入口。破印金幣、訓練同紀錄存喺圈外，下一輪可以再嚟。'}]};
    const results=this.runResults();
    if(blow){
      const recap=document.createElement('p');
      recap.className='downing-recap';
      recap.textContent=downingBlowText(blow);
      results.prepend(recap);
      if(blow.rehearsal)recap.after(makeButton(dodgeCopy().action,()=>this.rehearseDowning(blow),'dodge-rehearsal-entry'));
    }
    this.openDialogue('GM 司刻',format('《0》 · 第 《1》 關',this.difficulty.name,this.stage.floor),scene,
      '立即返回入口',()=>this.showCover(),results);
  }

  showCover() {
    this.workshop?.enter();
    this.campaign?.clear();
    this.expeditionSharing?.clearGhost();
    this.activePracticeTrial=null;
    this.pursuitLamp?.clear();
    this.worldExpedition?.clearRoom();
    this.recordChallenge('abandoned');
    this.activeChallenge=null;
    this.sharedChallenge=false;
    this.state='cover';
    this.clearReversal();
    this.cancelRoomPreparation();
    this.clearStageEncounter();
    if(this.testRun){
      this.clearThreats();
      this.clearActors();
      this.view.setBossArena(null);
      this.bossArena=null;
      if(this.heroVisual){
        this.view.removeEquippedActor(this.heroVisual);
        this.heroVisual=null;
      }
    }
    else if(this.practiceRun||this.stage?.guardian?.finalWarden||isTwinFloor(this.stage?.floor)){
      this.clearThreats();this.clearActors();this.view.setBossArena(null);this.bossArena=null;
    }
    this.view.clearEncounterReserve();
    this.view.combatSpellFx.clear();
    this.restorePracticeDifficulty();
    this.practiceRun=null;
    this.ui.hud.querySelector('#combo-drill')?.remove();
    this.testRun=false;
    this.storyRun=null;
    this.titleTaps.length=0;
    this.ui.hud.removeAttribute('data-ascendant');
    this.ui.hud.removeAttribute('data-rehearsal');
    this.ui['practice-edit'].hidden=true;
    this.paintDamage(null);
    this.duelMonster=null;
    this.syncMusicState();
    this.failure=null;
    this.combatCloseup=null;
    this.branchCombat.end();
    this.ui['time-fracture'].hidden=true;
    this.ui.hud.hidden=true;
    this.ui.cover.hidden=false;
    this.closeModal();
    paintBlessingHud(this.ui['relic-icons'],[]);
    this.progress.refresh();
    this.updateEntryBalance();
    if(!this.ui.cover.contains(document.activeElement))this.ui.begin.focus();
  }

  recordChallenge(status='active',floor){
    if(!this.challengeRunId||this.testRun||this.practiceRun||!this.hero)return;
    const id=this.challengeRunId;
    this.players.checkpoint(id,{floor,elapsed_ms:Math.round(this.elapsed*1000),kills:this.kills,
      weapon_id:this.weapon?.id,branch:this.branchCombat.branch?.id??null,status});
    if(status!=='active'){
      traffic?.finishRun();
      this.challengeRunId=null;
    }
  }
}

function makeWeaponPractice(view,weapon,kind,sound) {
  const practice=Object.create(Game.prototype);
  const hero=makeHero();
  Object.assign(hero,{x:-3.2,z:.5,dx:1,dz:0});
  if(kind==='skill')void sound.start().catch(()=>{});
  Object.assign(practice,{view,weapon,hero,t:0,state:'preview',rituals:[],relicWalls:[],learned:new Set(),autoReady:new Map(),
    branchCombat:{},audio:{attack(){},arm:id=>sound.arm(id),ghostRifle(){},link(){},skillAnticipation(){},
      skillContact:(id,linked)=>sound.skillContact(id,linked)},enemies:[],
    stage:{...modeStage(stages[0],difficulties.vigil),props:[]}});
  practice.ranks=buildStats(hero,weapon,1,[]);
  practice.hazards=[];
  practice.heroVisual=view.createActor(0,2.68);
  view.equip(practice.heroVisual,weapon);
  const wide=hero.spellRadius>5.8;
  const dummies=(kind==='combo'?[[.1,.5]]:wide?[[1.7,.5],[2.9,-.92],[3.4,1.65]]:[[.15,.5],[1.6,-.73],[1.95,1.49]]);
  for(const [x,z] of dummies){
    const spec={...enemySpec(practice.stage,practice.stage.zone.foes[0]),frame:3,height:2.0,tint:0xddb79b,effect:'stone',hp:15000};
    practice.enemies.push({x,z,kind:'imp',face:-1,age:5,hp:spec.hp,stun:0,chill:0,exposed:0,
      kx:0,kz:0,spec,visual:view.createActor(spec.frame,spec.height)});
  }
  practice.aim=()=>[1,0];
  practice.hit=(target,power,source,force,tint,weight,report,credit)=>{
    const response=weight==='heavy'?'heavy':'light';
    recoil(target,source,response);
    view.impact(target,source,response,tint);
    practice.presentSkillContact(target,source,credit);
    report?.(target,response);
    return true;
  };
  let actionAt=.16,combo=0;
  const duration=kind==='combo'?2.65:['form','boss'].includes(weapon.awakening?.kind)?8.2
    :weapon.awakening||weapon.spell?.action==='minion'?5.4
    :Math.max(2.75,(weapon.spell?.hits??1)*(weapon.spell?.interval??0)+1.35);
  const input={x:0,z:0};
  practice.poseHero(0);
  return {
    step(dt){
      practice.t+=dt;
      hero.attackAge+=dt;
      hero.ward-=dt;
      hero.comboLeft-=dt;
      if(practice.t>=actionAt){
        if(kind==='skill'){
          const specialty=weapon.awakening?.kind;
          let demoTarget;
          if(specialty==='glass-lattice'){
            const focus=practice.enemies[0];
            demoTarget=focus;
            for(const [dx,dz] of [[.31,1.1],[-.72,-.65],[.94,-.78]]){
              const x=focus.x+dx,z=focus.z+dz;
              practice.hazards.push({kind:'projectile',x,z,visual:view.makeProjectile(x,z,0xffa76d,'fire','bolt')});
            }
          }
          if(specialty==='thunder-fence')demoTarget={x:hero.x+2.70,z:hero.z};
          let castInput=input;
          if(demoTarget){
            const start=view.project(hero.x,.8,hero.z),end=view.project(demoTarget.x,.8,demoTarget.z);
            castInput={...input,spellAim:{drag:{x:end.x-start.x,y:end.y-start.y,
              strength:Math.min(1,distance(hero,demoTarget)/hero.spellRadius)}}};
          }
          practice.cast(castInput,null);actionAt=Infinity;
          if(specialty==='thunder-fence')practice.schedule(.21,()=>{
            Object.assign(hero,{rolling:.30,rollDuration:.30,rollX:1,rollZ:0,rollSpeed:16,rollCool:.75});
          });
          if(hero.relicCounter?.fire)practice.schedule(.72,()=>relicCounter(practice,practice.enemies[0]));
        }else{
          hero.combo=combo;
          hero.comboLeft=1;
          practice.attack(input);
          combo++;
          actionAt=combo<3?practice.t+hero.atkTotal+.10:Infinity;
        }
      }
      if(hero.rolling>0){
        const from={x:hero.x,z:hero.z};
        practice.moveUnit(hero,hero.rollX*hero.rollSpeed*dt,hero.rollZ*hero.rollSpeed*verticalMoveScale*dt,.38);
        if(hero.rush)rushHit(practice,from);
        hero.rolling=Math.max(0,hero.rolling-dt);
        if(!hero.rolling)hero.rush=null;
      }
      while(hero.slash&&hero.attackAge>=hero.slash.timing.hits[hero.slash.next].at)practice.landSlash();
      practice.updateRituals(dt);
      updateAwakenings(practice,dt);
      if(practice.hazards.some(hazard=>hazard.friendly))
        advanceThreats(practice,dt);
      updateRelicCompanions(practice,dt);
      for(const unit of practice.enemies)updateTurnedEnemy(practice,unit,dt);
      practice.poseHero(dt);
      view.setWard(hero);
      view.previewSkill(hero,0,dt);
      for(const unit of practice.enemies){
        advanceReaction(unit,dt);
        view.actor(unit.visual,unit,blendPose({frame:unit.spec.frame,face:-1,aura:.3,rim:0xe1c5b3,
          bob:Math.sin(practice.t*3+unit.x)*.06,squash:1,tilt:0},reactionPose(unit)));
      }
      return practice.t<duration;
    },
    dispose(){
      for(const hazard of practice.hazards)if(hazard.visual)view.removeProjectile(hazard.visual);
      clearAwakenings(practice);
      view.removeEquippedActor(practice.heroVisual);
      for(const unit of practice.enemies)view.removeActor(unit.visual);
    },
  };
}

function moonPincerExercise(practice,warden,position,controls,steer,paint,dispose,signal,settings){
  const {hero,view,weapon,audio,bossArena:arena}=practice;
  const roster=wardenReinforcementSpecs(practice.stage.difficulty);
  const finisher=comboMove(weapon,3);
  const timing=comboTiming(weapon,finisher,weapon.period);
  let echo,goal,slash,charge,elapsed,rolled,interrupted,tookHit,status='ready',wind=0,settle=0;
  const show=(state,message)=>{
    status=state;
    signal.exercise(state,message);
  };
  const reset=({floor,mode})=>{
    practice.clearThreats();
    view.wardenGround?.reset();
    view.spellLighting.reset();
    if(echo?.spec.sourceFloor!==floor){
      if(echo)view.removeActor(echo.visual);
      practice.enemies=[warden];
      const spec=roster.find(entry=>entry.sourceFloor===floor);
      practice.wardenSummonDeck=[spec];
      echo=resolveWardenSummon(practice,warden,{wardenPortal:{x:5.45,z:4.35}});
    }
    echo.age=1;
    echo.motion=echo.reaction=null;
    warden.motion=warden.reaction=null;
    Object.assign(hero,makeHero(),position,{moveSpeed:6.9,damage:25,face:1,reach:weapon.reach,finisher:1.5});
    controls.keys.clear();
    Object.assign(controls,{point:null,roll:false,rollVector:null,heavy:false});
    goal=mode;
    elapsed=wind=settle=0;
    slash=charge=null;
    rolled=interrupted=tookHit=false;
    show('ready',goal==='roll'?'睇準薄荷色箭嘴，向箭嘴方向翻滾。':'見到殘影腳下銀白光圈，行近再重擊。');
    paint(0);
  };
  practice.hurt=(amount,x,z)=>{
    if(hero.invulnerable>0)return false;
    tookHit=true;
    recoil(hero,{x,z},'heavy');
    hero.invulnerable=.28;
    view.impact(hero,{x,z},'heavy',warden.spec.tint,practice.heroVisual);
    return true;
  };
  practice.hit=(target,amount,origin,knock,tint,weight)=>{
    if(target!==echo||weight!=='heavy')return false;
    const charging=echo.attack===slash?.assist?.attack;
    if(charging)interrupted=true;
    practice.impact(echo,origin,charging?'break':'heavy',tint);
    return true;
  };
  const release=()=>{
    const gap=Math.max(.02,distance(echo,hero));
    hero.dx=(echo.x-hero.x)/gap;
    hero.dz=(echo.z-hero.z)/gap;
    if(Math.abs(hero.dx)>.12)hero.face=Math.sign(hero.dx);
    hero.combo=3;
    hero.attackAge=0;
    heroAction(hero,'strike',finisher,timing);
    audio.attack(weapon.id,3,'wind');
    wind=timing.hits[0].at;
  };
  reset(settings);
  return {
    controls,hero,configure:reset,dispose,
    start(){
      reset({floor:echo.spec.sourceFloor,mode:goal});
      show('active','準備 · 留意頭目蓄力');
    },
    step(dt){
      practice.t+=dt;
      if(status==='ready'){paint(dt);return false;}
      if(status!=='active'&&status!=='charging'&&status!=='interrupted'){
        settle+=dt;
        for(const unit of practice.enemies)if(unit.motion)unit.motion.age+=dt;
        paint(dt);
        return settle<.5;
      }
      if(!slash){
        elapsed+=dt;
        if(elapsed>=.42){
          queueMoonSlash(practice,warden);
          slash=practice.hazards.find(mark=>mark.moonSlash);
          if(!slash?.assist){
            practice.clearThreats();
            show('failure','今次未形成合圍，請重試。');
            return true;
          }
          charge=slash.assist;
          show('charging',goal==='roll'?'沿薄荷色箭嘴翻滾，避開兩邊攻擊。':'殘影蓄力中 · 行近銀白光圈再重擊');
        }
      }else{
        hero.invulnerable-=dt;
        hero.attackAge+=dt;
        const previousRoll=hero.rolling;
        steer(dt);
        if(hero.rolling>0&&previousRoll<=0)rolled=true;
        if(controls.heavy&&!wind&&hero.rolling<=0&&goal==='break'&&!interrupted)release();
        if(wind>0){
          wind-=dt;
          if(wind<=0){
            wind=0;
            audio.attack(weapon.id,3,'release',0);
            strikeWith(practice,hero.dx,hero.dz,finisher);
            if(interrupted)show('interrupted','蓄力已打斷 · 斷冠仍會出斬，向側邊閃。');
          }
        }
        advanceThreats(practice,dt);
        if(slash.delay<=0){
          practice.clearThreats();
          const clear=![slash,...charge.zones,...arena.hazards].some(mark=>withinThreat(hero,mark));
          if(goal==='break'){
            show(interrupted?'success':'failure',interrupted?'成功 · 已打斷殘影蓄力':'失手 · 要喺冰藍預警消失之前重擊命中');
          }else{
            const success=rolled&&!tookHit&&clear;
            show(success?'success':'failure',success?'成功 · 已翻滾避開合擊':rolled?'失手 · 跟住箭嘴方向，等出招嗰下翻滾':'未完成 · 見到箭嘴後撳「翻滾」');
          }
        }
      }
      controls.heavy=false;
      paint(dt);
      return true;
    },
  };
}

function makeBossPractice(view,dossier,action,signal,sound) {
  const {spec,stage:source,layout,weakness}=dossier;
  const practice=Object.create(Game.prototype);
  const drill=action.drill;
  const pincer=action.pattern===moonPincerPreview;
  const moonSlash=action.pattern===moonSlashPattern||pincer;
  const summon=action.pattern===wardenSummonPattern;
  const arenaPreview=action.phase||moonSlash||summon;
  const stage=arenaPreview?source:{...source,props:[]};
  const demonstration=action.motion;
  const pao=['m025','m026'].includes(spec.bestiary?.id);
  const position=pincer?{x:1.25,z:4.65}:arenaPreview?source.spawn:pao?{x:1.4,z:3.05}:{x:2.95,z:.82};
  const hero=Object.assign(makeHero(),position,{moveSpeed:6.9,damage:25,face:-1});
  const controls={keys:new Set(),point:null,roll:false,rollVector:null,interact:false,heavy:false};
  const weapon=arms.find(arm=>arm.id==='tiger');
  const audible=pao||spec.finalWarden;
  const audio=audible?sound:{play(){},release(){},boss(){},impact(){}};
  if(audible)audio.start().catch(()=>{});
  Object.assign(practice,{view,stage,hero,weapon,t:0,state:'play',hazards:[],enemies:[],relicWalls:[],ultimateFields:[],wave:0,
    hitstop:0,branchCombat:{skills:new Set()},audio,
    announce(){},setupMissionPins(){},objective(){}});
  const unit=practice.spawn('boss',arenaPreview?0:pao?-2.1:-2.4,arenaPreview?-3.2:pao?-1.65:-.46,null,spec);
  unit.age=3;
  unit.face=1;
  if(action.form){
    unit.bossPhase=action.form;
    unit.hp=spec.hp*spec.phases[action.form-1];
  }
  if(demonstration&&unit.visual.bestiary)unit.visual.bestiary.heading=.55;
  if(arenaPreview){
    practice.bossArena=new BossArena(practice,layout,unit,action.seed,drill?drillEncounter(dossier):null);
    view.setBossArena(practice.bossArena);
    if(moonSlash||summon){
      practice.bossArena.transform(2);
      practice.bossArena.shift=2;
      if(pincer&&!action.pincerDrill){
        for(const [x,z] of [[-6.5,4],[6.4,4.5],[-5.6,-1.2],[5.8,-.8]]){
          resolveWardenSummon(practice,unit,{wardenPortal:{x,z}});
        }
        for(const echo of practice.enemies)if(echo.summoner)echo.age=1;
      }
    }else if(action.phase>1){
      unit.bossPhase=action.phase-1;
      unit.hp=spec.hp*spec.phases[action.phase-2];
      practice.bossArena.transform(unit.bossPhase);
      practice.bossArena.shift=2;
    }
    const cover=[...practice.bossArena.encounter.first.pillars,...stage.props];
    if(drill&&cover.length&&(weakness.type==='charge'||weakness.type==='projectile')){
      const column=cover[0];
      const gap=distance(column,unit);
      const aim={x:column.x+(column.x-unit.x)/gap*1.6,z:column.z+(column.z-unit.z)/gap*1.6};
      if(gap>1.2&&Math.abs(aim.x)<9&&aim.z<8)Object.assign(hero,aim);
    }
  }
  practice.heroVisual=view.createActor(0,2.36);
  const arena=practice.bossArena;
  const rehearsal=drill?arena.layout.weakness:null;
  const riftDrill=rehearsal?.type==='rift';
  const exercise={followRange:.7,focused:!!rehearsal,attack:null};
  let readyRift=false, trackedRift=null;
  let done=false, status='';
  practice.hurt=(amount,x,z)=>{
    if(hero.invulnerable>0)return false;
    const weight=amount>19?'heavy':'light';
    recoil(hero,{x,z},weight);
    hero.invulnerable=.28;
    view.impact({...hero,spec:{height:2.36}},{x,z},weight,spec.tint,practice.heroVisual);
    return true;
  };
  practice.hit=(boss,amount,origin,knock,tint)=>{
    if(arena.locked)return false;
    boss.hp=Math.max(1,boss.hp-amount);
    practice.impact(boss,origin,'heavy',tint);
    return true;
  };
  const steer=dt=>{
    const h=hero;
    const {keys,point}=controls;
    let x=Number(keys.has('right'))-Number(keys.has('left'));
    let z=Number(keys.has('down'))-Number(keys.has('up'));
    if(!x&&!z&&point&&distance(point,h)>.16){x=point.x-h.x;z=point.z-h.z;}
    const length=Math.max(1,Math.hypot(x,z));
    if(Math.hypot(x,z)>.06&&h.rolling<=0){
      h.dx=x/length;h.dz=z/length;
      if(Math.abs(h.dx)>.14)h.face=Math.sign(h.dx);
    }
    h.rollCool-=dt;
    h.snared-=dt;
    if(controls.roll&&h.rollCool<=0&&h.rolling<=0){
      if(controls.rollVector){
        ({x:h.dx,z:h.dz}=controls.rollVector);
        if(Math.abs(h.dx)>.14)h.face=Math.sign(h.dx);
      }
      h.rolling=h.rollDuration;
      h.rollCool=.67;
      h.invulnerable=.34;
      if(action.pincerDrill)audio.play('roll');
      view.spark(h.x,.20,h.z,0xe5b17b,11,.64);
    }
    controls.roll=false;
    controls.rollVector=null;
    const speed=h.moveSpeed*(h.snared>0?.57:1);
    h.vx=h.rolling>0?h.dx*h.rollSpeed:x/length*speed;
    h.vz=(h.rolling>0?h.dz*h.rollSpeed:z/length*speed)*verticalMoveScale;
    practice.moveUnit(h,h.vx*dt,h.vz*dt,.38);
    h.x=clamp(h.x,-10.5,10.5);
    h.z=clamp(h.z,-6.8,9.7);
    h.rolling-=dt;
    h.move+=(Math.min(1,Math.hypot(h.vx,h.vz)/5)-h.move)*blend(14,dt);
    if(!controls.interact)return;
    controls.interact=false;
    const lamp=arena.nearby(h);
    if(lamp)arena.interact(lamp);
    const core=arena.targets.find(point=>distance(point,h)<1.65);
    if(core)arena.hit(core,h.damage*1.12);
  };
  const paint=dt=>{
    advanceReaction(hero,dt);
    if(demonstration)advanceReaction(unit,dt);
    practice.poseHero(dt);
    for(const actor of practice.enemies){
      if(action.pincerDrill)advanceReaction(actor,dt);
      practice.poseEnemy(actor,dt);
    }
  };
  const dispose=()=>{
    if(arena)view.setBossArena(null);
    for(const hazard of practice.hazards)if(hazard.visual)view.removeProjectile(hazard.visual);
    for(const actor of practice.enemies)view.removeActor(actor.visual);
    view.removeActor(practice.heroVisual);
  };
  if(action.pincerDrill){
    view.equip(practice.heroVisual,weapon);
    return moonPincerExercise(practice,unit,position,controls,steer,paint,dispose,signal,action.pincerDrill);
  }
  paint(0);
  let fired=!!action.portrait;
  let replayed=false;
  const hold=action.phase ? .85 : .20;
  const lastSlash=moonSlash||action.phase===2&&spec.lastFinishing===moonSlashPattern;
  const duration=demonstration?3.05:hold+(lastSlash?moonSlashDuration+1.45:spec.time+2.75)
    +(spec.phaseTransition?.[action.phase-1]??0)+(pincer?moonSlashDuration+1.3:0);
  return {
    controls,
    hero,
    step(dt) {
      practice.t+=dt;
      hero.invulnerable-=dt;
      if(drill&&fired&&!done)steer(dt);
      if(!fired&&practice.t>=hold){
        fired=true;
        if(demonstration){
          if(demonstration==='entrance'){
            view.bossCue(unit,'entrance');
            audio.boss(spec.effect);
          }
          if(demonstration==='hit'){
            practice.impact(unit,hero,'heavy',spec.tint);
          }
          if(demonstration==='defeat'){
            recoil(unit,hero,'fall');
            view.bossCue(unit,'defeat');
            audio.impact('fall','armor');
          }
        }else if(action.phase){
          unit.hp=spec.hp*spec.phases[unit.bossPhase];
          practice.advanceBossPhase(unit);
          if(!unit.phaseChange)signal.phase(unit.bossPhase,arena.plan.title);
        }else{
          practice.beginEnemyAttack(unit,pincer?moonSlashPattern:action.pattern);
        }
      }
      if(pincer&&!replayed&&practice.t>=hold+moonSlashDuration+.85&&!unit.attack&&!practice.hazards.some(mark=>mark.moonSlash)){
        replayed=true;
        practice.beginEnemyAttack(unit,moonSlashPattern);
      }
      if(demonstration==='travel'&&fired&&practice.t<2.38){
        const speed=spec.bestiary?.id==='m026'?2.15:2.55;
        const t=practice.t-hold;
        practice.moveUnit(unit,dt*speed,Math.sin(t*2.8)*dt*.60,.35);
        unit.move=1;
      }else if(demonstration==='travel')unit.move*=Math.exp(-dt*10);
      if(drill&&fired&&!done&&!unit.phaseChange){
        const hasRift=riftDrill&&practice.hazards.some(hazard=>hazard.residue==='embers');
        exercise.attack=riftDrill&&!hasRift?'cinders':null;
        practice.updateEnemies(dt,exercise);
      }else if(unit.phaseChange){
        practice.tickBossTransform(unit,dt);
        if(!unit.phaseChange)signal.phase(unit.bossPhase,arena.plan.title);
      }else{
        unit.age+=dt;
        unit.phaseGuard-=dt;
        if(unit.attack&&!unit.attack.moonSlash)practice.stepEnemyAttack(unit,dt);
        if(unit.motion)unit.motion.age+=dt;
        if(unit.kx||unit.kz){
          practice.moveUnit(unit,unit.kx*dt,unit.kz*dt,.35);
          const friction=Math.exp(-dt*10);
          unit.kx*=friction;unit.kz*=friction;
        }
      }
      if(arena?.phase){
        if(drill&&!done)arena.tick(dt);
        else arena.shift+=dt;
      }
      advanceThreats(practice,dt);
      if(summon||pincer)for(const copy of practice.enemies)if(copy.summoner){
        copy.age+=dt;
        if(copy.motion)copy.motion.age+=dt;
      }
      if(drill&&fired&&!done&&!unit.phaseChange){
        if(riftDrill)for(const hazard of practice.hazards){
          if(hazard.kind==='residue'&&hazard.residue==='embers'&&!hazard.rehearsal){
            hazard.rehearsal=true;
            hazard.delay+=6;
          }
        }
        const trace=riftDrill?practice.hazards.find(hazard=>hazard.kind==='residue'&&hazard.rehearsal):null;
        if(trace!==trackedRift){trackedRift=trace;readyRift=false;}
        if(trace&&arena.counters.rifts.get(trace)===false)readyRift=true;
        done=arena.counters.stagger>0&&!arena.locked;
        const next=done?'反制成功 · '+arena.counters.weakness.name:arena.counters.chargeHint>0
          ?'直衝鎖定 · 向側邊閃':arena.locked?arena.status():readyRift?'頭目離開咗裂縫 · 引佢行返入去'
            :trace?'裂縫已打開 · 向側邊走，引頭目離開裂縫':arena.counters.weakness.hint;
        if(next!==status){status=next;signal.status(status,done);}
      }
      paint(dt);
      if(!drill)return practice.t<(action.portrait?1:duration);
      if(done)this.finishAt??=practice.t+1.15;
      return !done||practice.t<this.finishAt;
    },
    idle(dt){
      if(drill||demonstration==='defeat'||!unit.visual.bestiary?.weapons.length)return false;
      practice.t+=dt;
      if(unit.motion)unit.motion.age+=dt;
      paint(dt);
      return true;
    },
    dispose,
  };
}

export let game;
try {
  const world=new Scenery($('world'));
  await world.load();
  game=new Game(world,new Audio());
  $('load-note').textContent=textForLocale('正在載入戰鬥配樂⋯⋯');
  await game.soundtrack.ready;
  game.syncMusicState();
  game.audio.tryAutoStart();
  $('load-note').textContent='';
  $('begin').disabled=false;
  $('begin').setAttribute('aria-busy','false');
  $('journey-checkpoint').disabled=false;
  $('story-reminiscence').disabled=false;
  $('training').disabled=false;
  $('game-settings').disabled=false;
  $('records').disabled=false;
  $('bestiary').disabled=false;
  $('player-account').disabled=false;
  $('leaderboard').disabled=false;
  requestAnimationFrame(game.loop);
  const entryParams=new URLSearchParams(location.search);
  const directPractice=practiceEntry(entryParams,bossDossiers,arms);
  const review=entryParams.get('review');
  const reviewBoss=review&&bossDossiers.find(entry=>entry.id===(review==='jade'?'m133':review));
  if(directPractice){
    game.setPracticeBoss(directPractice.boss);
    if(directPractice.weapon)game.setPracticeWeapon(directPractice.weapon);
    game.practiceDraft.phase=Math.min(directPractice.phase,bossDossier(directPractice.boss,game.difficulty).spec.phases.length);
    game.openPracticeLoadout();
  }else if(reviewBoss){
    game.setPracticeBoss(reviewBoss);
    game.openPracticeLoadout();
    game.previewPracticeBoss(reviewBoss);
  }else if(entryParams.get('daily')==='1')game.openPracticeLoadout();
} catch (error) {
  $('begin').setAttribute('aria-busy','false');
  console.error('Could not initialize the Eclipse Grove',error);
  $('load-note').textContent=textForLocale('森林載入失敗。請重新整理，並確認瀏覽器已啟用 WebGL。');
}
