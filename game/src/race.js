import { LAPS } from './config.js';
import { TRACK, nearestTrack } from './track.js';
export function makeRace(player, opponents) { return { player, opponents, state: 'title', countdown: 3.5, elapsed: 0, position: 6, currentLap: 0, lastLap: null, bestLap: null, total: 0, finishOrder: [], resultsReady: false, lapGate: -1 }; }
export function startRace(race) { race.state = 'countdown'; race.countdown = 3.5; race.elapsed = 0; race.finishOrder = []; race.resultsReady = false; race.total = 0; race.currentLap = 0; race.lastLap = null; race.bestLap = null; race.player.lapTime = 0; race.player.laps = []; race.player.lap = 0; race.player.progress = 0.01; race.player.speed = race.player.vx = race.player.vy = 0; }
export function updateRace(race, dt) {
  if (race.state === 'results') {
    race.opponents.forEach((car) => { if (car.lap >= LAPS && !race.finishOrder.some(x => x.name === car.name)) race.finishOrder.push({ name: car.name, time: car.raceTime }); });
    race.finishOrder.sort((a,b)=>a.time-b.time);
    race.position = race.finishOrder.findIndex(x=>x.player)+1;
    race.resultsReady = race.finishOrder.length === race.opponents.length + 1;
    return;
  }
  if (race.state === 'countdown') { race.countdown -= dt; if (race.countdown <= 0) race.state = 'race'; return; }
  if (race.state !== 'race') return;
  race.elapsed += dt; race.total += dt;
  const p = race.player, near = nearestTrack(p.x, p.y), old = p.progress;
  // Ignore distant track projections while recovering, preventing a jump to another circuit section.
  if (near.distance < 62) p.progress = near.progress;
  p.lapTime += dt;
  if (old > 0.85 && p.progress < 0.15 && race.elapsed > 2) {
    p.lap += 1; race.currentLap = p.lap; race.lastLap = p.lapTime; p.laps.push(p.lapTime); race.bestLap = race.bestLap === null ? p.lapTime : Math.min(race.bestLap, p.lapTime); p.lapTime = 0;
    if (p.lap >= LAPS) { race.state = 'results'; race.finishOrder.push({ name: 'YOU', time: race.total, player: true }); }
  }
  const ranking = [{ progress: p.lap + p.progress, player: true }, ...race.opponents.map(c => ({ progress: c.lap + c.progress }))].sort((a,b) => b.progress-a.progress);
  race.position = ranking.findIndex(x => x.player) + 1;
  race.opponents.forEach((car) => { if (car.lap >= LAPS && !race.finishOrder.some(x => x.name === car.name)) race.finishOrder.push({ name: car.name, time: car.raceTime }); });
  if (race.state === 'results') {
    race.finishOrder.sort((a,b)=>a.time-b.time);
    race.position = race.finishOrder.findIndex(x => x.player) + 1;
    race.resultsReady = race.finishOrder.length === race.opponents.length + 1;
  }
}
