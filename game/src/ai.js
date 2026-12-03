import { OPPONENTS } from './config.js';
import { pointAt, nearestTrack } from './track.js';
export function makeOpponents() { return OPPONENTS.map((o, i) => ({ ...o, progress: 0.01, previous: 0.01, lap: 0, lapTime: 0, raceTime: 0, laps: [], wobble: 0, speed: 0, angle: 0, x: 0, y: 0, slide: 0, spec: { top: 302 + i * 3, accel: 244, grip: 5, turn: 2.2 }, marks: [] })); }
export function updateAI(cars, dt, elapsed, playerProgress = 0) {
  cars.forEach((car, i) => {
    const near = nearestTrack(car.x, car.y), ahead = pointAt(car.progress + 0.012, car.offset), target = pointAt(car.progress + 0.032, car.offset);
    let angle = Math.atan2(target.y - car.y, target.x - car.x), delta = Math.atan2(Math.sin(angle - car.angle), Math.cos(angle - car.angle));
    const bend = Math.abs(Math.atan2(Math.sin(ahead.angle - near.angle), Math.cos(ahead.angle - near.angle)));
    const mistake = Math.sin(elapsed * (0.53 + i * 0.06) + i * 3) * (1 - car.skill) * 1.3;
    const gap = playerProgress - (car.lap + car.progress);
    const gapPace = Math.max(-0.18, Math.min(0.18, gap * 0.72));
    const pace = Math.max(0.78, Math.min(1.22, car.pace + Math.sin(elapsed * 0.21 + i) * 0.006 + gapPace));
    const desired = (220 + (1 - bend) * 100) * pace * (bend > 0.75 ? 0.79 : 1);
    car.speed += (desired - car.speed) * Math.min(1, dt * 1.6);
    car.previous = car.progress;
    const rawProgress = car.progress + car.speed * dt / 5300 * (1 + mistake * 0.03);
    if (rawProgress >= 1) car.lap += 1;
    car.progress = rawProgress % 1;
    car.raceTime += dt;
    car.angle += Math.max(-2.2, Math.min(2.2, delta + mistake)) * dt * 1.8;
    const p = pointAt(car.progress, car.offset + Math.sin(elapsed * 1.7 + i) * 3);
    car.x = p.x; car.y = p.y; car.slide = delta * 0.13;
  });
}
