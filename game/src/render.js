import { VIEW, PALETTE, LAPS } from './config.js';
import { TRACK, ROAD_WIDTH, MARKERS } from './track.js';
const TAU = Math.PI * 2;
export function createRenderer(canvas) {
  const c = canvas.getContext('2d'), view = { scale: 1, x: 0, y: 0 };
  function resize() { const d = devicePixelRatio || 1; canvas.width = innerWidth*d; canvas.height=innerHeight*d; view.scale=Math.min(canvas.width/VIEW.w,canvas.height/VIEW.h); view.x=(canvas.width-VIEW.w*view.scale)/2; view.y=(canvas.height-VIEW.h*view.scale)/2; }
  function line(points, width, color, closed=true) { c.beginPath(); c.moveTo(points[0].x,points[0].y); for(let i=1;i<points.length;i++) c.lineTo(points[i].x,points[i].y); if(closed)c.closePath(); c.lineJoin='round'; c.lineCap='round'; c.lineWidth=width; c.strokeStyle=color; c.stroke(); }
  function track(tick) {
    c.fillStyle=PALETTE.grass; c.fillRect(0,0,VIEW.w,VIEW.h);
    // layered meadow brush strokes and warm dusk pools
    for(let i=0;i<58;i++){ const x=(i*197+41)%VIEW.w,y=(i*127+29)%VIEW.h; c.fillStyle=i%3===0?'rgba(231,190,112,.10)':'rgba(25,48,42,.16)'; c.beginPath(); c.ellipse(x,y,20+(i%5)*7,7+(i%4)*3,(i%7)*.3,0,TAU); c.fill(); }
    line(TRACK,ROAD_WIDTH+28,'#303c38'); line(TRACK,ROAD_WIDTH+14,'#c1895e'); line(TRACK,ROAD_WIDTH,'#505653');
    line(TRACK,ROAD_WIDTH-9,'#60645d');
    // hand-painted broken center marks
    for(let i=0;i<TRACK.length;i++){ const a=TRACK[i],b=TRACK[(i+1)%TRACK.length]; if(i%2) continue; c.setLineDash([15,22]); c.lineWidth=2; c.strokeStyle='rgba(241,223,186,.34)'; c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke(); } c.setLineDash([]);
    // finish stripe on the start/finish straight
    const a=TRACK[0],b=TRACK[1],ang=Math.atan2(b.y-a.y,b.x-a.x); c.save();c.translate(a.x,a.y);c.rotate(ang); for(let i=0;i<8;i++){c.fillStyle=i%2?'#f4e6c9':'#233435';c.fillRect(-13,-48+i*12,26,12);} c.restore();
    MARKERS.forEach((m,i)=>{c.fillStyle='#eed6a5';c.fillRect(m.x-2,m.y-34,4,30);c.fillStyle=i%2?'#cf7447':'#293f3d';c.fillRect(m.x-25,m.y-34,50,20);c.fillStyle='#f5e5c4';c.font='bold 10px system-ui';c.textAlign='center';c.fillText(m.label,m.x,m.y-20);});
    // grandstand, trees, and a kiln glow beyond the road
    for(let i=0;i<8;i++){const x=300+i*42,y=385+(i%2)*10;c.fillStyle='rgba(19,39,39,.3)';c.fillRect(x+5,y+8,32,28);c.fillStyle=i%2?'#c77a56':'#d5a46b';c.fillRect(x,y,32,25);c.fillStyle='#f0d7ae';for(let j=0;j<3;j++)c.fillRect(x+5+j*9,y+5,5,15);}
    c.save(); c.shadowColor='#e9854e';c.shadowBlur=38;c.fillStyle='rgba(226,117,67,.24)';c.beginPath();c.arc(897,365,86,0,TAU);c.fill();c.restore();
  }
  function car(car, isPlayer=false) {
    c.save(); c.translate(car.x,car.y); c.rotate(car.angle||0);
    if(car.marks) car.marks.forEach(m=>{c.fillStyle=`rgba(22,27,25,${m.life*.26})`;c.beginPath();c.ellipse(m.x-car.x,m.y-car.y,11,4,0,0,TAU);c.fill();});
    c.fillStyle='rgba(15,26,26,.48)';c.beginPath();c.ellipse(-2,5,isPlayer?24:20,12,0,0,TAU);c.fill();
    c.fillStyle='#1d2928';[[-12,-12],[11,-12],[-12,9],[11,9]].forEach(([x,y])=>{c.beginPath();c.roundRect(x,y,9,6,2);c.fill();});
    c.fillStyle=car.color||car.spec?.body||'#ddd'; c.beginPath(); if(car.shape==='long'||car.spec?.shape==='fast') c.roundRect(-22,-10,46,20,7); else c.roundRect(-19,-11,39,22,10); c.fill();
    c.fillStyle=car.color?'rgba(245,229,193,.8)':car.spec?.accent||'#f5e5c4'; c.beginPath();c.roundRect(-7,-7,13,14,5);c.fill();
    c.fillStyle='#f4dc9c';c.fillRect(17,-7,3,5);c.fillRect(17,2,3,5);c.fillStyle='#c95d49';c.fillRect(-20,-7,3,4);c.fillRect(-20,3,3,4);
    if(isPlayer && Math.abs(car.slide||0)>.18){ c.fillStyle='rgba(236,221,189,.35)';c.beginPath();c.ellipse(-29,0,9,4,Math.random()*.2,0,TAU);c.fill(); }
    c.restore();
  }
  function panel(title, sub, choice) { c.fillStyle='rgba(22,39,39,.66)';c.fillRect(0,0,VIEW.w,VIEW.h); c.fillStyle='rgba(225,127,72,.14)';c.beginPath();c.arc(820,310,260,0,TAU);c.fill(); c.textAlign='center';c.fillStyle='#f1dfba';c.font='900 62px Georgia';c.fillText(title,640,105);c.font='italic 20px Georgia';c.fillStyle='#d6bc92';c.fillText(sub,640,143); c.fillStyle='rgba(41,63,61,.94)';c.beginPath();c.roundRect(388,540,504,120,20);c.fill(); c.fillStyle='#f2dfba';c.font='bold 21px system-ui';c.fillText('← → DRIVE     ↑ THROTTLE     ↓ BRAKE     SPACE DRIFT',640,582);c.font='16px system-ui';c.fillStyle='#d2b88f';c.fillText(`CHOOSE CAR   [1] WREN / light & nimble     [2] BISON / heavy & fast     ${choice||''}`,640,625); c.fillText('PRESS ENTER TO TAKE THE GRID',640,698); }
  function speedStreaks(speed) { if(speed<230)return; c.save();c.globalAlpha=Math.min(.26,(speed-220)/430);c.strokeStyle='#e7d4ad';c.lineWidth=2;for(let i=0;i<9;i++){const y=135+i*66,span=34+(i*23%72);c.beginPath();c.moveTo(0,y);c.lineTo(span,y-12);c.moveTo(VIEW.w,y+24);c.lineTo(VIEW.w-span,y+36);c.stroke();}c.restore(); }
  function hud(race,player) {
    const card=(x,y,w,h)=>{c.fillStyle='rgba(24,42,42,.88)';c.beginPath();c.roundRect(x,y,w,h,14);c.fill();c.strokeStyle='rgba(241,223,186,.25)';c.lineWidth=1;c.stroke();};
    card(28,24,210,82); c.textAlign='left'; c.fillStyle='#c58b62';c.font='bold 12px system-ui';c.fillText('EMBER CIRCUIT  /  HEAT 01',46,48);c.fillStyle='#f1dfba';c.font='bold 26px Georgia';c.fillText(`${Math.min(player.lap+1,LAPS)} / ${LAPS} LAPS`,46,82);
    card(1040,24,212,82);c.textAlign='right';c.fillStyle='#c58b62';c.font='bold 12px system-ui';c.fillText('ROAD SPEED',1234,48);c.fillStyle='#f1dfba';c.font='bold 27px Georgia';c.fillText(`${Math.round(player.speed*0.62)} km/h`,1234,82);
    card(28,714,285,72);c.textAlign='left';c.fillStyle='#f1dfba';c.font='bold 16px system-ui';c.fillText(`${race.position}${race.position===1?'ST':race.position===2?'ND':race.position===3?'RD':'TH'}  /  6`,46,744);c.fillStyle='#d6bc92';c.font='13px system-ui';c.fillText(`LAP ${fmt(player.lapTime)}   LAST ${fmt(race.lastLap)}   BEST ${fmt(race.bestLap)}`,46,768);
    card(1070,714,182,72);c.textAlign='right';c.fillStyle='#f1dfba';c.font='bold 15px system-ui';c.fillText('EMBER / DUSK',1234,744);c.fillStyle='#d6bc92';c.font='13px system-ui';c.fillText('3 LAPS  •  6 DRIVERS',1234,768);
  }
  function fmt(t){return t==null?'--:--':`${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}`;}
  function draw(race,player,selected=0) {
    c.setTransform(1,0,0,1,0,0);c.fillStyle=PALETTE.ink;c.fillRect(0,0,canvas.width,canvas.height);c.setTransform(view.scale,0,0,view.scale,view.x,view.y);
    track(race.elapsed); [...race.opponents].forEach(v=>car(v));car(player,true);
    if(race.state==='title') panel('EMBER CIRCUIT','A small dusk championship • learn the markers, carry speed out of the hairpin',selected===0?'[WREN SELECTED]':'[BISON SELECTED]');
    else if(race.state==='countdown'){hud(race,player); const n=Math.min(3,Math.max(1,Math.ceil(race.countdown)));c.fillStyle='rgba(23,39,38,.82)';c.beginPath();c.arc(640,385,96,0,TAU);c.fill();for(let i=0;i<3;i++){c.fillStyle=i>=3-n?'#e9b16b':'#5a6259';c.beginPath();c.arc(602+i*38,385,12,0,TAU);c.fill();}c.fillStyle='#f5e6c5';c.font='bold 40px Georgia';c.textAlign='center';c.fillText(race.countdown<.6?'GO':String(n),640,470);}
    else if(race.state==='race'){speedStreaks(player.speed);hud(race,player); if(player.scrape>0){c.fillStyle='#ef9a58';for(let i=0;i<8;i++){c.beginPath();c.arc(player.x+(Math.random()-.5)*46,player.y+(Math.random()-.5)*22,2+Math.random()*3,0,TAU);c.fill();}}}
    else if(race.state==='results'){c.fillStyle='rgba(19,35,36,.82)';c.fillRect(0,0,VIEW.w,VIEW.h);c.textAlign='center';c.fillStyle='#edc18a';c.font='bold 14px system-ui';c.fillText('CHEQUERED FLAG',640,150);c.fillStyle='#f1dfba';c.font='900 52px Georgia';c.fillText('RACE COMPLETE',640,215);c.fillStyle='#e8c678';c.font='bold 35px Georgia';c.fillText(`${race.position}${race.position===1?'ST':race.position===2?'ND':race.position===3?'RD':'TH'} PLACE`,640,278);c.font='18px system-ui';c.fillStyle='#dfcaa5';c.fillText(`TOTAL ${fmt(race.total)}     BEST LAP ${fmt(race.bestLap)}`,640,326);c.font='bold 17px system-ui';race.finishOrder.slice(0,6).forEach((r,i)=>c.fillText(`${i+1}.  ${r.name.padEnd(7)}  ${fmt(r.time)}`,640,378+i*34));c.fillText('PRESS ENTER FOR ANOTHER RACE',640,650);}
  }
  resize();addEventListener('resize',resize);return {draw};
}
