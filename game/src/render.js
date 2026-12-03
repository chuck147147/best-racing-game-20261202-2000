import { VIEW, PALETTE, LAPS } from './config.js';
import { TRACK, TRACK_NAMES, trackIndex, ROAD_WIDTH, MARKERS } from './track.js';
const TAU=Math.PI*2, INK='#090d19', CREAM='#fff0d8', ORANGE='#ff9b35';
export function createRenderer(canvas){
 const c=canvas.getContext('2d'),v={scale:1,x:0,y:0};
 function resize(){const d=devicePixelRatio||1;canvas.width=innerWidth*d;canvas.height=innerHeight*d;v.scale=Math.min(canvas.width/VIEW.w,canvas.height/VIEW.h);v.x=(canvas.width-VIEW.w*v.scale)/2;v.y=(canvas.height-VIEW.h*v.scale)/2;}
 function strokePath(points,width,color,closed=true){c.beginPath();c.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);if(closed)c.closePath();c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke();}
 function poly(points,fill,outline=INK,width=4){c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath();c.fillStyle=fill;c.fill();c.lineJoin='round';c.lineWidth=width;c.strokeStyle=outline;c.stroke();}
 function background(){c.fillStyle=trackIndex===0?'#27283b':'#1e3547';c.fillRect(0,0,VIEW.w,VIEW.h);
  // angular dusk sky, mountains, and hard edged scenery
  poly([[0,0],[1280,0],[1280,210],[1120,150],[1010,205],[900,120],[760,205],[650,125],[500,210],[370,130],[220,215],[105,150],[0,225]],'#3c4058');
  poly([[0,245],[145,125],[250,235],[340,145],[465,260],[590,170],[720,255],[850,155],[970,255],[1090,145],[1280,260],[1280,820],[0,820]],'#22283b');
  for(let i=0;i<22;i++){let x=(i*173+43)%1280,y=245+(i*97)%500;if(trackIndex===0){poly([[x,y+32],[x+22,y-18-(i%4)*8],[x+45,y+32]],i%2?'#ce702c':'#e28a36',INK,3);poly([[x+12,y+20],[x+23,y-8],[x+34,y+20]],'#f6aa46',INK,2);}else{poly([[x-8,y+38],[x+2,y-12],[x+13,y+38]],'#ba984f',INK,3);}}
  if(trackIndex===1){poly([[0,180],[330,205],[480,315],[450,365],[290,270],[0,245]],'#287b91',INK,6);poly([[875,170],[1280,145],[1280,240],[990,275],[840,340],[815,305]],'#287b91',INK,6);for(let i=0;i<18;i++){let x=35+i*68;c.fillStyle='#89a955';c.fillRect(x,218+(i%3)*12,4,30);c.fillStyle=INK;c.fillRect(x-2,216+(i%3)*12,8,3);}}
 }
 function scenery(){
  // heavy shoulder, alternating curb blocks, asphalt and inked lane marks
  strokePath(TRACK,ROAD_WIDTH+48,INK);strokePath(TRACK,ROAD_WIDTH+34,'#d1c5aa');strokePath(TRACK,ROAD_WIDTH+20,'#cf3c2e');strokePath(TRACK,ROAD_WIDTH+9,'#fff0d8');strokePath(TRACK,ROAD_WIDTH,'#353943');strokePath(TRACK,ROAD_WIDTH-12,'#555964');
  for(let i=0;i<TRACK.length;i+=2){const a=TRACK[i],b=TRACK[(i+1)%TRACK.length];c.setLineDash([12,20]);c.lineWidth=3;c.strokeStyle='#b8b7b4';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}c.setLineDash([]);
  TRACK.forEach((p,i)=>{if(i%3)return;const x=p.x+(i%2?87:-87),y=p.y+(i%2?68:-68);c.fillStyle=INK;c.fillRect(x-3,y-22,7,48);poly([[x-18,y-42],[x+17,y-42],[x+12,y-20],[x-13,y-20]],'#f6d568',INK,3);for(let k=0;k<3;k++){c.fillStyle='#fff4bd';c.fillRect(x-12+k*10,y-38,6,10);}});
  const a=TRACK[0],b=TRACK[1],ang=Math.atan2(b.y-a.y,b.x-a.x);c.save();c.translate(a.x,a.y);c.rotate(ang);for(let i=0;i<10;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#fff0d8':INK;c.fillRect(-48+i*10,-50+j*50,10,50);}c.restore();
  MARKERS.forEach(m=>{c.fillStyle=INK;c.fillRect(m.x-4,m.y-38,8,38);poly([[m.x-30,m.y-42],[m.x+30,m.y-42],[m.x+30,m.y-18],[m.x-30,m.y-18]],ORANGE,INK,3);c.fillStyle=INK;c.font='900 10px system-ui';c.textAlign='center';c.fillText(m.label,m.x,m.y-25);});
  // angular grandstand and bright flood lamps
  for(let i=0;i<7;i++){let x=270+i*42,y=320+(i%2)*12;poly([[x,y],[x+32,y],[x+29,y+24],[x+3,y+24]],i%2?'#c84232':'#e68c35',INK,3);c.fillStyle='#fff5bd';c.fillRect(x+5,y+5,22,5);}
 }
 function car(car,player=false){c.save();c.translate(car.x,car.y);c.rotate(car.angle||0);
  if(player&&Math.abs(car.slide||0)>.18){for(let i=0;i<4;i++){const x=-31-i*13,y=(i%2?1:-1)*(8+i*3);poly([[x-7,y+5],[x-2,y-7],[x+8,y-3],[x+13,y+6],[x+2,y+11]],i%2?'#d8d4ca':'#f1e8d8',INK,2);}}
  // wheels / under-shadow / sharp body shell
  c.fillStyle=INK;c.fillRect(-24,-14,12,8);c.fillRect(12,-14,12,8);c.fillRect(-24,7,12,8);c.fillRect(12,7,12,8);c.fillStyle='#161a25';c.fillRect(-19,-11,37,23);
  const color=car.color||car.spec?.body||'#e64d35';poly([[-25,-7],[-14,-12],[12,-11],[25,-6],[23,7],[12,12],[-17,10],[-25,5]],color,INK,4);
  poly([[-12,-7],[9,-7],[15,-2],[13,5],[-12,5],[-16,0]],car.color?'#c9d7d8':car.spec?.accent||'#f2d8a4',INK,3);
  c.fillStyle='#fff2bc';c.fillRect(19,-6,5,4);c.fillRect(19,3,5,4);c.fillStyle='#fb6246';c.fillRect(-24,-5,4,4);c.fillRect(-24,3,4,4);poly([[-2,-9],[3,-9],[5,9],[-1,9]],INK,INK,1);if(player){c.fillStyle=CREAM;c.fillRect(-3,-3,8,7);c.fillStyle=INK;c.font='900 7px system-ui';c.textAlign='center';c.fillText('1',1,3);}c.restore();}
 function panel(title,sub,choice,trackChoice){c.fillStyle='rgba(7,10,20,.76)';c.fillRect(0,0,1280,820);poly([[165,76],[1125,76],[1094,180],[186,180]],'#111727',INK,8);c.textAlign='center';c.fillStyle=ORANGE;c.font='italic 900 66px system-ui';c.fillText(title,640,145);c.fillStyle=CREAM;c.font='900 20px system-ui';c.fillText(sub,640,220);
  poly([[320,286],[960,286],[938,378],[342,378]],'#242b3d',INK,6);c.fillStyle=ORANGE;c.font='900 31px system-ui';c.fillText(`TRACK  [Q] ${trackChoice}  [E]`,640,345);
  poly([[390,410],[890,410],[870,468],[410,468]],'#d64131',INK,5);c.fillStyle=CREAM;c.font='900 22px system-ui';c.fillText(`CAR  [1] WREN   [2] BISON     ${choice||''}`,640,448);
  c.fillStyle=CREAM;c.font='900 20px system-ui';c.fillText('← → STEER     ↑ THROTTLE     ↓ BRAKE     SPACE DRIFT',640,545);c.fillStyle=ORANGE;c.font='900 27px system-ui';c.fillText('5 LAPS  •  6 DRIVERS  •  TARGET  ~2:00',640,603);poly([[450,646],[830,646],[814,714],[466,714]],ORANGE,INK,6);c.fillStyle=INK;c.font='900 27px system-ui';c.fillText('ENTER  /  START RACE',640,690);}
 function panelBox(x,y,w,h){poly([[x,y],[x+w,y],[x+w-9,y+h],[x+9,y+h]],'#101625',INK,5);}
 function hud(r,p){panelBox(22,20,245,104);c.textAlign='left';c.fillStyle=ORANGE;c.font='900 14px system-ui';c.fillText(TRACK_NAMES[trackIndex],40,49);c.fillStyle=CREAM;c.font='italic 900 34px system-ui';c.fillText(`LAP ${Math.min(p.lap+1,LAPS)} / ${LAPS}`,40,91);panelBox(1010,20,246,104);c.textAlign='right';c.fillStyle=ORANGE;c.font='900 14px system-ui';c.fillText('SPEED',1235,49);c.fillStyle=CREAM;c.font='italic 900 37px system-ui';c.fillText(`${Math.round(p.speed*.62)} KM/H`,1235,94);panelBox(24,704,340,84);c.textAlign='left';c.fillStyle=CREAM;c.font='900 22px system-ui';const suf=r.position===1?'ST':r.position===2?'ND':r.position===3?'RD':'TH';c.fillText(`POS  ${r.position}${suf} / 6`,43,741);c.fillStyle='#ffd07a';c.font='bold 14px system-ui';c.fillText(`LAP ${fmt(p.lapTime)}  LAST ${fmt(r.lastLap)}  BEST ${fmt(r.bestLap)}`,43,770);panelBox(1050,704,207,84);c.textAlign='right';c.fillStyle=ORANGE;c.font='900 15px system-ui';c.fillText('RACE TIME',1236,741);c.fillStyle=CREAM;c.font='900 21px system-ui';c.fillText(fmt(r.elapsed),1236,772);}
 function fmt(t){return t==null?'--:--':`${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}`;}
 function draw(race,player,selected=0,selectedTrack=trackIndex){c.setTransform(1,0,0,1,0,0);c.fillStyle=INK;c.fillRect(0,0,canvas.width,canvas.height);c.setTransform(v.scale,0,0,v.scale,v.x,v.y);background();scenery();race.opponents.forEach(x=>car(x));car(player,true);
  if(race.state==='title')panel(TRACK_NAMES[selectedTrack],'HARDLINE MOTORSPORT  /  DUSK RUN SERIES',selected===0?'WREN SELECTED':'BISON SELECTED',TRACK_NAMES[selectedTrack]);
  else if(race.state==='countdown'){hud(race,player);panelBox(510,260,260,250);c.textAlign='center';c.fillStyle=ORANGE;c.font='italic 900 148px system-ui';c.fillText(race.countdown<.6?'GO':String(Math.max(1,Math.ceil(race.countdown))),640,440);for(let i=0;i<3;i++){c.fillStyle=i>=3-Math.min(3,Math.ceil(race.countdown))?'#ffcb4e':'#4d5160';c.beginPath();c.arc(574+i*66,479,18,0,TAU);c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();}}
  else if(race.state==='race'){hud(race,player);if(player.scrape>0)for(let i=0;i<7;i++)poly([[player.x+Math.random()*45-22,player.y+Math.random()*24-12],[player.x+Math.random()*45-22,player.y+Math.random()*24-12],[player.x+Math.random()*45-22,player.y+Math.random()*24-12]],ORANGE,INK,1);}
  else if(race.state==='results'){c.fillStyle='rgba(7,10,19,.85)';c.fillRect(0,0,1280,820);panelBox(300,98,680,580);c.textAlign='center';c.fillStyle=ORANGE;c.font='900 18px system-ui';c.fillText('CHEQUERED FLAG',640,157);c.fillStyle=CREAM;c.font='italic 900 54px system-ui';c.fillText('RACE COMPLETE',640,226);c.fillStyle=ORANGE;c.font='900 35px system-ui';c.fillText(`${race.position}${race.position===1?'ST':race.position===2?'ND':race.position===3?'RD':'TH'} PLACE`,640,284);c.fillStyle=CREAM;c.font='bold 19px system-ui';c.fillText(`${TRACK_NAMES[trackIndex]}   •   ${LAPS} LAPS   •   TOTAL ${fmt(race.total)}`,640,332);race.finishOrder.slice(0,6).forEach((x,i)=>c.fillText(`${i+1}.  ${x.name.padEnd(7)}  ${fmt(x.time)}`,640,384+i*34));c.fillStyle=ORANGE;c.font='900 18px system-ui';c.fillText('PRESS ENTER TO RACE AGAIN',640,624);}
 }
 resize();addEventListener('resize',resize);return{draw};
}
