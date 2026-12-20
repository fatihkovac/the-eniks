// ============================================================
//  BOSS ARENAS (one after every level). Host-authoritative.
// ============================================================
const AR={W:2100,H:1080,GY:850};
const BOSSES=[
 {id:'v2',name:'V2-BOSS',hp:600,atkFace:-1,h:380,walk:140,kit:['volley','berries','banana'],rec:1.7,
  tip:'She throws potatoes, tomatoes, berries and bananas. Jump the berries, stay out of tomato puddles, don\'t step on bananas. Bite her when she catches her breath!'},
 {id:'afko',name:'Afko-BOSS',hp:750,atkFace:1,h:370,walk:160,kit:['homing','barrage'],rec:1.5,stomp:true,
  tip:'Her slippers curve toward you and come back like boomerangs. Jump the floor slippers. Bite too close and she stomps you away.'},
 {id:'gylo',name:'Gylo-BOSS',hp:900,atkFace:-1,h:400,walk:230,kit:['chase','kisses'],p2:['nova'],rec:1.5,
  tip:'She lunges at the closest puppy. Run, and let your pack bite her! Her glowing kisses charm you for a second.'},
 {id:'tatli',name:'Tatli-BOSS',hp:1050,atkFace:-1,h:380,walk:150,kit:['pistol','bomb'],p2:['airstrike'],rec:1.7,
  tip:'Watch the red aim line. Low line: jump it. High line: stay on the ground. Run from bombs before the fuse ends.'},
 {id:'anas',name:'The-ANAS',hp:1600,atkFace:-1,h:450,walk:120,giant:true,rec:1.5,
  tip:'Four heads, four powers. Watch which head glows: Chef rains food, Mom throws boomerang slippers, Red sends kiss waves, Tactical shoots and bombs.'}];
const HEADS=['chef','mom','red','tac'],HEADN={chef:'Chef head',mom:'Mom head',red:'Red head',tac:'Tactical head'},HEADC={chef:'#f2e6c8',mom:'#8a8aa0',red:'#e0303a',tac:'#7a8a5a'};
function prepArena(i){const k='_a'+i;if(prepArena[k])return prepArena[k];
 return prepArena[k]={i,arena:true,name:BOSSES[i].name,obsName:'',hazard:'',W:AR.W,H:AR.H,grounds:[[[0,AR.GY],[AR.W,AR.GY]]],plats:[[330,680,AR.GY-175],[1420,1770,AR.GY-175]],
  ladders:[],items:{},bowl:{x:-1e5,y:-1e5},obs:{x0:1e7,x1:1e7+1,y0:0,y1:1},start:{x:260,y:AR.GY},movers:[],elev:null,levers:[],drift:[],ice:[],shelter:[],
  dark:false,wind:false,thin:false,lights:[],icicles:[],foes:[],decoys:[],wallX:1e7,portal:{x:AR.W-170,y:AR.GY}}}
function curW(){return S.arena?prepArena(S.lv):prepLevel(S.lv)}
function hpScale(){const n=Math.max(1,S.order.length);return .35+.33*n}
function hostSetupArena(){const B=BOSSES[S.lv];S.arena=true;S.phase='bossintro';S.intro=4.2;S.foes=[];S.decoys=[];S.revive={};S.icicles=[];S.elevY=null;S.cleared=false;S.push=0;
 const hp=Math.round(B.hp*hpScale());
 S.boss={k:B.id,name:B.name,x:AR.W-380,y:AR.GY,hp,max:hp,face:-1,st:'idle',t:2.2,atk:null,at:0,n:0,pose:'idle',flash:0,stompCd:0,head:0,hq:[],lastAtk:null,tgt:null,hits:{},cc:{}};
 S.shots=[];S.zones=[];S.tele=[];S.sid=0;S.winT=0;
 S.order.forEach((id,k)=>{const p=S.players[id];p.x=220+k*70;p.y=AR.GY-10;p.spawn=(p.spawn||0)+1;p.face=1;p.pushing=false;p.hp=100;p.down=false;p.rv=null;p.eating=false;p.dg=p.cr=null});
 hostPush(true)}
function bossFinish(){S.arena=false;S.boss=null;S.shots=[];S.zones=[];S.tele=[];if(S.lv>=LEVELS.length-1){S.phase='victory';hostPush(true)}else{S.lv++;hostSetupLevel()}}
const rnd=(a,b)=>a+Math.random()*(b-a);
function shot(k,x,y,vx,vy,o){const s=Object.assign({id:++S.sid,k,x,y,vx,vy,g:0,r:20,dmg:10,age:0},o||{});S.shots.push(s);return s}
function lob(k,sx,sy,tx,T,o){const g=1400;const ty=AR.GY-16;return shot(k,sx,sy,(tx-sx)/T,(ty-sy-.5*g*T*T)/T,Object.assign({g},o))}
function upPlayers(){return S.order.map(i=>S.players[i]).filter(p=>!p.down)}
function nearestUp(x){let b=null,bd=1e9;for(const p of upPlayers()){const d=Math.abs(p.x-x);if(d<bd){bd=d;b=p}}return b}
function status(p,s,t){fx({k:'st',who:p.id,s,t})}
function bossHand(b){return{x:b.x+b.face*90,y:b.y-BOSSES[S.lv].h*.62}}
// ---- attack kits: each has tele (wind-up) seconds, start(b) and step(b,dt) -> true when done
const ATK={
 volley:{tele:.7,start(b){b.n=0;b.cd=0},step(b,dt){const p2=b.p2;b.cd-=dt;if(b.cd<=0&&b.n<(p2?8:6)){b.cd=p2?.26:.34;const t=nearestUp(b.x)||{x:b.x-400};const tx=t.x+rnd(-90,90)+(b.n%3===2?rnd(-200,200):0);const h=bossHand(b);
   if(b.n%2===0)lob('potato',h.x,h.y,tx,1.0,{r:28,dmg:18});else lob('tomato',h.x,h.y,tx,1.0,{r:24,dmg:10});b.n++;fx({k:'throw'})}return b.n>=(b.p2?8:6)&&b.cd<=0}},
 berries:{tele:.6,start(b){b.n=0;b.cd=0},step(b,dt){b.cd-=dt;if(b.cd<=0&&b.n<3){b.cd=.55;const h=bossHand(b);const t=nearestUp(b.x);if(t)b.face=Math.sign(t.x-b.x)||b.face;
   const gapAt=Math.random()*7|0;for(let i=0;i<8;i++){if(i===gapAt)continue;const a=(-38+i*6.5)*Math.PI/180,sp=rnd(640,760);shot('berry',h.x,h.y,b.face*Math.cos(a)*sp,Math.sin(a)*sp,{g:320,r:13,dmg:7})}b.n++;fx({k:'throw'})}return b.n>=3&&b.cd<=0}},
 banana:{tele:.5,start(b){b.n=0;b.cd=0},step(b,dt){b.cd-=dt;const N=b.p2?5:3;if(b.cd<=0&&b.n<N){b.cd=.25;const ps=upPlayers();const t=ps.length?ps[Math.random()*ps.length|0]:{x:b.x-500};const h=bossHand(b);
   lob('banana',h.x,h.y,clamp(t.x+rnd(-260,260),80,AR.W-80),.9,{r:22,dmg:4});b.n++;fx({k:'throw'})}return b.n>=N&&b.cd<=0}},
 homing:{tele:.6,start(b){b.n=0;b.cd=0},step(b,dt){b.cd-=dt;const N=b.p2?2:1;if(b.cd<=0&&b.n<N){b.cd=.55;const t=nearestUp(b.x);const h=bossHand(b);const a=t?Math.atan2(t.y-45-h.y,t.x-h.x):Math.PI;
   shot('slipper',h.x,h.y,Math.cos(a)*620,Math.sin(a)*620,{r:30,dmg:14,home:t&&t.id,out:1.7,boom:true});b.n++;fx({k:'throw'})}
  return b.n>=N&&b.cd<=0&&!S.shots.some(s=>s.k==='slipper'&&s.boom)}},
 barrage:{tele:.5,start(b){b.n=0;b.cd=0},step(b,dt){b.cd-=dt;const N=b.p2?8:6;if(b.cd<=0&&b.n<N){b.cd=b.p2?.32:.42;const dir=b.n%2?1:-1;shot('slipperLow',b.x+dir*60,AR.GY-28,dir*900,0,{r:26,dmg:12});b.n++;fx({k:'throw'})}return b.n>=N&&b.cd<=0}},
 chase:{tele:.6,start(b){b.n=0;b.sub='aim';b.t2=.45;b.tgt=(nearestUp(b.x)||{}).id;b.hits={}},step(b,dt){const N=b.p2?4:3;
   if(b.sub==='aim'){b.t2-=dt;const t=S.players[b.tgt];if(!t||t.down){const n=nearestUp(b.x);b.tgt=n&&n.id}if(b.t2<=0){const t2=S.players[b.tgt];if(!t2)return true;b.lx=Math.sign(t2.x-b.x)||-1;b.lend=clamp(t2.x+b.lx*160,90,AR.W-90);b.face=b.lx;b.sub='lunge';b.hits={};fx({k:'lunge'})}}
   else{const nx=b.x+b.lx*1150*dt;b.x=nx;
    for(const p of upPlayers())if(!b.hits[p.id]&&Math.abs(p.x-b.x)<75&&p.y>b.y-170){b.hits[p.id]=1;hurt(p,16,b);status(p,'charm',1)}
    if((b.lx>0&&b.x>=b.lend)||(b.lx<0&&b.x<=b.lend)||b.x<=90||b.x>=AR.W-90){b.x=clamp(b.x,90,AR.W-90);b.n++;if(b.n>=N)return true;b.sub='aim';b.t2=b.p2?.35:.45;const n=nearestUp(b.x);b.tgt=n&&n.id}}
   return false}},
 kisses:{tele:.5,start(b){b.n=0;b.cd=0},step(b,dt){b.cd-=dt;const N=b.p2?8:6;if(b.cd<=0&&b.n<N){b.cd=.2;const t=nearestUp(b.x);const dir=t?Math.sign(t.x-b.x)||-1:-1;
   shot('kiss',b.x+dir*60,AR.GY-rnd(50,280),dir*rnd(260,380),rnd(-70,70),{r:28,dmg:9,wob:rnd(0,6),life:6.5,charm:1});b.n++;fx({k:'kiss'})}return b.n>=N&&b.cd<=0}},
 nova:{tele:1.1,start(b){b.n=0;b.cd=0},pre(b,dt){const cx=AR.W/2;b.x+=clamp(cx-b.x,-650*dt,650*dt)},step(b,dt){b.cd-=dt;if(b.cd<=0&&b.n<2){b.cd=.8;const cy=b.y-200,gap=Math.random()*16|0;
   for(let i=0;i<16;i++){if(((i-gap+16)%16)<3)continue;const a=i/16*Math.PI*2+b.n*.2;shot('kiss',b.x,cy,Math.cos(a)*300,Math.sin(a)*300,{r:24,dmg:9,life:6,charm:1})}b.n++;fx({k:'kiss'})}return b.n>=2&&b.cd<=0}},
 pistol:{tele:0,start(b){b.n=0;b.sub='aim';b.t2=b.p2?.6:.8;b.hi=Math.random()<.5;const t=nearestUp(b.x);b.face=t?Math.sign(t.x-b.x)||-1:b.face;S.tele=S.tele.filter(q=>q.k!=='line');S.tele.push({k:'line',y:b.hi?AR.GY-175:AR.GY-32,x:b.x+b.face*80,dir:b.face,t:b.t2,hi:b.hi})},
  step(b,dt){const N=b.p2?3:2;if(b.sub==='aim'){b.t2-=dt;if(b.t2<=0){b.sub='fire';b.fn=0;b.cd=0}}
   else{b.cd-=dt;if(b.cd<=0&&b.fn<3){b.cd=.12;shot('bullet',b.x+b.face*80,b.hi?AR.GY-175:AR.GY-32,b.face*1650,0,{r:14,dmg:15});b.fn++;fx({k:'gun'})}
    if(b.fn>=3&&b.cd<=0){b.n++;if(b.n>=N)return true;b.sub='aim';b.t2=b.p2?.55:.7;b.hi=!b.hi;const t=nearestUp(b.x);if(t)b.face=Math.sign(t.x-b.x)||b.face;S.tele.push({k:'line',y:b.hi?AR.GY-175:AR.GY-32,x:b.x+b.face*80,dir:b.face,t:b.t2,hi:b.hi})}}return false}},
 bomb:{tele:.5,start(b){b.n=0;b.cd=0},step(b,dt){b.cd-=dt;const N=b.p2?2:1;if(b.cd<=0&&b.n<N){b.cd=.5;const t=nearestUp(b.x)||{x:b.x-400};const h=bossHand(b);lob('bomb',h.x,h.y,clamp(t.x+rnd(-60,60),80,AR.W-80),.9,{r:20,dmg:0,fuse:2.5,roll:Math.sign(t.x-b.x)*150});b.n++;fx({k:'throw'})}return b.n>=N&&b.cd<=0}},
 airstrike:{tele:.7,start(b){b.n=0;b.cd=0;b.zs=[rnd(180,600),rnd(850,1250),rnd(1500,1920)].sort(()=>Math.random()-.5)},step(b,dt){b.cd-=dt;if(b.cd<=0&&b.n<3){b.cd=.4;const h=bossHand(b);lob('bomb',h.x,h.y-60,b.zs[b.n],1.1,{r:20,dmg:0,fuse:2.2,roll:0});b.n++;fx({k:'throw'})}return b.n>=3&&b.cd<=0}},
 // ---- The-ANAS upgraded head attacks
 chef:{tele:.8,start(b){b.n=0;b.cd=0},step(b,dt){b.cd-=dt;const N=b.od?10:13;if(b.cd<=0&&b.n<N){b.cd=.16;const ps=upPlayers();let x=rnd(90,AR.W-90);if(ps.length&&Math.random()<.45)x=clamp(ps[Math.random()*ps.length|0].x+rnd(-120,120),90,AR.W-90);
   const sub=['potato','tomato','banana'][Math.random()*3|0];S.tele.push({k:'circle',x,r:70,t:.95});shot('meteor',x,-80,0,(AR.GY+64)/.95,{r:30,dmg:sub==='potato'?20:12,sub});b.n++}return b.n>=N&&b.cd<=0}},
 mom:{tele:.6,start(b){b.n=0;b.cd=0},step(b,dt){b.cd-=dt;if(b.cd<=0&&b.n<3){b.cd=.4;const t=nearestUp(b.x);const dir=b.n===2?-(Math.sign((t&&t.x)-b.x)||-1):(Math.sign((t&&t.x)-b.x)||-1);
   shot('boomer',b.x+dir*80,b.n===1?AR.GY-155:AR.GY-30,dir*950,0,{r:30,dmg:13,dir,turn:dir>0?AR.W-60:60,hitp:{}});b.n++;fx({k:'throw'})}return b.n>=3&&b.cd<=0&&!S.shots.some(s=>s.k==='boomer')}},
 red:{tele:.6,start(b){b.n=0;b.cd=0;b.sub='wave';b.hits={}},step(b,dt){b.cd-=dt;const t=nearestUp(b.x);const dir=t?Math.sign(t.x-b.x)||-1:-1;
   if(b.sub==='wave'){if(b.cd<=0&&b.n<2){b.cd=.9;const gap=1+(Math.random()*4|0);for(let i=0;i<6;i++){if(i===gap||i===gap+1)continue;shot('kiss',b.x+dir*60,AR.GY-30-i*55,dir*380,0,{r:24,dmg:9,life:7,charm:1})}b.n++;fx({k:'kiss'})}
    if(b.n>=2&&b.cd<=0){b.sub='lunge';b.lx=dir;b.lend=clamp((t?t.x:b.x)+dir*140,90,AR.W-90);b.face=dir;fx({k:'lunge'})}return false}
   b.x+=b.lx*1000*dt;for(const p of upPlayers())if(!b.hits[p.id]&&Math.abs(p.x-b.x)<85&&p.y>b.y-170){b.hits[p.id]=1;hurt(p,14,b);status(p,'charm',1)}
   if((b.lx>0&&b.x>=b.lend)||(b.lx<0&&b.x<=b.lend)||b.x<=90||b.x>=AR.W-90){b.x=clamp(b.x,90,AR.W-90);return true}return false}},
 tac:{tele:.3,start(b){b.n=0;b.sub='aim';b.t2=.5;this.aim(b);b.bombs=0},aim(b){const ps=upPlayers();const t=ps.length?ps[Math.random()*ps.length|0]:null;const sx=b.x+b.face*80,sy=b.y-240;
   const a=t?Math.atan2(t.y-45-sy,t.x-sx):Math.PI;b.aa=a;b.face=Math.cos(a)>=0?1:-1;S.tele.push({k:'ray',x:sx,y:sy,a,t:.5})},
  step(b,dt){if(b.sub==='aim'){b.t2-=dt;if(b.t2<=0){const sx=b.x+b.face*80,sy=b.y-240;shot('bullet',sx,sy,Math.cos(b.aa)*1600,Math.sin(b.aa)*1600,{r:14,dmg:15});fx({k:'gun'});b.n++;
    if(b.n===2||b.n===4){const t=nearestUp(b.x)||{x:b.x-300};const h=bossHand(b);lob('bomb',h.x,h.y,clamp(t.x+rnd(-150,150),80,AR.W-80),.9,{r:20,dmg:0,fuse:2.2,roll:0})}
    if(b.n>=4)return true;b.t2=.45;this.aim(b)}}return false}}
};
function bossPick(b){const B=BOSSES[S.lv];
 if(B.giant){if(!b.hq.length){const od=b.hp<b.max*.25;b.od=od;const h=HEADS[b.head%4];b.head++;b.hq=[h];if(od){b.hq.push(HEADS[b.head%4]);b.head++}}return b.hq.shift()}
 let kit=B.kit.slice();if(b.p2&&B.p2)kit=kit.concat(B.p2,B.p2);let a;do{a=kit[Math.random()*kit.length|0]}while(kit.length>1&&a===b.lastAtk&&Math.random()<.8);return a}
function bossTick(dt,ps){const b=S.boss;if(!b)return;const B=BOSSES[S.lv];const up=ps.filter(p=>!p.down);
 b.flash=Math.max(0,b.flash-dt);b.stompCd-=dt;b.p2=b.hp<b.max*.5;
 if(B.giant)b.phaseN=Math.min(3,Math.floor((1-b.hp/b.max)*4));
 shotsTick(dt,up);
 for(const z of S.zones)z.t-=dt;S.zones=S.zones.filter(z=>z.t>0);for(const q of S.tele)q.t-=dt;S.tele=S.tele.filter(q=>q.t>0);
 if(S.phase!=='boss'||b.hp<=0)return;
 const tscale=b.p2?.78:1;
 if(b.st==='idle'){const t=nearestUp(b.x);b.pose='idle';if(t){const dx=t.x-b.x,dist=Math.abs(dx);b.face=Math.sign(dx)||b.face;let v=0;if(dist>460)v=Math.sign(dx);else if(dist<300)v=-Math.sign(dx);b.x=clamp(b.x+v*B.walk*dt,110,AR.W-110);b.walking=!!v}
  b.t-=dt;if(b.t<=0){b.atk=bossPick(b);b.lastAtk=b.atk;const A=ATK[b.atk];b.st='tele';b.t=A.tele*tscale;b.pose='atk';if(A.start)A.start(b);fx({k:'btele',a:b.atk})}}
 else if(b.st==='tele'){const A=ATK[b.atk];if(A.pre)A.pre(b,dt);b.t-=dt;if(b.t<=0)b.st='act'}
 else if(b.st==='act'){const A=ATK[b.atk];if(A.step(b,dt)){b.st='recover';b.pose='tired';b.t=(B.giant?(b.od?2.6:1.5):B.rec)*(b.p2&&!B.giant?.9:1);fx({k:'brec'})}}
 else if(b.st==='recover'){b.t-=dt;if(b.t<=0){b.st='idle';b.t=rnd(1.0,1.8)*tscale}}
 else if(b.st==='stomp'){b.t-=dt;if(b.t<=0){fx({k:'stomp',x:b.x});for(const p of up)if(Math.abs(p.x-b.x)<240&&p.y>b.y-200){hurt(p,8,b);status(p,'knock',Math.sign(p.x-b.x)||1)}b.st='idle';b.t=.9}}
 // touching the boss hurts a little
 for(const p of up){if(Math.abs(p.x-b.x)<62&&p.y>b.y-B.h*.55&&p.y<b.y+20){b.cc[p.id]=(b.cc[p.id]||0)-dt;if(b.cc[p.id]<=0){b.cc[p.id]=1.1;hurt(p,8,b)}}}}
function hitP(s,p){const px=p.x,py=p.y-45;const dx=s.x-px,dy=s.y-py;const r=s.r+30;if(dx*dx+dy*dy<r*r)return true;if(s.px!=null){const mx=(s.x+s.px)/2-px,my=(s.y+s.py)/2-py;return mx*mx+my*my<r*r}return false}
function shotsTick(dt,up){const out=[];const b=S.boss;
 for(const s of S.shots){s.px=s.x;s.py=s.y;s.age+=dt;
  if(s.k==='slipper'){const t=s.age<s.out?S.players[s.home]:null;let tx,ty,turn;if(t&&!t.down){tx=t.x;ty=t.y-45;turn=2.4}else{tx=b.x;ty=b.y-220;turn=6;s.back=1}
   const a=Math.atan2(s.vy,s.vx),want=Math.atan2(ty-s.y,tx-s.x);let d=want-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const na=a+clamp(d,-turn*dt,turn*dt);const sp=s.back?820:620;s.vx=Math.cos(na)*sp;s.vy=Math.sin(na)*sp;
   if(s.back&&Math.hypot(tx-s.x,ty-s.y)<70)continue;if(s.age>6)continue}
  if(s.k==='boomer'){if(!s.ret&&((s.dir>0&&s.x>=s.turn)||(s.dir<0&&s.x<=s.turn))){s.ret=1;s.vx=-s.vx;s.hitp={}}if(s.ret&&Math.abs(s.x-b.x)<70)continue}
  if(s.k==='kiss'&&s.wob!=null)s.vy=Math.sin(s.age*3+s.wob)*90;
  if(s.k==='bomb'&&s.landed){s.fuse-=dt;s.vx*=Math.pow(.25,dt);s.x=clamp(s.x+s.vx*dt,40,AR.W-40);
   if(s.fuse<=0){fx({k:'boom',x:s.x});S.zones.push({k:'blast',x:s.x,r:210,t:.5,T:.5});for(const p of up)if(Math.abs(p.x-s.x)<210&&p.y>AR.GY-280){hurt(p,26,s);status(p,'knock',Math.sign(p.x-s.x)||1)}continue}
   out.push(s);continue}
  s.vy+=(s.g||0)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.x<-80||s.x>AR.W+80||s.y>AR.GY+200||(s.life&&s.age>s.life))continue;
  // landing on the floor (or a ledge for lobbed food)
  if(s.g&&s.vy>0&&s.y>=AR.GY-16){s.y=AR.GY-16;
   if(s.k==='bomb'){s.landed=1;s.vx=s.roll||0;s.vy=0;S.zones.push({k:'fuse',x:s.x,r:210,t:s.fuse,T:s.fuse,sid:s.id});out.push(s);continue}
   if(s.k==='tomato'||(s.k==='meteor'&&s.sub==='tomato')){S.zones.push({k:'puddle',x:s.x,r:110,t:4,T:4,ht:{}});fx({k:'splat',x:s.x})}
   else if(s.k==='banana'||(s.k==='meteor'&&s.sub==='banana')){S.zones.push({k:'banana',x:s.x,r:42,t:9,T:9})}
   else fx({k:'thud2',x:s.x});
   if(s.k!=='meteor')continue}
  if(s.k==='meteor'&&s.y>=AR.GY-16){for(const p of up)if(Math.abs(p.x-s.x)<70&&p.y>AR.GY-150)hurt(p,s.dmg,s);continue}
  if(s.k==='bomb'||s.k==='meteor'){out.push(s);continue}
  let hit=false;for(const p of up){if(s.k==='boomer'&&s.hitp[p.id])continue;if(hitP(s,p)){hurt(p,s.dmg,s);if(s.charm)status(p,'charm',1);if(s.k==='boomer'){s.hitp[p.id]=1}else{hit=true;break}}}
  if(!hit)out.push(s)}
 S.shots=out;
 for(const z of S.zones){if(z.k==='puddle'){for(const p of up)if(Math.abs(p.x-z.x)<z.r&&p.y>AR.GY-20){const t=z.ht[p.id]||0;if(S.clock-t>.5){z.ht[p.id]=S.clock;status(p,'slow',.7)}}}
  if(z.k==='banana'&&z.t>0){for(const p of up)if(Math.abs(p.x-z.x)<z.r&&p.y>AR.GY-14){status(p,'slip',p.face||1);fx({k:'slip',who:p.id});z.t=0;break}}}}
function bossBite(p){const b=S.boss;if(!b||b.hp<=0||S.phase!=='boss')return false;const B=BOSSES[S.lv];
 if(Math.abs(b.x-p.x)>175||p.y<b.y-B.h*.9)return false;
 const win=b.st==='recover';const dmg=BITE_DMG*S.buff*(win?1:.35);b.hp=Math.max(0,b.hp-dmg);b.flash=.15;fx({k:'bite',who:p.id,hit:true});fx({k:'bhit',win});
 if(B.stomp&&b.stompCd<=0&&b.st!=='act'&&b.st!=='tele'&&Math.abs(b.x-p.x)<170){b.st='stomp';b.t=.35;b.pose='atk';b.stompCd=3.2}
 if(b.hp<=0){b.st='dead';b.pose='idle';S.phase='bosswin';S.winT=16;S.shots=[];S.zones=[];S.tele=[];fx({k:'bossko',n:b.name})}
 hostPush(true);return true}
function bossSnap(){const b=S.boss;if(!b)return null;return{k:b.k,name:b.name,x:Math.round(b.x),y:b.y,hp:Math.round(b.hp),max:b.max,face:b.face,st:b.st,pose:b.pose,flash:b.flash>0,atk:b.atk,walking:!!b.walking,head:b.st==='tele'||b.st==='act'?b.atk:null,phaseN:b.phaseN||0,od:!!b.od,tgt:b.st==='act'&&b.atk==='chase'&&b.sub==='aim'?b.tgt:null}}
function botArena(p,dt,ps){const b=S.boss;p.pushing=false;p.rv=null;p.dg=p.cr=null;p.eating=false;
 const downed=ps.find(q=>q.down&&q.id!==p.id);let tx=p.x;
 if(downed&&S.phase!=='bossintro'){tx=downed.x-40;if(Math.abs(tx-p.x)<20){p.rv=downed.id;p.anim='idle';return}}
 else if(S.phase==='bosswin'){tx=prepArena(S.lv).portal.x-30+S.order.indexOf(p.id)*12}
 else if(b&&S.phase==='boss'){const side=Math.sign(p.x-b.x)||-1;if(b.st==='recover'){tx=b.x+side*110;p.bcd=(p.bcd||0)-dt;if(Math.abs(p.x-tx)<50&&p.bcd<=0){p.bcd=.7;p.face=-side;hostBite(p)}}else tx=clamp(b.x+side*470,110,AR.W-110)}
 else{p.anim='idle';return}
 const dx=tx-p.x;if(Math.abs(dx)>6){p.x+=Math.sign(dx)*Math.min(Math.abs(dx),WALK*.8*dt);p.anim='walk';p.face=Math.sign(dx)}else p.anim='idle';p.y=AR.GY}
