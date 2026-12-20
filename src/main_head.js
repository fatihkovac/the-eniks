// ============================================================
//  DATA
// ============================================================
const CHARS=[
 {id:'osenik',name:'Osenik',breed:'German Jagdterrier, mustache and all'},
 {id:'fatenik',name:'Fatenik',breed:'Shiba Inu (Doge)'},
 {id:'coenik',name:'Coenik',breed:'Greyhound · fastest scout, sees furthest in the dark'},
 {id:'c2enik',name:'C2enik',breed:'Yugoslavian Sharr Shepherd'},
 {id:'amenik',name:'Amenik',breed:'Fat Boxer · too heavy for the wind'}];
const CH=Object.fromEntries(CHARS.map(c=>[c.id,c]));
const ING=[
 {id:'flour',name:'Barley flour'},{id:'bread',name:'Stale bread'},{id:'broth',name:'Bone broth'},
 {id:'egg',name:'Egg'},{id:'sucuk',name:'Small sucuk pieces'},{id:'rye',name:'Rye'}];
const INGN=Object.fromEntries(ING.map(i=>[i.id,i.name]));
const $=id=>document.getElementById(id);
const A=window.ASSETS||{};

// ---- LEVELS (coordinates are pixels on the level artwork; the world is the art at 2x)
// grounds: solid walkable surfaces (polylines). plats: one-way ledges [x0,x1,y]. ladders: [x,yTop,yBottom].
const LEVELS=[
 {name:'The Shelter & Snowy Ridge',obsName:'Fallen pine trunk & boulders',crop:[95,660],
  hazard:'Deep snow drifts slow you down. Coenik is the fastest scout.',
  grounds:[[[0,590],[290,590],[340,525],[460,525],[560,540],[700,522],[830,515],[980,500],[1130,472],[1344,466]]],
  plats:[[60,285,476],[350,462,425],[600,745,442],[705,825,457],[975,1100,412]],ladders:[],
  items:{flour:['dig',40,575],bread:['plain',405,408],broth:['cage',655,425,[[330,522],[862,512]]],egg:['thief',2],sucuk:['dig',765,440],rye:['crate',922,492]},decoys:[[560,535],[1075,468],[150,585]],
  bowl:[1040,392],obs:[1110,1310,300,480],start:[180,470],drift:[[520,650],[820,970]],
  foes:[['rat',430,560,525],['cat',600,745,442],['fox',830,975,512]]},
 {name:'The Abandoned Mill & Frozen Ravine',obsName:'Frozen stone mill wheel & iron portcullis',
  hazard:'Ice is slippery, so slow down before the edges. Ride the moving plank to the sucuk.',
  grounds:[[[0,252],[110,282],[230,350],[330,368]],[[320,600],[705,602]],[[930,602],[1000,592],[1344,600]]],
  plats:[[320,600,368],[350,520,258],[480,800,425],[925,1120,378],[655,960,262]],
  movers:[{cx0:832,cx1:905,y:410,w:72,per:5}],
  ladders:[[395,258,368],[575,425,600],[940,262,378],[990,378,598]],
  items:{flour:['dig',368,245],bread:['plain',680,248],broth:['crate',730,410],egg:['cage',455,585,[[360,598],[1060,594]]],sucuk:['thief',2],rye:['dig',690,590]},decoys:[[560,592],[1100,372],[200,330]],
  bowl:[1030,545],obs:[1105,1300,430,610],start:[60,250],ice:[[380,560],[1050,1104]],
  foes:[['rat',350,560,600],['cat',520,790,425],['fox',935,1090,600],['cat',360,600,368]]},
 {name:'The Cavern of Echoes & Icy Mine',obsName:'Collapsed mine gate & iron-ore boulders',
  hazard:'It is dark: stay near lanterns. Watch for icicle shadows. Use a lever to move the elevator.',
  grounds:[[[0,150],[120,200],[230,300],[440,305]],[[110,500],[442,515]],[[550,515],[780,505],[900,455],[1040,440],[1344,440]],[[430,672],[600,672],[700,690],[1000,690],[1045,672]]],
  plats:[[550,765,310],[555,672,232],[645,740,465],[860,985,345],[1050,1130,405]],
  elev:{x0:442,x1:550,up:305,down:515},levers:[[395,305],[600,512]],
  ladders:[[560,232,310],[985,345,445],[700,507,688]],
  items:{flour:['dig',135,495],bread:['plain',660,220],broth:['cage',700,450,[[300,305],[960,690]]],egg:['dig',470,664],sucuk:['crate',985,675],rye:['thief',1]},decoys:[[760,300],[250,505],[820,690]],
  bowl:[1090,385],obs:[1150,1300,260,445],start:[40,145],dark:true,
  foes:[['rat',130,430,505],['fox',600,1000,505],['fox',600,1000,690],['cat',870,980,345]],
  lights:[[578,182,130],[355,428,120],[718,448,120],[1115,320,150],[40,90,170],[1090,385,110]],
  icicles:[[790,170,505],[830,180,500],[905,180,470],[1010,210,445],[625,380,512],[785,600,690]]},
 {name:'The Windy Peaks & Watchtower',obsName:'Fallen monolith & collapsed stone archway',
  hazard:'Blizzard gusts push you back. Hide behind the tower, arch or tent. Amenik barely moves in the wind.',
  grounds:[[[0,412],[120,422],[250,397],[385,397]],[[0,622],[110,612],[335,612]],[[540,422],[700,420],[760,452],[835,457]],[[505,625],[720,612],[1000,612],[1344,622]]],
  plats:[[230,380,292],[240,370,183],[385,540,421],[335,505,612]],
  ladders:[[268,292,397],[285,183,292],[560,422,622]],
  items:{flour:['dig',30,605],bread:['plain',250,278],rye:['dig',60,405],broth:['cage',660,405,[[300,183],[1000,612]]],egg:['crate',800,445],sucuk:['thief',3]},decoys:[[700,612],[170,612],[600,420]],
  bowl:[1035,582],obs:[1145,1270,400,625],start:[190,410],wind:true,shelter:[[225,385],[560,710],[730,865]],
  foes:[['fox',560,700,420],['rat',20,330,615],['cat',620,900,612],['fox',620,1000,612]]},
 {name:'The Summit & Forgotten Sanctuary',obsName:'The ancient Sanctuary stone gate',
  hazard:'Thin air: running and jumping drain stamina faster. Climb the stone steps to the gate.',
  grounds:[[[0,655],[150,650],[230,560],[310,520],[560,520],[700,515],[830,545],[1000,560],[1095,560],[1096,388],[1344,388]]],
  plats:[[215,300,490],[395,510,442],[690,790,462],[880,960,505],[960,1090,457],[820,1000,392],[860,1000,250]],
  ladders:[[905,250,392]],
  items:{flour:['dig',20,645],bread:['cage',450,425,[[935,248],[258,488]]],broth:['crate',640,505],egg:['dig',740,448],sucuk:['thief',0],rye:['plain',930,232]},decoys:[[520,505],[1200,380],[150,645]],
  bowl:[1030,425],obs:[1150,1265,95,388],start:[50,640],thin:true,
  foes:[['fox',320,560,520],['cat',560,820,515],['rat',830,1000,555]]}];
const SC=2;
// convert a level into world units
function prepLevel(i){const L=LEVELS[i];if(L._w)return L._w;const dy=L.crop?-L.crop[0]:0;const X=v=>v*SC,Y=v=>(v+dy)*SC;
 const w={i,name:L.name,obsName:L.obsName,hazard:L.hazard,W:1344*SC,H:((L.crop?L.crop[1]-L.crop[0]:756))*SC,
  grounds:L.grounds.map(g=>g.map(([x,y])=>[X(x),Y(y)])),plats:L.plats.map(([a,b,y])=>[X(a),X(b),Y(y)]),
  ladders:L.ladders.map(([x,a,b])=>[X(x),Y(a),Y(b)]),items:{},bowl:{x:X(L.bowl[0]),y:Y(L.bowl[1])},
  obs:{x0:X(L.obs[0]),x1:X(L.obs[1]),y0:Y(L.obs[2]),y1:Y(L.obs[3])},start:{x:X(L.start[0]),y:Y(L.start[1])},
  movers:(L.movers||[]).map(m=>({cx0:X(m.cx0),cx1:X(m.cx1),y:Y(m.y),w:X(m.w),per:m.per})),
  elev:L.elev?{x0:X(L.elev.x0),x1:X(L.elev.x1),up:Y(L.elev.up),down:Y(L.elev.down)}:null,levers:(L.levers||[]).map(([x,y])=>({x:X(x),y:Y(y)})),
  drift:(L.drift||[]).map(([a,b])=>[X(a),X(b)]),ice:(L.ice||[]).map(([a,b])=>[X(a),X(b)]),shelter:(L.shelter||[]).map(([a,b])=>[X(a),X(b)]),
  dark:!!L.dark,wind:!!L.wind,thin:!!L.thin,lights:(L.lights||[]).map(([x,y,r])=>({x:X(x),y:Y(y),r:r*SC})),
  icicles:(L.icicles||[]).map(([x,c,f])=>({x:X(x),c:Y(c),f:Y(f)})),foes:(L.foes||[]).map(([k,a,b,y])=>({k,x0:X(a),x1:X(b),y:Y(y)}))};
 for(const k in L.items){const s=L.items[k];if(s[0]==='thief')w.items[k]={type:'thief',foe:s[1]};else w.items[k]={type:s[0],x:X(s[1]),y:Y(s[2]),plates:s[3]?s[3].map(([x,y])=>({x:X(x),y:Y(y)})):null}}
 w.decoys=(L.decoys||[]).map(([x,y])=>({x:X(x),y:Y(y)}));
 w.wallX=w.obs.x0+40;return L._w=w}

// ---- images
const IMG={};function img(src){const i=new Image();if(src)i.src=src;return i}
for(const c of CHARS)IMG[c.id]={front:img(A[c.id+'_front']),side:img(A[c.id+'_side']),back:img(A[c.id+'_back'])};
IMG.yal=img(A.yal);IMG.lv=[1,2,3,4,5].map(n=>img(A['level'+n]));
// optional art hook: THE_ENIKS.loadArt({osenik_front:url, yal:url, level1:url, ...})
window.THE_ENIKS={loadArt(map){for(const k in map){if(k==='yal'){IMG.yal=img(map[k]);continue}const m=/^level([1-5])$/.exec(k);if(m){IMG.lv[m[1]-1]=img(map[k]);obsCache={};continue}const [c,v]=k.split('_');if(IMG[c]&&v)IMG[c][v]=img(map[k])}}};

/*ING*/
const ICON={};
for(const i of ING){const c=document.createElement('canvas');c.width=c.height=96;drawIng(c.getContext('2d'),i.id,96);ICON[i.id]=c.toDataURL()}

/*NET*/

// ============================================================
//  PHYSICS (shared by every client for its own puppy)
// ============================================================
const G=2600,JUMP=1050,WALK=280,RUN=420,CLIMB=230,PW=18;
function groundsAt(Lw,x){const out=[];for(const g of Lw.grounds){if(x<g[0][0]||x>g[g.length-1][0])continue;for(let k=0;k<g.length-1;k++){const a=g[k],b=g[k+1];if(x>=a[0]&&x<=b[0]){out.push(b[0]===a[0]?Math.min(a[1],b[1]):a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));break}}}return out}
function moverRects(Lw,clock,elevY){const r=[];
 for(const m of Lw.movers){const t=(Math.sin(clock*2*Math.PI/m.per)+1)/2;const cx=m.cx0+(m.cx1-m.cx0)*t;const t2=(Math.sin((clock+1/60)*2*Math.PI/m.per)+1)/2;r.push({x0:cx-m.w/2,x1:cx+m.w/2,y:m.y,dx:(m.cx1-m.cx0)*(t2-t)*60})}
 if(Lw.elev&&elevY!=null)r.push({x0:Lw.elev.x0,x1:Lw.elev.x1,y:elevY,dx:0,elev:true});return r}
function inZones(z,x){for(const [a,b]of z)if(x>=a&&x<=b)return true;return false}
// one physics step for puppy p with input inp
function stepPup(p,inp,dt,Lw,env){
 if(p.stun>0){p.stun-=dt;inp={ix:0,up:0,down:0,jump:0,run:0}}
 const ch=p.char,buff=env.buff;
 const ice=inZones(Lw.ice,p.x)&&p.ground==='g',drift=inZones(Lw.drift,p.x)&&p.ground==='g';
 let run=inp.run&&p.sta>0.05&&inp.ix!==0;
 let max=(run?RUN:WALK)*buff*(ch==='coenik'?1.12:1);if(drift)max*=ch==='coenik'?.85:.55;
 // stamina
 const drain=Lw.thin?1.8:1;if(run){p.sta-=dt*.28*drain}else p.sta=Math.min(1,p.sta+dt*(Lw.thin?.12:.22));if(p.sta<0)p.sta=0;
 // ladder
 const lad=Lw.ladders.find(l=>Math.abs(p.x-l[0])<26&&p.y>=l[1]-4&&p.y<=l[2]+4);
 if(!p.lad&&lad&&((inp.up&&p.y>lad[1]+2)||(inp.down&&p.y<lad[2]-2&&p.ground))){p.lad=lad;p.x=lad[0];p.vx=0;p.vy=0;p.ground=null}
 if(p.lad){const l=p.lad;p.vy=(inp.down-inp.up)*CLIMB*buff;p.y+=p.vy*dt;p.x=l[0];p.anim='climb';
  if(inp.jump){p.lad=null;p.vy=-JUMP*.6;p.vx=inp.ix*max;return}
  if(inp.ix&&!inp.up&&!inp.down){p.lad=null}
  else if(p.y<=l[1]){p.y=l[1];p.lad=null;p.ground='p';p.vy=0}
  else if(p.y>=l[2]){p.y=l[2];p.lad=null;p.vy=0}
  if(p.lad)return}
 // horizontal
 const acc=ice?900:3200,target=inp.ix*max;
 if(p.vx<target)p.vx=Math.min(target,p.vx+acc*dt);else if(p.vx>target)p.vx=Math.max(target,p.vx-acc*dt*(ice&&!inp.ix?.35:1));
 let wind=0;if(env.wind&&!inZones(Lw.shelter,p.x))wind=-(ch==='amenik'?55:210)*(p.ground?1:1.3);
 let nx=p.x+(p.vx+wind+(p.carry||0))*dt;
 nx=Math.max(20,Math.min(Lw.W-20,nx));
 if(!env.cleared&&nx>Lw.wallX-PW)nx=Math.min(nx,Math.max(p.x,Lw.wallX-PW));
 // walls: a ground surface above the feet but below the head blocks
 for(const gy of groundsAt(Lw,nx+Math.sign(nx-p.x)*6))if(gy<p.y-30&&gy>p.y-90){nx=p.x;p.vx=0;break}
 p.x=nx;
 // vertical
 if(inp.jump&&p.ground&&(!Lw.thin||p.sta>.08)){p.vy=-JUMP*(buff>1?1.03:1);p.ground=null;p.carry=0;p.jumped=1;if(Lw.thin)p.sta=Math.max(0,p.sta-.12);inp.jump=0}
 if(inp.down&&p.ground==='p'&&!p.lad){p.drop=.25;p.ground=null}
 if(p.drop>0)p.drop-=dt;
 p.vy+=G*dt;if(p.vy>1400)p.vy=1400;
 const ny=p.y+p.vy*dt;let land=null,carry=0,kind=null;
 if(p.vy>=0){
  for(const gy of groundsAt(Lw,p.x)){const snap=p.ground?26:8;if(p.y<=gy+snap&&ny>=gy-(p.ground?26:0)&&(land===null||gy<land)){land=gy;kind='g'}}
  if(!(p.drop>0)){for(const pl of Lw.plats)if(p.x>=pl[0]-6&&p.x<=pl[1]+6&&p.y<=pl[2]+(p.ground?14:2)&&ny>=pl[2]-(p.ground==='p'?14:0)&&(land===null||pl[2]<land)){land=pl[2];kind='p';carry=0}
   for(const m of env.movers)if(p.x>=m.x0-4&&p.x<=m.x1+4&&p.y<=m.y+(p.ground?20:4)&&ny>=m.y-(p.ground?20:0)&&(land===null||m.y<land)){land=m.y;kind='p';carry=m.dx}}}
 if(land!==null){p.y=land;p.vy=0;p.ground=kind;p.carry=carry}else{p.y=ny;p.ground=null;p.carry=0}
 if(p.ground==='g'&&!ice&&!drift)p.safe={x:p.x,y:p.y};
 if(p.y>Lw.H+150){const s=p.safe||Lw.start;p.x=s.x;p.y=s.y-10;p.vx=p.vy=0;p.stun=.6;p.fell=1}
 p.anim=p.ground?(Math.abs(p.vx)>30?'walk':'idle'):'jump';
 if(inp.ix)p.face=inp.ix>0?1:-1}

// ============================================================
//  HOST: authoritative state (only runs in the host's browser)
// ============================================================
let S=null;
const FOE={rat:{hp:40,dmg:7,sp:130,name:'Rat'},cat:{hp:70,dmg:10,sp:150,name:'Cat'},fox:{hp:100,dmg:13,sp:165,name:'Fox'}};
const BITE_DMG=34,REACH=95,REVIVE_T=5,EAT_T=10,DIG_T=4,CRATE_T=3;
function newHostState(){return{phase:'lobby',players:{},order:[],lv:0,time:0,timer:false,buff:1,items:[],bowl:{},pausedBy:null,countdown:0,clock:0,push:0,cleared:false,elevY:null,elevUp:false,icicles:[],foes:[],revive:{},decoys:[],fx:[],arena:false,boss:null,shots:[],zones:[],tele:[]}}
function hostAddPlayer(id,name,bot){if(S.players[id])return true;if(S.order.length>=5)return false;
 S.players[id]={id,name:(name||'Puppy').slice(0,14),char:null,ready:false,bot:!!bot,x:0,y:0,face:1,anim:'idle',inv:[],spawn:0,pushing:false,stun:0,hp:100,down:false,calm:9,rv:null,mx:0,my:0};S.order.push(id);return true}
function returnItems(p){for(const it of S.items)if(it.holder===p.id)it.holder=null;p.inv=[]}
function hostRemovePlayer(id){const p=S.players[id];if(!p)return;returnItems(p);
 delete S.players[id];S.order=S.order.filter(x=>x!==id);delete S.revive[id];
 if(S.phase!=='lobby'&&!S.order.some(i=>!S.players[i].bot))toLobby();hostPush(true)}
function freeChar(){const used=new Set(Object.values(S.players).map(p=>p.char));return CHARS.find(c=>!used.has(c.id))}
const botNames=['Biscuit','Mochi','Pepper','Noodle','Waffle'];
const LIVE=['play','ready','push','cleared','boss','bosswin'];
function nearBowl(p,Lw,r){return Math.hypot(p.x-Lw.bowl.x,(p.y-30)-Lw.bowl.y)<(r||170)}
function hostMsg(from,m){
 if(!S||!m||typeof m!=='object')return;const p=S.players[from];const Lw=S.phase!=='lobby'?curW():null;
 switch(m.t){
 case 'hello':{if(!p){if(S.phase!=='lobby'){Net._t.toAll({t:'deny',to:from,why:'That game already started. Wait for the next round.'});return}
   if(!hostAddPlayer(from,String(m.name||'Puppy'))){Net._t.toAll({t:'deny',to:from,why:'The room is full (5 puppies).'});return}}hostPush(true);break}
 case 'pick':{if(!p||S.phase!=='lobby'||p.ready)return;const c=String(m.c);if(!CH[c])return;if(Object.values(S.players).some(q=>q.char===c&&q.id!==from))return;p.char=c;hostPush(true);break}
 case 'ready':{if(!p||S.phase!=='lobby'||!p.char)return;p.ready=!!m.v;hostPush(true);break}
 case 'timer':{if(from!=='h'||S.phase!=='lobby')return;S.timer=!!m.v;hostPush(true);break}
 case 'pos':{if(!p||p.bot)return;if(S.phase==='lobby'||p.down)return;p.x=+m.x||0;p.y=+m.y||0;p.face=m.f<0?-1:1;p.anim=String(m.a||'idle').slice(0,6);p.pushing=!!m.p;p.stun=m.s?1:0;p.rv=typeof m.rv==='string'?m.rv:null;p.dg=typeof m.dg==='string'?m.dg:null;p.cr=typeof m.cr==='string'?m.cr:null;p.eating=!!m.e;break}
 case 'collect':{if(!p||p.down||S.phase!=='play')return;hostCollect(p,String(m.i));break}
 case 'deposit':{if(!p||p.down||S.phase!=='play')return;hostDeposit(p);break}
 case 'bite':{if(!p||p.down||!LIVE.includes(S.phase))return;hostBite(p);break}
 case 'mic':{if(!p)return;p.mic=!!m.v;hostPush(true);break}
 case 'bark':{if(!p||p.down)return;fx({k:'bark',who:p.id});break}
 case 'fell':{if(!p)return;if(p.inv.length){returnItems(p);fx({k:'fellret',who:p.id})}hostPush(true);break}
 case 'lever':{if(!p||p.down||!LIVE.includes(S.phase)||!Lw.elev)return;if(!Lw.levers.some(l=>Math.hypot(l.x-p.x,l.y-p.y)<120))return;S.elevUp=!S.elevUp;fx({k:'lever',who:p.id});hostPush(true);break}
 case 'pause':{if(!p)return;if(LIVE.includes(S.phase)){S.prev=S.phase;S.phase='paused';S.pausedBy=p.name;hostPush(true)}else if(S.phase==='paused'){S.phase=S.prev||'play';S.pausedBy=null;hostPush(true)}break}
 case 'bye':hostRemovePlayer(from);break}}
function unlocked(it){return it.thief==null&&(it.type==='plain'||it.type==='thief'||(it.type==='dig'&&it.dig>=DIG_T)||(it.type==='cage'&&it.open)||(it.type==='crate'&&it.crate>=1))}
function hostCollect(p,id){const it=S.items.find(i=>i.id===id);if(!it||it.holder||it.inBowl||!unlocked(it))return;if(p.inv.includes(id))return;
 if(Math.hypot(p.x-it.x,(p.y-30)-it.y)>REACH+60)return;
 it.holder=p.id;p.inv.push(id);fx({k:'got',who:p.id,i:id});hostPush(true)}
function hostDeposit(p){const Lw=prepLevel(S.lv);if(!nearBowl(p,Lw))return;let n=0;
 for(const id of [...p.inv]){if(S.bowl[id])continue;S.bowl[id]=p.id;const it=S.items.find(i=>i.id===id);it.inBowl=true;it.holder=null;p.inv=p.inv.filter(x=>x!==id);n++}
 if(n){fx({k:'dep',who:p.id,n});if(Object.keys(S.bowl).length===6){S.phase='ready';for(const q of Object.values(S.players)){q.eat=0;q.ate=false}fx({k:'full'})}hostPush(true)}}
function hostBite(p){if(S.arena){if(!bossBite(p))fx({k:'bite',who:p.id,hit:false});return}let best=null,bd=1e9;for(const e of S.foes){if(e.hp<=0)continue;const dx=e.x-p.x,dy=e.y-p.y;const d=Math.abs(dx);if(d<115&&Math.abs(dy)<90&&d<bd){bd=d;best=e}}
 fx({k:'bite',who:p.id,hit:!!best});if(!best)return;
 best.hp-=BITE_DMG;best.stag=.45;best.x+=Math.sign(best.x-p.x||1)*40;if(best.hp<=0){best.hp=0;best.dead=1.2;fx({k:'foeko',n:FOE[best.k].name,who:p.id});const it=S.items.find(i=>i.thief===best.id);if(it){it.thief=null;it.x=best.x;it.y=best.y-40;it.found=true;fx({k:'drop',i:it.id})}}hostPush(true)}
function fx(e){S.fx.push(e)}
function hostStartGame(){S.lv=0;S.buff=1;hostSetupLevel()}
function surfaceAt(Lw,x,hint){let best=null;const c=[...groundsAt(Lw,x)];for(const pl of Lw.plats)if(x>=pl[0]&&x<=pl[1])c.push(pl[2]);for(const y of c)if(best===null||Math.abs(y-hint)<Math.abs(best-hint))best=y;return best}
function hostSetupLevel(){const Lw=prepLevel(S.lv);S.arena=false;S.boss=null;S.shots=[];S.zones=[];S.tele=[];S.phase='intro';S.intro=3.4;S.time=360;S.bowl={};S.push=0;S.cleared=false;S.elevUp=false;S.elevY=Lw.elev?Lw.elev.down:null;S.icicles=[];S.iceT=2;S.revive={};
 S.items=ING.map(i=>{const d=Lw.items[i.id];const it={id:i.id,type:d.type,holder:null,inBowl:false,found:false,dig:0,open:false,crate:0,thief:null,x:d.x||0,y:d.y||0};if(d.type==='thief')it.thief=d.foe;return it});S.botWait=12;
 S.decoys=Lw.decoys.map(q=>({x:q.x,y:q.y,dig:0}));
 S.foes=Lw.foes.map((f,k)=>{const x=(f.x0+f.x1)/2;return{id:k,k:f.k,x,y:surfaceAt(Lw,x,f.y)||f.y,hp:FOE[f.k].hp*(Lw.items&&Object.values(Lw.items).some(q=>q.type==='thief'&&q.foe===k)?1.4:1),max:FOE[f.k].hp*(Object.values(Lw.items).some(q=>q.type==='thief'&&q.foe===k)?1.4:1),dir:1,cd:0,stag:0,x0:f.x0,x1:f.x1,hy:f.y}});
 S.order.forEach((id,k)=>{const p=S.players[id];p.x=Lw.start.x+k*60;p.y=Lw.start.y-40;p.inv=[];p.spawn=(p.spawn||0)+1;p.face=1;p.pushing=false;p.hp=100;p.down=false;p.rv=null;p.eat=0;p.ate=false;p.dg=p.cr=null;p.eating=false});
 hostPush(true)}
function toLobby(){S.phase='lobby';S.items=[];S.bowl={};S.foes=[];S.pausedBy=null;S.countdown=0;for(const id of S.order){const p=S.players[id];p.ready=!!p.bot;p.inv=[]}hostPush(true)}
function hurt(p,dmg,from){if(p.down)return;p.hp-=dmg;p.calm=0;p.justHit=true;fx({k:'hurt',who:p.id,dir:Math.sign(p.x-from.x)||1});
 if(p.hp<=0){p.hp=0;p.down=true;p.pushing=false;p.rv=null;const had=p.inv.length;returnItems(p);fx({k:'down',who:p.id,ret:had})}}
function hostTick(dt){
 if(S.phase==='lobby'){const ps=S.order.map(i=>S.players[i]);const all=ps.length>0&&ps.every(p=>p.char&&p.ready)&&ps.some(p=>!p.bot);
  if(all){if(!S.countdown)S.countdown=3.01;S.countdown-=dt;if(S.countdown<=0){S.countdown=0;hostStartGame()}}else S.countdown=0;return}
 if(S.phase==='paused'||S.phase==='over'||S.phase==='victory'||S.rotPause)return;
 S.clock+=dt;const Lw=curW();const ps=S.order.map(i=>S.players[i]);
 if(Lw.elev){const tgt=S.elevUp?Lw.elev.up:Lw.elev.down;const d=tgt-S.elevY;S.elevY+=Math.sign(d)*Math.min(Math.abs(d),240*dt)}
 if(S.phase==='intro'){S.intro-=dt;if(S.intro<=0)S.phase='play';return}
 if(S.phase==='bossintro'){S.intro-=dt;if(S.intro<=0)S.phase='boss';return}
 botsTick(dt,Lw);foesTick(dt,Lw);reviveTick(dt);
 for(const p of ps){p.calm+=dt;if(!p.down&&p.calm>4&&p.hp<100)p.hp=Math.min(100,p.hp+dt*3);p.justHit=false}
 if(ps.length&&ps.every(p=>p.down)){S.phase='over';S.why=S.arena?'boss':'pack';hostPush(true);return}
 if(S.arena){bossTick(dt,ps);if(S.phase==='bosswin'){S.winT-=dt;const up=ps.filter(p=>!p.down);if(S.winT<=0||(S.winT<13&&up.length&&up.every(p=>Math.abs(p.x-Lw.portal.x)<110)))bossFinish()}return}
 puzzlesTick(dt,Lw,ps);
 if(S.phase==='ready'){for(const p of ps){if(p.down||p.ate)continue;if(p.eating&&nearBowl(p,Lw,200)){p.eat+=dt;if(p.eat>=EAT_T){p.ate=true;p.hp=100;fx({k:'ate',who:p.id})}}}
  const up=ps.filter(p=>!p.down);if(up.length&&up.every(p=>p.ate)){S.buff=+(S.buff+0.1).toFixed(2);S.phase='push';fx({k:'eaten'})}}
 if(S.phase==='play'||S.phase==='ready'||S.phase==='push'){if(S.timer){S.time-=dt;if(S.time<=0){S.time=0;S.phase='over';S.why='time';hostPush(true);return}}}
 if(Lw.icicles.length&&S.phase!=='cleared'){S.iceT-=dt;if(S.iceT<=0){S.iceT=1.4+Math.random()*1.6;const k=Math.random()*Lw.icicles.length|0;if(!S.icicles.some(c=>c.k===k))S.icicles.push({k,t0:S.clock})}S.icicles=S.icicles.filter(c=>S.clock-c.t0<2.4)}
 if(S.phase==='push'){const up=ps.filter(p=>!p.down);const pushing=up.filter(p=>p.pushing&&atObstacle(p,Lw));S.pushN=pushing.length;S.pushTot=up.length;
  if(up.length&&pushing.length===up.length)S.push+=dt/2.6;else S.push=Math.max(0,S.push-dt*.25);
  if(S.push>=1){S.push=1;S.phase='cleared';S.cleared=true;S.clearT=7;fx({k:'cleared'})}}
 if(S.phase==='cleared'){S.clearT-=dt;
  if(S.clearT<=0||(S.clearT<5&&ps.every(p=>p.down||p.x>Lw.obs.x0+60))){hostSetupArena()}}}
function puzzlesTick(dt,Lw,ps){const up=ps.filter(p=>!p.down);
 for(const it of S.items){if(it.inBowl||it.holder)continue;
  if(!it.found&&it.thief==null&&up.some(p=>Math.hypot(p.x-it.x,p.y-30-it.y)<200)){it.found=true}
  if(it.type==='dig'&&it.dig<DIG_T){const n=up.filter(p=>p.dg===it.id&&Math.hypot(p.x-it.x,p.y-30-it.y)<130).length;if(n){it.dig=Math.min(DIG_T,it.dig+dt*n);if(it.dig>=DIG_T)fx({k:'dug',i:it.id})}}
  if(it.type==='crate'&&it.crate<1){const n=up.filter(p=>p.cr===it.id&&Math.abs(p.x-it.x)<140&&Math.abs(p.y-30-it.y)<110).length;it.pushN=n;if(n>=2){it.crate=Math.min(1,it.crate+dt/CRATE_T);if(it.crate>=1)fx({k:'crate',i:it.id})}else it.crate=Math.max(0,it.crate-dt*.3)}
  if(it.type==='cage'&&!it.open){const pl=Lw.items[it.id].plates;const on=pl.map(q=>up.find(p=>Math.abs(p.x-q.x)<45&&Math.abs(p.y-q.y)<60));it.plates=on.map(Boolean);if(on[0]&&on[1]&&on[0]!==on[1]){it.open=true;fx({k:'cage',i:it.id})}}}
 for(let k=0;k<S.decoys.length;k++){const d=S.decoys[k];if(d.dig>=DIG_T)continue;const n=up.filter(p=>p.dg==='d'+k&&Math.hypot(p.x-d.x,p.y-30-d.y)<130).length;if(n){d.dig=Math.min(DIG_T,d.dig+dt*n);if(d.dig>=DIG_T)fx({k:'nothing',x:d.x,y:d.y,who:up.find(p=>p.dg==='d'+k).id})}}
 for(const it of S.items)if(it.thief!=null){const f=S.foes.find(e=>e.id===it.thief);if(f){it.x=f.x;it.y=f.y-60}}}
function reviveTick(dt){const ps=S.order.map(i=>S.players[i]);const active={};
 for(const r of ps){if(r.down||!r.rv)continue;const t=S.players[r.rv];if(!t||!t.down||Math.hypot(t.x-r.x,t.y-r.y)>130)continue;
  let e=S.revive[t.id];
  if(!e||e.by!==r.id){e=S.revive[t.id]={by:r.id,t:0,x:r.x,y:r.y}}
  if(Math.hypot(r.x-e.x,r.y-e.y)>16||r.justHit){fx({k:'revx',who:r.id,why:r.justHit?'hit':'moved'});delete S.revive[t.id];continue}
  e.t+=dt;active[t.id]=1;
  if(e.t>=REVIVE_T){t.down=false;t.hp=50;t.calm=0;delete S.revive[t.id];fx({k:'revived',who:t.id,by:r.id})}}
 for(const k in S.revive)if(!active[k])delete S.revive[k]}
function foesTick(dt,Lw){const ps=S.order.map(i=>S.players[i]).filter(p=>!p.down);
 for(const e of S.foes){if(e.hp<=0){e.dead=(e.dead||0)-dt;continue}const F=FOE[e.k];e.cd-=dt;if(e.stag>0){e.stag-=dt;continue}
  let tgt=null,bd=1e9;for(const p of ps){const dx=p.x-e.x,dy=p.y-e.y;if(Math.abs(dx)<300&&Math.abs(dy)<80&&p.x>e.x0-80&&p.x<e.x1+80&&Math.abs(dx)<bd){bd=Math.abs(dx);tgt=p}}
  let vx;if(tgt){vx=Math.sign(tgt.x-e.x)*F.sp*(S.phase==='play'||S.phase==='ready'?1:.6);if(bd<46)vx=0}else{if(e.x<=e.x0)e.dir=1;if(e.x>=e.x1)e.dir=-1;vx=e.dir*F.sp*.45}
  const nx=clamp(e.x+vx*dt,e.x0-80,e.x1+80);const y=surfaceAt(Lw,nx,e.hy);if(y!==null&&Math.abs(y-e.y)<40){e.x=nx;e.y=y}else e.dir*=-1;if(vx)e.dir=Math.sign(vx);
  if(tgt&&bd<52&&Math.abs(tgt.y-e.y)<70&&e.cd<=0&&S.phase!=='cleared'){e.cd=1.3;e.bite=.25;hurt(tgt,F.dmg,e)}
  if(e.bite>0)e.bite-=dt}}
function atObstacle(p,Lw){return p.x>Lw.wallX-PW-80&&p.y>Lw.obs.y0-40&&p.y<Lw.obs.y1+60}
// bots help humans with co-op puzzles: second pressure plate, second crate pusher
function helpTarget(p,Lw){const hum=S.order.map(i=>S.players[i]).filter(q=>!q.bot&&!q.down);
 for(const it of S.items){if(it.holder||it.inBowl)continue;
  if(it.type==='cage'&&!it.open){const pl=Lw.items[it.id].plates;for(let k=0;k<2;k++){if(hum.some(h=>Math.abs(h.x-pl[k].x)<45&&Math.abs(h.y-pl[k].y)<60)){const o=pl[1-k];const taken=S.order.some(i=>S.players[i].bot&&S.players[i]!==p&&Math.abs(S.players[i].x-o.x)<30);if(!taken)return{x:o.x,y:o.y}}}}
  if(it.type==='crate'&&it.crate<1&&hum.some(h=>h.cr===it.id)){const n=S.order.filter(i=>S.players[i].bot&&S.players[i]!==p&&S.players[i].cr===it.id).length;if(!n)return{x:it.x-70,y:it.y+30,cr:it.id}}}
 return null}
// bots take shortcuts (they float straight to their target) so they can fill seats while testing
function botsTick(dt,Lw){const ps=S.order.map(i=>S.players[i]);if(S.phase==='play'&&S.botWait>0)S.botWait-=dt;
 for(const id of S.order){const p=S.players[id];if(!p.bot)continue;if(p.down){p.anim='down';continue}let tx=p.x,ty=p.y;p.pushing=false;p.rv=null;p.dg=null;p.cr=null;
  p.bcd=(p.bcd||0)-dt;const foe=S.foes.find(e=>e.hp>0&&Math.abs(e.x-p.x)<100&&Math.abs(e.y-p.y)<80);if(foe&&p.bcd<=0){p.bcd=.6;p.face=Math.sign(foe.x-p.x)||1;hostBite(p)}
  if(S.arena){botArena(p,dt,ps);continue}
  const downed=ps.find(q=>q.down&&q.id!==id);
  if(downed&&(S.phase==='play'||S.phase==='ready'||S.phase==='push')){tx=downed.x-40;ty=downed.y;if(Math.hypot(tx-p.x,ty-p.y)<20){p.rv=downed.id;p.anim='idle';continue}}
  else if(S.phase==='play'&&helpTarget(p,Lw)){const t=helpTarget(p,Lw);tx=t.x;ty=t.y;if(Math.hypot(tx-p.x,ty-p.y)<20){if(t.cr)p.cr=t.cr;if(t.dg)p.dg=t.dg;p.anim='idle';continue}}
  else if(S.phase==='play'&&S.botWait>0){p.anim='idle';continue}
  else if(S.phase==='play'){const free=S.items.filter(i=>!i.holder&&!i.inBowl&&(unlocked(i)||i.type==='dig'));let best=null,bd=1e9;
   for(const it of free){const q=it;const d=Math.hypot(q.x-p.x,q.y-p.y)+((id.charCodeAt(4)*37+it.id.charCodeAt(0)*11)%300);if(d<bd){bd=d;best=it}}
   const needBowl=p.inv.some(i=>!S.bowl[i]);
   if(needBowl&&(!best||p.inv.length>=2)){tx=Lw.bowl.x-60;ty=Lw.bowl.y+30}else if(best){tx=best.x;ty=best.y+30}
   if(best&&Math.hypot(best.x-p.x,best.y-(p.y-30))<REACH-10){if(best.type==='dig'&&best.dig<DIG_T)p.dg=best.id;else hostCollect(p,best.id)}
   if(needBowl&&nearBowl(p,Lw,150))hostDeposit(p)}
  else if(S.phase==='ready'){tx=Lw.bowl.x-90+S.order.indexOf(id)*40;ty=Lw.bowl.y+30;p.eating=nearBowl(p,Lw,150)}
  else if(S.phase==='push'){tx=Lw.wallX-PW-20-S.order.indexOf(id)*14;ty=surfaceAt(Lw,tx,Lw.obs.y1)||Lw.obs.y1;if(Math.abs(tx-p.x)<30)p.pushing=true}
  else if(S.phase==='cleared'){tx=Lw.obs.x1+40;ty=Lw.obs.y1}
  else if(S.phase==='cook'){tx=Lw.bowl.x-80+S.order.indexOf(id)*40;ty=Lw.bowl.y+40}
  const dx=tx-p.x,dy=ty-p.y,l=Math.hypot(dx,dy);const sp=WALK*(S.phase==='play'?.42:.7)*S.buff;
  if(l>6){p.x+=dx/l*Math.min(l,sp*dt);p.y+=dy/l*Math.min(l,sp*dt);p.anim=Math.abs(dy)>Math.abs(dx)*1.5?'climb':'walk';p.face=dx>0?1:dx<0?-1:p.face}else p.anim='idle'}}
let lastPush=0;
function hostPush(now){if(!S)return;const t=performance.now();if(!now&&t-lastPush<66)return;lastPush=t;
 const rv={};for(const k in S.revive)rv[k]={by:S.revive[k].by,t:+S.revive[k].t.toFixed(2)};
 const snap={t:'state',phase:S.phase,lv:S.lv,time:S.time,timer:S.timer,buff:S.buff,clock:S.clock,pausedBy:S.pausedBy,countdown:S.countdown,push:S.push,pushN:S.pushN||0,pushTot:S.pushTot||0,cleared:S.cleared,elevY:S.elevY,icicles:S.icicles,why:S.why,
  players:S.order.map(id=>{const p=S.players[id];return{id,name:p.name,char:p.char,ready:p.ready,bot:p.bot,x:Math.round(p.x),y:Math.round(p.y),face:p.face,anim:p.anim,inv:p.inv,spawn:p.spawn,pushing:p.pushing,stun:p.stun>0,hp:Math.round(p.hp),down:p.down,eat:+(p.eat||0).toFixed(1),ate:!!p.ate,mic:!!p.mic}}),decoys:S.decoys,
  foes:S.foes.filter(e=>e.hp>0||e.dead>0).map(e=>({id:e.id,k:e.k,x:Math.round(e.x),y:Math.round(e.y),hp:e.hp,max:e.max,dir:e.dir,bite:e.bite>0,stag:e.stag>0})),
  revive:rv,arena:!!S.arena,boss:bossSnap(),shots:(S.shots||[]).map(q=>({id:q.id,k:q.k,x:Math.round(q.x),y:Math.round(q.y),vx:Math.round(q.vx),vy:Math.round(q.vy),sub:q.sub,fuse:q.landed?+q.fuse.toFixed(2):null,r:q.r})),zones:(S.zones||[]).map(z=>({k:z.k,x:Math.round(z.x),r:z.r,t:+z.t.toFixed(2),T:z.T})),tele:(S.tele||[]).map(q=>Object.assign({},q,{t:+q.t.toFixed(2)})),items:S.items,bowl:S.bowl,fx:S.fx,code:Net.code,kind:Net.kind};
 S.fx=[];Net.broadcast(snap)}

