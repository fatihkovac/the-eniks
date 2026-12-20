// ============================================================
//  NETWORK LAYER  (isolated: the game only uses Net.*)
//  Transports: 'local' (solo+bots), 'tabs' (BroadcastChannel), 'online' (PeerJS / WebRTC)
//  Client -> host : Net.send(msg)          host receives via Net.onHost(fromId,msg)
//  Host -> clients: Net.broadcast(msg)     clients receive via Net.onClient(msg)
// ============================================================
const Net={kind:null,isHost:false,myId:null,code:null,onHost:null,onClient:null,onLeave:null,onFail:null,_t:null,
 send(m){if(this.isHost)this.onHost&&this.onHost(this.myId,m);else this._t&&this._t.toHost(m)},
 broadcast(m){if(!this.isHost)return;this.onClient&&this.onClient(m);this._t&&this._t.toAll(m)},
 close(){try{this._t&&this._t.close()}catch(e){}this._t=null;this.kind=null},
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
function loadPeer(){if(window.Peer)return Promise.resolve();if(peerLib)return peerLib;
 peerLib=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';s.onload=()=>window.Peer?res():rej();s.onerror=()=>{peerLib=null;rej()};document.head.appendChild(s)});return peerLib}
function tOnline(code,host){return loadPeer().catch(()=>{throw 'Online rooms could not load here. Open the game from its public link, or use Solo / Test in tabs.'}).then(()=>new Promise((res,rej)=>{
 Net.kind='online';Net.code=code;Net.isHost=host;let done=false;const conns={};
 const fail=m=>{if(!done){done=true;try{peer.destroy()}catch(e){}rej(m)}else Net.onFail&&Net.onFail(m)};
 const peer=host?new Peer('theeniks-'+code.toLowerCase()):new Peer();Net.peer=peer;
 peer.on('error',e=>{const t=e&&e.type;
  if(t==='unavailable-id')fail('That room code is already in use. Try again.');
  else if(t==='peer-unavailable')fail('No room with that code. Check the code with your friend.');
  else if(t==='network'||t==='server-error'||t==='socket-error'||t==='browser-incompatible')fail('Could not reach the online room server. Check your connection.');
  else if(!done)fail('Connection problem ('+(t||'unknown')+').')});
 peer.on('open',id=>{
  if(host){Net.myId='h';done=true;
   peer.on('connection',c=>{c.on('open',()=>{conns[c.peer]=c});c.on('data',d=>Net.onHost&&Net.onHost(c.peer,d));
    const gone=()=>{if(conns[c.peer]){delete conns[c.peer];Net.onLeave&&Net.onLeave(c.peer)}};c.on('close',gone);c.on('error',gone)});
   peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
   Net._t={toHost(){},toAll(m){for(const k in conns)try{conns[k].send(m)}catch(e){}},close(){try{peer.destroy()}catch(e){}},count:()=>Object.keys(conns).length};res()}
  else{Net.myId=id;const c=peer.connect('theeniks-'+code.toLowerCase(),{reliable:true});
   const tm=setTimeout(()=>fail('The room did not answer. Check the code.'),12000);
   c.on('open',()=>{clearTimeout(tm);done=true;Net._t={toHost(m){try{c.send(m)}catch(e){}},toAll(){},close(){try{peer.destroy()}catch(e){}}};res()});
   c.on('data',d=>Net.onClient&&Net.onClient(d));
   c.on('close',()=>{if(done)Net.onFail&&Net.onFail('Lost connection to the host.')})}});
}))}

