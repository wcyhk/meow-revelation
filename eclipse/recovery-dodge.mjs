const melee=new Set(['line','arc','cleave','circle']);
const recoveryWindow=.26;

export function readyRecovery(game,strike,target) {
  const {hero}=game;
  const heavy=typeof strike.move.stanceCharge==='number'&&strike.move.stanceCharge>=.90;
  if(strike.recovery||strike.step!==3&&!heavy||!melee.has(strike.move.shape)||target.kind==='breakable'||
      target.kind==='arenaAnchor'||target.kind==='arenaRope'||hero.combo!==strike.step||hero.atk<=0||hero.rolling>0)return false;
  strike.recovery=true;
  hero.recoveryDodge=game.t+recoveryWindow;
  return true;
}

export function cancelRecovery(hero,now) {
  const used=hero.recoveryDodge>now;
  hero.recoveryDodge=0;
  if(used)hero.atk=0;
  return used;
}
