// Music and sound effects from audio/manifest.json. Scenes loop in layers on one clock; the game only moves the volumes.
// To swap a track, change SCENE below (projector_signs and darkroom_signs are ready alternatives) or replace the files.
const SCENE=['lobby_waiting','popcorn','projector','darkroom',null,'end'];
let AM=null,MUS=null,musWant='',musT=0,musFail=0;const scenes={},shots={},lastShot={};
const grab=async f=>ac.decodeAudioData(await(await fetch('audio/'+f)).arrayBuffer());
async function musicStart(){if(AM)return;try{AM=await(await fetch('audio/manifest.json')).json();for(const[k,fs]of Object.entries(AM.sfx))Promise.all(fs.map(grab)).then(b=>shots[k]=b).catch(()=>{})}catch(e){console.warn('audio',e)}}
function loadScene(k){if(k==='end')return scenes.end??=grab(AM.end.file).then(b=>[b]);return scenes[k]??=Promise.all(AM.scenes[k].layers.map(l=>grab(l.file)))}
function shot(n){const b=shots[n];if(!b)return false;let i=Math.random()*b.length|0;if(b.length>1&&i===lastShot[n])i=(i+1)%b.length;lastShot[n]=i;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b[i];g.gain.value=n==='pop'?.5:1;s.connect(g).connect(master);s.start();return true}
function stopMusic(fade){if(!MUS)return;const m=MUS,t=ac.currentTime;MUS=null;m.bus.gain.cancelScheduledValues(t);m.bus.gain.setTargetAtTime(0,t,fade/4);m.src.forEach(s=>s.stop(t+fade+.1))}
async function playScene(k){musWant=k;stopMusic(st===4?.05:.7);if(!k)return;try{const bufs=await loadScene(k);if(musWant!==k)return;const bus=ac.createGain(),t=ac.currentTime+.08;bus.gain.value=.75;bus.connect(master);const def=AM.scenes[k],src=[],L=bufs.map((b,i)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;if(def){s.loop=true;s.loopStart=def.loopStart;s.loopEnd=def.loopEnd;g.gain.value=0}s.connect(g).connect(bus);s.start(t,def?def.loopStart:0);src.push(s);return{g,def:def?.layers[i]}});MUS={k,bus,L,src};
  for(const q in scenes)if(q!==k&&q!==SCENE[st+1])delete scenes[q];const nx=SCENE[st+1];if(nx)loadScene(nx).catch(()=>{delete scenes[nx]})}catch(e){console.warn('music',e);delete scenes[k];if(musFail++<3)setTimeout(()=>{musWant=''},4000)}}
function tension(){const n=S.n,e=S.e;if(st===1)return trans>0?.2:tripped()?0:clamp((n.heat>25||n.lvl>5?.3:.08)+n.lvl/100*.6+(n.heat>90?.15:0),0,1);
 if(st===2)return e.hit.reduce((a,b)=>a+b,0)*.25;if(st===3)return trans>0?.1:clamp((e.tray?.4:.16)+(e.tray>1?.1:0)+(e.tray>2?.2:0)+n.light*.45,0,1);return 0}
function musicTick(dt){if(!AM||(musT-=dt)>0)return;musT=.1;const k=film?cur().start?'lobby_waiting':'':SCENE[st]||'';if(k!==musWant)playScene(k);if(!MUS)return;const q=tension(),t=ac.currentTime,up=(r,v)=>r[1]<=r[0]?1:clamp((v-r[0])/(r[1]-r[0]),0,1);
 for(const l of MUS.L)if(l.def){let p=up(l.def.fadeIn||[0,0],q);if(l.def.fadeOut)p*=1-up(l.def.fadeOut,q);l.g.gain.setTargetAtTime(l.def.gain*Math.sin(p*Math.PI/2),t,.17)}}
