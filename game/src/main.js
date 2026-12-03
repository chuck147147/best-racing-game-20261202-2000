import { STEP, CARS } from './config.js';
import { makeCar, drive } from './physics.js';
import { makeOpponents, updateAI } from './ai.js';
import { makeRace, startRace, updateRace } from './race.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { pointAt, setTrack, TRACK_NAMES, trackIndex } from './track.js';
const canvas=document.getElementById('game'), input=createInput(), renderer=createRenderer(canvas);
let selected=0, selectedTrack=0; const start=pointAt(.01,0), player=makeCar(selected,start.x,start.y,start.angle,true), opponents=makeOpponents();
function grid(){opponents.forEach((v,i)=>{const offset=[-37,37,-19,19,0][i],p=pointAt(.01,offset);Object.assign(v,{x:p.x,y:p.y,angle:p.angle,progress:.01,lap:0,raceTime:0,speed:0});});const p=pointAt(.01,56);Object.assign(player,{x:p.x,y:p.y,angle:p.angle,progress:.01});}
const race=makeRace(player,opponents);grid();
const params=new URLSearchParams(location.search), shot=params.get('shot');
if(shot){
  selected=params.get('car')==='bison'?1:0;selectedTrack=params.get('track')==='lake'?1:0;setTrack(selectedTrack);player.spec=CARS[selected];grid();
  if(shot==='title')race.state='title';
  else if(shot==='start'){startRace(race);race.state='countdown';race.countdown=2.7;}
  else {
    startRace(race);race.state='race';
    const targetSeconds=shot==='end'?100:18;
    for(let elapsed=0;elapsed<targetSeconds&&(race.state==='race'||(shot==='end'&&race.state==='results'&&!race.resultsReady));elapsed+=STEP){
      if(race.state==='results'){updateAI(opponents,STEP,race.elapsed,player.lap+player.progress);updateRace(race,STEP);continue;}
      const target=pointAt(player.progress+.018),want=Math.atan2(target.y-player.y,target.x-player.x);
      const delta=Math.atan2(Math.sin(want-player.angle),Math.cos(want-player.angle));
      const control={steer:delta>.18?1:delta<-.18?-1:0,throttle:.74,brake:Math.abs(delta)>.66?1:0,drift:0};
      drive(player,control,STEP);updateAI(opponents,STEP,race.elapsed,player.lap+player.progress);updateRace(race,STEP);
    }
  }
  window.__shotReady=true;
}
window.__race=race;
window.__player=player;
window.__targetAt=(progress)=>pointAt(progress);
let last=performance.now(),acc=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(!shot){if(race.state==='title'){if(input.isHeld('Digit1'))selected=0;if(input.isHeld('Digit2'))selected=1;if(input.isHeld('KeyQ'))selectedTrack=0;if(input.isHeld('KeyE'))selectedTrack=1;if(selectedTrack!==trackIndex){setTrack(selectedTrack);grid();}player.spec=CARS[selected];if(input.takeTap()){grid();startRace(race);}} else if(race.state==='results'){if(input.takeTap()){grid();startRace(race);}else{updateAI(opponents,dt,race.elapsed,player.lap+player.progress);updateRace(race,dt);}} else {let remaining=dt;while(remaining>0){const s=Math.min(STEP,remaining);if(race.state==='countdown'){updateRace(race,s);const control=input.control();drive(player,{...control,throttle:0,brake:0},s);}else{const control=input.control();drive(player,control,s);updateAI(opponents,s,race.elapsed,player.lap+player.progress);updateRace(race,s);}remaining-=s;}}}renderer.draw(race,player,selected,selectedTrack);}
requestAnimationFrame(frame);
