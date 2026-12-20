// ============================================================
//  NETWORK LAYER  (isolated: the game only uses Net.*)
//  Transports: 'local' (solo+bots), 'tabs' (BroadcastChannel), 'online' (PeerJS / WebRTC)
//  Client -> host : Net.send(msg)          host receives via Net.onHost(fromId,msg)
//  Host -> clients: Net.broadcast(msg)     clients receive via Net.onClient(msg)
// ============================================================
const Net={kind:null,isHost:false,myId:null,code:null,onHost:null,onClient:null,onLeave:null,onFail:null,_t:null,
 send(m){if(this.isHost)this.onHost&&this.onHost(this.myId,m);else this._t&&this._t.toHost(m)},
 broadcast(m){if(!this.isHost)return;this.onClient&&this.onClient(m);this._t&&this._t.toAll(m)},
 close(){try{this._t&&this._t.close()}catch(e){}this._t=null;this.kind=null;this.isHost=false},
 peersCount(){return this._t&&this._t.count?this._t.count():0}};
const rid=()=>Math.random().toString(36).slice(2,10);
const makeCode=()=>Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');

function tLocal(){Net.kind='local';Net.isHost=true;Net.myId='h';Net._t={toHost(){},toAll(){},close(){}};return Promise.resolve()}

function tTabs(code,host){return new Promise((res,rej)=>{
 if(!('BroadcastChannel'in window))return rej('This browser has no BroadcastChannel.');
 const bc=new BroadcastChannel('theeniks-'+code);Net.kind='tabs';Net.code=code;Net.myId=host?'h':rid();Net.isHost=host;
 const seen={};let alive=true;
 bc.onmessage=e=>{const d=e.data;if(!alive||!d)return;
  if(Net.isHost){if(d.to==='host'){seen[d.from]=Date.now();if(d.msg.t==='bye'){delete seen[d.from];Net.onLeave&&Net.onLeave(d.from);return}Net.onHost&&Net.onHost(d.from,d.msg)}
   else if(d.probe&&d.probe!==Net.myId)bc.postMessage({hostHere:1,to:d.probe})}
  else{if(d.to==='all'||d.to===Net.myId){hostSeen=Date.now();if(d.msg)Net.onClient&&Net.onClient(d.msg);if(d.hostHere&&!ok){ok=true;clearTimeout(tm);res()}}}};
 let ok=false,hostSeen=Date.now(),tm;
 const watch=setInterval(()=>{if(!alive)return;if(Net.isHost){for(const id in seen)if(Date.now()-seen[id]>6000){delete seen[id];Net.onLeave&&Net.onLeave(id)}}
  else{if(ok&&Date.now()-hostSeen>6000){alive=false;Net.onFail&&Net.onFail('The host closed the room.')}else bc.postMessage({to:'host',from:Net.myId,msg:{t:'ping'}})}},1500);
 const bye=()=>{if(!Net.isHost)bc.postMessage({to:'host',from:Net.myId,msg:{t:'bye'}});else bc.postMessage({to:'all',msg:{t:'hostgone'}})};
 addEventListener('pagehide',bye);
 Net._t={toHost:m=>bc.postMessage({to:'host',from:Net.myId,msg:m}),toAll:m=>bc.postMessage({to:'all',msg:m}),
  close(){bye();alive=false;clearInterval(watch);removeEventListener('pagehide',bye);bc.close()},count:()=>Object.keys(seen).length};
 if(host)res();else{bc.postMessage({probe:Net.myId});tm=setTimeout(()=>{alive=false;clearInterval(watch);bc.close();rej('No room with that code is open in this browser.')},1500)}
})}

let peerLib=null;
// PeerJS is bundled into the page (window.Peer), so no outside script host is needed.
function loadPeer(){if(window.Peer)return Promise.resolve();if(peerLib)return peerLib;
 peerLib=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';s.onload=()=>window.Peer?res():rej();s.onerror=()=>{peerLib=null;rej()};document.head.appendChild(s)});return peerLib}
// STUN finds a direct path; TURN relays traffic when phones on mobile data / strict Wi-Fi can't connect directly.
const ICE={iceServers:[
 {urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']},
 {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp','turns:openrelay.metered.ca:443'],username:'openrelayproject',credential:'openrelayproject'}
].concat(window.EXTRA_ICE||[]),sdpSemantics:'unified-plan'};
const PEEROPT=Object.assign({debug:1,config:ICE,pingInterval:4000},window.PEER_SERVER||{});
const netLog=[];function nlog(m){netLog.push(new Date().toISOString().slice(11,19)+' '+m);if(netLog.length>30)netLog.shift();try{const el=document.getElementById('netLog');if(el)el.textContent=netLog.join('\n')}catch(e){}try{console.log('[net]',m)}catch(e){}}
Net.log=netLog;
function tOnline(code,host,opt){opt=opt||{};return loadPeer().catch(()=>{throw 'The online room code could not load. Check your internet and reload the page.'}).then(()=>new Promise((res,rej)=>{
 Net.kind='online';Net.code=code;Net.isHost=host;let done=false,closed=false;const conns={};const hid='theeniks-'+code.toLowerCase();
 let peer=null;
 const fail=m=>{nlog('fail: '+m);if(!done){done=true;closed=true;try{peer&&peer.destroy()}catch(e){}rej(m)}else Net.onFail&&Net.onFail(m)};
 if(host){
  // Host keeps the room alive: reconnect to the server after a drop, and re-create the room after iPhone suspends the page.
  let tries=0,rt=null,rehost=false;
  const mk=()=>{if(closed)return;nlog('host: open room '+hid);const p=new Peer(hid,PEEROPT);peer=p;Net.peer=p;
   p.on('open',()=>{tries=0;nlog('host: room open');Net.roomUp=true;if(!done){done=true;Net.myId='h';res()}});
   p.on('connection',c=>{nlog('host: friend connecting '+c.peer);
    c.on('open',()=>{nlog('host: friend in '+c.peer);conns[c.peer]=c;seen[c.peer]=Date.now();c._gone=gone});c.on('data',d=>{seen[c.peer]=Date.now();if(d&&d.t==='ping')return;Net.onHost&&Net.onHost(c.peer,d)});
    const gone=()=>{if(conns[c.peer]===c){delete conns[c.peer];delete seen[c.peer];try{c.close()}catch(e){}nlog('host: friend left '+c.peer);Net.onLeave&&Net.onLeave(c.peer)}};c.on('close',gone);c.on('error',gone)});
   p.on('disconnected',()=>{Net.roomUp=false;nlog('host: server link dropped');if(!closed&&!p.destroyed)setTimeout(()=>{try{if(!p.destroyed&&p.disconnected)p.reconnect()}catch(e){}},800)});
   p.on('close',()=>{Net.roomUp=false});
   p.on('error',e=>{const t=e&&e.type;nlog('host error: '+t);
    if(t==='peer-unavailable')return; // a voice call to someone who left
    if(t==='unavailable-id'){ // our own old room is still registered on the server (page woke up); wait and retake it
     if(!done&&tries===0&&!rehost){fail(opt.shared?'INUSE':'That room code is already in use. Try again.');return}
     try{p.destroy()}catch(x){}retry();return}
    if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed'||t==='disconnected'){if(!done&&tries>3){fail('Could not reach the online room server. Check your internet.');return}try{p.destroy()}catch(x){}retry();return}
    if(t==='browser-incompatible'){fail('This browser cannot do online play. Try Safari or Chrome.');return}})};
  const retry=()=>{if(closed)return;clearTimeout(rt);tries++;rehost=true;rt=setTimeout(mk,Math.min(8000,1000*tries))};
  const wake=()=>{if(document.visibilityState!=='visible'||closed||!peer)return;
   if(peer.destroyed){retry()}else if(peer.disconnected){try{peer.reconnect()}catch(e){}}};
  document.addEventListener('visibilitychange',wake);addEventListener('pageshow',wake);addEventListener('online',wake);
  const seen={};const ka=setInterval(()=>{const now=Date.now();for(const k in conns){try{conns[k].open&&conns[k].send({t:'ka'})}catch(e){}if(now-(seen[k]||now)>12000){nlog('host: friend timed out '+k);conns[k]._gone&&conns[k]._gone()}}},2000);
  mk();
  Net._t={toHost(){},toAll(m){for(const k in conns)try{conns[k].open&&conns[k].send(m)}catch(e){}},
   close(){closed=true;clearTimeout(rt);clearInterval(ka);document.removeEventListener('visibilitychange',wake);removeEventListener('pageshow',wake);removeEventListener('online',wake);try{peer&&peer.destroy()}catch(e){}},
   count:()=>Object.keys(conns).length};
 }else{
  // Friend: retry a few times (the host's phone may be busy in another app for a moment).
  let attempt=0,tm=null,lastRx=0;const MAX=opt.max||4;
  peer=new Peer(PEEROPT);Net.peer=peer;
  const status=m=>{const el=document.getElementById('startErr');if(el&&!done)el.textContent=m};
  const tryConn=()=>{if(done)return;attempt++;nlog('join: try '+attempt+' -> '+hid);
   if(!opt.shared)status(attempt===1?'Joining room '+code+'…':'Still trying to reach room '+code+' ('+attempt+'/'+MAX+')… Ask the host to keep the game open on screen.');
   const c=peer.connect(hid,{reliable:true});let opened=false;
   clearTimeout(tm);tm=setTimeout(()=>{if(opened||done)return;nlog('join: timeout');try{c.close()}catch(e){}
    if(attempt<MAX)tryConn();else if(opt.shared)fail('BUSY');else fail('The room '+code+' did not answer. The host must keep THE ENIK\'S open on screen (not in another app). If it still fails, one of you may be on a network that blocks games: try switching Wi-Fi / mobile data.')},attempt===1?9000:12000);
   c.on('open',()=>{opened=true;clearTimeout(tm);if(done)return;done=true;nlog('join: connected');lastRx=Date.now();
    const hb=setInterval(()=>{if(closed){clearInterval(hb);return}try{c.send({t:'ping'})}catch(e){}if(Date.now()-lastRx>10000){clearInterval(hb);nlog('join: host silent');if(!closed){closed=true;try{peer.destroy()}catch(e){}Net.onFail&&Net.onFail('Lost connection to the host.')}}},2000);
    Net._t={toHost(m){try{c.send(m)}catch(e){}},toAll(){},close(){closed=true;clearInterval(hb);try{peer.destroy()}catch(e){}}};res()});
   c.on('data',d=>{lastRx=Date.now();if(d&&d.t==='ka')return;Net.onClient&&Net.onClient(d)});
   c.on('close',()=>{if(done&&opened&&!closed){closed=true;try{peer.destroy()}catch(e){}Net.onFail&&Net.onFail('Lost connection to the host.')}});
   c.on('error',e=>nlog('join conn error '+(e&&e.type)))};
  peer.on('open',id=>{Net.myId=id;nlog('join: my id '+id);tryConn()});
  peer.on('disconnected',()=>{nlog('join: server link dropped');if(!peer.destroyed)setTimeout(()=>{try{if(!peer.destroyed&&peer.disconnected)peer.reconnect()}catch(e){}},800)});
  peer.on('error',e=>{const t=e&&e.type;nlog('join error: '+t);
   if(t==='peer-unavailable'){if(done)return;clearTimeout(tm);
    if(opt.shared){fail('NOROOM');return}
    if(attempt<MAX){status('Room '+code+' is not open right now. Retrying ('+attempt+'/'+MAX+')… The host must keep the game open on screen.');setTimeout(tryConn,2500)}
    else fail('No open room with code '+code+'. Check the code, and ask the host to keep THE ENIK\'S open on screen (iPhone pauses it in the background).');return}
   if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed'){if(!done)fail('Could not reach the online room server. Check your internet and try again.');return}
   if(t==='browser-incompatible'){fail('This browser cannot do online play. Try Safari or Chrome.');return}
   if(!done)fail('Connection problem ('+(t||'unknown')+').')});
 }
}))}
