import { CARS } from './config.js';
import { nearestTrack } from './track.js';
export function makeCar(index, x, y, angle, player = false) { return { index, x, y, angle, vx: 0, vy: 0, speed: 0, slide: 0, player, spec: CARS[index], lap: 0, progress: 0, lapTime: 0, laps: [], off: false, marks: [], scrape: 0, place: 0 }; }
export function drive(car, control, dt) {
  const { spec } = car, forwardX = Math.cos(car.angle), forwardY = Math.sin(car.angle), rightX = -forwardY, rightY = forwardX;
  let longitudinal = car.vx * forwardX + car.vy * forwardY;
  let lateral = car.vx * rightX + car.vy * rightY;
  const throttle = control.throttle || 0, brake = control.brake || 0, drift = control.drift || 0;
  longitudinal += throttle * spec.accel * dt;
  longitudinal -= brake * (210 + Math.max(0, longitudinal) * 0.82) * dt;
  longitudinal *= Math.max(0, 1 - (0.42 + Math.abs(longitudinal) * 0.0009) * dt);
  longitudinal = Math.max(-62, Math.min(spec.top * 1.12, longitudinal));
  const grip = spec.grip * (drift ? 0.16 : 1);
  lateral *= Math.max(0, 1 - grip * dt);
  const steering = (control.steer || 0) * spec.turn * Math.min(1, Math.abs(longitudinal) / 52) * (longitudinal < -4 ? -1 : 1);
  car.angle += steering * dt * (drift ? 1.12 : 1);
  lateral += (drift ? (control.steer || 0) * 64 : 0) * dt;
  car.vx = Math.cos(car.angle) * longitudinal - Math.sin(car.angle) * lateral;
  car.vy = Math.sin(car.angle) * longitudinal + Math.cos(car.angle) * lateral;
  car.x += car.vx * dt; car.y += car.vy * dt;
  car.speed = Math.hypot(car.vx, car.vy);
  car.slide = Math.atan2(lateral, Math.max(24, Math.abs(longitudinal)));
  const near = nearestTrack(car.x, car.y), edge = near.distance - 40;
  car.off = edge > 0;
  if (car.off) { const drag = edge > 26 ? 0.91 : 0.965; car.vx *= drag; car.vy *= drag; car.speed *= drag; }
  if (near.distance > 82) { car.x = near.x + (car.x - near.x) * 0.78; car.y = near.y + (car.y - near.y) * 0.78; car.vx *= 0.82; car.vy *= 0.82; car.scrape = 0.22; }
  if (Math.abs(car.slide) > 0.12 && car.speed > 60) car.marks.push({ x: car.x, y: car.y, life: 1 });
  if (car.marks.length > 90) car.marks.shift();
}
