// The Cinema: puzzles, two-player link and feel. World is 1920 x 1080. Placeholder art is in art.js.
// Each player owns part of the state and publishes it as presence: S.n is Nora's, S.e is Elis's.
const W=1920,H=1080,$=i=>document.getElementById(i),cv=$('c'),ctx=cv.getContext('2d');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,opp=r=>r==='n'?'e':'n',NAME={n:'Nora',e:'Elis'};
const R=(v,d=2)=>+v.toFixed(d);

/* ---------- state ---------- */
const FRESH={
 1:{n:{a:0,c:0,heat:0,lvl:0,door:1,trips:0},e:{pw:0,fu:[1,1,1],rst:0}},
 2:{n:{px:[-150,130,160,-90],row:[2,2,0,0]},e:{lx:-110,ly:75,hold:0,hit:[0,0,0,0]}},
 3:{n:{cat:'sit',cx:640,dir:1,door:0,blind:0,tram:14,bag:5,treat:-1,light:0,jump:0},e:{tray:0,dev:0,stp:0,fix:0,fog:0,cov:0,tilt:0,bin:[]}},
 4:{n:{h:0},e:{h:0,z:0}},5:{n:{},e:{}}};
const fresh=s=>structuredClone(FRESH[s]);
let st=0,run=1,role=null,view='n',solo=false,S=fresh(1),stats={trips:0,cat:0,sheets:0,peeks:3,time:0};
let trans=0,transMax=4.5,stageT=0,hints=0,T=0;
const mine=()=>role,plays=r=>solo||role===r;

/* ---------- link ---------- */
let room=null,netFail=false,mate=null,mateSeen=0,seq=0,lastPub=0,dirty=true;
const heard={say:0,chat:0,react:0,peek:0};let out={say:null,chat:[],react:null,peek:null};
const peerOk=p=>!p.sameTab&&p.presence&&p.presence.g==='cin2'&&p.presence.role;
const linked=()=>solo||!!mate;
function pub(force){if(!room||solo||!role)return;const now=performance.now();if(!force&&(!dirty||now-lastPub<55))return;lastPub=now;dirty=false;
 room.presence({g:'cin2',role,run,st,s:S[role],k:stats,f:filmPub(),cur:peekOut>0?[R(ptr.x,0),R(ptr.y,0)]:null,...out}).catch(()=>{})}
function onPeers(peers){
 if(solo)return;const others=peers.filter(peerOk);lobby(others);if(!role){mate=null;return}
 const me=peers.find(p=>p.sameTab);let m=others.find(p=>p.presence.role!==role);
 for(const p of others){const q=p.presence;
  if(Number.isInteger(q.run)&&q.run>run&&q.run<1e6){run=q.run;if(q.role===role){role=view=opp(role);m=p}go(clamp(q.st|0,1,5),true)}
  else if(q.run===run&&q.role===role&&!m&&me&&p.peer<me.peer){role=null;st=0;save();menu(NAME[q.role]+' is already taken. Pick the other one.');lobby(others);return}}
 const was=mate;mate=m||null;if(!!was!==!!mate)dirty=true;if(!mate)return;mateSeen=T;
 const q=mate.presence;if(q.run!==run)return;
 if(st===0)go(clamp(q.st|0,1,5));else if((q.st|0)>st&&q.st<=5)go(q.st);
 if(q.st===st&&q.s&&typeof q.s==='object'){const f=FRESH[st][q.role],o=S[q.role];for(const k in f){const v=q.s[k];if(typeof v===typeof f[k]&&(typeof v!=='number'||Number.isFinite(v))&&(!Array.isArray(f[k])||Array.isArray(v)))o[k]=v}}
 if(q.k&&typeof q.k==='object')for(const k of role==='n'?['sheets']:['trips','cat','time'])if(Number.isFinite(q.k[k]))stats[k]=q.k[k];
 const id=mate.peer;if(heard.id!==id){Object.assign(heard,{id,say:q.say?.i||0,react:q.react?.i||0,peek:q.peek?.i||0,chat:0})}
 if(q.say?.i>heard.say){heard.say=q.say.i;caption(q.say.w==='n'?'n':'e',String(q.say.t).slice(0,160))}
 if(q.react?.i>heard.react){heard.react=q.react.i;sticker(String(q.react.t).slice(0,20),q.role)}
 if(q.peek?.i>heard.peek){heard.peek=q.peek.i;peekIn=q.peek.d===1?2.6:6;peekBig=q.peek.d!==1;sfx('peek')}
 if(Array.isArray(q.chat))for(const c of q.chat)if(c&&c.i>heard.chat){heard.chat=c.i;note(q.role,String(c.t).slice(0,140))}}
function lobby(others){for(const r of['n','e'])$(r).disabled=others.some(p=>p.presence.role===r);
 if(!$('menu').hidden&&!role)$('net').textContent=others.length?(others.length>1?'Two detectives are already playing.':NAME[others[0].presence.role]+' is waiting for you.'):NET.hosted?(NET.joined?'Connected. Pick your detective.':'Send your partner the link, then pick your detective.'):'Connected. Send this page to your partner and each pick a detective.'}
async function connect(){try{const r=NET.hosted?await NET.open():await Promise.race([window.claude?.use?window.claude.use('room'):null,new Promise(q=>setTimeout(()=>q(null),65000))]);if(!r)throw 0;room=r;
  r.onPeers(c=>onPeers(c.peers),()=>{room=null;mate=null;netFail=true;offline()});lobby([]);if(role)pub(true)}catch{netFail=true;offline()}}
const offline=()=>{$('net').textContent=''+(NET.hosted?'Couldn’t reach the network that links two players. Refresh to try again, or try it alone.':'Two-player link isn’t available in this view. You can still try it alone.');if(!solo)$('n').disabled=$('e').disabled=true};
const save=()=>{try{sessionStorage.cin2=JSON.stringify({role,run,st,seq,code:NET.code,film:filmDone})}catch{}};
const tick=()=>(seq=Math.max(seq+1,Math.floor(Date.now()/100)-17e9));
const touch=()=>{dirty=true};

/* ---------- talk ---------- */
let caps=[],stickers=[],peekIn=0,peekBig=true,peekOut=0,said={};
function caption(w,t){caps.push({w,t,a:0,d:2.6+t.length*.045});if(caps.length>2)caps.shift()}
function say(w,t,key){if(key){if(said[key]>T)return;said[key]=T+14}caption(w,t);out.say={i:tick(),w,t};touch()}
function sticker(t,w){stickers.push({t,w,a:0});sfx('react')}
function flash(){if(solo)return;out.peek={i:tick(),d:1};touch()} // small peek when I change your room
function note(w,t){const d=document.createElement('div'),b=document.createElement('b');b.textContent=(NAME[w]||'')+': ';d.append(b,t);$('log').append(d);$('log').scrollTop=1e6;if(w!==role&&$('pad').hidden){caption(w,'Note: '+t);$('note').classList.add('gold')}sfx('note')}

/* ---------- sound. Files from audio/ replace the stand-ins when they arrive ---------- */
let ac=null,master=null,muted=false,noise=null;const last={};
function audio(){if(ac){ac.state==='suspended'&&ac.resume();return}try{ac=new AudioContext();master=ac.createGain();master.gain.value=.5;{const c=ac.createDynamicsCompressor();master.connect(c).connect(ac.destination)};noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;musicStart()}catch{}}
function tone(f,d,v=.2,type='sine',f2=f,w=0){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+w;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d)}
function hiss(d,v=.2,f=1500,q=1,w=0){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+w;s.buffer=noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(master);s.start(t,Math.random()*.5);s.stop(t+d)}
const FX={click:()=>hiss(.04,.5,2400,3),lever:()=>hiss(.05,.4,900,4),fuse_up:()=>{hiss(.06,.8,700,2);tone(180,.1,.2,'triangle')},fuse_blow:()=>{hiss(.5,1,500,.6);tone(220,.7,.3,'sawtooth',40)},crank_tick:()=>hiss(.03,.35,1800,6),
 pop:()=>tone(300+Math.random()*500,.05,.18,'triangle',900),pop_burst:()=>{for(let i=0;i<7;i++)tone(300+Math.random()*600,.05,.2,'triangle',900,i*.04)},splutter:()=>{hiss(.3,.5,350,2);hiss(.2,.4,300,2,.3)},
 door_shut:()=>{hiss(.18,1.2,160,1);tone(90,.2,.5,'sine',50)},key:()=>[1320,1760,2640].forEach((f,i)=>tone(f,.5,.12,'sine',f,i*.07)),curtain:()=>hiss(.9,.4,800,.7),prop_slide:()=>hiss(.09,.15,300,2),prop_row:()=>hiss(.09,.9,260,2),
 match:()=>{tone(523,.25,.16,'triangle');tone(784,.4,.16,'triangle',784,.08)},unmatch:()=>tone(300,.15,.1,'triangle',240),hidden_door:()=>{hiss(1.4,.7,140,1);tone(60,1.4,.4,'sine',45)},
 tram_bell:()=>{[0,.22,.6,.82].forEach(w=>{tone(1480,.35,.16,'sine',1470,w);tone(2210,.2,.07,'sine',2200,w)})},tram_pass:()=>hiss(2.4,.5,220,.8),blind_shut:()=>hiss(.2,.6,1100,1),blind_snap:()=>{hiss(.07,1,1700,1);tone(700,.12,.2,'square',1400)},
 cat_meow:()=>tone(560,.4,.16,'triangle',380),cat_push:()=>hiss(.5,.25,500,3),toss:()=>{for(let i=0;i<4;i++)hiss(.03,.4,2600,3,.12+i*.05)},tray_slosh:()=>hiss(.25,.22,650,1.4),tray_move:()=>{hiss(.2,.4,900,1);tone(400,.1,.1)},lid:()=>hiss(.09,.8,400,2),
 photo_ruined:()=>{tone(330,.3,.2,'triangle',300);tone(247,.6,.2,'triangle',220,.3)},photo_ready:()=>{tone(660,.3,.15);tone(990,.6,.15,'sine',990,.15)},reveal:()=>tone(55,3.5,.6,'sine',48),note:()=>tone(900,.12,.12,'triangle',1100),react:()=>tone(620,.16,.16,'triangle',930),peek:()=>hiss(.25,.3,2200,1)};
function sfx(n,gap=0){if(!ac||muted)return;if(gap&&last[n]>T-gap)return;last[n]=T;try{shot(n)||FX[n]?.()}catch{}}
const heardBy=r=>solo?view===r:role===r;const fx=(r,n,g)=>heardBy(r)&&sfx(n,g);

/* ---------- flow ---------- */
const INTRO=[null,
 {h:'The popcorn',l:[['n','The lobby is empty. The popcorn machine isn’t.'],['e','I found the fuse box. I’m going to touch it.']]},
 {h:'The projector',l:[['n','This is evidence now.'],['e','There’s popcorn in my shoes. I’m on the second floor.']]},
 {h:'The darkroom',l:[['e','We made a cat.'],['n','And a door opened. I have questions for the architect.']]},
 {h:'',l:[]},{h:'',l:[]}];
const GOAL=[null,
 {n:'There’s a key on the high shelf. The popcorn machine is the only thing that works.',e:'You control the cinema’s power and can see the heat. Nora has the crank.'},
 {n:'Elis can see the shadows. You can only move the props, and that light is in your eyes.',e:'Fill the dotted outline with shadows. You aim the light, Nora moves the props.'},
 {n:'Keep the light out of the darkroom. Watch the window, the door and the cat.',e:'Develop the film: rock each tray, then move on at the right moment. Cover it if light gets in.'},
 {n:'Hold the photo together.',e:'Hold the photo together.'},{n:'',e:''}];
const HINT=[null,
 {n:['Those street doors are letting your popcorn out.','Keep the crank turning, steady. Ask Elis where the needle is.','A tidy bucket won’t reach that shelf. You need far too much popcorn.'],e:['More power means more heat. Cranking cools it down.','The label says “Do not”. When has that ever stopped anyone?','Keep the needle in “Do not” while Nora cranks. If she stops, turn it down fast.']},
 {n:['You’re facing the seats, so your left is Elis’s right.','Dragging a prop towards you makes its shadow smaller.','The vase is a body. The crown could be ears.'],e:['Too big? Ask Nora to pull it towards herself, away from the light.','Try the light a little up and to the right of the middle.','Body: vase. Head: globe. Ears: crown. Tail: walking stick.']},
 {n:['Tap the floor to toss popcorn. The cat always follows food.','Shut the blind when you hear the tram bell. It won’t stay shut.','Cat not in sight? It’s in the vent. Toss popcorn next to the crate.'],e:['Drag side to side on a tray to rock it.','Move the film on when the ring turns gold.','Light coming in? Hold the lid until it’s dark again.']},
 {n:['Press and hold on the photo, both of you.'],e:['Press and hold on the photo, both of you.']},{n:[''],e:['']}];
function go(s,quiet){const was=st;st=s;S=fresh(s);stageT=0;hints=0;D=disp();drag=null;said={};if(s===1)Object.assign(stats,{trips:0,cat:0,sheets:0,peeks:3,time:0});
 trans=s<4?transMax:s===4?2.5:0;transMax=s===4?2.5:4.5;if(s>1)filmEnd(true);else if(filmWanted(was))filmStart();if(s<4&&!film)sfx(s===3?'hidden_door':'curtain');peekIn=0;ui();save();touch();pub(true)}
const win=s=>{if(st===s)go(s+1)};
function ui(){document.body.classList.toggle('on',!!role||solo);$('credits').hidden=!(st===5||!$('menu').hidden);$('credits').open=st===5&&innerHeight>560;$('goal').textContent=st?GOAL[st][view]:'';$('swap').hidden=!solo;$('swap').textContent='Go to '+NAME[opp(view)];$('show').hidden=solo;$('show').textContent=`Show me (${stats.peeks})`;$('show').disabled=stats.peeks<1||st<1||st>3;fit()}
function menu(msg){$('menu').hidden=false;if(msg)$('mt').textContent=msg;ui()}
function start(r){audio();filmPrime();role=view=r;$('menu').hidden=true;st=0;dirty=true;save();pub(true);if(room)onPeers(room.peers());if(!st&&mate)go(1);ui()}

/* ---------- simulation ---------- */
const disp=()=>({lvl:0,heat:0,lx:FRESH[2].e.lx,ly:FRESH[2].e.ly,px:[...FRESH[2].n.px],row:[...FRESH[2].n.row],pw:0,a:0,cx:640,door:0,blind:0,tilt:0,light:0,dopen:1,lock:0,shake:0,tray:0,z:1});
let D=disp(),pops=[],puffs=[],lastCrank=0;
const tripped=()=>S.n.trips>S.e.rst;
// projector geometry: shadow = light + (prop - light) * M
const MAG=[1.25,1.6,2.1],AIM=[50,-85],GOALS=[{t:[0,100],m:1.6},{t:[-15,-46],m:1.25},{t:[-15,-134],m:2.1},{t:[146,88],m:1.25}],ROWOK=[1,0,2,0],SIZE=[1,1.12,1.0,1.15];
const PY=GOALS.map((g,i)=>AIM[1]+(g.t[1]-AIM[1])/MAG[ROWOK[i]]);
const shadow=(i,o)=>{const m=lerp(MAG[Math.floor(o.row[i])],MAG[Math.ceil(o.row[i])],o.row[i]%1);return{x:o.lx+(o.px[i]-o.lx)*m,y:o.ly+(PY[i]-o.ly)*m,s:SIZE[i]*m/MAG[ROWOK[i]]}};
function sim(dt){
 const n=S.n,e=S.e,live=linked()&&trans<=0;stageT+=dt;const slow=solo?.4:1;
 if(!live)return;if(st<4&&(solo||role==='n')){stats.time+=dt}
 if(st===1){
  if(plays('n')){n.c=R(Math.min(11,lerp(n.c,crankA/dt,1-Math.exp(-dt*5))),2);crankA=0;
   const pw=tripped()?0:e.pw,target=pw*14-n.c*6;n.heat=clamp(n.heat+(target-n.heat)*.5*dt*(target>n.heat?slow:1),0,104);
   if(n.heat>=100&&!tripped()){n.trips=Math.max(n.trips,e.rst)+1;stats.trips++;n.heat=55;fx('n','fuse_blow');fx('n','pop_burst');say('n','Elis. It’s very dark, and it smells of burnt butter.','trip')}
   const on=n.c>1.2;let v=-.35;if(on&&n.heat>70)v=n.c*(n.heat-55)*.031;else if(on&&n.heat>28&&n.lvl<12)v=1.4;
   if(n.door)v-=Math.max(0,n.lvl-14)*.6;n.lvl=clamp(n.lvl+v*dt,0,100);
   if(n.door&&n.lvl>16)say('n','It’s all rolling out into the street. A dog is thrilled.','roll');
   if(on&&n.heat<28&&n.c>4){say('n','I’m cranking. It’s coughing at me.','cough');fx('n','splutter',1.6)}
   if(n.lvl>45&&!said.mid){fx('n','float');say('n','I appear to be floating.','mid');said.mid=1e9}
   if(n.lvl>78&&!said.hi){say('n','Don’t stop! I can nearly reach it!','hi');said.hi=1e9}touch()}
  if(plays('e')){if(tripped()&&e.fu.every(Boolean)&&!e.dead){e.dead=1;e.fu=[0,0,0];e.pw=0;fx('e','fuse_blow');flash();touch()}
   if(!tripped())e.dead=0;if(n.lvl>55&&!said.vent){say('e','Nora. There’s popcorn coming out of my vent.','vent');said.vent=1e9}}
 }
 if(st===2&&plays('e')){const o={lx:e.lx,ly:e.ly,px:n.px,row:n.row};const hit=GOALS.map((g,i)=>{const q=shadow(i,o),k=e.hit[i]?26:20;return+(n.row[i]===ROWOK[i]&&Math.abs(q.x-g.t[0])<k&&Math.abs(q.y-g.t[1])<k)});
  hit.forEach((h,i)=>{if(h!==e.hit[i]){fx('e',h?'match':'unmatch');touch()}});e.hit=hit;const c=hit.reduce((a,b)=>a+b,0);
  if(c===2&&!said.two){say('e','That’s starting to look like something. A lamp? A bishop?','two');said.two=1e9}if(c===3&&!said.three){say('e','Nora, it’s a cat. The secret door wants a cat.','three');said.three=1e9}
  e.hold=c===4?e.hold+dt:0;if(e.hold>1.1)win(2)}
 if(st===3){
  if(plays('n'))corridor(dt*(solo?.5:1),dt);
  if(plays('e')){const slosh=Math.min(1,rock);rock=Math.max(0,rock-dt*1.6);const open=!e.cov;
   if(e.tray===1&&open)e.dev+=dt*(slosh>.12?4.2:.8);if(e.tray===2&&open&&slosh>.12)e.stp=Math.min(100,e.stp+dt*18);if(e.tray===3&&open&&slosh>.12)e.fix=Math.min(100,e.fix+dt*11);
   if(e.tray&&open&&n.light>.05)e.fog+=n.light*dt*19*(solo?.6:1);e.tilt=R(Math.sin(T*7)*slosh,2);
   if(n.light>.3&&e.tray&&open)say('e','Light! Nora, light!','light');
   if(e.dev>100&&!said.dark&&e.tray===1){say('e','It’s getting dark. Too dark.','dark')}
   if(n.jump>=1&&!jumped){jumped=true;if(e.tray){e.fog+=22;rock=1;say('e','The cat is in the developer. The cat is IN the developer.','jump')}fx('e','cat_meow');fx('e','tray_slosh')}if(n.jump<1)jumped=false;
   if(e.fog>=100||e.dev>=125){e.bin=[...e.bin.slice(-3),e.dev>=125?1:0];stats.sheets++;fx('e','photo_ruined');say('e',e.dev>=125?'Overdone. That one’s just a photo of night.':'Ruined. That one’s mostly thumb.');Object.assign(e,{tray:0,dev:0,stp:0,fix:0,fog:0})}
   if(e.fix>=100)win(3);if(e.tray||n.light)touch()}
 }
 if(st===4){if(plays('e')){const both=solo?(n.h||e.h):n.h&&e.h;e.z=clamp(e.z+(both||e.z>=.49?dt/3:-dt/5),0,1);touch()}}
}
let jumped=false,rock=0,crankA=0,catT=3,blindT=0,wasTram=14;
function corridor(dt,real){const n=S.n;catT-=dt;touch();
 n.tram-=dt;if(wasTram>3.2&&n.tram<=3.2){fx('n','tram_bell')}if(wasTram>0&&n.tram<=0)fx('n','tram_pass');wasTram=n.tram;if(n.tram<-2.6)n.tram=wasTram=11+Math.random()*5;
 if(n.blind){blindT-=dt;if(blindT<=0){n.blind=0;fx('n','blind_snap')}}
 if(n.bag<5){bagT+=real;if(bagT>3.2){bagT=0;n.bag++}}
 const walk=(x,then)=>{const d=x-n.cx;n.dir=d<0?-1:1;const s=230*dt;if(Math.abs(d)<=s){n.cx=x;then()}else {n.cx=R(n.cx+Math.sign(d)*s,1);fx('n','cat_step',.22)}};
 if(n.treat>=0&&n.cat!=='eat'&&!(n.cat==='vent'&&n.treat>640)){if(n.cat==='vent'){n.cat='walk';n.jump=0;n.cx=300}n.cat='walk';walk(n.treat,()=>{n.cat='eat';catT=2.6;fx('n','cat_meow')})}
 else if(n.cat==='eat'){if(catT<=0){n.treat=-1;n.cat='sit';catT=1.6+Math.random()*2}}
 else if(n.cat==='sit'||n.cat==='walk'){if(n.cat==='walk'){n.cat='sit';catT=1}if(catT<=0){n.cat=Math.random()<.62||plan==='toVent'?'toDoor':'toVent';plan=n.cat}}
 else if(n.cat==='toDoor')walk(1500,()=>{n.cat='door';fx('n','cat_push');stats.cat++;say('n',['The cat is a suspect.','It has paws and no respect for police work.','I closed that door. I remember closing it.'][stats.cat%3],'door')});
 else if(n.cat==='toVent')walk(225,()=>{n.cat='vent';n.jump=0;say('n','Where did the cat go?','vent')});
 else if(n.cat==='door')n.door=Math.min(1,n.door+dt*.7);
 else if(n.cat==='vent'){n.jump=R(n.jump+dt/7.5,3);if(n.jump>=1.12){n.cat='sit';n.cx=300;n.jump=0;catT=2}}
 const tram=n.tram<=0&&!n.blind?1:0;n.light=R(Math.max(n.door*.8,tram),2)}
let bagT=0,plan='toVent';

/* ---------- input ---------- */
const ptr={x:-99,y:-99,down:false};let drag=null;
const inR=(x,y,a,b,w,h)=>x>=a&&x<=a+w&&y>=b&&y<=b+h,near=(x,y,a,b,r)=>Math.hypot(x-a,y-b)<r;
const padX=x=>clamp((x-1640)/130*160,-160,160),padY=y=>clamp((y-915)/80*140,-140,140);
const ROWY=[960,810,690],ROWS=[1.5,1.2,.95],ROWX=[2.9,2.4,1.95];
const propXY=(i,o=S.n)=>{const r=o.row[i],l=(A)=>lerp(A[Math.floor(r)],A[Math.ceil(r)],r%1);return{x:960-o.px[i]*l(ROWX),y:l(ROWY)-95*l(ROWS),s:l(ROWS)}};
function hot(x,y){const n=S.n,e=S.e;if(st===1&&view==='n'){if(near(x,y,1262,620,140))return'crank';if(near(x,y,1600,268,100))return'key';if(inR(x,y,70,262,430,560))return'door';if(inR(x,y,590,262,230,540))return'curtain'}
 if(st===1&&view==='e'){if(inR(x,y,530,280,220,620))return'lever';for(let i=0;i<3;i++)if(inR(x,y,1425+i*120,380,110,240))return'fuse'+i}
 if(st===2&&view==='e'&&inR(x,y,1460,790,360,250))return'pad';
 if(st===2&&view==='n'){let b=null,d=150;for(let i=0;i<4;i++){const p=propXY(i),q=Math.hypot(x-p.x,y-p.y);if(q<d){d=q;b='prop'+i}}return b}
 if(st===3&&view==='n'){if(inR(x,y,1440,320,330,660))return'dark';if(inR(x,y,690,200,360,400))return'blind';if(y>560)return'floor'}
 if(st===3&&view==='e'){for(let i=1;i<4;i++)if(inR(x,y,345+(i-1)*495-225,560,450,330))return'tray'+i;if(near(x,y,1690,495,150))return'lid'}
 if(st===4)return'photo';if(st===5&&inR(x,y,650,730,300,100))return'again';if(st===5&&inR(x,y,970,730,300,100))return'swapped';return null}
function down(x,y){const n=S.n,e=S.e,h=hot(x,y);if(trans>0||!st||!linked())return;drag={h,x,y,a:Math.atan2(y-620,x-1262)};
 if(h==='key'){if(n.lvl>=88){sfx('key');win(1)}else{sfx('click');say('n',n.lvl>40?'Nearly. More popcorn. I never thought I’d say that.':'Out of reach. I’m a detective, not a giraffe.','key')}}
 if(h==='door'){n.door=n.door?0:1;sfx('door_shut');D.shake=.5}
 if(h==='curtain'){sfx('click');D.lock=1;say('n','Locked. The key is up there, being smug.','cur')}
 if(h?.startsWith('fuse')){const i=+h[4];if(tripped()&&!e.fu[i]){e.fu[i]=1;sfx('fuse_up');if(e.fu.every(Boolean)){e.rst=n.trips;e.dead=0;say('e','Power’s back. Nobody tell the insurance people.','back');flash()}}else sfx('click')}
 if(h?.startsWith('prop')){sfx('prop_row');drag.i=+h[4];const p=propXY(drag.i);drag.dx=p.x-x;drag.dy=p.y-y}
 if(h==='dark'){if(n.cat==='door'){sfx('cat_meow');say('n','I can’t shut it. There’s a cat in it.','stuck')}else if(n.door){n.door=0;sfx('door_shut');D.shake=.4}else sfx('click')}
 if(h==='blind'){n.blind=1;blindT=5.2;sfx('blind_shut')}
 if(h==='floor'){if(n.bag>0){n.bag--;n.treat=Math.round(clamp(x,120,1240));sfx('toss')}else{sfx('click');say('n','Out of popcorn. Unthinkable, an hour ago.','bag')}}
 if(h?.startsWith('tray')){const i=+h[4];if(i===e.tray+1&&(i===1||(i===2&&e.dev>=78)||(i===3&&e.stp>=100))){e.tray=i;sfx('tray_move');rock=0}else if(i>e.tray){sfx('click');say('e',i===1?'':e.tray===0?'The film goes in the first tray.':e.tray===1&&i===2?'Not yet. The ring should be gold.':'One tray at a time. I’m a professional.','tr')}}
 if(h==='lid'){e.cov=1;sfx('lid')}if(h==='photo')S[view].h=1;
 if(h==='again'||h==='swapped'){sfx('click');run++;if(h==='swapped'&&!solo)role=view=opp(role);go(1)}move(x,y);touch()}
function move(x,y){if(!drag)return;const n=S.n,e=S.e,h=drag.h;
 if(h==='crank'){const a=Math.atan2(y-620,x-1262);let d=a-drag.a;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;drag.a=a;n.a=R((n.a+d)%TAU,3);crankA+=Math.abs(d);if(Math.abs(d)>.001&&(lastCrank+=Math.abs(d))>.55){lastCrank=0;sfx('crank_tick')}}
 if(h==='lever'&&!tripped()){const p=clamp((840-y)/51,0,10);if(Math.floor(p)!==Math.floor(e.pw))sfx('lever');e.pw=R(p,1)}
 if(h==='pad'){e.lx=R(padX(x),1);e.ly=R(padY(y),1)}
 if(drag.i!=null){const i=drag.i,fy=y+drag.dy+95*ROWS[n.row[i]],r=fy>885?0:fy>750?1:2;if(r!==n.row[i]){n.row[i]=r;sfx('prop_row')}else if(Math.abs(x-drag.x)>30){drag.x=x;sfx('prop_slide')}n.px[i]=R(clamp((960-x-drag.dx)/ROWX[n.row[i]],-230,230),1)}
 if(h?.startsWith('tray')&&+h[4]===e.tray){rock=Math.min(1.3,rock+Math.abs(x-drag.x)/420);drag.x=x;if(rock>.3)sfx('tray_slosh',.45)}
 touch()}
function up(){if(!drag)return;if(drag.h==='lid'){S.e.cov=0;sfx('lid')}if(drag.h==='photo')S[view].h=0;drag=null;touch()}
let scale=1;const pt=ev=>{const b=cv.getBoundingClientRect();return[(ev.clientX-b.left)/b.width*W,(ev.clientY-b.top)/b.height*H]};
cv.addEventListener('pointerdown',ev=>{ev.preventDefault();audio();try{cv.setPointerCapture(ev.pointerId)}catch{}[ptr.x,ptr.y]=pt(ev);ptr.down=true;down(ptr.x,ptr.y)});
cv.addEventListener('pointermove',ev=>{const all=ev.getCoalescedEvents?.()||[];for(const q of all.length&&drag?.h==='crank'?all:[ev]){[ptr.x,ptr.y]=pt(q);move(ptr.x,ptr.y)}if(peekOut>0)touch();cv.style.cursor=drag?'grabbing':hot(ptr.x,ptr.y)?'pointer':'default'});
for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,()=>{ptr.down=false;up()});
cv.addEventListener('contextmenu',ev=>ev.preventDefault());

/* ---------- drawing ---------- */
const seats=(g,y,c,s=1)=>{for(let i=-1;i<17;i++)rect(g,i*120*s+20,y,104*s,130*s,c,26)};
function vignette(g,a=.55){const v=g.createRadialGradient(960,480,420,960,540,1180);v.addColorStop(0,'#12030c00');v.addColorStop(1,`rgba(18,3,12,${a})`);g.fillStyle=v;g.fillRect(0,0,W,H)}
function lobbyView(g,t){const n=S.n,e=S.e,dead=tripped(),heat=D.heat,sh=heat>72?Math.sin(t*50)*(heat-70)*.09:0;
 rect(g,0,0,W,H,'#8f1230');for(let i=0;i<16;i++)rect(g,i*128,0,64,800,'#83102b');rect(g,0,770,W,40,'#c98a1a');rect(g,0,810,W,270,'#4a0d24');for(let i=0;i<14;i++)poly(g,[[i*150-40,1080],[i*150+40,1080],[i*140+60,810],[i*140+10,810]],'#5a112d');
 rect(g,60,330,270,480,'#c98a1a',14);n.door?(rect(g,80,350,230,460,'#24124a'),glow(g,195,520,150,'#ffd98a55'),[0,1,2,3,4,5].forEach(i=>circ(g,90+(i*83+t*22)%210,360+(i*137+t*70)%430,5,'#fff')),poly(g,[[80,350],[112,390],[112,850],[80,810]],'#6b3a1c'),poly(g,[[310,350],[278,390],[278,850],[310,810]],'#6b3a1c')):(rect(g,80,350,112,460,'#6b3a1c'),rect(g,198,350,112,460,'#6b3a1c'),rect(g,100,380,72,220,'#2f8f9a',6),rect(g,218,380,72,220,'#2f8f9a',6),circ(g,180,620,8,'#f2b33d'),circ(g,210,620,8,'#f2b33d'));
 text(g,'STREET',195,300,30,'#f2b33d','center','Limelight,serif',400);
 rect(g,370,310,280,500,'#c98a1a',10);for(let i=0;i<7;i++)rect(g,386+i*36,330,34,480,i%2?'#0f5c63':'#12727a');rect(g,440,560,140,50,'#f2b33d',8);text(g,'LOCKED',510,586,26,'#2a0b1c');
 rect(g,1300,330,540,26,'#c98a1a',5);rect(g,1350,356,20,70,'#8a5a12');rect(g,1770,356,20,70,'#8a5a12');for(let i=0;i<4;i++)rect(g,1330+i*52,258-(i%2)*18,40,72+(i%2)*18,['#2f8f9a','#ffe9c9','#c4122f','#2f8f9a'][i],8);
 const r=n.lvl>=88;if(r||Math.sin(t*2)>.6)glow(g,1600,285,r?130+Math.sin(t*6)*20:70,'#ffe08a99');at(g,1600,285+(r?Math.sin(t*6)*5:0),1,()=>{g.strokeStyle='#ffd84a';g.lineWidth=11;g.beginPath();g.arc(-28,0,20,0,TAU);g.stroke();line(g,[[-8,0],[48,0]],'#ffd84a',10);line(g,[[32,0],[32,18]],'#ffd84a',9);line(g,[[47,0],[47,22]],'#ffd84a',9)});
 rect(g,1270,640,650,34,'#f2b33d',6);rect(g,1290,674,630,270,'#0f5c63');for(let i=0;i<4;i++)rect(g,1320+i*150,710,120,190,'#12727a',8);
 cat(g,1750,330,1.15,t,'sit',-1);
 g.save();g.translate(sh,Math.abs(sh)*.4);rect(g,800,880,40,60,'#2a0b1c');rect(g,1040,880,40,60,'#2a0b1c');rect(g,760,640,360,260,'#c4122f',18);rect(g,760,640,360,40,'#f2b33d',10);text(g,'POPCORN',940,745,54,'#ffe9c9','center','Limelight,serif',400);text(g,'Do not overfill',940,810,24,'#f7b9a8');
 rect(g,790,380,300,260,dead?'#3a2430':'#ffd98a');if(!dead)glow(g,940,470,200,'#fff0b899');const inn=clamp(D.lvl*2.2+18,18,225);g.save();g.beginPath();g.rect(790,380,300,260);g.clip();for(let i=0;i<60;i++){const c=i%10,q=Math.floor(i/10);kernel(g,800+c*32+(q%2)*12,640-inn+q*30+(heat>60?Math.sin(t*20+i)*4:0),19,i)}g.restore();poly(g,[[880,380],[1000,380],[980,450],[900,450]],'#8a939b');rect(g,760,330,360,54,'#c4122f',12);poly(g,[[790,330],[1090,330],[1040,285],[840,285]],'#f2b33d');
 if(heat>60&&!dead)for(let i=0;i<6;i++){const q=(t*.5+i/6)%1;circ(g,940+Math.sin(i*4+q*5)*50,280-q*190,14+q*38,`rgba(255,240,220,${.3*(1-q)*(heat-55)/45})`)}g.restore();
 // popcorn sea, with Nora riding it
 const y=940-D.lvl*5.3,wob=Math.sin(t*2)*4;if(D.lvl>1.5){nora(g,1330,y+26+wob,1.42,t,D.lvl>60?'wow':'ok');g.fillStyle='#f1d796';g.beginPath();g.moveTo(-10,1090);for(let x=-10;x<=1930;x+=48)g.lineTo(x,y+Math.sin(x*.011+t*.7)*9+Math.abs(x-940)*.02);g.lineTo(1930,1090);g.fill();
  const rows=Math.min(5,1+Math.floor(D.lvl/12));for(let q=rows-1;q>=0;q--)for(let i=0;i<41;i++){const x=i*48+(q%2)*24;kernel(g,x,y+q*44+Math.sin(x*.011+t*.7)*9+Math.abs(x-940)*.02+rnd(i+q*50)*14,27,i+q*41)}}
 else nora(g,1330,940,1.42,t);
 for(const p of pops)kernel(g,p.x,p.y,15,p.i);
 circ(g,1262,620,40,'#8a939b');at(g,1262,620,1,()=>{g.rotate(D.a);line(g,[[0,0],[90,0]],'#cfd6db',22);circ(g,90,0,28,drag?.h==='crank'?'#ffd84a':'#f2b33d');circ(g,90,0,12,'#c98a1a')});circ(g,1262,620,15,'#cfd6db');
 if(!dead&&n.c<.5&&stageT<14&&trans<=0){g.strokeStyle=`rgba(255,233,201,${.35+.3*Math.sin(t*4)})`;g.lineWidth=7;g.beginPath();g.arc(1262,620,140,t*2,t*2+4.4);g.stroke()}
 if(dead){rect(g,0,0,W,H,'#10041acc');circ(g,1316,y-180,0,'#fff');for(const x of[1320,1348])circ(g,x,Math.min(y,940)-250,7,'#fff')}else{const f=heat>80?Math.random()*.25:0;rect(g,0,0,W,H,`rgba(18,3,12,${.16-e.pw*.012+f})`)}vignette(g)}
function boothView(g,t){const n=S.n,e=S.e,dead=tripped();rect(g,0,0,W,H,'#0d3b52');for(let i=0;i<9;i++)rect(g,i*220,0,8,850,'#0b3247');rect(g,0,850,W,230,'#082433');
 rect(g,440,170,1400,760,'#123f3f',22);rect(g,460,190,1360,720,'#1b5a5a',16);text(g,'FUSE BOX',1130,238,40,'#f2b33d','center','Limelight,serif',400);
 rect(g,150,130,230,150,'#08202e',10);for(let i=0;i<4;i++)rect(g,165,148+i*32,200,14,'#24566a',5);if(D.lvl>50){const k=(D.lvl-50)/50;for(let i=0;i<k*26;i++)kernel(g,150+(i*61)%230,860+rnd(i)*40-k*30,22,i);for(let i=0;i<5;i++){const q=(t*.9+i/5)%1;kernel(g,200+i*32,280+q*q*600,17,i)}}
 elis(g,280,960,1.5,t,dead?'wow':D.heat>85?'wow':'ok');
 rect(g,600,320,80,530,'#0a2c33',40);for(let i=0;i<=10;i++)line(g,[[700,840-i*51],[i%5?716:730,840-i*51]],'#a9d6d0',5);text(g,'MAX',640,290,28,'#ffe9c9');text(g,'OFF',640,882,28,'#ffe9c9');const ly=840-D.pw*51;rect(g,626,ly,28,850-ly,'#f2b33d',14);rect(g,560,ly-34,160,68,drag?.h==='lever'?'#ff5a4a':'#c4122f',18);rect(g,580,ly-6,120,10,'#ffe9c9',5);
 circ(g,1110,520,250,'#0a2c33');const A=v=>Math.PI*.8+v/100*Math.PI*1.4,arc=(a,b,c)=>{g.strokeStyle=c;g.lineWidth=44;g.lineCap='butt';g.beginPath();g.arc(1110,520,205,A(a),A(b));g.stroke()};arc(0,30,'#5aa7d6');arc(30,70,'#e9c778');arc(70,100,'#c4122f');
 text(g,'Cold',970,632,28,'#a9d6d0');text(g,'Tasty',1110,392,30,'#e9c778');text(g,'Do not',1205,622,30,'#ff8a7a');
 at(g,1110,520,1,()=>{g.rotate(A(D.heat)+(D.heat>85?Math.sin(t*60)*.03:0));poly(g,[[-30,-9],[190,-3],[190,3],[-30,9]],'#ffe9c9')});circ(g,1110,520,24,'#f2b33d');text(g,'POPCORN HEAT',1110,820,28,'#ffe9c9');
 for(let i=0;i<3;i++){const x=1480+i*120,u=e.fu[i];rect(g,x-46,390,92,220,'#0a2c33',14);rect(g,x-30,u?405:505,60,90,u?'#7fd6cf':'#c4122f',10);circ(g,x,650,15,u?'#8ee08a':Math.sin(t*9)>0?'#ff5a4a':'#5a1a1a')}text(g,dead?'Push them back up!':'FUSES',1600,340,30,dead?'#ffb35c':'#ffe9c9');
 if(dead)rect(g,0,0,W,H,'#0a0a1a77');vignette(g)}
function catShape(g,draw){GOALS.forEach((q,i)=>draw(i,960+q.t[0]*1.5,450+q.t[1]*1.5,SIZE[i]*1.5))}
let outline=null;function dotted(){if(outline)return outline;const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},a=mk(),b=mk(),g=a.getContext('2d'),h=b.getContext('2d');catShape(g,(i,x,y,s)=>prop(g,i,x,y,s,'#fff'));
 for(let i=0;i<48;i++){const q=i/48*TAU;h.drawImage(a,Math.cos(q)*7,Math.sin(q)*7)}h.globalCompositeOperation='destination-out';h.drawImage(a,0,0);h.globalCompositeOperation='source-in';h.fillStyle='#c4122f';h.fillRect(0,0,W,H);h.globalCompositeOperation='destination-out';h.lineWidth=9;for(let i=0;i<150;i++){h.beginPath();h.moveTo(i*30-900,0);h.lineTo(i*30,H);h.stroke()}return outline=b}
function screenView(g,t){rect(g,0,0,W,H,'#2a0b1c');rect(g,150,40,1620,800,'#8f1230');for(let i=0;i<4;i++){rect(g,150+i*24,40,22,800,i%2?'#6d1433':'#a81c40');rect(g,1674+i*24,40,22,800,i%2?'#6d1433':'#a81c40')}
 g.save();g.beginPath();g.rect(240,90,1440,720);g.clip();rect(g,240,90,1440,720,'#f6e3b0');glow(g,960+D.lx*1.5,450+D.ly*1.5,760,'#fffbe8ff');
 for(let i=0;i<4;i++){const q=shadow(i,D),ok=S.e.hit[i];g.globalAlpha=.93;prop(g,i,960+q.x*1.5,450+q.y*1.5,q.s*1.5,ok?'#23102e':'#5a3f62')}g.globalAlpha=.9;g.drawImage(dotted(),0,0);g.globalAlpha=1;
 if(S.e.hit.every(Boolean))for(const x of[-28,14])circ(g,960+x*1.5+3,450-50*1.5,11,'#ffd84a');for(let i=0;i<5;i++)circ(g,300+rnd(i+Math.floor(t*12))*1300,100+rnd(i*7+Math.floor(t*12))*700,3,'#a8895c66');g.restore();
 seats(g,880,'#1a0612');poly(g,[[840,1080],[900,960],[1020,960],[1080,1080]],'#33212b');circ(g,960+D.lx*.3,965,40,'#8a939b');circ(g,960+D.lx*.3,955,24,'#fffbe8');
 rect(g,1470,800,340,240,'#123f3f',18);rect(g,1490,820,300,195,'#0a2c33',12);line(g,[[1640,830],[1640,1005]],'#1f5a5a',3);line(g,[[1500,915],[1780,915]],'#1f5a5a',3);const kx=1640+D.lx/160*130,ky=915+D.ly/140*80;circ(g,kx,ky,34,drag?.h==='pad'?'#ffd84a':'#f2b33d');circ(g,kx,ky,14,'#fff4c8');text(g,'Aim the light',1640,1062,26,'#ffe9c9');elis(g,240,1130,1.35,t,'ok');vignette(g,.35)}
function stageView(g,t){rect(g,0,0,W,H,'#1d0714');for(let i=0;i<3;i++)seats(g,330+i*70,['#3a0b20','#4a0d24','#5a112d'][i],.9+i*.1);cat(g,430,440,.8,t);
 const gx=960-D.lx*1.1,gy=170+D.ly*.5;poly(g,[[gx-16,gy],[gx+16,gy],[1960,1080],[-40,1080]],'#fff0b81c');glow(g,gx,gy,420,'#fff6d0cc');circ(g,gx,gy,40,'#fffbe8');
 poly(g,[[260,600],[1660,600],[1980,1080],[-60,1080]],'#7a4a24');for(let i=0;i<15;i++)line(g,[[260+i*100,600],[-60+i*146,1080]],'#64391a',4);[690,810,960].forEach((y,i)=>{const w=[620,730,870][i];line(g,[[960-w,y],[960+w,y]],'#e9c77855',7);text(g,['by the light','middle','by the screen'][i],Math.max(960-w+20,190),y-22,24,'#e9c778','left')});
 [0,1,2,3].sort((a,b)=>D.row[b]-D.row[a]).forEach(i=>{const p=propXY(i,D),l=drag?.i===i?14:0;g.globalAlpha=.4;g.fillStyle='#1d0714';g.beginPath();g.ellipse(p.x,p.y+98*p.s,92*p.s,17*p.s,0,0,TAU);g.fill();g.globalAlpha=1;if(i&&i!==3)rect(g,p.x-7*p.s,p.y+20*p.s,14*p.s,76*p.s,'#4a2a18');g.save();g.translate(p.x,0);g.scale(-1,1);prop(g,i,0,p.y-l+(i===2?-16:i===1?-24:0)*p.s,p.s*.95);g.restore()});
 poly(g,[[0,0],[190,0],[120,1080],[0,1080]],'#8f1230');poly(g,[[1920,0],[1730,0],[1800,1080],[1920,1080]],'#8f1230');line(g,[[1400,60],[1500,60]],'#0000',1);vignette(g,.45)}
function corridorView(g,t){const n=S.n;rect(g,0,0,W,H,'#2b3a5c');for(let i=0;i<10;i++)rect(g,i*200,0,100,820,'#273553');rect(g,0,800,W,24,'#c98a1a');rect(g,0,824,W,256,'#1b2338');
 const pass=n.tram<=0,q=clamp(-n.tram/2.6,0,1);rect(g,700,205,340,385,'#c98a1a',8);g.save();g.beginPath();g.rect(720,225,300,345);g.clip();rect(g,720,225,300,345,'#141c3a');for(let i=0;i<14;i++)circ(g,720+(i*71+t*14)%300,225+(i*97+t*60)%345,4,'#fff');if(n.tram<3.2&&!pass)glow(g,730,480,150+(3.2-n.tram)*60,'#ffe9a0aa');if(pass){glow(g,720+q*300,470,300,'#fff6d0ff');rect(g,560+q*320,400,260,130,'#2f8f9a',14)}
 const by=225+345*D.blind;rect(g,720,by-345,300,345,'#e9c778');for(let i=0;i<9;i++)line(g,[[720,by-345+i*40],[1020,by-345+i*40]],'#c9a552',4);circ(g,870,by+18,11,'#c4122f');g.restore();line(g,[[870,225],[870,570]],'#c98a1a66',6);
 if(pass&&D.blind<.5)poly(g,[[720,570],[1020,570],[1300+q*500,1080],[760+q*500,1080]],'#fff0b844');
 if(n.tram<3.2){rect(g,745,130,250,56,'#c4122f',10);text(g,pass?'TRAM!':'Tram coming',870,159,30,'#ffe9c9')}
 rect(g,60,640,330,300,'#6b4a2c',6);for(let i=0;i<3;i++)rect(g,75,660+i*92,300,72,'#83603c',4);rect(g,120,520,200,110,'#0f1526',8);for(let i=0;i<3;i++)rect(g,132,536+i*32,176,14,'#46557c',5);
 rect(g,1450,325,310,655,'#c98a1a',8);rect(g,1470,345,270,635,'#4a0a12');const o=D.door;glow(g,1605,640,170,'#ff3a3a55');at(g,1470,345,1,()=>{const w=270*(1-o*.72);poly(g,[[0,0],[w,o*46],[w,635+o*46],[0,635]],'#0f5c63');poly(g,[[w*.15,60],[w*.85,60+o*20],[w*.85,280+o*20],[w*.15,280]],'#12727a');circ(g,w*.86,345+o*30,13,'#f2b33d')});circ(g,1605,280,26,'#ff4a4a');glow(g,1605,280,120,'#ff4a4a88');text(g,'DARKROOM',1605,225,34,'#ffe9c9','center','Limelight,serif',400);
 if(n.treat>=0)for(let i=0;i<6;i++)kernel(g,n.treat+(i-2.5)*18,960+rnd(i)*16,13,i);
 nora(g,1240,985,1.4,t,n.cat==='door'?'wow':n.cat==='vent'?'flat':'ok');if(n.cat!=='vent')cat(g,D.cx,972,1.35,t,/to|walk/.test(n.cat)?'walk':n.cat==='eat'?'eat':'sit',n.cat==='door'?1:n.dir);
 rect(g,60,50,300,64,'#120a1ecc',32);for(let i=0;i<5;i++){g.globalAlpha=i<n.bag?1:.2;kernel(g,110+i*50,82,18,i)}g.globalAlpha=1;vignette(g)}
function darkView(g,t){const n=S.n,e=S.e;rect(g,0,0,W,H,'#3a0610');for(let i=0;i<12;i++)rect(g,i*170,0,85,H,'#33050e');glow(g,840,110,900,'#ff2a2a55');rect(g,800,0,80,50,'#1a0206');circ(g,840,70,34,'#ff6a5a');
 line(g,[[60,150],[700,185],[1380,150]],'#1a0206',5);e.bin.forEach((b,i)=>{at(g,170+i*165,170,1,()=>{g.rotate(Math.sin(t+i)*.05);rect(g,-60,0,120,150,'#d98a80',4);rect(g,-50,10,100,105,b?'#1a0206':'#ffd0c4');if(!b)i%2?cat(g,0,112,.8,0):(rect(g,-20,30,60,90,'#e09a8a',30));rect(g,-7,-16,14,34,'#1a0206',3)})});
 rect(g,1380,270,440,22,'#1a0206',4);[0,1,2].forEach(i=>rect(g,1400+i*62,205-i%2*20,44,66+i%2*20,'#5a0c18',8));
 if(n.cat==='vent'){const j=n.jump,s=j>.75?Math.sin(t*40)*4:0;if(j<1){cat(g,1680+s,272,1.3,t,'sit',-1);}else{const q=clamp((j-1)/.12,0,1);cat(g,lerp(1680,345+Math.max(0,e.tray-1)*495,q),lerp(272,700,q)-Math.sin(q*Math.PI)*220,1.4,t,'walk',-1)}if(j<1){rect(g,1580,310,200,16,'#1a0206',8);rect(g,1580,310,200*j,16,j>.6?'#ffd84a':'#ff8a7a',8)}}
 rect(g,0,640,W,440,'#220309');rect(g,0,640,W,22,'#4a0a14');
 for(let i=1;i<4;i++){const x=345+(i-1)*495,a=e.tray===i;at(g,x,745,1,()=>{if(a)g.rotate(D.tilt*.05);rect(g,-215,-125,430,250,'#8a1a22',20);rect(g,-195,-105,390,210,['#5a1420','#4a1a2a','#52202a'][i-1],12);for(let k=0;k<3;k++)line(g,[[-170,-60+k*55],[-60,-66+k*55+D.tilt*14],[60,-54+k*55-D.tilt*14],[170,-60+k*55]],'#ff8a7a33',5);
   if(a){const k=clamp(e.dev/85,0,1.4);g.save();g.translate(D.tilt*26,0);photo(g,-142,-92,276,184,k);if(e.dev>95)rect(g,-142,-92,276,184,`rgba(0,0,0,${clamp((e.dev-95)/32,0,.95)})`);if(e.fog)rect(g,-142,-92,276,184,`rgba(255,235,225,${clamp(e.fog/105,0,.95)})`);g.globalCompositeOperation='multiply';rect(g,-142,-92,276,184,'#ff9a8a');g.restore();if(e.cov){rect(g,-222,-132,444,264,'#1a0206',20);rect(g,-60,-18,120,36,'#5a0c18',18)}}});
  const v=[e.dev/100,e.stp/100,e.fix/100][i-1],rx=x,ry=950,gold=i===1&&a&&e.dev>=78&&e.dev<=100||i===2&&a&&e.stp>=100;g.strokeStyle='#5a0c18';g.lineWidth=17;g.lineCap='round';g.beginPath();g.arc(rx,ry,44,0,TAU);g.stroke();if(v>0){g.strokeStyle=gold?'#ffd84a':v>1?'#fff':'#ff6a5a';g.beginPath();g.arc(rx,ry,44,-Math.PI/2,-Math.PI/2+Math.min(1,v)*TAU);g.stroke()}text(g,String(i),rx,ry+2,38,'#ffd0c4');text(g,['Develop','Stop','Fix'][i-1],rx,1035,30,'#ffd0c4');
  if(i===e.tray+1&&(i===1||(i===2?e.dev>=78:e.stp>=100))){const b=Math.sin(t*7)*10;poly(g,[[x-32,555+b],[x+32,555+b],[x,595+b]],'#ffd84a')}}
 circ(g,1690,495,120,'#1a0206');circ(g,1690,495,104,e.cov?'#ffd84a':'#8a1a22');rect(g,1630,475,120,40,e.cov?'#c98a1a':'#5a0c18',20);text(g,'Hold the lid',1690,640,30,'#ffd0c4');
 if(D.light>.02){poly(g,[[1920,0],[1920,1080],[1920-1750*D.light,1080],[1920-900*D.light,0]],`rgba(255,244,214,${.6*D.light})`);rect(g,0,0,W,H,`rgba(255,244,214,${.16*D.light})`)}vignette(g,.5)}
function photoView(g,t){rect(g,0,0,W,H,'#0c0709');const z=S.e.z,k=clamp(stageT/3.5,0,1);D.z=1+2.4*z*z*(3-2*z);photo(g,300,60,1320,880,k,D.z,clamp((z-.94)/.06,0,1));
 if(z<1&&stageT>3.5){text(g,solo?'Press and hold':'Press and hold, both of you',960,1010,38,'#ffe9c9');[['n',560,'#d99a21'],['e',1360,'#1c8a8c']].forEach(([r,x,c])=>{circ(g,x,1010,26,'#33212b');if(S[r].h)circ(g,x,1010,22,c)})}}
function endView(g,t){rect(g,0,0,W,H,'#1d0714');glow(g,960,420,800,'#8f1230aa');text(g,'One button missing.',960,190,84,'#f2b33d','center','Limelight,serif',400);nora(g,420,900,1.9,t);elis(g,1500,900,1.9,t);cat(g,1700,900,1.5,t,'sit',-1);
 [['Time',Math.floor(stats.time/60)+' min '+Math.floor(stats.time%60)+' s'],['Fuses blown',stats.trips],['Doors opened by a cat',stats.cat],['Photos ruined',stats.sheets]].forEach(([a,b],i)=>{text(g,a,650,350+i*90,36,'#ffe9c9','left');text(g,b,1270,350+i*90,42,'#f2b33d','right')});
 rect(g,650,730,300,100,'#f2b33d',14);text(g,'Play again',800,782,38,'#2a0b1c');if(!solo){rect(g,970,730,300,100,'#1c8a8c',14);text(g,'Swap roles',1120,782,38,'#fff')}}
function scene(g,r,t){if(st===1)(r==='n'?(LOB?lobbyPainted:lobbyView):(BOO?boothPainted:boothView))(g,t);else if(st===2)(r==='n'?(RM.stage&&RM.corridor?stagePainted:stageView):(RM.screen&&RM.shapes?screenPainted:screenView))(g,t);else if(st===3)(r==='n'?(RM.corridor?corridorPainted:corridorView):(RM.darkroom&&RM.corridor?darkPainted:darkView))(g,t);else if(st===4)photoView(g,t);else if(st===5)endView(g,t);
 else{rect(g,0,0,W,H,'#1d0714');glow(g,960,500,800,'#8f123099');const w=!!role;nora(g,w?620:270,w?900:1000,w?2.3:2.5,t);elis(g,w?1300:1650,w?900:1000,w?2.3:2.5,t);if(w){text(g,'Waiting for '+NAME[opp(role)],960,180,68,'#f2b33d','center','Limelight,serif',400);text(g,NET.hosted?'Send them the link, or this code:  '+NET.code:'Your partner opens this same page on their own laptop.',960,260,34,'#ffe9c9')}}}
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function overlay(g,t){
 if(peekIn>0&&!solo&&st>0&&st<4&&trans<=0){const a=ease(clamp(Math.min(peekIn*3,1),0,1)),w=peekBig?1000:560,h=w*9/16,x=W-(w+40)*a,y=40;rect(g,x-12,y-12,w+24,h+24,'#ffe9c9',14);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.scale(w/W,w/W);scene(g,opp(role),t);const c=mate?.presence.cur;if(peekBig&&Array.isArray(c))circ(g,+c[0]||0,+c[1]||0,22,'#ffffffcc');g.restore();text(g,NAME[opp(role)]+'’s room',x+20,y+h-26,28,'#ffe9c9','left')}
 let y=st===4?120:st===3&&view==='e'?400:1010;for(const c of[...caps].reverse()){const k=clamp(Math.min(c.a*5,(c.d-c.a)*4),0,1);if(k<=0)continue;g.globalAlpha=k;let s=38;g.font=`700 ${s}px Figtree,sans-serif`;let w=g.measureText(c.t).width;if(w>1500){s*=1500/w;w=1500}const yy=y-(1-k)*-14;rect(g,960-w/2-34,yy-34,w+68,68,'#160510e6',34);circ(g,960-w/2-34,yy,16,c.w==='n'?'#e0a024':'#2fb3b5');text(g,c.t,960,yy+2,s,'#ffe9c9');g.globalAlpha=1;y-=st===4?-82:82}
 for(const s of stickers){const k=s.a<.25?ease(s.a/.25)*1.12:1;g.globalAlpha=clamp((2.4-s.a)*3,0,1);at(g,s.w==='n'?430:1490,430-s.a*30,k,()=>{g.rotate(Math.sin(s.a*9)*.05*Math.max(0,1-s.a));if(s.t==='♥'){g.fillStyle='#ff4a5e';g.beginPath();g.moveTo(0,70);g.bezierCurveTo(-140,-20,-70,-110,0,-45);g.bezierCurveTo(70,-110,140,-20,0,70);g.fill()}else{g.font='700 56px Figtree,sans-serif';const w=g.measureText(s.t).width+80;rect(g,-w/2,-52,w,104,s.w==='n'?'#e0a024':'#1c8a8c',52);text(g,s.t,0,3,56,s.w==='n'?'#2a0b1c':'#fff')}});g.globalAlpha=1}
 if(trans>0&&st<4){const I=INTRO[st],p=1-trans/transMax,c=ease(clamp(Math.min(p*5,(1-p)*5),0,1));for(const d of[-1,1]){const x=d<0?-970+970*c:W-970*c+0;rect(g,x,0,970,H,d<0?'#7a4a10':'#0d4a50');for(let i=0;i<8;i++)rect(g,x+i*122,0,60,H,d<0?'#6b400d':'#0b4147')}
  if(c>.9){const q=clamp((c-.9)*10,0,1);g.globalAlpha=q;rect(g,954,0,12,H,'#f2b33d');nora(g,470,1000,2.3,t,p>.5?'wow':'ok');elis(g,1450,1000,2.3,t,p>.5?'ok':'wow');text(g,I.h,960,130,92,'#ffe9c9','center','Limelight,serif',400);I.l.forEach(([w,s],i)=>{if(p>.2+i*.3){const a=ease(clamp((p-.2-i*.3)*9,0,1));g.globalAlpha=a*q;g.font='700 34px Figtree,sans-serif';const m=g.measureText(s).width+64,x=w==='n'?480:1440;rect(g,x-m/2,220,m,84,'#ffe9c9',42);poly(g,[[x-16,300],[x+16,300],[x,332]],'#ffe9c9');text(g,s,x,263,34,'#2a0b1c')}});g.globalAlpha=1}}
 if(trans>0&&st===4){rect(g,0,0,W,H,`rgba(5,2,4,${clamp(trans/1.6,0,1)})`)}
 if(st&&st<5&&!linked()){rect(g,0,0,W,H,'#12030ccc');text(g,NAME[opp(role)]+' dropped out. Waiting for them to come back.',960,540,44,'#ffe9c9')}}
let slowT=0,sharp=1;function pace(d){slowT=d>.024?slowT+d:Math.max(0,slowT-d*.5);if(slowT>1.5&&sharp>.5){sharp-=.2;slowT=0;fit()}}
function fit(){const m=$('main'),w=m.clientWidth,h=m.clientHeight,s=Math.min(w/16,h/9);cv.style.width=s*16+'px';cv.style.height=s*9+'px';const d=Math.min(devicePixelRatio||1,2),cw=Math.min(1920,Math.round(s*16*d*sharp));if(cv.width!==cw){cv.width=cw;cv.height=Math.round(cw*9/16)}scale=cw/W}
addEventListener('resize',fit);new ResizeObserver(fit).observe($('main'));

/* ---------- loop ---------- */
let prev=performance.now(),linkT=0,lines4=0;
function step(dt){T+=dt;musicTick(dt);filmTick(dt);if(trans>0&&!film){trans-=dt;if(trans<=0)touch()}sim(dt);
 const k=1-Math.exp(-dt*11),n=S.n,e=S.e;
 if(st===1){D.dopen=lerp(D.dopen,n.door,k);D.lock=Math.max(0,D.lock-dt*2);D.lvl=lerp(D.lvl,n.lvl,k*.6);D.heat=lerp(D.heat,n.heat,k*.6);D.pw=lerp(D.pw,e.pw,k*1.4>1?1:k*1.4);let d=n.a-D.a;d-=Math.round(d/TAU)*TAU;D.a+=d*Math.min(1,k*3);
  if(!tripped()&&n.c>1.2&&n.heat>28&&Math.random()<dt*(n.heat>70?34:9)){pops.push({x:940+Math.random()*60,y:330,vx:(Math.random()-.5)*(n.heat>70?1100:420),vy:-500-Math.random()*700,i:Math.random()*99|0});fx('n','pop',.04)}}
 for(const p of pops){p.vy+=2200*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}pops=pops.filter(p=>p.y<960-D.lvl*RISE());
 if(st===2){D.lx=lerp(D.lx,e.lx,k);D.ly=lerp(D.ly,e.ly,k);for(let i=0;i<4;i++){D.px[i]=lerp(D.px[i],n.px[i],k);D.row[i]=Math.abs(D.row[i]-n.row[i])<.004?n.row[i]:lerp(D.row[i],n.row[i],k)}}
 if(st===3){D.cx=Math.abs(D.cx-n.cx)>400?n.cx:lerp(D.cx,n.cx,k*1.3>1?1:k*1.3);D.door=lerp(D.door,n.door,k*1.5>1?1:k*1.5);D.blind=lerp(D.blind,n.blind,k*1.5>1?1:k*1.5);D.light=lerp(D.light,n.light,k);D.tilt=lerp(D.tilt,e.tilt,k)}
 if(st===4&&stageT>.1){const L=[[4.2,'n','Who is that?'],[7,'e','Somebody very tidy.']];if(lines4<2&&stageT>L[lines4][0]&&S.e.z<.5){caption(L[lines4][1],L[lines4][2]);lines4++}
  if(S.e.z>=.49&&!endL){endL=1;sfx('reveal');caps=[]}if(S.e.z>=1){endT+=dt;if(endT>2.4&&endL===1){endL=2;caption('e','There’s a button missing.')}if(endT>6&&endL===2){endL=3;caption('n','I know. It’s in my pocket.')}if(endT>11&&(solo||role==='e'))win(4)}}else if(st!==4){lines4=endL=0;endT=0}
 for(const c of caps)c.a+=dt;caps=caps.filter(c=>c.a<c.d);for(const s of stickers)s.a+=dt;stickers=stickers.filter(s=>s.a<2.4);peekIn=Math.max(0,peekIn-dt);peekOut=Math.max(0,peekOut-dt);
 pub();if((linkT-=dt)<0){linkT=.5;$('link').textContent=solo?'Playing alone':mate?NAME[opp(role)]+' is here':netFail?'Not connected':'Waiting for '+(role?NAME[opp(role)]:'');$('link').className=linked()?'':'off'}}
let endT=0,endL=0;
function frame(now){const raw=(now-prev)/1000,dt=Math.min(.1,raw);prev=now;if(raw<.3)pace(raw);step(dt);const g=ctx;g.setTransform(scale,0,0,scale,0,0);D.shake=Math.max(0,D.shake-dt*2);if(D.shake)g.translate(Math.sin(now*.09)*9*D.shake,Math.cos(now*.11)*7*D.shake);scene(g,view,T);g.setTransform(scale,0,0,scale,0,0);overlay(g,T);requestAnimationFrame(frame)}

/* ---------- buttons ---------- */
$('n').onclick=()=>start('n');$('e').onclick=()=>start('e');
$('solo').onclick=()=>{audio();filmPrime();if(room&&role)room.presence({role:null});solo=true;role=null;view='n';$('menu').hidden=true;go(1)};
$('swap').onclick=()=>{up();view=opp(view);sfx('peek');ui()};
document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{audio();const t=b.dataset.r;sticker(t,view);out.react={i:tick(),t};touch()});
$('show').onclick=()=>{if(stats.peeks<1||!mate)return;stats.peeks--;peekOut=6;out.peek={i:tick(),d:0};caption(role,'Showing '+NAME[opp(role)]+' your room.');touch();ui()};
$('note').onclick=()=>{const p=$('pad');p.hidden=!p.hidden;$('note').classList.remove('gold');if(!p.hidden)$('msg').focus()};
$('f').onsubmit=ev=>{ev.preventDefault();const t=$('msg').value.trim();if(!t)return;note(view,t);out.chat=[...out.chat.slice(-3),{i:tick(),t}];$('msg').value='';touch()};
$('hint').onclick=()=>{if(!st)return;const h=HINT[st][view];caption(view,h[Math.min(hints,h.length-1)]);hints++};
$('mute').onclick=()=>{muted=!muted;if(master)master.gain.value=muted?0:.5;$('mute').textContent=muted?'Sound off':'Sound on';$('mute').setAttribute('aria-pressed',muted)};
try{const s=JSON.parse(sessionStorage.cin2||'null');if(s&&(s.code||'')===NET.code&&s.role&&s.st>0&&s.st<6){seq=s.seq||0;role=view=s.role;run=s.run;filmDone=!!s.film||s.st>1||s.run>1;st=s.st;S=fresh(st);$('menu').hidden=true;if(!filmDone){trans=transMax;filmStart()}}}catch{}
if(NET.hosted){$('invite').hidden=false;$('code').textContent=NET.code;const url=NET.link();$('copy').onclick=async()=>{const t=$('copy');try{await navigator.clipboard.writeText(url);t.textContent='Link copied'}catch{t.textContent=url}setTimeout(()=>t.textContent='Copy invite link',2500)};if(navigator.share){$('send').hidden=false;$('send').onclick=()=>navigator.share({title:'The Cinema',text:'Come solve a case with me',url}).catch(()=>{})}
 $('join').onsubmit=ev=>{ev.preventDefault();const c=NET.clean($('jc').value);if(c.length===6){location.hash=c}else $('jc').focus()}}
ui();connect();requestAnimationFrame(frame);
