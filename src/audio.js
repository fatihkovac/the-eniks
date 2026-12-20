// ============================================================
//  SOUND: synthesized sound effects, ambience and music (WebAudio)
//  plus KOVAC's YAL eating recording while EAT is held
// ============================================================
const SET={music:true,sound:true,voice:true};try{Object.assign(SET,JSON.parse(localStorage.getItem('enik_snd')||'{}'))}catch(e){}
function saveSet(){try{localStorage.setItem('enik_snd',JSON.stringify(SET))}catch(e){}}
let AC=null,mGain,sGain,muGain,amGain,NB=null;
function ac(){
 if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}
  mGain=AC.createGain();mGain.gain.value=.9;
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;mGain.connect(comp);comp.connect(AC.destination);
  sGain=AC.createGain();muGain=AC.createGain();amGain=AC.createGain();sGain.connect(mGain);muGain.connect(mGain);amGain.connect(mGain);
  sGain.gain.value=SET.sound?1:0;amGain.gain.value=SET.sound?1:0;muGain.gain.value=SET.music?1:0;
  NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  if(A.eatSound){try{const bin=atob(A.eatSound.split(',')[1]);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
   AC.decodeAudioData(u.buffer,b=>{Snd._eatBuf=b},()=>{})}catch(e){}}
  Snd._load();Snd._apply()}
 if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}
function env(g,t,a,peak,dur){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+dur)}
function tone(f,dur,o={}){if(!AC)return;const t=AC.currentTime+(o.at||0);const os=AC.createOscillator(),g=AC.createGain();os.type=o.type||'sine';
 os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+(o.slide||dur));
 env(g,t,o.a||.008,(o.v||.3),dur);let n=os;if(o.lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;os.connect(fl);n=fl}
 n.connect(g);g.connect(o.out||sGain);os.start(t);os.stop(t+dur+.05)}
function noise(dur,o={}){if(!AC)return;const t=AC.currentTime+(o.at||0);const s=AC.createBufferSource();s.buffer=NB;s.loop=true;
 const fl=AC.createBiquadFilter();fl.type=o.ft||'bandpass';fl.frequency.setValueAtTime(o.f||1000,t);if(o.to)fl.frequency.exponentialRampToValueAtTime(o.to,t+dur);fl.Q.value=o.q||1;
 const g=AC.createGain();env(g,t,o.a||.005,o.v||.3,dur);s.connect(fl);fl.connect(g);g.connect(o.out||sGain);s.start(t,Math.random());s.stop(t+dur+.05)}
const FX={
 collect(v){tone(880,.12,{type:'triangle',v:.25*v});tone(1320,.22,{type:'triangle',v:.22*v,at:.07});tone(1760,.3,{v:.12*v,at:.14})},
 deposit(v){tone(320,.18,{to:140,v:.35*v});tone(620,.5,{type:'triangle',v:.16*v,at:.08});noise(.12,{f:600,v:.12*v})},
 full(v){[523,659,784,1047].forEach((f,i)=>tone(f,.45,{type:'triangle',v:.2*v,at:i*.11}))},
 gulp(v){tone(240,.14,{to:110,v:.4*v});tone(220,.14,{to:100,v:.35*v,at:.18});tone(784,.4,{type:'triangle',v:.12*v,at:.36})},
 found(v){tone(523,.16,{type:'triangle',v:.2*v});tone(784,.18,{type:'triangle',v:.2*v,at:.08});tone(1047,.35,{type:'triangle',v:.2*v,at:.16})},
 thud(v){noise(.18,{ft:'lowpass',f:300,v:.4*v});tone(110,.2,{to:50,v:.35*v})},
 crate(v){noise(.6,{f:320,to:180,q:3,v:.35*v,a:.05});tone(90,.3,{to:45,v:.4*v,at:.55});noise(.2,{ft:'lowpass',f:260,v:.35*v,at:.55})},
 cage(v){noise(.04,{ft:'highpass',f:3000,v:.4*v});noise(.04,{ft:'highpass',f:2500,v:.35*v,at:.09});tone(1900,.25,{type:'square',v:.05*v,at:.1,lp:4000});FX.found(v*.7)},
 plate(v){noise(.05,{ft:'highpass',f:1800,v:.3*v});tone(260,.12,{type:'square',v:.06*v,lp:900})},
 power(v){tone(180,.9,{type:'sawtooth',to:720,slide:.8,v:.12*v,lp:2400});[523,659,784].forEach(f=>tone(f,1.2,{type:'triangle',v:.12*v,at:.7}));noise(.8,{ft:'highpass',f:4000,v:.06*v,at:.7})},
 lever(v){noise(.05,{ft:'highpass',f:2000,v:.3*v});tone(150,.25,{type:'square',to:70,v:.12*v,lp:800,at:.04})},
 cleared(v){noise(1.4,{ft:'lowpass',f:180,v:.5*v,a:.2});[392,523,659,784,1047].forEach((f,i)=>tone(f,.6,{type:'triangle',v:.18*v,at:.5+i*.12}))},
 bite(v){noise(.06,{ft:'highpass',f:2500,v:.35*v});tone(500,.06,{type:'square',to:200,v:.06*v,lp:2000})},
 bitehit(v){FX.bite(v);noise(.12,{ft:'lowpass',f:500,v:.4*v,at:.02});tone(160,.12,{to:70,v:.3*v,at:.02})},
 ko(v){tone(700,.5,{type:'triangle',to:180,v:.22*v});noise(.3,{f:900,to:300,v:.1*v})},
 yelp(v){tone(1300,.18,{to:700,v:.25*v,type:'triangle'});tone(1100,.14,{to:650,v:.18*v,type:'triangle',at:.16})},
 down(v){tone(560,.9,{type:'triangle',to:150,slide:.85,v:.22*v});tone(280,.9,{to:75,slide:.85,v:.15*v})},
 revive(v){[392,523,659,784,1047].forEach((f,i)=>tone(f,.35,{type:'triangle',v:.18*v,at:i*.07}))},
 jump(v){tone(260,.14,{to:520,slide:.12,v:.1*v,type:'triangle'})},
 throw(v){noise(.18,{f:900,to:2400,q:2,v:.18*v,a:.03})},
 gun(v){noise(.09,{ft:'highpass',f:900,v:.55*v});tone(160,.12,{to:60,type:'square',v:.15*v,lp:1200});noise(.25,{ft:'lowpass',f:700,v:.12*v,at:.03})},
 boom(v){noise(1.1,{ft:'lowpass',f:500,to:90,v:.7*v,a:.01});tone(70,.8,{to:30,v:.5*v})},
 kiss(v){tone(900,.12,{to:1600,v:.15*v,type:'triangle'});noise(.05,{ft:'highpass',f:3000,v:.2*v,at:.1})},
 splat(v){noise(.22,{ft:'lowpass',f:900,to:200,v:.4*v});tone(200,.12,{to:90,v:.2*v})},
 stomp(v){noise(.4,{ft:'lowpass',f:220,v:.6*v});tone(80,.35,{to:40,v:.5*v})},
 lunge(v){noise(.35,{f:500,to:1800,q:1.5,v:.25*v,a:.05});tone(400,.3,{to:900,type:'triangle',v:.1*v})},
 btele(v){tone(140,.5,{type:'sawtooth',to:110,v:.1*v,lp:700,a:.08})},
 slip(v){tone(500,.35,{to:1400,type:'triangle',v:.18*v});noise(.3,{f:2000,v:.1*v})},
 hurtfoe(v){tone(420,.12,{to:300,type:'square',v:.05*v,lp:1500})}
};
// ---- ambience per level and gentle generative music
const MUS=[
 {bpm:84, root:50,chords:[[0,4,7],[5,9,12],[-3,0,4],[7,11,14]],wave:'triangle'},   // shelter: warm D major
 {bpm:76, root:45,chords:[[0,3,7],[-4,0,3],[-2,2,5],[0,3,7]],wave:'triangle'},     // mill: A minor folk
 {bpm:64, root:40,chords:[[0,3,7],[1,5,8],[0,3,7],[-2,1,5]],wave:'sine'},         // cave: dark E minor
 {bpm:92, root:43,chords:[[0,4,7],[-2,2,5],[5,9,12],[0,4,7]],wave:'triangle'},     // windy peaks: G
 {bpm:70, root:48,chords:[[0,4,7,11],[5,9,12,16],[-3,0,4,7],[2,5,9,12]],wave:'sine'}, // summit: airy C maj7
 {bpm:96, root:48,chords:[[0,4,7],[-3,0,4],[5,9,12],[7,11,14]],wave:'triangle'},   // lobby
 {bpm:128,root:45,chords:[[0,3,7],[-4,0,3],[-2,2,5],[-5,-1,2]],wave:'sawtooth'}];   // boss
const hz=n=>440*Math.pow(2,(n-69)/12);
const Snd={_lv:null,_ph:null,_amb:[],_mt:null,_next:0,_step:0,_eat:false,_dig:null,_dripT:null,
 _apply(){if(!AC)return;const t=AC.currentTime;sGain.gain.setTargetAtTime(SET.sound?1:0,t,.05);amGain.gain.setTargetAtTime(SET.sound?1:0,t,.2);muGain.gain.setTargetAtTime(SET.music?1:0,t,.2);
  if(!SET.sound)this._eatStop()},
 fx(n,v=1){if(!ac()||!SET.sound)return;try{FX[n]&&FX[n](v)}catch(e){}},
 _bufs:{bark:[],angry:[]},
 _load(){for(const k in A){const m=/^sfx_(bark|angry)\d+$/.exec(k);if(!m)continue;
  Promise.resolve().then(()=>{const bin=atob(A[k].split(',')[1]);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer}).then(b=>new Promise((res,rej)=>AC.decodeAudioData(b,res,rej))).then(buf=>this._bufs[m[1]].push(buf)).catch(()=>{})}},
 _rate(ch){return ({amenik:.84,c2enik:.92,coenik:1.02,osenik:1.08,fatenik:1.14})[ch]||1},
 _play(kind,v,ch){const L=this._bufs[kind];if(!L.length)return false;let i=Math.random()*L.length|0;if(L.length>1&&i===this['_last'+kind])i=(i+1)%L.length;this['_last'+kind]=i;
  const s=AC.createBufferSource();s.buffer=L[i];s.playbackRate.value=this._rate(ch)*(.96+Math.random()*.08);const g=AC.createGain();g.gain.value=v;s.connect(g);g.connect(sGain);s.start();return true},
 woof(v=1,ch){if(!ac()||!SET.sound)return;if(this._play('bark',.9*v,ch))return;this._synthWoof(v)},
 angry(v=1,ch,hit){if(!ac()||!SET.sound)return;if(!this._play('angry',1*v,ch))FX.bite(v);if(hit){noise(.12,{ft:'lowpass',f:500,v:.35*v,at:.03});tone(150,.12,{to:70,v:.25*v,at:.03})}},
 _synthWoof(v=1){const t=AC.currentTime;

  for(const [d,f] of [[0,1],[.2,.9]]){const os=AC.createOscillator(),fl=AC.createBiquadFilter(),g=AC.createGain();os.type='sawtooth';
   os.frequency.setValueAtTime(330*f,t+d);os.frequency.exponentialRampToValueAtTime(520*f,t+d+.03);os.frequency.exponentialRampToValueAtTime(190*f,t+d+.14);
   fl.type='bandpass';fl.frequency.value=850;fl.Q.value=1.4;env(g,t+d,.01,.5*v,.16);os.connect(fl);fl.connect(g);g.connect(sGain);os.start(t+d);os.stop(t+d+.2);
   noise(.08,{f:1400,v:.12*v,at:d})}},
 // KOVAC's YAL eating sound: plays ONLY while this player holds EAT at the bowl (WebAudio, never primed or autoplayed)
 eating(on){on=!!on;if(on===this._eat)return;this._eat=on;if(!on){this._eatStop();return}
  if(!AC||!SET.sound||!this._eatBuf)return;const off=(this._eatOff&&performance.now()-this._eatT<3000)?this._eatPos||0:0;
  const s=AC.createBufferSource();s.buffer=this._eatBuf;s.loop=true;const g=AC.createGain();g.gain.value=.9;s.connect(g);g.connect(mGain);s.start(0,off%this._eatBuf.duration);
  this._eatSrc=s;this._eatStart=AC.currentTime-off;this._eatOff=0},
 _eatStop(){if(this._eatSrc){try{this._eatSrc.stop()}catch(e){}this._eatPos=AC.currentTime-this._eatStart;this._eatT=performance.now();this._eatOff=1;this._eatSrc=null}},
 dig(on){if(!AC){return}if(on&&!this._dig&&SET.sound){const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const fl=AC.createBiquadFilter();fl.type='bandpass';fl.frequency.value=1800;fl.Q.value=.8;
   const g=AC.createGain();g.gain.value=0;const lfo=AC.createOscillator(),lg=AC.createGain();lfo.type='square';lfo.frequency.value=6.5;lg.gain.value=.12;lfo.connect(lg);lg.connect(g.gain);
   s.connect(fl);fl.connect(g);g.connect(sGain);s.start();lfo.start();this._dig={s,lfo}}
  else if(!on&&this._dig){try{this._dig.s.stop();this._dig.lfo.stop()}catch(e){}this._dig=null}},
 level(lv,ph){if(lv===this._lv&&(ph==='ready'||ph==='push')===(this._ph==='ready'||this._ph==='push'))return;const changed=lv!==this._lv;this._lv=lv;this._ph=ph;if(!AC)return;
  if(changed){this._stopAmb();if(lv>=0)this._startAmb(lv%10)}this._music(lv<0?5:lv>=10?6:lv)},
 _resume(){if(this._lv!==null){const lv=this._lv;this._lv=null;this.level(lv,this._ph)}},
 _stopAmb(){for(const n of this._amb){try{n.stop?n.stop():0;n.g&&n.g.gain.setTargetAtTime(0,AC.currentTime,.4)}catch(e){}}this._amb=[];clearInterval(this._dripT);this._dripT=null},
 _wind(base,amt,rate,vol,q){const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const fl=AC.createBiquadFilter();fl.type='bandpass';fl.frequency.value=base;fl.Q.value=q||.7;
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=rate;lg.gain.value=amt;lfo.connect(lg);lg.connect(fl.frequency);
  const g=AC.createGain();g.gain.value=0;g.gain.setTargetAtTime(vol,AC.currentTime,1.5);
  const l2=AC.createOscillator(),l2g=AC.createGain();l2.frequency.value=rate*.37;l2g.gain.value=vol*.6;l2.connect(l2g);l2g.connect(g.gain);
  s.connect(fl);fl.connect(g);g.connect(amGain);s.start();lfo.start();l2.start();s.g=g;this._amb.push(s,lfo,l2)},
 _startAmb(lv){
  if(lv===0){this._wind(500,250,.13,.09);this._wind(1400,500,.21,.025,2)}
  if(lv===1){this._wind(420,200,.1,.07);this._dripT=setInterval(()=>{if(Math.random()<.35)noise(.5,{f:220+Math.random()*120,q:9,v:.05,a:.15})},2200)} // creaky mill
  if(lv===2){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=55;g.gain.value=0;g.gain.setTargetAtTime(.05,AC.currentTime,2);o.connect(g);g.connect(amGain);o.start();o.g=g;this._amb.push(o);
   this._wind(300,120,.07,.04);this._dripT=setInterval(()=>{if(Math.random()<.6){const f=1200+Math.random()*1300;tone(f,.25,{to:f*1.5,slide:.05,v:.06,out:amGain,at:Math.random()*.4})}},900)}
  if(lv===3){this._wind(650,450,.25,.13);this._wind(1800,800,.33,.04,2.5)}
  if(lv===4){this._wind(900,300,.08,.05);this._dripT=setInterval(()=>{if(Math.random()<.4)tone(2093*[1,1.5,1.335][Math.random()*3|0],1.6,{v:.025,out:amGain,a:.3})},1800)}},
 _music(i){this._song=MUS[i];if(this._mt)return;this._next=AC.currentTime+.2;this._step=0;
  this._mt=setInterval(()=>{if(!AC||AC.state!=='running')return;const M=this._song;const e8=60/M.bpm/2;const bright=this._ph==='ready'||this._ph==='push';
   while(this._next<AC.currentTime+.4){const st=this._step,t=this._next-AC.currentTime;const bar=(st>>3)%4,ch=M.chords[bar],r=M.root+(bright?2:0);
    if(st%8===0){tone(hz(r-12+ch[0]),e8*7,{type:'sine',v:.11,at:t,a:.02,out:muGain});for(const n of ch)tone(hz(r+12+n),e8*8,{type:M.wave,v:.028,at:t,a:.4,out:muGain,lp:1800})}
    if(st%8===4)tone(hz(r-12+ch[(ch.length>3?2:2)]),e8*3,{type:'sine',v:.07,at:t,out:muGain});
    if(Math.random()<(st%2?.25:.55)){const pool=ch.concat(ch.map(n=>n+12),[ch[0]+2,ch[0]+9]);const n=pool[Math.random()*pool.length|0];tone(hz(r+24+n),e8*(Math.random()<.3?2.5:1.2),{type:'triangle',v:.045,at:t,out:muGain,lp:3000})}
    if(bright&&st%2===0)noise(.05,{ft:'highpass',f:7000,v:.025,at:t,out:muGain});
    this._next+=e8;this._step++}},120)},
 stopAll(){this._eat=false;this._eatStop();this.dig(false);this._lv=null;if(AC)this._stopAmb();clearInterval(this._mt);this._mt=null}
};

// ============================================================
//  VOICE CHAT (online rooms only): PeerJS audio calls, mic mute/unmute
// ============================================================
const Voice={stream:null,micOn:false,calls:{},auds:{},hooked:null,
 pid(id){return id==='h'?'theeniks-'+String(Net.code||'').toLowerCase():id},
 ok(){return Net.kind==='online'&&Net.peer&&!Net.peer.destroyed},
 hook(){if(!this.ok()||this.hooked===Net.peer)return;this.hooked=Net.peer;
  Net.peer.on('call',c=>{const ex=this.calls[c.peer];if(ex&&ex.out&&ex.mine&&Net.peer.id<c.peer){try{c.close()}catch(e){}return}
   if(ex)try{ex.close()}catch(e){}try{c.answer(this.stream||undefined)}catch(e){return}this._watch(c,false)})},
 _watch(c,out){c.out=out;c.mine=!!this.stream;this.calls[c.peer]=c;
  c.on('stream',st=>{let a=this.auds[c.peer];if(!a){a=new Audio();a.autoplay=true;a.playsInline=true;this.auds[c.peer]=a}a.srcObject=st;a.muted=!SET.voice;a.play().catch(()=>{})});
  const gone=()=>{if(this.calls[c.peer]===c){delete this.calls[c.peer];const a=this.auds[c.peer];if(a){a.srcObject=null;delete this.auds[c.peer]}}};c.on('close',gone);c.on('error',gone)},
 call(pid){try{const c=Net.peer.call(pid,this.stream);if(c)this._watch(c,true)}catch(e){}},
 tick(){if(!this.ok()||!V)return;this.hook();const want={};
  for(const p of V.players)if(!p.bot&&p.id!==Net.myId)want[this.pid(p.id)]=1;
  for(const k in this.calls)if(!want[k]){try{this.calls[k].close()}catch(e){}}
  if(this.stream)for(const k in want){const c=this.calls[k];if(!c)this.call(k);else if(!c.mine&&!c.out&&!this._recall[k]){this._recall[k]=1;try{c.close()}catch(e){}this.call(k)}}},
 _recall:{},
 async toggleMic(){ac();
  if(!this.ok()){toast(Net.kind?'Voice chat works in online rooms. Host or join a room with a code to talk.':'Join an online room first, then turn on your mic.');return}
  if(!this.stream){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('This browser can\'t use the microphone here.');return}
   try{this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){toast('Microphone blocked. Allow mic access in the browser to talk.');return}
   this._recall={};this.micOn=true;this.tick()}
  else{this.micOn=!this.micOn;for(const t of this.stream.getAudioTracks())t.enabled=this.micOn}
  Net.send({t:'mic',v:this.micOn});sysRender();toast(this.micOn?'Mic on: your pack can hear you':'Mic muted')},
 setHear(on){SET.voice=on;saveSet();for(const k in this.auds)this.auds[k].muted=!on},
 stop(){for(const k in this.calls)try{this.calls[k].close()}catch(e){}this.calls={};for(const k in this.auds)this.auds[k].srcObject=null;this.auds={};
  if(this.stream)for(const t of this.stream.getTracks())t.stop();this.stream=null;this.micOn=false;this.hooked=null;this._recall={};sysRender()}
};
setInterval(()=>Voice.tick(),2000);

// ---- small settings bar: music, sound, mic, voice
function sysRender(){const b=$('sysbar');if(!b)return;
 const set=(id,on,txt)=>{const e=$(id);e.classList.toggle('off',!on);e.setAttribute('aria-pressed',on?'true':'false');e.querySelector('span').textContent=txt};
 set('sMusic',SET.music,'Music');set('sSound',SET.sound,'Sound');set('sMic',Voice.micOn,Voice.micOn?'Mic on':'Mic off');set('sVoice',SET.voice,SET.voice?'Voices':'Voices off');
 const online=Net.kind==='online';$('sMic').style.display=online?'':'none';$('sVoice').style.display=online?'':'none'}
$('sMusic').onclick=()=>{ac();SET.music=!SET.music;saveSet();Snd._apply();Snd._resume();sysRender()};
$('sSound').onclick=()=>{ac();SET.sound=!SET.sound;saveSet();Snd._apply();sysRender()};
$('sMic').onclick=()=>Voice.toggleMic();
$('sVoice').onclick=()=>{Voice.setHear(!SET.voice);sysRender();toast(SET.voice?'You can hear your pack':'Pack voices muted')};
addEventListener('pointerdown',()=>{const was=!!AC;ac();if(!was&&AC)Snd._resume()},{capture:true});
addEventListener('keydown',()=>{const was=!!AC;ac();if(!was&&AC)Snd._resume()},{capture:true});

document.addEventListener('visibilitychange',()=>{if(document.hidden){Snd._eat=false;Snd._eatStop()}});
sysRender();
