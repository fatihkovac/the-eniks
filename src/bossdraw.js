// ============================================================
//  BOSS ARENA: client drawing
// ============================================================
const BANC=/*BANC*/{};
const BIMG={};for(const B of BOSSES)BIMG[B.id]={idle:img(A['boss_'+B.id+'_idle']),atk:img(A['boss_'+B.id+'_atk'])};
function cW(){return V&&V.arena?prepArena(V.lv):prepLevel(V.lv)}
let bdisp=null;
function drawArenaBg(clock,Lw){const im=IMG.lv[Lw.i];
 if(im.complete&&im.naturalWidth){const L=LEVELS[Lw.i];const c=L.crop||[0,756];const sh=(c[1]-c[0])*.92;const h=Lw.W/1344*sh;ctx.drawImage(im,0,c[0],1344,sh,0,AR.GY+20-h,Lw.W,h);if(AR.GY+20-h>0){ctx.fillStyle='#1a2130';ctx.fillRect(0,0,Lw.W,AR.GY+20-h)}}
 const g=ctx.createLinearGradient(0,0,0,Lw.H);g.addColorStop(0,'rgba(12,16,28,.55)');g.addColorStop(1,'rgba(12,16,28,.25)');ctx.fillStyle=g;ctx.fillRect(0,0,Lw.W,Lw.H);
 const GY=AR.GY,cave=Lw.i===2;
 const fg=ctx.createLinearGradient(0,GY,0,Lw.H);fg.addColorStop(0,cave?'#5a5a62':'#dfe8f0');fg.addColorStop(.12,cave?'#3e3f47':'#aab8c6');fg.addColorStop(1,cave?'#1e1f25':'#56606e');ctx.fillStyle=fg;ctx.fillRect(0,GY,Lw.W,Lw.H-GY);
 ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=3;for(let x=0;x<Lw.W;x+=140){ctx.beginPath();ctx.moveTo(x+((x/140)%2)*70,GY+26);ctx.lineTo(x+((x/140)%2)*70,Lw.H);ctx.stroke()}
 ctx.fillStyle=cave?'rgba(200,210,230,.25)':'rgba(255,255,255,.85)';ctx.fillRect(0,GY-4,Lw.W,10);
 for(const [a,b,y] of Lw.plats){ctx.fillStyle='#5b5f6b';rr(a,y,b-a,34,8);ctx.fill();ctx.fillStyle='#454852';ctx.fillRect(a+10,y+34,b-a-20,14);ctx.fillStyle=cave?'#9aa0ad':'#f4f8fb';rr(a-4,y-6,b-a+8,12,6);ctx.fill()}
 for(const x of[0,Lw.W-46]){ctx.fillStyle='#3a3d47';ctx.fillRect(x,GY-520,46,520);ctx.fillStyle='#2a2c34';for(let y=GY-500;y<GY;y+=60)ctx.fillRect(x,y,46,4)}
 if(V.phase==='bosswin'){const P=Lw.portal;ctx.save();ctx.translate(P.x,P.y-120);const r=1+Math.sin(clock*4)*.04;ctx.scale(r,r);
  const pg=ctx.createRadialGradient(0,0,10,0,0,120);pg.addColorStop(0,'rgba(255,250,220,1)');pg.addColorStop(.4,'rgba(150,220,255,.9)');pg.addColorStop(1,'rgba(80,120,255,0)');ctx.fillStyle=pg;ctx.beginPath();ctx.ellipse(0,0,95,140,0,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=5;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,70-i*18,110-i*26,clock*(1+i),0,4.5);ctx.stroke()}ctx.restore();
  tagAt(V.lv>=4?'Freedom! Step in':'Portal to level '+(V.lv+2)+': everyone step in',Math.min(P.x,Lw.W-330),P.y-290,'#4f8fc0','#fff',18)}
 for(const z of V.zones||[])drawZone(z,clock)}
function drawZone(z,clock){const GY=AR.GY,a=Math.min(1,z.t/Math.max(.01,z.T)*1.5);ctx.save();
 if(z.k==='puddle'){ctx.globalAlpha=.75*a;ctx.fillStyle='#c0302a';ctx.beginPath();ctx.ellipse(z.x,GY+2,z.r,18,0,0,7);ctx.fill();ctx.fillStyle='#e85a40';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(z.x+(i-2)*z.r*.38,GY-2+(i%2)*6,9,0,7);ctx.fill()}}
 else if(z.k==='banana'){ctx.translate(z.x,GY-8);drawBanana(1.2,0)}
 else if(z.k==='fuse'){const k=1-z.t/z.T;ctx.strokeStyle=`rgba(230,40,30,${.5+.4*Math.sin(clock*18)})`;ctx.lineWidth=5;ctx.setLineDash([16,10]);ctx.beginPath();ctx.ellipse(z.x,GY,z.r,30,0,0,7);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=`rgba(230,40,30,${.12+.25*k})`;ctx.beginPath();ctx.ellipse(z.x,GY,z.r*k,30*k,0,0,7);ctx.fill()}
 else if(z.k==='blast'){const k=1-z.t/z.T;const g=ctx.createRadialGradient(z.x,GY-80,10,z.x,GY-80,z.r*(.6+k));g.addColorStop(0,`rgba(255,240,180,${1-k})`);g.addColorStop(.5,`rgba(255,140,40,${.8*(1-k)})`);g.addColorStop(1,'rgba(120,40,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(z.x,GY-80,z.r*(.6+k),0,7);ctx.fill()}
 ctx.restore()}
function drawBanana(s,rot){ctx.save();ctx.scale(s,s);ctx.rotate(rot);ctx.fillStyle='#f2d040';ctx.strokeStyle='#7a5a10';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,-14,24,.35,Math.PI-.35);ctx.arc(0,-24,24,Math.PI-.5,.5,true);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#5a4010';ctx.fillRect(-24,-6,5,5);ctx.restore()}
function drawSlipper(rot){ctx.save();ctx.rotate(rot);ctx.fillStyle='#6a5640';ctx.strokeStyle='#2a2018';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,34,13,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#8a7860';ctx.beginPath();ctx.ellipse(10,-6,16,10,0,Math.PI,0);ctx.fill();ctx.stroke();ctx.restore()}
function drawKiss(r,clock){ctx.save();ctx.shadowColor='#ff3048';ctx.shadowBlur=24;ctx.fillStyle='rgba(255,60,80,.95)';const s=r/24;ctx.scale(s,s);
 ctx.beginPath();ctx.moveTo(-22,0);ctx.quadraticCurveTo(-12,-16,0,-6);ctx.quadraticCurveTo(12,-16,22,0);ctx.quadraticCurveTo(0,6,-22,0);ctx.fill();
 ctx.beginPath();ctx.moveTo(-22,2);ctx.quadraticCurveTo(0,22,22,2);ctx.quadraticCurveTo(0,8,-22,2);ctx.fill();ctx.restore()}
function drawShot(q,clock){ctx.save();ctx.translate(q.x,q.y);const spin=clock*10+q.id;
 const k=q.k==='meteor'?q.sub:q.k;
 if(q.k==='meteor'){ctx.fillStyle='rgba(255,150,60,.5)';ctx.beginPath();ctx.ellipse(0,-40,18,46,0,0,7);ctx.fill()}
 if(k==='potato'){ctx.rotate(spin);ctx.fillStyle='#b08850';ctx.strokeStyle='#5a4020';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,30,21,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#7a5a30';for(const [a,b] of[[-10,-5],[8,4],[2,-9]]){ctx.beginPath();ctx.arc(a,b,3,0,7);ctx.fill()}}
 else if(k==='tomato'){ctx.rotate(spin*.5);ctx.fillStyle='#d8322a';ctx.strokeStyle='#6a1010';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,24,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#3a8a2a';ctx.beginPath();for(let i=0;i<5;i++){const a=i/5*7;ctx.ellipse(Math.cos(a)*7,-18+Math.sin(a)*4,7,3,a,0,7)}ctx.fill()}
 else if(k==='berry'){ctx.fillStyle='#5a2a8a';ctx.strokeStyle='#200a30';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(-4,-4,4,0,7);ctx.fill()}
 else if(k==='banana')drawBanana(1.3,spin);
 else if(k==='slipper'||k==='slipperLow'||k==='boomer')drawSlipper(k==='slipperLow'?Math.sin(clock*20)*.15:spin*1.5);
 else if(k==='kiss')drawKiss(q.r,clock);
 else if(k==='bullet'){const a=Math.atan2(q.vy,q.vx);ctx.rotate(a);const g=ctx.createLinearGradient(-60,0,10,0);g.addColorStop(0,'rgba(255,220,120,0)');g.addColorStop(1,'rgba(255,240,180,1)');ctx.fillStyle=g;rr(-60,-5,70,10,5);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(8,0,6,0,7);ctx.fill()}
 else if(k==='bomb'){ctx.fillStyle='#1e1f24';ctx.strokeStyle='#000';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,24,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#55575f';ctx.fillRect(-7,-30,14,8);ctx.strokeStyle='#c9a24a';ctx.beginPath();ctx.moveTo(0,-30);ctx.quadraticCurveTo(10,-44,4,-52);ctx.stroke();
  ctx.fillStyle=Math.random()<.5?'#ffe080':'#ff8030';ctx.beginPath();ctx.arc(4+Math.random()*6-3,-54+Math.random()*6-3,6,0,7);ctx.fill();
  if(q.fuse!=null){ctx.font=`700 ${22}px Fredoka`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=4;const t=q.fuse.toFixed(1);ctx.strokeText(t,0,-64);ctx.fillText(t,0,-64)}}
 ctx.restore()}
function drawTele(q,clock,Lw){ctx.save();const fl=.5+.5*Math.sin(clock*30);
 if(q.k==='line'){const x1=q.dir>0?Lw.W:0;ctx.strokeStyle=`rgba(255,40,30,${.45+.4*fl})`;ctx.lineWidth=q.hi?10:10;ctx.setLineDash([26,12]);ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(x1,q.y);ctx.stroke();ctx.setLineDash([]);
  tagAt(q.hi?'HIGH SHOT: stay on the ground':'LOW SHOT: JUMP!',q.x+q.dir*260,q.y-34,'#b8322a','#fff',15)}
 else if(q.k==='ray'){ctx.strokeStyle=`rgba(255,40,30,${.4+.4*fl})`;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x+Math.cos(q.a)*3000,q.y+Math.sin(q.a)*3000);ctx.stroke()}
 else if(q.k==='circle'){ctx.fillStyle=`rgba(255,60,40,${.18+.2*fl})`;ctx.strokeStyle='rgba(255,60,40,.85)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(q.x,AR.GY,q.r,22,0,0,7);ctx.fill();ctx.stroke()}
 ctx.restore()}
function drawBoss(b,clock){const B=BOSSES.find(q=>q.id===b.k);if(!B)return;
 if(!bdisp||bdisp.k!==b.k)bdisp={k:b.k,x:b.x};bdisp.x+=(b.x-bdisp.x)*.35;const x=bdisp.x,y=b.y;
 const pose=b.pose==='atk'?'atk':'idle';const im=BIMG[b.k][pose];if(!im.complete||!im.naturalWidth)return;
 const h=B.h,w=im.naturalWidth/im.naturalHeight*h,ax=BANC['boss_'+b.k+'_'+pose]||.5;const dead=b.st==='dead';
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,2,w*.32,16,0,0,7);ctx.fill();
 if(b.st==='tele'||b.st==='stomp'){const g=ctx.createRadialGradient(0,-h*.5,20,0,-h*.5,h*.65);g.addColorStop(0,'rgba(255,60,40,.35)');g.addColorStop(1,'rgba(255,60,40,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-h*.5,h*.65,0,7);ctx.fill()}
 if(dead){ctx.globalAlpha=.55;ctx.rotate(-.25)}
 const bob=b.walking?Math.abs(Math.sin(clock*6))*6:Math.sin(clock*2)*2;const tilt=b.st==='recover'?Math.sin(clock*3)*.05:0;
 ctx.translate(0,-bob);ctx.rotate(tilt);
 let flip=pose==='atk'?b.face!==B.atkFace:false;ctx.save();if(flip)ctx.scale(-1,1);
 if(b.flash)ctx.filter='brightness(1.9)';ctx.drawImage(im,-ax*w,-h,w,h);ctx.filter='none';ctx.restore();
 ctx.restore();
 const top=y-h-30;
 if(b.st==='recover'){for(let i=0;i<4;i++){const a=clock*3+i*Math.PI/2;ctx.fillStyle='#ffe070';ctx.font='700 30px Fredoka';ctx.textAlign='center';ctx.fillText('★',x+Math.cos(a)*50,top+40+Math.sin(a)*12)}
  tagAt('BITE NOW!',x,top-10,'#e0a43a','#3a2a1d',20)}
 else if(b.st==='tele'||b.st==='stomp'){ctx.font='900 64px Fredoka';ctx.textAlign='center';ctx.fillStyle='#ff3a2a';ctx.strokeStyle='#fff';ctx.lineWidth=6;const s=1+.15*Math.sin(clock*20);ctx.save();ctx.translate(x,top+10);ctx.scale(s,s);ctx.strokeText('!',0,0);ctx.fillText('!',0,0);ctx.restore()}
 if(B.giant&&!dead){const act=b.head&&HEADS.includes(b.head)?b.head:null;const hs=HEADS.map((k,i)=>({k,x:x-90+i*60}));
  for(const q of hs){const on=b.od||q.k===act;ctx.save();ctx.globalAlpha=on?1:.35;ctx.fillStyle=HEADC[q.k];ctx.strokeStyle=on?'#fff':'#222';ctx.lineWidth=on?4:2;ctx.shadowColor=HEADC[q.k];ctx.shadowBlur=on?24:0;ctx.beginPath();ctx.arc(q.x,top-34,16,0,7);ctx.fill();ctx.stroke();ctx.restore()}
  if(act)tagAt(HEADN[act]+'!',x,top-70,HEADC[act],act==='chef'||act==='mom'?'#2a2018':'#fff',16);if(b.od)tagAt('FUSION OVERDRIVE',x,top-100,'#b8322a','#fff',16)}
 if(b.tgt){const t=V.players.find(p=>p.id===b.tgt);const pos=t&&(t.id===Net.myId?me:(disp[t.id]||t));if(pos){ctx.save();ctx.translate(pos.x,pos.y-150);const s=1+.2*Math.sin(clock*12);ctx.scale(s,s);ctx.fillStyle='#ff3048';ctx.font='900 46px Fredoka';ctx.textAlign='center';ctx.fillText('♥',0,0);ctx.restore()}}}
function drawArenaFg(clock,Lw){for(const q of V.tele||[])drawTele(q,clock,Lw);for(const q of V.shots||[])drawShot(q,clock)}
function drawBossBar(cw,d){const b=V.boss;if(!b||!V.arena)return;const W=Math.min(cw*.62,720*d),x=(cw-W)/2,y=12*d,H=18*d;
 ctx.fillStyle='rgba(20,16,14,.85)';rrS(x-6*d,y-4*d,W+12*d,H+30*d,10*d);ctx.fill();
 ctx.font=`700 ${15*d}px Fredoka`;ctx.textAlign='center';ctx.fillStyle='#f3e6c8';ctx.fillText(b.name+(b.st==='dead'?' · DEFEATED':''),cw/2,y+13*d);
 const by=y+18*d;ctx.fillStyle='#3a1414';rrS(x,by,W,H*.7,5*d);ctx.fill();const k=b.hp/b.max;const g=ctx.createLinearGradient(x,0,x+W,0);g.addColorStop(0,'#7a1010');g.addColorStop(1,'#e0402a');ctx.fillStyle=g;rrS(x,by,W*k,H*.7,5*d);ctx.fill();
 if(b.k==='anas'){ctx.fillStyle='#1a0e0e';for(let i=1;i<4;i++)ctx.fillRect(x+W*i/4-1.5*d,by,3*d,H*.7)}}
function rrS(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
