const LEFT = new Set(['ArrowLeft','KeyA']), RIGHT = new Set(['ArrowRight','KeyD']), GAS = new Set(['ArrowUp','KeyW']), STOP = new Set(['ArrowDown','KeyS']), DRIFT = new Set(['Space','ShiftLeft','ShiftRight']);
export function createInput() {
  const held = new Set(); let tap = false;
  window.addEventListener('keydown', e => { if ([...LEFT,...RIGHT,...GAS,...STOP,...DRIFT,'Enter','KeyQ','KeyE'].includes(e.code)) e.preventDefault(); if (!e.repeat && e.code === 'Enter') tap = true; held.add(e.code); });
  window.addEventListener('keyup', e => held.delete(e.code)); window.addEventListener('blur', () => held.clear());
  return { control: () => ({ steer: Number([...RIGHT].some(k=>held.has(k))) - Number([...LEFT].some(k=>held.has(k))), throttle: Number([...GAS].some(k=>held.has(k))), brake: Number([...STOP].some(k=>held.has(k))), drift: Number([...DRIFT].some(k=>held.has(k))) }), takeTap: () => { const v=tap; tap=false; return v; }, isHeld: code => held.has(code) };
}
