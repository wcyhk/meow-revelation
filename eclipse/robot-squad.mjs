import * as T from '../three.min.mjs';
import {createRobot,createRocket,muzzlePosition,poseRobot,rocketPose} from './robot-art.mjs?v=skill-depth-1';
import {chaseSummon,clearSummonShot,focusSummon,summonEnemy,summonGap as gap} from './summon-combat.mjs';

const models=[
  {id:'rocket',paint:0x9d342e,tint:0xff805c,scale:1.15,lift:.17,side:0,back:2.10,range:9.8,windup:.27,shots:1,interval:1.70,speed:17,power:.44},
  {id:'smg',paint:0x296698,tint:0x7ad8ff,scale:.91,lift:.03,side:-1.40,back:1.20,range:4.6,windup:.075,shots:4,interval:.59,rate:.07,power:.073},
  {id:'minigun',paint:0x477b42,tint:0xafff80,scale:1.05,lift:.09,side:1.40,back:1.23,range:6.9,windup:.17,shots:7,interval:.98,rate:.065,power:.057},
];
const turn=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));

export class RobotSquad {
  constructor(view) {
    this.view=view;
    this.root=new T.Group();
    this.root.name='機械人小隊';
    view.scene.add(this.root);
    this.bots=models.map((config,i)=>{
      const art=createRobot(view,config);
      this.root.add(art.root);
      return {config,art,phase:i*2.1,x:0,z:0,yaw:0,tilt:0,anchor:{x:0,z:0},cool:0,recoil:0,flash:0,shots:0,wait:0,target:null};
    });
    this.rocket={mesh:createRocket(models[0].tint),from:new T.Vector3(),to:new T.Vector3(),age:0,duration:0};
    this.root.add(this.rocket.mesh);
    this.from=new T.Vector3();
    this.to=new T.Vector3();
    this.hide();
  }

  hide() {
    this.root.visible=false;
    this.clearFire();
  }

  clearFire() {
    this.rocket.duration=0;
    this.rocket.mesh.visible=false;
    if(this.rocket.track)this.rocket.track.ended=true;
    for(const bot of this.bots) {
      bot.target=null;
      bot.searchAt=0;
      bot.shots=0;
      bot.flash=bot.recoil=0;
      bot.art.flash.visible=false;
    }
  }

  enter(game) {
    this.clearFire();
    this.heading=Math.atan2(game.hero.dx,game.hero.dz);
    this.root.visible=true;
    for(const bot of this.bots) {
      this.follow(game,bot,0);
      bot.yaw=this.heading;
      bot.cool=.28+bot.phase*.07;
      poseRobot(bot,game.t,0);
    }
  }

  follow(game,bot,dt) {
    const {hero}=game;
    const dx=Math.sin(this.heading),dz=Math.cos(this.heading);
    const {back,side}=bot.config;
    const anchor=bot.anchor;
    anchor.x=hero.x-dx*back+dz*side;
    anchor.z=hero.z-dz*back-dx*side;
    game.bound(anchor);
    if(game.isBlocked(anchor,.32)) {
      anchor.x=(anchor.x+hero.x)*.5;
      anchor.z=(anchor.z+hero.z)*.5;
    }
    const ease=dt===0?1:1-Math.exp(-7.8*dt);
    bot.tilt=Math.max(-.16,Math.min(.16,(anchor.x-bot.x)*.075));
    bot.x+=(anchor.x-bot.x)*ease;
    bot.z+=(anchor.z-bot.z)*ease;
  }

  update(game,dt) {
    const active=!game.discovery;
    if(active) this.flyRocket(game,dt);
    const {hero}=game;
    const look=Math.atan2(hero.rolling>0?hero.rollX:hero.dx,hero.rolling>0?hero.rollZ:hero.dz);
    this.heading+=turn(this.heading,look)*(1-Math.exp(-9*dt));
    for(const bot of this.bots) {
      const target=active?focusSummon(game,bot,hero):null;
      const inRange=target&&gap(bot,target)<=bot.config.range;
      const clear=inRange&&clearSummonShot(game,bot,target);
      if(!target)this.follow(game,bot,dt);
      else if(!clear)chaseSummon(game,bot,target,dt*(bot.config.id==='smg'?10:8.2),.27);
      bot.flash=Math.max(0,bot.flash-dt);
      bot.recoil*=Math.exp(-12*dt);
      bot.cool-=dt;
      if(clear)this.attack(game,bot,dt);
      const yaw=target?Math.atan2(target.x-bot.x,target.z-bot.z):this.heading;
      bot.yaw+=turn(bot.yaw,yaw)*(1-Math.exp(-24*dt));
      poseRobot(bot,game.t,dt);
    }
  }

  attack(game,bot,dt) {
    const {config}=bot;
    if(!bot.shots) {
      if(bot.cool>0||config.id==='rocket'&&this.rocket.duration)return;
      bot.shots=config.shots;
      bot.wait=config.windup;
      return;
    }
    bot.wait-=dt;
    if(bot.wait>0) return;
    bot.yaw=Math.atan2(bot.target.x-bot.x,bot.target.z-bot.z);
    poseRobot(bot,game.t,0);
    const origin=muzzlePosition(bot,this.from);
    const target=bot.target;
    this.to.set(target.x,target.spec.height*.48,target.z);
    bot.flash=config.id==='rocket'?.18:.09;
    bot.recoil=config.id==='rocket'?1:config.id==='smg'?.65:.38;
    game.audio.play('robot-'+config.id);
    if(config.id==='rocket') this.launchRocket(origin,this.to);
    else {
      game.view.libraryCast(config.id==='smg'?'pulse-beam':'arc-ray','line',origin,
        config.id==='smg'?.27:.18,config.tint,'lightning',{target:this.to,duration:.10,primary:false});
      game.hit(target,game.hero.damage*config.power,bot,.045,config.tint,'light',undefined,'support');
    }
    bot.shots--;
    bot.wait=config.rate??0;
    if(!bot.shots) bot.cool=config.interval;
  }

  launchRocket(from,to) {
    const rocket=this.rocket;
    rocket.from.copy(from);
    rocket.to.copy(to);
    rocket.duration=Math.max(.16,from.distanceTo(to)/models[0].speed);
    rocket.age=0;
    rocket.mesh.visible=true;
    rocketPose(rocket.mesh,from,to,0);
    const path=rocket.mesh.position;
    const track=rocket.track={get x(){return path.x;},get y(){return path.y;},get z(){return path.z;},
      dx:to.x-from.x,dy:to.y-from.y,dz:to.z-from.z,remaining:rocket.duration+.20,ended:false};
    this.view.libraryCast('fireball','projectile',path,1.2,models[0].tint,'fire',{track,primary:false});
  }

  flyRocket(game,dt) {
    const rocket=this.rocket;
    if(!rocket.duration) return;
    rocket.age+=dt;
    const progress=Math.min(1,rocket.age/rocket.duration);
    rocketPose(rocket.mesh,rocket.from,rocket.to,progress);
    const point=rocket.mesh.position;
    if(progress<1&&!game.isBlocked(point,.06)) return;
    rocket.duration=0;
    rocket.mesh.visible=false;
    Object.assign(rocket.track,{ended:true,impact:true});
    const config=models[0];
    game.view.libraryCast('fire-explosion','area',point,1.62,config.tint,'fire',{primary:false});
    game.audio.play('robot-impact');
    for(const enemy of game.enemies) {
      if(summonEnemy(game,enemy)&&gap(enemy,point)<1.62+(enemy.spec.radius??0)*.28&&clearSummonShot(game,point,enemy)) {
        game.hit(enemy,game.hero.damage*config.power,rocket.from,.34,config.tint,'light',undefined,'support');
      }
    }
  }
}
