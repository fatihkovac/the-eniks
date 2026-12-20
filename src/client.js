// ============================================================
//  CLIENT (every browser, the host's too)
// ============================================================
let V=null,screen='start';
const me={x:0,y:0,vx:0,vy:0,face:1,anim:'idle',ground:null,lad:null,sta:1,stun:0,spawn:-1,char:null};
const canvas=$('game'),ctx=canvas.getContext('2d');
const disp={};let parts=[],rings=[],clockOff=0,elevDisp=null,lastIceHit={},biteFx=[];
/*BOSSDRAW*/
let nick='';try{nick=localStorage.getItem('enik_nick')||''}catch(e){}
$('nick').value=nick;
function show(id){for(const s of document.querySelectorAll('.screen'))s.classList.toggle('on',s.id===id);$('hud').classList.toggle('on',!id);document.body.classList.toggle('ingame',!id);if(id!=='sStart')$('fsTip').classList.remove('on');if(id)bagShow(false);const sb=$('sysbar');if(id==='sLobby'){sb.classList.add('inline');$('bLeave').before(sb)}else if(sb.parentNode!==document.body){sb.classList.remove('inline');document.body.appendChild(sb)}sysRender()}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2400)}
function getNick(){let n=$('nick').value.trim().slice(0,14);if(!n)n='Puppy'+(Math.random()*90+10|0);try{localStorage.setItem('enik_nick',n)}catch(e){}return n}
$('hero').innerHTML=CHARS.map(c=>`<div style="text-align:center"><img src="${A[c.id+'_front']||''}" alt="${c.name}"><div class="tag">${c.name}</div></div>`).join('');
$('recipe').innerHTML=ING.map((i,k)=>`<div><img src="${ICON[i.id]}" alt="">${k+1}. ${i.name}</div>`).join('');
$('levels').innerHTML=LEVELS.map((l,k)=>`<figure><img src="${A['level'+(k+1)]||''}" alt=""><figcaption><b>Level ${k+1}</b>${l.name}</figcaption></figure>`).join('');

// ---- landscape: try to lock on the first tap, and block portrait play
let lockTried=false;
// ---- no accidental zoom on phones (iOS double-tap and pinch), and undo it if it happens
(()=>{const nogo=e=>{if(e.target&&e.target.closest&&e.target.closest('input,textarea'))return;e.preventDefault()};
 for(const ev of['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
 document.addEventListener('dblclick',nogo,{passive:false});
 document.addEventListener('touchmove',e=>{if(e.touches.length>1||(e.scale&&e.scale!==1))e.preventDefault()},{passive:false});
 let lastEnd=0;document.addEventListener('touchend',e=>{const t=performance.now();if(t-lastEnd<350&&screen==='game')nogo(e);lastEnd=t},{passive:false});
 const vm=document.getElementById('vpm'),base=vm&&vm.content;
 const unzoom=()=>{const vv=window.visualViewport;if(!vv||!vm||vv.scale<=1.01)return;vm.content=base.replace('maximum-scale=1','maximum-scale=1.01');setTimeout(()=>{vm.content=base;scrollTo(0,0)},60)};
 if(window.visualViewport){visualViewport.addEventListener('resize',unzoom);setInterval(unzoom,800)}})();
const isIOS=/iP(hone|od|ad)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
function goFull(){try{const de=document.documentElement;if(document.fullscreenElement||document.webkitFullscreenElement)return;const f=de.requestFullscreen||de.webkitRequestFullscreen;if(f){const p=f.call(de,{navigationUI:'hide'});if(p&&p.then)p.then(()=>{try{const r=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(r&&r.catch)r.catch(()=>{})}catch(e){}},()=>{})}}catch(e){}scrollTo(0,1)}
if(isIOS&&!standalone){let seen=0;try{seen=+sessionStorage.getItem('enik_fs')||0}catch(e){}if(!seen)$('fsTip').classList.add('on')}
$('fsTipX').onclick=()=>{$('fsTip').classList.remove('on');try{sessionStorage.setItem('enik_fs','1')}catch(e){}};
function tryLandscape(){if(lockTried)return;lockTried=true;try{const de=document.documentElement;const p=de.requestFullscreen?de.requestFullscreen({navigationUI:'hide'}):null;const lock=()=>{try{const r=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(r&&r.catch)r.catch(()=>{})}catch(e){}};if(p&&p.then)p.then(lock,lock);else lock()}catch(e){}}
const coarse=matchMedia('(pointer:coarse)');
function portrait(){return coarse.matches&&innerHeight>innerWidth}
function checkRotate(){const on=portrait()&&screen==='game';$('rotate').classList.toggle('on',on);if(S&&Net.kind==='local')S.rotPause=on}
addEventListener('resize',checkRotate);addEventListener('orientationchange',checkRotate);
for(const id of['bSolo','bPlay','bTabs','bReady'])$(id).addEventListener('click',()=>{goFull();if(coarse.matches)tryLandscape()});
$('sLobby').addEventListener('pointerdown',()=>{if(coarse.matches)tryLandscape()});

function wire(){Net.onHost=hostMsg;Net.onClient=clientMsg;Net.onLeave=id=>S&&hostRemovePlayer(id);Net.onFail=m=>{const sh=Net.shared&&!Net.isHost;leave();$('startErr').textContent=m;if(sh){$('startErr').textContent='';playMsg('The host left. Rejoining the pack…');setTimeout(()=>{if(screen==='start')playShared(0)},400+Math.random()*1200)}}}
async function startHost(kind,code){wire();S=newHostState();const n=getNick();
 try{if(kind==='local')await tLocal();else if(kind==='tabs')await tTabs(code,true);else await tOnline(code,true)}catch(e){S=null;Net.close();$('startErr').textContent=String(e);return}
 hostAddPlayer('h',n);if(kind==='local'){addBot();addBot()}enterLobby();hostPush(true)}
async function startJoin(kind,code){wire();S=null;const n=getNick();$('startErr').textContent='Joining room '+code+'…';
 try{if(kind==='tabs')await tTabs(code,false);else await tOnline(code,false)}catch(e){Net.close();$('startErr').textContent=String(e);return}
 $('startErr').textContent='';Net.send({t:'hello',name:n});enterLobby()}
function addBot(){if(Net.kind!=='local')return;if(!S||S.order.length>=5||S.phase!=='lobby')return;const id='bot'+rid();const c=freeChar();hostAddPlayer(id,botNames[S.order.length%5],true);S.players[id].char=c.id;S.players[id].ready=true;hostPush(true)}
function remBot(){if(!S)return;const b=[...S.order].reverse().find(i=>S.players[i].bot);if(b)hostRemovePlayer(b)}
$('bSolo').onclick=()=>startHost('local');
// One shared room for everyone: join it if it is open, otherwise become it.
const SHARED='PACK';let sharedBusy=false,sharedGen=0,sharedWd=null;
function playMsg(t,bad){const el=$('playMsg');el.textContent=t;el.style.color=bad?'var(--red)':'';$('startErr').textContent='';if(bad)$('netDet').style.display=''}
function playBtn(busy){const b=$('bPlay');b.disabled=busy;b.textContent=busy?'Connecting…':'Play'}
function sharedDone(){sharedBusy=false;clearTimeout(sharedWd);playBtn(false)}
async function playShared(n){if(sharedBusy&&n===0)return;const g=n===0?++sharedGen:sharedGen;sharedBusy=true;playBtn(true);
 if(n===0){clearTimeout(sharedWd);sharedWd=setTimeout(()=>{if(g!==sharedGen||screen!=='start')return;sharedGen++;try{Net.close()}catch(e){}sharedDone();
  playMsg('The online server did not answer in time. Press Play to try again. If it keeps happening, send a screenshot of "Connection details".',true)},30000)}
 const stale=()=>g!==sharedGen;
 const again=(t,ms)=>{playMsg(t);setTimeout(()=>{if(stale())return;if(screen==='start')playShared(n+1);else sharedDone()},ms)};
 if(n>8){sharedDone();playMsg('Could not reach the pack. Check your internet and press Play again.',true);return}
 playMsg(n?'Finding the pack… ('+(n+1)+')':'Finding the pack…');wire();S=null;
 try{await tOnline(SHARED,false,{shared:1,max:2});if(stale()){Net.close();return}Net.shared=true;sharedDone();playMsg('');Net.send({t:'hello',name:getNick()});enterLobby();return}
 catch(e){if(stale())return;Net.close();e=String(e);
  if(e==='BUSY')return again('The pack room is waking up, one moment…',2500);
  if(e!=='NOROOM'){sharedDone();playMsg(e,true);return}}
 // nobody is there yet: this player opens the room
 playMsg('Opening the pack room…');wire();S=null;
 try{await tOnline(SHARED,true,{shared:1});if(stale()){Net.close();return}S=newHostState();Net.shared=true;sharedDone();playMsg('');hostAddPlayer('h',getNick());enterLobby();hostPush(true)}
 catch(e){if(stale())return;S=null;Net.close();e=String(e);if(e==='INUSE')return again('Finding the pack…',500+Math.random()*1000);sharedDone();playMsg(e,true)}}
$('bPlay').onclick=()=>playShared(0);
$('bTabs').onclick=async()=>{const c=($('tabCode').value.trim()||'TEST').toUpperCase();wire();try{await tTabs(c,false);Net.close();startJoin('tabs',c)}catch(e){Net.close();startHost('tabs',c)}};
$('bAddBot').onclick=addBot;$('bRemBot').onclick=remBot;$('bLeave').onclick=()=>leave();
$('timerT').onchange=e=>Net.send({t:'timer',v:e.target.checked});
function leave(){try{if(!Net.isHost)Net.send({t:'bye'})}catch(e){}Voice.stop();Snd.stopAll();Net.close();Net.peer=null;Net.shared=false;S=null;V=null;screen='start';show('sStart');ovOff();checkRotate();if(location.hash)history.replaceState(null,'',location.pathname+location.search)}
function enterLobby(){screen='lobby';renderLobby.k='';show('sLobby');renderLobby();Voice.hook()}

function clientMsg(m){if(!m)return;if(m.t==='state'&&m.phase!=='ready')Snd.eating(false);Snd.level(m.t==='state'&&m.phase!=='lobby'?(m.arena?10+m.lv:m.lv):-1,m.phase);
 if(m.t==='deny'){if(m.to===Net.myId){leave();$('startErr').textContent=m.why}return}
 if(m.t==='hostgone'){if(!Net.isHost){leave();$('startErr').textContent='The host closed the room.'}return}
 if(m.t!=='state')return;
 {let pc=0;for(const it of m.items||[])if(it.plates)pc+=it.plates.filter(Boolean).length;if(pc>(clientMsg.pc||0))Snd.fx('plate');clientMsg.pc=pc}
 V=m;clockOff=V.clock-performance.now()/1000;
 if(V.fx)for(const e of V.fx)onFx(e);
 if(V.phase==='lobby'){if(screen!=='lobby'){screen='lobby';renderLobby.k='';show('sLobby');ovOff();checkRotate()}renderLobby();return}
 const mine=V.players.find(p=>p.id===Net.myId);
 if(mine&&mine.spawn!==me.spawn){me.spawn=mine.spawn;me.x=mine.x;me.y=mine.y;me.vx=me.vy=0;me.lad=null;me.ground=null;me.sta=1;me.stun=0;me.safe=null;me.char=mine.char;for(const k in disp)delete disp[k];elevDisp=V.elevY;lastIceHit={};draw.cx=null}
 if(mine&&mine.down&&!me.wasDown){me.wasDown=true;me.vx=0}else if(mine&&!mine.down&&me.wasDown){me.wasDown=false;me.stun=.4}
 if(screen!=='game'){screen='game';show(null);resize();checkRotate()}
 renderHud();renderOverlay();if($('bagov').classList.contains('on'))renderBag()}
function charOf(id){const p=V&&V.players.find(q=>q.id===id);return p&&p.char}
function nameOf(id){const p=V&&V.players.find(q=>q.id===id);return p?(p.id===Net.myId?'You':p.name):''}
function posOf(id){return id===Net.myId?me:(disp[id]||(V&&V.players.find(q=>q.id===id))||null)}
function onFx(e){const nm=nameOf(e.who),mine=e.who===Net.myId;
 if(e.k==='st'&&mine){if(e.s==='slow'){me.slowT=e.t}else if(e.s==='slip'){me.stun=Math.max(me.stun,.85);me.vx=e.t*560;toast('Slipped on a banana!')}else if(e.s==='charm'){me.stun=Math.max(me.stun,1);me.charmT=1;me.vx=0}else if(e.s==='knock'){me.vx=e.t*680;me.vy=-430;me.ground=null;me.lad=null;me.stun=Math.max(me.stun,.35)}}
 if(e.k==='throw')Snd.fx('throw',.7);if(e.k==='gun')Snd.fx('gun');if(e.k==='boom'){Snd.fx('boom');shake=.4}if(e.k==='kiss')Snd.fx('kiss',.7);if(e.k==='splat')Snd.fx('splat',.8);if(e.k==='thud2')Snd.fx('thud',.6);
 if(e.k==='stomp'){Snd.fx('stomp');shake=.3}if(e.k==='lunge')Snd.fx('lunge');if(e.k==='btele')Snd.fx('btele',.6);if(e.k==='slip')Snd.fx('slip');
 if(e.k==='bossko'){toast(e.n+' is defeated! Everyone into the portal');Snd.fx('cleared')}
 if(e.k==='got'){toast(nm+' collected '+INGN[e.i]);burst(e.who,'#f0c050');Snd.fx('collect')}
 if(e.k==='dep'){toast(nm+' added '+e.n+' to the YAL bowl');Snd.fx('deposit')}
 if(e.k==='full'){toast('6/6! The YAL is ready. Everyone hold EAT at the bowl for 10 seconds');Snd.fx('full')}
 if(e.k==='ate'){toast(nm+(mine?' finished':' finished')+' eating YAL');Snd.fx('gulp')}
 if(e.k==='dug'){toast(nm?'Dug up '+INGN[e.i]+'!':'Dug up '+INGN[e.i]+'!');Snd.fx('found')}
 if(e.k==='nothing'){if(mine)toast('Nothing here but snow…');Snd.fx('thud')}
 if(e.k==='crate'){toast('The crate slid away! Something was under it');Snd.fx('crate')}
 if(e.k==='cage'){toast('Click! The cage opened');Snd.fx('cage')}
 if(e.k==='drop'){toast('The fox dropped '+INGN[e.i]+'!');Snd.fx('found')}
 if(e.k==='eat')toast(nm+' served the YAL. The pack eats together!');
 if(e.k==='eaten'){toast('YAL POWER! Everyone to the barrier and hold PUSH together');Snd.fx('power')}
 if(e.k==='lever'){toast(nm+' pulled the lever');Snd.fx('lever')}
 if(e.k==='cleared'){toast('It moved! The way is open');Snd.fx('cleared')}
 if(e.k==='bark'){const p=posOf(e.who);if(p){rings.push({x:p.x,y:p.y-50,t:0});Snd.woof(mine?1:.45,charOf(e.who))}}
 if(e.k==='bite'){const p=posOf(e.who);if(p)biteFx.push({x:p.x+(mine?me.face:(p.face||1))*50,y:p.y-30,t:0});Snd.angry(mine?1:.45,charOf(e.who),e.hit)}
 if(e.k==='foeko'){toast(nm+' chased off a '+e.n);Snd.fx('ko')}
 if(e.k==='hurt'&&mine){me.vx=e.dir*420;me.vy=-380;me.ground=null;me.lad=null;me.stun=Math.max(me.stun,.25);flash=.35;Snd.fx('yelp')}
 if(e.k==='down'){Snd.fx('down');toast(mine?'You are down! A teammate can hold REVIVE next to you':nm+' is down! Hold REVIVE next to them');burst(e.who,'#b8322a')}
 if(e.k==='revx'&&mine)toast(e.why==='hit'?'Revive interrupted: you got hit':'Revive cancelled: stay still for 5 seconds');
 if(e.k==='revived'){Snd.fx('revive');toast(nameOf(e.by)+' revived '+(mine?'you':nm)+'!');burst(e.who,'#7fc0f0')}
 if(e.k==='fellret'&&mine)toast('You fell. Your ingredients went back to their spots');}
function burst(id,col){const p=posOf(id);if(!p)return;for(let i=0;i<18;i++){const a=Math.random()*6.28,s=80+Math.random()*160;parts.push({x:p.x,y:p.y-40,vx:Math.cos(a)*s,vy:Math.sin(a)*s-90,l:.9,c:col})}}
function renderLobby(){if(!V)return;const ps=V.players;const mine=ps.find(p=>p.id===Net.myId);
 $('countdown').textContent=V.countdown>0?'Starting in '+Math.ceil(V.countdown)+'…':'';
 const tt=$('timerT');tt.checked=!!V.timer;tt.disabled=!Net.isHost;
 const lk=JSON.stringify([ps,Net.myId,V.code,V.timer]);if(renderLobby.k===lk)return;renderLobby.k=lk;
 const by={};for(const p of ps)if(p.char)by[p.char]=p;
 const ch=$('chars');ch.innerHTML='';
 for(const c of CHARS){const o=by[c.id];const d=document.createElement('div');d.className='card'+(o&&o.id===Net.myId?' mine':'')+(o&&o.id!==Net.myId?' taken':'')+(o&&o.ready?' locked':'');
  d.tabIndex=0;d.setAttribute('role','button');d.innerHTML=`<img src="${A[c.id+'_front']||''}" alt=""><span class="tag"></span><span class="breed"></span>`;
  d.querySelector('.tag').textContent=c.name;d.querySelector('.breed').textContent=c.breed;
  if(o){const w=document.createElement('span');w.className='who'+(o.ready?' ok':'');w.textContent=(o.id===Net.myId?'You':o.name)+(o.ready?' · locked in':'');d.appendChild(w)}
  const pick=()=>{if(mine&&mine.ready)return;if(o&&o.id!==Net.myId)return;Net.send({t:'pick',c:c.id})};
  d.onclick=pick;d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}};ch.appendChild(d)}
 const rb=$('bReady');rb.disabled=!mine||!mine.char;rb.textContent=mine&&mine.ready?'Unlock':'Ready';rb.className=mine&&mine.ready?'alt':'green';
 $('readyHint').textContent=!mine?'Joining…':!mine.char?'Pick a puppy first.':mine.ready?'Locked in as '+CH[mine.char].name+'. Waiting for the others.':'Press Ready to lock in '+CH[mine.char].name+'.';
 const pl=$('plist');pl.innerHTML='';
 for(const p of ps){const li=document.createElement('li');li.innerHTML=`<img alt=""><span class="nm"></span><span class="tag"></span><span class="pill"></span>`;
  const im=li.querySelector('img');if(p.char)im.src=A[p.char+'_front'];else im.style.visibility='hidden';
  li.querySelector('.nm').textContent=p.name+(p.id===Net.myId?' (you)':'')+(p.bot?' · bot':'')+(p.id==='h'?' · host':'')+(p.mic?' 🎤':'');
  const tg=li.querySelector('.tag');if(p.char)tg.textContent=CH[p.char].name;else tg.remove();
  const pi=li.querySelector('.pill');pi.textContent=p.ready?'Ready':p.char?'Choosing':'Picking';if(p.ready)pi.classList.add('ok');pl.appendChild(li)}
 $('pcount').textContent=ps.length+'/5';$('botRow').style.display=Net.isHost?'block':'none';$('bAddBot').parentNode.style.display=Net.kind==='local'?'':'none';
 const ri=$('roomInfo');
 if(V.kind==='local'){if(ri.dataset.code!=='local'){ri.dataset.code='local';ri.innerHTML='<h2>Solo game</h2><p style="color:var(--soft);margin:0">You and bot puppies. Bots take shortcuts; they only fill seats for testing.</p>'}}
 else if(V.kind==='online'&&V.code===SHARED){if(ri.dataset.code!=='shared'){ri.dataset.code='shared';const link=location.origin+location.pathname;
  ri.innerHTML='<h2>The pack</h2><p style="color:var(--soft);margin:0 0 8px">Everyone who opens the game link lands here. Send this link to friends:</p><div class="link"></div><div class="row"><button class="alt" id="bCopy">Copy game link</button></div>';
  ri.querySelector('.link').textContent=link;$('bCopy').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(link).then(()=>{$('bCopy').textContent='Copied!'},()=>{$('bCopy').textContent='Select the link above'})}}}
 else{const link=location.origin+location.pathname+'#room-'+V.code+(V.kind==='tabs'?'-tabs':'');
  if(ri.dataset.code!==V.code){ri.dataset.code=V.code;ri.innerHTML=`<h2>Room code</h2><div class="code"></div><div class="link"></div><div class="row"><button class="alt" id="bCopy">Copy invite link</button></div>`+(V.kind==='tabs'?'<p style="font-size:13px;color:var(--soft)">Tab test: open more tabs of this page and use the same code.</p>':'');
   ri.querySelector('.code').textContent=V.code;ri.querySelector('.link').textContent=link;
   $('bCopy').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(link).then(()=>{$('bCopy').textContent='Copied!'},()=>{$('bCopy').textContent='Select the link above'})}}}}
$('bReady').onclick=()=>{const mine=V&&V.players.find(p=>p.id===Net.myId);if(mine)Net.send({t:'ready',v:!mine.ready})};

function renderHud(){if(!V)return;const L=LEVELS[V.lv];$('top').style.display=V.arena?'none':'';$('bowlbox').style.display=V.arena?'none':'';
 $('hGate').textContent='Level '+(V.lv+1)+'/5 · '+L.name;
 if(V.timer){const t=Math.max(0,Math.ceil(V.time));$('hTime').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');$('hTime').classList.toggle('low',t<=30)}else $('hTime').textContent='';
 $('hBuff').textContent=V.buff>1?'YAL power ×'+V.buff.toFixed(1):'';
 const pk=$('pack');const key=JSON.stringify(V.players.map(p=>[p.id,p.inv,p.char,p.hp,p.down,p.mic]));
 if(pk.dataset.k!==key){pk.dataset.k=key;pk.innerHTML='';
  for(const p of V.players){const d=document.createElement('div');d.className='p'+(p.down?' down':'')+(p.id===Net.myId?' me':'');d.innerHTML=`<img class="f" alt=""><div class="n"><b></b><small></small><div class="hp"><i></i></div></div><div class="inv"></div>`;
   d.querySelector('img').src=A[p.char+'_front']||'';d.querySelector('b').textContent=(p.char?CH[p.char].name:'?')+(p.down?' · DOWN':'');d.querySelector('small').textContent=p.name+(p.id===Net.myId?' (you)':'')+(p.mic?' 🎤':'');
   d.querySelector('.hp i').style.width=p.hp+'%';if(p.hp<35)d.querySelector('.hp i').style.background='#b8322a';
   const iv=d.querySelector('.inv');for(const i of p.inv){const im=document.createElement('img');im.src=ICON[i];im.alt=INGN[i];im.title=INGN[i];iv.appendChild(im)}pk.appendChild(d)}}
 const bw=$('hBowl');const bk=JSON.stringify(V.bowl);
 if(bw.dataset.k!==bk){bw.dataset.k=bk;bw.innerHTML='';
  for(const i of ING){const li=document.createElement('li');li.className=V.bowl[i.id]?'in':'';li.innerHTML=V.bowl[i.id]?'<img alt="">':'<span class="empty"></span>';if(V.bowl[i.id])li.querySelector('img').src=ICON[i.id];li.title=i.name+(V.bowl[i.id]?' ✓':'');bw.appendChild(li)}
  $('hBowlN').textContent=Object.keys(V.bowl).length+'/6'}
 const mine=V.players.find(p=>p.id===Net.myId);
 if(mine){$('hp').style.width=mine.hp+'%';$('hpbox').classList.toggle('low',mine.hp<35)}
 const mk=JSON.stringify(mine&&mine.inv);const mi=$('mini');if(mi.dataset.k!==mk){mi.dataset.k=mk;mi.innerHTML=ING.map(i=>mine&&mine.inv.includes(i.id)?`<img src="${ICON[i.id]}" alt="${i.name}" title="${i.name}" class="on">`:`<span class="empty" title="${i.name}: not in your bag"></span>`).join('')}}
$('hBowlImg').src=A.yal||'';

// ---- bag overlay
function bagShow(on){$('bagov').classList.toggle('on',on);if(on)renderBag()}
function renderBag(){if(!V)return;const mine=V.players.find(p=>p.id===Net.myId);const inv=mine?mine.inv:[];
 $('bagMine').innerHTML=ING.map(i=>inv.includes(i.id)?`<div class="on"><img src="${ICON[i.id]}" alt=""><br>${i.name}</div>`:`<div><span class="empty"></span><br>${i.name}<br><small>not collected</small></div>`).join('');
 $('bagBowl').innerHTML=ING.map(i=>V.bowl[i.id]?`<div class="on"><img src="${ICON[i.id]}" alt=""><br>✓ ${i.name}</div>`:`<div><span class="empty"></span><br>${i.name}<br><small>still needed</small></div>`).join('');
 const n=Object.keys(V.bowl).length;$('bagN').textContent=n+'/6';
 const free=V.items.filter(i=>!i.holder&&!i.inBowl).map(i=>INGN[i.id]);
 $('bagHint').textContent=n===6?'The YAL is ready. Go to the bowl and press EAT.':free.length?'Still out there: '+free.join(', ')+'.':inv.length?'Everything is found. Bring yours to the bowl.':'Teammates are carrying the rest to the bowl.'}
$('bag').onclick=()=>bagShow(!$('bagov').classList.contains('on'));
$('bagX').onclick=()=>bagShow(false);
$('bagov').addEventListener('pointerdown',e=>{if(e.target.id==='bagov')bagShow(false)});

function ovSet(html){$('ovc').innerHTML=html;$('ov').classList.add('on')}
function ovOff(){$('ov').classList.remove('on');$('ovc').dataset.k=''}
function renderOverlay(){const ph=V.phase;const k=ph+V.lv+(V.pausedBy||'');const c=$('ovc');
 if(!['intro','paused','over','victory','cook','bossintro'].includes(ph)){if($('ov').classList.contains('on'))ovOff();return}
 if(c.dataset.k===k)return;c.dataset.k=k;const host=Net.isHost;const L=LEVELS[V.lv];
 if(ph==='intro'){ovSet(`<p>Level ${V.lv+1} of 5</p><h2></h2><p class="hz"></p><p>Find the 6 ingredients, fill the YAL bowl, press EAT, then PUSH the barrier together.</p>`);c.querySelector('h2').textContent=L.name;c.querySelector('.hz').textContent=L.hazard}
 else if(ph==='bossintro'){const B=BOSSES[V.lv];ovSet(`<p>Boss ${V.lv+1} of 5</p><img class="big" src="${A['boss_'+B.id+'_idle']||''}" alt="" style="height:160px;width:auto"><h2></h2><p class="hz"></p><p>Bite hardest when she is out of breath (BITE NOW!). Revive downed puppies.</p>`);c.querySelector('h2').textContent=B.name;c.querySelector('.hz').textContent=B.tip}
 else if(ph==='cook'){ovSet(`<img class="big steam" src="${A.yal||''}" alt=""><h2>Eating YAL…</h2><p>The whole pack eats together. YAL POWER rising!</p>`)}
 else if(ph==='paused'){ovSet(`<h2>Paused</h2><p></p><div class="row"><button class="green" id="oRes">Resume</button><button class="alt" id="oQuit">Leave game</button></div>`);c.querySelector('p').textContent='Paused by '+V.pausedBy+'. Anyone can resume.';$('oRes').onclick=()=>Net.send({t:'pause'});$('oQuit').onclick=leave}
 else if(ph==='over'){const why=V.why==='boss'?`${BOSSES[V.lv].name} knocked out the whole pack.`:V.why==='pack'?'Every puppy in the pack is down.':`Time ran out on level ${V.lv+1}.`;ovSet(`<img class="big" src="${A.yal||''}" alt="" style="filter:grayscale(.8);opacity:.7"><h2>Game over</h2><p>${why} The bowl had ${Object.keys(V.bowl).length} of 6 ingredients.</p><div class="row">${host?'<button class="red" id="oAgain">Retry level</button><button class="alt" id="oLobby">Back to lobby</button>':'<p>Waiting for the host to restart…</p>'}</div>`);
  if(host){$('oAgain').onclick=()=>V.arena?hostSetupArena():hostSetupLevel();$('oLobby').onclick=()=>toLobby()}}
 else if(ph==='victory'){ovSet(`<img class="big" src="${A.yal||''}" alt=""><h2>Freedom!</h2><p>The Sanctuary doors grind open onto the sunrise and a warm meadow valley. The pack made it together.</p><div class="row">${host?'<button class="green" id="oAgain">Play again</button><button class="alt" id="oLobby">Back to lobby</button>':'<p>Waiting for the host…</p>'}</div>`);
  if(host){$('oAgain').onclick=()=>hostStartGame();$('oLobby').onclick=()=>toLobby()}}}

// ============================================================
//  INPUT
// ============================================================
const keys={};let jumpQ=false,mainHeld=false,biteCd=0,flash=0;
const KM={a:'l',arrowleft:'l',d:'r',arrowright:'r',w:'u',arrowup:'u',s:'d',arrowdown:'d',shift:'run'};
addEventListener('keydown',e=>{if(screen!=='game')return;const k=e.key.toLowerCase();
 if(KM[k]){keys[KM[k]]=true;e.preventDefault()}
 if(k===' '){e.preventDefault();if(!e.repeat)jumpQ=true}
 if((k==='e'||k==='enter'||k==='f')&&!e.repeat){e.preventDefault();mainDown()}
 if((k==='q'||k==='j')&&!e.repeat){e.preventDefault();doBite()}
 if((k==='b'||k==='tab')&&!e.repeat){e.preventDefault();bagShow(!$('bagov').classList.contains('on'))}
 if((k==='p'||k==='escape')&&!e.repeat){e.preventDefault();if($('bagov').classList.contains('on')){bagShow(false);return}if(V&&(LIVE.includes(V.phase)||V.phase==='paused'))Net.send({t:'pause'})}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(KM[k])keys[KM[k]]=false;if(k==='e'||k==='enter'||k==='f')mainHeld=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mainHeld=false});
$('pauseb').onclick=()=>Net.send({t:'pause'});
{const b=$('main');b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}mainDown()});
 for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{mainHeld=false});
 b.addEventListener('contextmenu',e=>e.preventDefault())}
$('bite').addEventListener('pointerdown',e=>{e.preventDefault();doBite()});
let stick=null;
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;ac();if(!isIOS&&!(document.fullscreenElement||document.webkitFullscreenElement))goFull();if(e.clientX>innerWidth*.55)return;
 stick={id:e.pointerId,x0:e.clientX,y0:e.clientY,dx:0,dy:0,armed:true};const s=$('stick');s.style.display='block';s.style.left=(e.clientX-65)+'px';s.style.top=(e.clientY-65)+'px';s.firstChild.style.transform='';try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener('pointermove',e=>{if(!stick||e.pointerId!==stick.id)return;let dx=e.clientX-stick.x0,dy=e.clientY-stick.y0;const l=Math.hypot(dx,dy);if(l>55){dx=dx/l*55;dy=dy/l*55}stick.dx=dx/55;stick.dy=dy/55;$('stick').firstChild.style.transform=`translate(${dx}px,${dy}px)`;
 // flick up = jump (unless on/at a ladder, where up climbs)
 if(stick.dy<-.7&&stick.armed){stick.armed=false;if(!atLadder())jumpQ=true}if(stick.dy>-.35)stick.armed=true});
const endStick=e=>{if(stick&&e.pointerId===stick.id){stick=null;$('stick').style.display='none'}};
canvas.addEventListener('pointerup',endStick);canvas.addEventListener('pointercancel',endStick);
addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')document.body.classList.add('touch')},{passive:true});
function atLadder(){if(!V)return false;if(me.lad)return true;const Lw=cW();return Lw.ladders.some(l=>Math.abs(me.x-l[0])<26&&me.y>l[1]+4&&me.y<=l[2]+4)}

// ---- the single right-hand button: REVIVE > COLLECT > ADD > EAT > PUSH > LEVER > BARK
function mainMode(){if(!V||!LIVE.includes(V.phase))return{m:'bark',label:'BARK'};const mine=V.players.find(p=>p.id===Net.myId);if(!mine||mine.down)return{m:'none',label:'DOWN'};
 const Lw=cW(),fy=me.y-30;
 const dn=V.players.find(p=>p.down&&p.id!==Net.myId&&Math.hypot((disp[p.id]||p).x-me.x,(disp[p.id]||p).y-me.y)<120);
 if(dn)return{m:'revive',label:'REVIVE',hold:true,who:dn.id};
 if(V.phase==='play'){for(const it of V.items){if(it.holder||it.inBowl||it.type!=='dig'||it.dig>=DIG_T)continue;if(Math.hypot(me.x-it.x,fy-it.y)<110)return{m:'dig',label:'DIG',hold:true,dg:it.id,t:it.dig}}
  (V.decoys||[]).forEach((d,k)=>{});for(let k=0;k<(V.decoys||[]).length;k++){const d=V.decoys[k];if(d.dig<DIG_T&&Math.hypot(me.x-d.x,fy-d.y)<110)return{m:'dig',label:'DIG',hold:true,dg:'d'+k,t:d.dig}}
  for(const it of V.items){if(it.holder||it.inBowl||!cUnlocked(it))continue;if(Math.hypot(me.x-it.x,fy-it.y)<REACH)return{m:'collect',label:'COLLECT',item:it.id}}}
 const nb=Math.hypot(me.x-Lw.bowl.x,fy-Lw.bowl.y)<160;
 if(V.phase==='play'&&nb&&mine.inv.some(i=>!V.bowl[i]))return{m:'add',label:'ADD\nINGREDIENT'};
 if(V.phase==='ready'&&nb&&!mine.ate)return{m:'eat',label:'EAT',hold:true,t:mine.eat};
 if(V.phase==='play')for(const it of V.items){if(it.type==='crate'&&it.crate<1&&!it.holder&&!it.inBowl&&Math.abs(me.x-it.x)<140&&Math.abs(fy-it.y)<110)return{m:'crate',label:'PUSH\nCRATE',hold:true,cr:it.id}}
 if(atObstacle(me,Lw)&&!V.cleared)return V.phase==='push'?{m:'push',label:'PUSH',hold:true}:{m:'weak',label:'PUSH',hold:true};
 if(Lw.elev&&Lw.levers.some(l=>Math.hypot(me.x-l.x,me.y-l.y)<100))return{m:'lever',label:'LEVER'};
 return{m:'bark',label:'BARK'}}
let barkCd=0;
function mainDown(){ac();const M=mainMode();if(M.hold){mainHeld=true;if(M.m==='weak'){shake=.35;weakT=1.6}return}
 if(M.m==='collect')Net.send({t:'collect',i:M.item});
 else if(M.m==='add')Net.send({t:'deposit'});
 else if(M.m==='eat')Net.send({t:'eat'});
 else if(M.m==='lever')Net.send({t:'lever'});
 else if(M.m==='bark'&&barkCd<=0){barkCd=.6;Net.send({t:'bark'})}}
function cUnlocked(it){return it.thief==null&&(it.type==='plain'||it.type==='thief'||(it.type==='dig'&&it.dig>=DIG_T)||(it.type==='cage'&&it.open)||(it.type==='crate'&&it.crate>=1))}
function doBite(){ac();if(biteCd>0||!V||!LIVE.includes(V.phase))return;const mine=V.players.find(p=>p.id===Net.myId);if(!mine||mine.down)return;biteCd=.45;Net.send({t:'bite'})}

// ============================================================
//  LOOP
// ============================================================
function resize(){const d=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*d;canvas.height=innerHeight*d;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px'}
addEventListener('resize',resize);resize();
let last=performance.now(),posT=0,weakT=0;
function frame(t){const dt=Math.min(.033,(t-last)/1000);last=t;
 if(screen==='game'&&V)gameFrame(dt);
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
// the host simulation runs on a timer, so it keeps going when the host's tab is in the background
let lastH=performance.now();
setInterval(()=>{const now=performance.now();let dt=Math.min(1.5,(now-lastH)/1000);lastH=now;if(!(S&&Net.isHost))return;while(dt>0){const h=Math.min(dt,.05);hostTick(h);dt-=h}hostPush(false)},30);
const hostClock=()=>performance.now()/1000+clockOff;

function gameFrame(dt){const Lw=cW();const mine=V.players.find(p=>p.id===Net.myId);const clock=hostClock();
 if(elevDisp==null)elevDisp=V.elevY;if(V.elevY!=null){const d=V.elevY-elevDisp;elevDisp+=Math.sign(d)*Math.min(Math.abs(d),Math.max(240*dt,Math.abs(d)*.2))}
 const env={buff:V.buff,cleared:V.cleared,wind:Lw.wind&&windOn(clock)&&['play','ready','push'].includes(V.phase),movers:moverRects(Lw,clock,elevDisp)};
 const down=mine&&mine.down,rot=$('rotate').classList.contains('on'),bag=$('bagov').classList.contains('on');
 const canMove=(LIVE.includes(V.phase)||V.phase==='cook')&&!down&&!rot;
 const M=mainMode();
 if(M.hold&&mainHeld&&(M.m==='revive'||M.m==='eat'||M.m==='dig'))me.vx=0;
 let inp={ix:0,up:0,down:0,jump:0,run:0};
 if(mine&&canMove&&!(mainHeld&&(M.m==='revive'||M.m==='eat'||M.m==='dig'))){inp.ix=(keys.r?1:0)-(keys.l?1:0);inp.up=keys.u?1:0;inp.down=keys.d?1:0;inp.run=keys.run?1:0;
  if(stick){inp.ix=Math.abs(stick.dx)>.3?Math.sign(stick.dx):0;inp.up=stick.dy<-.55?1:0;inp.down=stick.dy>.6?1:0;inp.run=Math.abs(stick.dx)>.95?1:0}
  inp.jump=jumpQ&&!bag?1:0}
 jumpQ=false;
 const px0=me.x;if(mine&&!down){let rem=dt;while(rem>0){const h=Math.min(rem,1/120);stepPup(me,inp,h,Lw,env);inp.jump=0;rem-=h}
  if(me.jumped){me.jumped=0;Snd.fx('jump',.7)}
  if(me.fell){me.fell=0;if(mine.inv.length)Net.send({t:'fell'})}
  if(me.slowT>0){me.slowT-=dt;me.x=px0+(me.x-px0)*.45}if(me.charmT>0)me.charmT-=dt}
 else if(down){me.anim='down'}
 if(Lw.icicles.length&&V.icicles&&!down)for(const c of V.icicles){const sp=Lw.icicles[c.k];const age=clock-c.t0;if(age>1.2&&age<1.6&&!lastIceHit[c.t0]){if(Math.abs(me.x-sp.x)<40&&Math.abs(me.y-sp.f)<70){lastIceHit[c.t0]=1;me.stun=1.3;toast('Bonk! An icicle hit you')}}}
 const pushing=mainHeld&&(M.m==='push')&&!down;
 const reviving=mainHeld&&M.m==='revive'?M.who:null;const digging=mainHeld&&M.m==='dig'?M.dg:null,crating=mainHeld&&M.m==='crate'?M.cr:null,eating=mainHeld&&M.m==='eat';
 Snd.eating(eating&&V.phase==='ready'&&screen==='game');Snd.dig(!!digging);
 if(mainHeld&&M.m==='weak')weakT=Math.max(weakT,.3),shake=Math.max(shake,.12);
 posT-=dt;if(posT<=0&&mine&&!down){posT=0.05;Net.send({t:'pos',x:Math.round(me.x),y:Math.round(me.y),f:me.face,a:me.anim,p:!!pushing,s:me.stun>0,rv:reviving,dg:digging,cr:crating,e:eating})}
 // main button
 const b=$('main');const cls=M.m+(mainHeld&&M.hold?' held':'');if(b.className!==cls)b.className=cls;
 let lbl=M.label;if(M.m==='revive'&&V.revive[M.who]&&V.revive[M.who].by===Net.myId)lbl='REVIVE\n'+Math.max(0,REVIVE_T-V.revive[M.who].t).toFixed(1)+'s';
 if(M.m==='eat'&&mainHeld)lbl='EATING\n'+Math.max(0,EAT_T-(M.t||0)).toFixed(1)+'s';if(M.m==='dig'&&mainHeld)lbl='DIGGING\n'+Math.max(0,DIG_T-(M.t||0)).toFixed(1)+'s';
 if(b.dataset.l!==lbl){b.dataset.l=lbl;b.textContent='';lbl.split('\n').forEach((t,i)=>{if(i)b.appendChild(document.createElement('br'));b.appendChild(document.createTextNode(t))})}
 b.disabled=M.m==='none';
 biteCd-=dt;barkCd-=dt;$('bite').classList.toggle('cd',biteCd>0);
 $('stamina').style.width=(me.sta*100)+'%';$('stambox').classList.toggle('low',me.sta<.25);
 for(const p of V.players){if(p.id===Net.myId)continue;const d=disp[p.id]||(disp[p.id]={x:p.x,y:p.y});const k=1-Math.pow(0.0004,dt);d.x+=(p.x-d.x)*k;d.y+=(p.y-d.y)*k;if(Math.hypot(p.x-d.x,p.y-d.y)>400){d.x=p.x;d.y=p.y}}
 for(const e of V.foes||[]){const d=disp['f'+e.id]||(disp['f'+e.id]={x:e.x,y:e.y});const k=1-Math.pow(0.0004,dt);d.x+=(e.x-d.x)*k;d.y+=(e.y-d.y)*k}
 if(V.timer&&['play','ready','push'].includes(V.phase)&&!Net.isHost)V.time=Math.max(0,V.time-dt);
 if(shake>0)shake-=dt;if(weakT>0)weakT-=dt;if(flash>0)flash-=dt;
 if(V.cleared)clearAnim=Math.min(1,clearAnim+dt/2.2);else clearAnim=0;
 for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=300*dt;q.l-=dt}parts=parts.filter(q=>q.l>0);
 for(const r of rings)r.t+=dt;rings=rings.filter(r=>r.t<.8);for(const r of biteFx)r.t+=dt;biteFx=biteFx.filter(r=>r.t<.25);
 draw(clock,Lw,env,pushing)}
let shake=0,clearAnim=0;
function windOn(clock){return (clock%7)<2.8}

// ============================================================
//  RENDER
// ============================================================
let obsCache={};
function obsSprite(Lw){const k=Lw.i;if(obsCache[k])return obsCache[k];const im=IMG.lv[Lw.i];if(!im.complete||!im.naturalWidth)return null;
 const o=Lw.obs,dy=LEVELS[Lw.i].crop?LEVELS[Lw.i].crop[0]:0;const sx=o.x0/SC,sy=o.y0/SC+dy,sw=(o.x1-o.x0)/SC,sh=(o.y1-o.y0)/SC;
 const c=document.createElement('canvas');c.width=sw*2;c.height=sh*2;const x=c.getContext('2d');x.drawImage(im,sx,sy,sw,sh,0,0,sw*2,sh*2);
 x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(c.width/2,c.height/2,Math.min(c.width,c.height)*.3,c.width/2,c.height/2,Math.max(c.width,c.height)*.62);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);
 return obsCache[k]=c}
function draw(clock,Lw,env,pushing){const cw=canvas.width,chh=canvas.height,d=Math.min(devicePixelRatio||1,2);
 const viewH=clamp(chh/d*1.6,900,1150);const sc=Lw.arena?Math.min(cw/Lw.W,chh/Lw.H):Math.max(chh/viewH,chh/Lw.H,cw/Lw.W);TS=d/sc;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const vw=cw/sc,vh=chh/sc;
 const tx=me.x-vw/2,ty=me.y-vh*.58;draw.cx=draw.cx==null?tx:draw.cx+(tx-draw.cx)*.15;draw.cy=draw.cy==null?ty:draw.cy+(ty-draw.cy)*.15;
 const cx=Lw.arena?(Lw.W-vw)/2:clamp(draw.cx,0,Math.max(0,Lw.W-vw)),cy=Lw.arena?(Lw.H-vh)/2:clamp(draw.cy,0,Math.max(0,Lw.H-vh));
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#10151c';ctx.fillRect(0,0,cw,chh);
 ctx.setTransform(sc,0,0,sc,-cx*sc,-cy*sc);
 if(Lw.arena){drawArenaBg(clock,Lw);if(V.boss)drawBoss(V.boss,clock)}else{
 const im=IMG.lv[Lw.i],L=LEVELS[Lw.i];
 if(im.complete&&im.naturalWidth){if(L.crop)ctx.drawImage(im,0,L.crop[0],1344,L.crop[1]-L.crop[0],0,0,Lw.W,Lw.H);else ctx.drawImage(im,0,0,Lw.W,Lw.H)}
 const o=Lw.obs,os=obsSprite(Lw);
 if(os){const gw=(o.x1-o.x0),gh=(o.y1-o.y0);
  if(clearAnim>0){const g=ctx.createRadialGradient(o.x0+gw/2,o.y0+gh*.6,10,o.x0+gw/2,o.y0+gh*.6,gw*.7);g.addColorStop(0,'rgba(255,236,180,.95)');g.addColorStop(.6,'rgba(255,210,140,.75)');g.addColorStop(1,'rgba(255,200,120,0)');ctx.fillStyle=g;ctx.globalAlpha=Math.min(1,clearAnim*2);ctx.beginPath();ctx.arc(o.x0+gw/2,o.y0+gh*.6,gw*.7,0,7);ctx.fill();ctx.globalAlpha=1;
   ctx.save();ctx.translate(o.x0+gw/2+clearAnim*gw*1.2,o.y0+gh/2+clearAnim*clearAnim*gh*1.4);ctx.rotate(clearAnim*1.4);ctx.globalAlpha=1-clearAnim;ctx.drawImage(os,-gw/2,-gh/2,gw,gh);ctx.restore();ctx.globalAlpha=1}
  else if(shake>0||(V.phase==='push'&&V.push>0)){const j=shake>0?5:V.push*8;ctx.drawImage(os,o.x0+(Math.random()-.5)*j,o.y0+(Math.random()-.5)*j*.4,gw,gh)}}
 for(const m of env.movers){ctx.fillStyle=m.elev?'#6b4a2a':'#8a6238';ctx.strokeStyle='#2a1d12';ctx.lineWidth=3;ctx.fillRect(m.x0,m.y,m.x1-m.x0,14);ctx.strokeRect(m.x0,m.y,m.x1-m.x0,14);
  if(m.elev){ctx.strokeStyle='rgba(60,45,30,.9)';ctx.beginPath();ctx.moveTo(m.x0+12,m.y);ctx.lineTo(m.x0+12,0);ctx.moveTo(m.x1-12,m.y);ctx.lineTo(m.x1-12,0);ctx.stroke()}
  else{ctx.fillStyle='#5a3c22';for(let x=m.x0+10;x<m.x1;x+=22)ctx.fillRect(x,m.y,4,14)}}
 const up=Lw.elev&&elevDisp<(Lw.elev.up+Lw.elev.down)/2;
 for(const l of Lw.levers){ctx.save();ctx.translate(l.x,l.y);ctx.fillStyle='#4a4a52';ctx.fillRect(-14,-8,28,8);ctx.strokeStyle='#c9a24a';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(up?-16:16,-38);ctx.stroke();ctx.fillStyle='#b8322a';ctx.beginPath();ctx.arc(up?-16:16,-38,7,0,7);ctx.fill();ctx.restore();tagAt('Lever',l.x,l.y+16,'#3a2a1d','#fbf3df',13)}
 if(V.icicles)for(const c of V.icicles){const sp=Lw.icicles[c.k];if(!sp)continue;const age=clock-c.t0;
  if(age<1.2){ctx.fillStyle=`rgba(0,0,0,${.25+.35*age/1.2})`;ctx.beginPath();ctx.ellipse(sp.x,sp.f,20+age*22,8,0,0,7);ctx.fill();drawIcicle(sp.x+(Math.random()-.5)*3,sp.c)}
  else if(age<1.6){const k=(age-1.2)/.4;drawIcicle(sp.x,sp.c+(sp.f-sp.c-40)*k*k)}
  else{ctx.fillStyle='rgba(220,240,255,.8)';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(sp.x+(i-2)*9,sp.f-4,4,0,7);ctx.fill()}}}
 const B=Lw.bowl,nb=Object.keys(V.bowl).length;
 ING.forEach((i,k)=>{const a=Math.PI+k*Math.PI/5,x=B.x+Math.cos(a)*120,y=B.y-40+Math.sin(a)*70;ctx.save();ctx.globalAlpha=V.bowl[i.id]?1:.35;ctx.fillStyle='#fbf3df';ctx.strokeStyle='#3a2a1d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,24,0,7);ctx.fill();ctx.stroke();ctx.translate(x-18,y-18);drawIng(ctx,i.id,36);ctx.restore()});
 if(['ready','cook','push','cleared'].includes(V.phase))for(let i=0;i<3;i++){const ph=(clock*.8+i/3)%1;ctx.strokeStyle=`rgba(255,255,255,${.7*(1-ph)})`;ctx.lineWidth=6;ctx.beginPath();const bx=B.x-40+i*40,by=B.y-40-ph*120;ctx.moveTo(bx,by+30);ctx.quadraticCurveTo(bx-14,by+15,bx,by);ctx.quadraticCurveTo(bx+14,by-15,bx,by-30);ctx.stroke()}
 tagAt(V.phase==='ready'?'YAL ready: everyone hold EAT (10s)':V.phase==='cook'?'Eating YAL…':['push','cleared'].includes(V.phase)?'YAL eaten!':'YAL bowl '+nb+'/6',B.x,B.y+70,nb===6?'#5f8f3e':'#fbf3df',nb===6?'#fff':'#3a2a1d',17);
 drawPuzzles(Lw,clock);}
 for(const e of V.foes||[])drawFoe(e,disp['f'+e.id]||e,clock);
 const aura=['push','cleared','cook'].includes(V.phase);
 const ents=V.players.map(p=>({p,pos:p.id===Net.myId?me:(disp[p.id]||p)})).sort((a,b)=>(a.p.id===Net.myId)-(b.p.id===Net.myId));
 for(const e of ents)drawPup(e.p,e.pos,clock,aura);
 if(Lw.arena)drawArenaFg(clock,Lw);
 if(me.charmT>0){ctx.fillStyle='#ff4a6a';ctx.font='700 30px Fredoka';ctx.textAlign='center';for(let i=0;i<3;i++)ctx.fillText('♥',me.x+Math.cos(clock*5+i*2.1)*40,me.y-130+Math.sin(clock*5+i*2.1)*10)}
 for(const r of rings){ctx.strokeStyle=`rgba(255,250,230,${1-r.t/.8})`;ctx.lineWidth=5;for(const k of[0,.18]){const rad=20+(r.t+k)*220;ctx.beginPath();ctx.arc(r.x,r.y,rad,-.9,.9);ctx.stroke();ctx.beginPath();ctx.arc(r.x,r.y,rad,Math.PI-.9,Math.PI+.9);ctx.stroke()}}
 for(const r of biteFx){ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(r.x,r.y,26+r.t*60,-.8,.8);ctx.stroke();ctx.beginPath();ctx.arc(r.x,r.y,26+r.t*60,Math.PI-.8,Math.PI+.8);ctx.stroke()}
 for(const q of parts){ctx.globalAlpha=Math.max(0,q.l);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,6,0,7);ctx.fill()}ctx.globalAlpha=1;
 if(!V.cleared&&!Lw.arena){const o=Lw.obs;const px=(o.x0+o.x1)/2,py=o.y0-30;
  if(V.phase==='play'||V.phase==='ready'){if(weakT>0)tagAt('[WEAK - NEED YAL POWER!]',px,py,'#b8322a','#fff',22);else tagAt(Lw.obsName,px,py,'#3a2a1d','#fbf3df',16)}
  else if(V.phase==='push'){tagAt('[PUSH TOGETHER!] '+V.pushN+'/'+V.pushTot+' pushing',px,py,'#e0a43a','#3a2a1d',22);
   ctx.fillStyle='rgba(0,0,0,.5)';rr(px-130,py+22,260,20,10);ctx.fill();ctx.fillStyle='#f0c050';rr(px-128,py+24,256*V.push,16,8);ctx.fill()}}
 ctx.setTransform(1,0,0,1,0,0);
 if(Lw.dark)drawDark(cx,cy,sc,Lw,clock);
 if(Lw.i===0||Lw.i===1||Lw.i===3)drawSnow(clock,cw,chh,d,env.wind?1:Lw.i===3?.4:0);
 if(Lw.thin){ctx.fillStyle='rgba(220,230,245,.12)';ctx.fillRect(0,0,cw,chh)}
 if(env.wind){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2*d;for(let i=0;i<26;i++){const y=((i*137)%chh),x=(cw-((clock*900*d+i*311)%(cw+400*d)));ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+120*d,y-6*d);ctx.stroke()}}
 drawBossBar(cw,d);
 if(flash>0){ctx.fillStyle=`rgba(184,50,42,${flash})`;ctx.fillRect(0,0,cw,chh)}
 if(V.phase==='play'){for(const it of V.items){if(it.holder||it.inBowl||!it.found||!cUnlocked(it))continue;pointer(it,cx,cy,sc,d,c2=>{drawIng(c2,it.id,28*d)})}
  const mine=V.players.find(p=>p.id===Net.myId);if(mine&&mine.inv.length)pointer(Lw.bowl,cx,cy,sc,d,c2=>{if(IMG.yal.complete)c2.drawImage(IMG.yal,-2*d,0,32*d,28*d)})}
 if(V.phase==='ready')pointer(Lw.bowl,cx,cy,sc,d,c2=>{if(IMG.yal.complete)c2.drawImage(IMG.yal,-2*d,0,32*d,28*d)});
 for(const p of V.players)if(p.down&&p.id!==Net.myId)pointer(disp[p.id]||p,cx,cy,sc,d,c2=>{c2.fillStyle='#4f8fc0';c2.font=`700 ${11*d}px Fredoka`;c2.fillText('HELP',-1*d,18*d)});
 if(V.phase==='push')pointer({x:Lw.wallX-60,y:Lw.obs.y1-40},cx,cy,sc,d,c2=>{c2.fillStyle='#b8322a';c2.font=`700 ${12*d}px Fredoka`;c2.fillText('PUSH',-2*d,18*d)});
 const mine=V.players.find(p=>p.id===Net.myId);
 if(mine&&mine.down){ctx.fillStyle='rgba(20,10,10,.35)';ctx.fillRect(0,0,cw,chh);ctx.font=`700 ${24*d}px Fredoka`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=5*d;const t=V.revive[Net.myId]?'Being revived… '+Math.max(0,REVIVE_T-V.revive[Net.myId].t).toFixed(1)+'s':'You are down. Wait for a teammate to REVIVE you';ctx.strokeText(t,cw/2,chh*.3);ctx.fillText(t,cw/2,chh*.3)}}
function near(x,y,r){return Math.hypot(me.x-x,me.y-30-y)<r}
function drawMound(x,y,prog,clock){ctx.save();ctx.translate(x,y+26);const k=1-prog/DIG_T*.7;ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(0,4,62*k+8,12,0,0,7);ctx.fill();
 const g=ctx.createLinearGradient(0,-40*k,0,4);g.addColorStop(0,'#fbfdff');g.addColorStop(1,'#c9d6e2');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-60*k-6,2);ctx.quadraticCurveTo(-34*k,-46*k,0,-44*k);ctx.quadraticCurveTo(38*k,-44*k,62*k+6,2);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(120,100,80,.35)';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(-30*k+i*15*k,-10*k-(i%2)*8*k,3,0,7);ctx.fill()}ctx.restore()}
function drawCrate(x,y,prog,n){const s=58,ox=prog*150;ctx.save();ctx.translate(x+ox,y+28-s*2);ctx.globalAlpha=1-prog*.5;ctx.fillStyle='#8a5e34';ctx.strokeStyle='#3a2414';ctx.lineWidth=4;ctx.fillRect(-s,0,s*2,s*2);ctx.strokeRect(-s,0,s*2,s*2);
 ctx.fillStyle='#6b4524';ctx.fillRect(-s,s*.9,s*2,s*.2);ctx.fillRect(-s*.1,0,s*.2,s*2);ctx.beginPath();ctx.moveTo(-s,0);ctx.lineTo(s,s*2);ctx.moveTo(s,0);ctx.lineTo(-s,s*2);ctx.stroke();ctx.restore()}
function drawCage(x,y,open){ctx.save();ctx.translate(x,y+28);ctx.strokeStyle='#4a4a52';ctx.lineWidth=5;ctx.fillStyle='rgba(60,60,70,.25)';
 const lift=open?-90:0;ctx.translate(0,lift);ctx.globalAlpha=open?.5:1;ctx.beginPath();ctx.arc(0,-60,52,Math.PI,0);ctx.lineTo(52,0);ctx.lineTo(-52,0);ctx.closePath();ctx.fill();for(let i=-40;i<=40;i+=16){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,-60-Math.sqrt(Math.max(0,52*52-i*i))+4);ctx.stroke()}
 ctx.beginPath();ctx.moveTo(-54,0);ctx.lineTo(54,0);ctx.stroke();ctx.restore()}
function drawPlate(q,on){ctx.save();ctx.translate(q.x,q.y);ctx.fillStyle=on?'#f0c050':'#8a8a92';ctx.strokeStyle='#2a2a30';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,-3,40,9,0,0,7);ctx.fill();ctx.stroke();
 if(on){const g=ctx.createRadialGradient(0,-6,4,0,-6,60);g.addColorStop(0,'rgba(255,220,120,.6)');g.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-6,60,0,7);ctx.fill()}ctx.restore()}
function drawItemIcon(it,clock,show){const b=Math.sin(clock*3+it.x)*5;
 if(!show){ctx.fillStyle=`rgba(255,250,225,${.25+.2*Math.sin(clock*5+it.x)})`;ctx.beginPath();ctx.arc(it.x,it.y+b,5,0,7);ctx.arc(it.x+14,it.y-10+b,3,0,7);ctx.fill();return}
 const g=ctx.createRadialGradient(it.x,it.y+b,8,it.x,it.y+b,44);g.addColorStop(0,'rgba(255,240,190,.75)');g.addColorStop(1,'rgba(255,240,190,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(it.x,it.y+b,44,0,7);ctx.fill();
 ctx.save();ctx.translate(it.x-24,it.y-24+b);drawIng(ctx,it.id,48);ctx.restore();
 if(near(it.x,it.y,160))tagAt(INGN[it.id],it.x,it.y-44+b,'#fbf3df','#3a2a1d',13)}
function drawPuzzles(Lw,clock){
 for(let k=0;k<(V.decoys||[]).length;k++){const d=V.decoys[k];if(d.dig<DIG_T){drawMound(d.x,d.y,d.dig,clock);if(near(d.x,d.y,130))tagAt(d.dig>0?'Digging…':'Something buried? Hold DIG',d.x,d.y-40,'#3a2a1d','#fbf3df',12)}}
 for(const it of V.items){if(it.inBowl||it.holder)continue;
  if(it.type==='cage'){const pl=(Lw.items[it.id]&&Lw.items[it.id].plates)||[];pl.forEach((q,k)=>{drawPlate(q,it.open||(it.plates&&it.plates[k]));if(near(q.x,q.y,140)&&!it.open)tagAt('Pressure plate',q.x,q.y+22,'#3a2a1d','#fbf3df',12)})}
  if(it.thief!=null){continue}
  const seen=it.found||near(it.x,it.y,260);
  if(it.type==='dig'&&it.dig<DIG_T){drawMound(it.x,it.y,it.dig,clock);if(near(it.x,it.y,130))tagAt(it.dig>0?'Digging…':'Something buried? Hold DIG',it.x,it.y-40,'#3a2a1d','#fbf3df',12);continue}
  if(it.type==='crate'&&it.crate<1){drawCrate(it.x,it.y,it.crate,it.pushN);if(near(it.x,it.y,170))tagAt(it.pushN>=2?'Pushing together…':'Heavy crate: needs 2 puppies pushing',it.x,it.y-150,'#3a2a1d','#fbf3df',12);continue}
  drawItemIcon(it,clock,seen);
  if(it.type==='cage'){drawCage(it.x,it.y,it.open);if(!it.open&&near(it.x,it.y,200))tagAt('Locked cage: stand on both pressure plates at once',it.x,it.y-150,'#3a2a1d','#fbf3df',12)}}
 // thief carries a sack
 for(const it of V.items){if(it.thief==null)continue;const f=(V.foes||[]).find(e=>e.id===it.thief);if(!f)continue;const pos=disp['f'+f.id]||f;ctx.save();ctx.translate(pos.x-16,pos.y-112);ctx.fillStyle='#c9a86a';ctx.strokeStyle='#5a4430';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(16,18,16,14,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#5a4430';ctx.font=`700 ${16}px Fredoka`;ctx.textAlign='center';ctx.fillText('?',16,24);ctx.restore();
  if(near(pos.x,pos.y-60,220))tagAt('The fox stole something! Bite it',pos.x,pos.y-140,'#b8322a','#fff',12)}}
function pointer(q,cx,cy,sc,d,icon){const cw=canvas.width,chh=canvas.height;const sx=(q.x-cx)*sc,sy=(q.y-cy)*sc;if(sx>0&&sy>0&&sx<cw&&sy<chh)return;
 const ax=clamp(sx,40*d,cw-40*d),ay=clamp(sy,110*d,chh-110*d),a=Math.atan2(sy-ay,sx-ax);
 ctx.save();ctx.translate(ax,ay);ctx.fillStyle='rgba(251,245,232,.92)';ctx.strokeStyle='#3a2a1d';ctx.lineWidth=2*d;ctx.beginPath();ctx.arc(0,0,21*d,0,7);ctx.fill();ctx.stroke();
 ctx.save();ctx.rotate(a);ctx.fillStyle='#b8322a';ctx.beginPath();ctx.moveTo(28*d,0);ctx.lineTo(19*d,-8*d);ctx.lineTo(19*d,8*d);ctx.fill();ctx.restore();
 ctx.save();ctx.translate(-14*d,-14*d);icon(ctx);ctx.restore();ctx.restore()}
let darkC=null,TS=1;
function drawDark(cx,cy,sc,Lw,clock){const cw=canvas.width,chh=canvas.height;if(!darkC)darkC=document.createElement('canvas');if(darkC.width!==cw||darkC.height!==chh){darkC.width=cw;darkC.height=chh}
 const x=darkC.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,cw,chh);x.fillStyle='rgba(4,6,12,.86)';x.fillRect(0,0,cw,chh);x.globalCompositeOperation='destination-out';
 const hole=(wx,wy,r)=>{const sx=(wx-cx)*sc,sy=(wy-cy)*sc,R=r*sc;const g=x.createRadialGradient(sx,sy,R*.25,sx,sy,R);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(sx,sy,R,0,7);x.fill()};
 for(const l of Lw.lights)hole(l.x,l.y,l.r*(1+Math.sin(clock*7+l.x)*.04));
 for(const p of V.players){const pos=p.id===Net.myId?me:(disp[p.id]||p);hole(pos.x,pos.y-40,p.char==='coenik'?380:220)}
 for(const it of V.items)if(!it.holder&&!it.inBowl&&it.found&&it.thief==null)hole(it.x,it.y,90)
 ctx.drawImage(darkC,0,0)}
function drawSnow(clock,cw,chh,d,wind){ctx.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<60;i++){const sp=40+(i*53)%70;let y=((i*97+clock*sp*d)%(chh+20))-10;let x=((i*211)-clock*(20+wind*500)*d)%(cw+40);if(x<0)x+=cw+40;ctx.beginPath();ctx.arc(x-20,y,(1+(i%3))*d,0,7);ctx.fill()}}
function drawIcicle(x,y){ctx.fillStyle='rgba(210,235,255,.95)';ctx.strokeStyle='#6c8aa8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-12,y);ctx.lineTo(x+12,y);ctx.lineTo(x,y+48);ctx.closePath();ctx.fill();ctx.stroke()}
function tagAt(text,x,y,bg,fg,size){size*=TS*.9;ctx.font=`600 ${size}px Fredoka,sans-serif`;const w=ctx.measureText(text).width+size,h=size*1.6;
 ctx.fillStyle=bg;ctx.strokeStyle='rgba(90,68,48,.8)';ctx.lineWidth=1.5*TS;rr(x-w/2,y-h/2,w,h,h*.3);ctx.fill();ctx.stroke();ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y+1)}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function bar(x,y,w,v,col){w*=TS*.9;const s=TS*.9;ctx.fillStyle='rgba(0,0,0,.5)';rr(x-w/2-2*s,y-2*s,w+4*s,9*s,4*s);ctx.fill();ctx.fillStyle=col;rr(x-w/2,y,Math.max(0,w*v),5*s,2.5*s);ctx.fill()}
// enemies: simple drawn side-view critters
function drawFoe(e,pos,t){const x=pos.x,y=pos.y;const dead=e.hp<=0;ctx.save();ctx.translate(x,y);if(dead){ctx.globalAlpha=.5;ctx.translate(0,-10)}if(e.dir<0)ctx.scale(-1,1);if(e.stag)ctx.translate((Math.random()-.5)*6,0);
 const b=Math.abs(Math.sin(t*12+e.id))*3;ctx.translate(0,-b);ctx.lineWidth=3;ctx.strokeStyle='#22180f';ctx.lineJoin='round';
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,b,34,7,0,0,7);ctx.fill();
 if(e.k==='rat'){ctx.fillStyle='#7a7068';ctx.beginPath();ctx.moveTo(-22,-12);ctx.quadraticCurveTo(-50,-4,-58,-22);ctx.stroke();ctx.beginPath();ctx.ellipse(-2,-14,24,13,0,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(16,-22);ctx.lineTo(36,-12);ctx.lineTo(16,-6);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#e4a0a0';ctx.beginPath();ctx.arc(12,-26,7,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#000';ctx.beginPath();ctx.arc(24,-16,2.5,0,7);ctx.fill();ctx.fillStyle='#e4a0a0';ctx.beginPath();ctx.arc(36,-12,3,0,7);ctx.fill()}
 else if(e.k==='cat'){ctx.fillStyle='#5f5a62';ctx.beginPath();ctx.moveTo(-26,-26);ctx.quadraticCurveTo(-48,-44,-38,-62);ctx.stroke();ctx.beginPath();ctx.ellipse(-4,-24,28,15,0,0,7);ctx.fill();ctx.stroke();for(const lx of[-18,-8,8,16]){ctx.beginPath();ctx.moveTo(lx,-12);ctx.lineTo(lx,0);ctx.stroke()}ctx.beginPath();ctx.arc(26,-38,14,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(16,-48);ctx.lineTo(18,-62);ctx.lineTo(26,-51);ctx.moveTo(28,-51);ctx.lineTo(36,-62);ctx.lineTo(38,-46);ctx.fill();ctx.stroke();ctx.fillStyle='#e8d84a';ctx.beginPath();ctx.arc(24,-40,3,0,7);ctx.arc(33,-40,3,0,7);ctx.fill()}
 else{ctx.fillStyle='#c4622a';ctx.beginPath();ctx.moveTo(-30,-28);ctx.quadraticCurveTo(-70,-30,-66,-8);ctx.quadraticCurveTo(-50,-14,-30,-20);ctx.fill();ctx.stroke();ctx.fillStyle='#f4ecdc';ctx.beginPath();ctx.arc(-64,-10,6,0,7);ctx.fill();ctx.fillStyle='#c4622a';ctx.beginPath();ctx.ellipse(-4,-28,30,15,0,0,7);ctx.fill();ctx.stroke();for(const lx of[-20,-10,10,18]){ctx.strokeStyle='#22180f';ctx.beginPath();ctx.moveTo(lx,-16);ctx.lineTo(lx,0);ctx.stroke()}
  ctx.beginPath();ctx.moveTo(18,-46);ctx.lineTo(48,-32);ctx.lineTo(20,-24);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#f4ecdc';ctx.beginPath();ctx.moveTo(26,-30);ctx.lineTo(48,-32);ctx.lineTo(22,-25);ctx.fill();ctx.fillStyle='#c4622a';ctx.beginPath();ctx.moveTo(18,-44);ctx.lineTo(20,-62);ctx.lineTo(30,-46);ctx.fill();ctx.stroke();ctx.fillStyle='#000';ctx.beginPath();ctx.arc(30,-38,2.6,0,7);ctx.arc(48,-32,3,0,7);ctx.fill()}
 if(e.bite&&!dead){ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(48,-24,16,-.9,.9);ctx.stroke()}
 ctx.restore();
 if(!dead){bar(x,y-(e.k==='rat'?50:e.k==='cat'?82:78),64,e.hp/e.max,'#e05a3a');ctx.font=`600 ${11*TS}px Fredoka,sans-serif`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.8)';ctx.lineWidth=3*TS;const n=FOE[e.k].name;const ty=y-(e.k==='rat'?56:e.k==='cat'?88:84);ctx.strokeText(n,x,ty);ctx.fillText(n,x,ty)}}
const PH={osenik:92,fatenik:92,coenik:104,c2enik:96,amenik:88};
function drawPup(p,pos,t,aura){if(!p.char)return;const set=IMG[p.char];const isMe=p.id===Net.myId;const anim=isMe?me.anim:p.anim,face=isMe?me.face:p.face;
 const down=p.down;const im=anim==='climb'?set.back:set.side;const H0=PH[p.char];
 const bob=anim==='walk'&&!down?Math.abs(Math.sin(t*14))*5:0;const w=im.naturalWidth?im.naturalWidth*H0/im.naturalHeight:H0;
 if(aura&&!down){const g=ctx.createRadialGradient(pos.x,pos.y-H0/2,10,pos.x,pos.y-H0/2,H0);g.addColorStop(0,'rgba(255,220,120,.55)');g.addColorStop(1,'rgba(255,200,80,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(pos.x,pos.y-H0/2,H0*(1+Math.sin(t*6)*.08),0,7);ctx.fill()}
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(pos.x,pos.y,w*.4,7,0,0,7);ctx.fill();
 ctx.save();ctx.translate(pos.x,pos.y-bob);if(anim!=='climb'&&face<0)ctx.scale(-1,1);
 if(down){ctx.rotate(Math.PI/2*.95);ctx.translate(-H0*.45,-w*.1);ctx.globalAlpha=.75;ctx.filter='grayscale(.7)'}
 else{if(isMe?me.stun>0:p.stun)ctx.rotate(Math.sin(t*20)*.08);const pp=isMe?(mainHeld&&mainMode().m==='push'):p.pushing;if(pp&&anim!=='climb')ctx.rotate(.14)}
 if(im.complete&&im.naturalWidth)ctx.drawImage(im,-w/2,-H0+4,w,H0);ctx.restore();ctx.filter='none';
 if(V.phase==='ready'&&!down){const cx=pos.x,cy=pos.y-H0-40*TS;const v=p.ate?1:(p.eat||0)/EAT_T;if(v>0){ctx.fillStyle='rgba(40,25,10,.6)';ctx.beginPath();ctx.arc(cx,cy,14*TS,0,7);ctx.fill();ctx.strokeStyle=p.ate?'#7cc05a':'#f0c050';ctx.lineWidth=4*TS;ctx.beginPath();ctx.arc(cx,cy,11*TS,-Math.PI/2,-Math.PI/2+Math.PI*2*v);ctx.stroke()}}
 if(down){const rv=V.revive[p.id];const cx=pos.x,cy=pos.y-H0-20;ctx.fillStyle='rgba(20,30,50,.75)';ctx.beginPath();ctx.arc(cx,cy,24,0,7);ctx.fill();
  if(rv){ctx.strokeStyle='#7fc0f0';ctx.lineWidth=6;ctx.beginPath();ctx.arc(cx,cy,20,-Math.PI/2,-Math.PI/2+Math.PI*2*rv.t/REVIVE_T);ctx.stroke()}
  ctx.fillStyle='#fff';ctx.font='700 13px Fredoka,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(rv?Math.ceil(REVIVE_T-rv.t)+'s':'SOS',cx,cy+1)}
 {const s=22*TS;p.inv.forEach((i,k)=>{const x=pos.x-(p.inv.length-1)*s/2+k*s,y=pos.y-H0-28*TS-bob;ctx.save();ctx.translate(x-s/2,y-s/2);drawIng(ctx,i,s);ctx.restore()})}
 tagAt(CH[p.char].name,pos.x,pos.y+10+9*TS,isMe?'#5f8f3e':'#fbf3df',isMe?'#fff':'#3a2a1d',14);
 if(!down)bar(pos.x,pos.y-H0-2-bob,54,p.hp/100,p.hp<35?'#e05a3a':'#7cc05a');
 ctx.font=`600 ${12*TS}px Fredoka,sans-serif`;ctx.fillStyle='#fffaf0';ctx.strokeStyle='rgba(30,20,12,.85)';ctx.lineWidth=3*TS;ctx.textAlign='center';ctx.textBaseline='alphabetic';const nm=isMe?'you':p.name;const ny=pos.y-H0-8*TS-bob;ctx.strokeText(nm,pos.x,ny);ctx.fillText(nm,pos.x,ny)}
function clamp(v,a,b){return v<a?a:v>b?b:v}

function fromHash(){const m=/^#room-([A-Z0-9]{3,6})(-tabs)?$/i.exec(location.hash);if(!m)return;const code=m[1].toUpperCase();
 if(m[2]){$('tabCode').value=code}else{$('startErr').textContent='Type your name and press Play to join the pack.';try{$('nick').focus()}catch(e){}}}
fromHash();addEventListener('hashchange',fromHash);
window.THE_ENIKS.debug={get state(){return S},get view(){return V},me,Net,addBot,hostStartGame,toLobby,prepLevel,hostSetupLevel,hostSetupArena,mainMode,setLevel(n){S.lv=n;hostSetupLevel()},snd(){return {bufs:[Snd._bufs.bark.length,Snd._bufs.angry.length],ac:AC&&AC.state,eat:Snd._eat,eatPlaying:!!Snd._eatSrc,lv:Snd._lv,mus:!!Snd._mt,amb:Snd._amb.length}}};
