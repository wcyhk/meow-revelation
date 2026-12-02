import {EnemyMarkers} from './tech-support.mjs?v=skill-depth-1';

const eyeRange=6;
const eyeRangeSquared=eyeRange*eyeRange;

export class BlackGoatEye {
  constructor(view) {
    this.view=view;
    this.markers=new EnemyMarkers('eye-marks');
    this.reset();
  }

  reset() {
    this.lastPulse=null;
    this.markers.hide();
  }

  contains(hero,foe) {
    const dx=foe.x-hero.x,dz=foe.z-hero.z;
    return dx*dx+dz*dz<=eyeRangeSquared;
  }

  update(game) {
    const {hero,t}=game;
    const pulse=Math.floor(t*1.50);
    if(this.lastPulse!==pulse){
      this.lastPulse=pulse;
      game.view.libraryCast('energy-burst','area',hero,eyeRange,0x8751ca,'void',
        {follow:hero,primary:false,duration:.54});
    }
  }

  render(game) {
    if(game.state!=='play') {
      this.markers.hide();
      return;
    }
    this.markers.render(this.view,game.enemies,foe=>this.contains(game.hero,foe),foe=>foe.spec.height*1.05+.15);
  }
}
