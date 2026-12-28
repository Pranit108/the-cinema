// The show before the first room: opening film, Start screen, then a short intro for each detective. Same step for both players.
// Each player publishes f: k step, r ready, t position, x wants to move on (skip, or Start), d done.
// While a film plays, whoever is ahead waits; nobody jumps.
const INTROS=['film/intro-axel.mp4','film/intro-nora.mp4'];
const SHOW=[{v:'film/opening-v4.mp4',n:'film'},{start:true},...INTROS.map(v=>({v,n:'intro'}))];
let film=null,filmDone=false;
const FV=document.getElementById('fv');
addEventListener('load',()=>{FV.preload='auto'});
FV.onerror=()=>{if(film)film.err=true;else FV.dataset.err=1};
const cur=()=>SHOW[film.k];
const filmPub=()=>film?{k:film.k,r:film.r?1:0,t:film.err?999:cur().start?0:R(FV.currentTime),x:film.x?1:0,d:0}:{k:0,r:0,t:0,x:0,d:filmDone?1:0};
const mateFilm=()=>{const f=mate?.presence.f;if(!f||typeof f!=='object')return null;const k=f.k|0,same=!film||k===film.k;return{k,r:same&&!!f.r,t:same?+f.t||0:0,x:same&&!!f.x,d:!!f.d}};
// Phones only allow sound later if the film was first started by a tap, so touch it when a detective is picked.
function filmPrime(){if(filmDone||film||FV.dataset.err)return;FV.volume=0;FV.play().then(()=>{if(!film?.on){FV.pause();FV.currentTime=0}}).catch(()=>{})}
function filmWanted(was){if(filmDone||run!==1||was>0)return false;if(solo)return true;const q=mate?.presence;return !q||!(q.st>0)||!!q.f&&!q.f.d}
function filmStart(){$('film').hidden=false;$('film').classList.remove('out');filmStep(0)}
function filmStep(k){film={k,r:false,on:false,x:false,go:0,w:0,held:0,free:false,pub:0,err:k===0&&!!FV.dataset.err};touch();const s=cur();$('fs').hidden=true;$('fv').hidden=!!s.start;$('ctl').hidden=!!s.start;$('startup').hidden=!s.start;
 const nx=SHOW[k+1];if(nx?.v)fetch(nx.v).then(r=>r.blob()).catch(()=>{}); // have the next clip ready
 if(s.start){FV.pause();film.r=true;$('startbtn').disabled=false;$('startbtn').focus({preventScroll:true})}
 else{if(!FV.src.endsWith(s.v)){FV.src=s.v;FV.load()}FV.volume=.8;FV.muted=muted;$('skip').focus({preventScroll:true})}filmLabel()}
function filmNext(){if(film.k+1<SHOW.length)filmStep(film.k+1);else filmEnd()}
function filmEnd(cut){if(!film)return;film=null;filmDone=true;FV.pause();document.activeElement?.blur();save();touch();if(cut){$('film').hidden=true;return}
 trans=transMax-.95;sfx('curtain');$('film').classList.add('out');setTimeout(()=>{$('film').hidden=true;FV.removeAttribute('src');FV.load()},950)} // fades onto the closed curtains, which then open
function filmPlay(){film.on=true;FV.play().catch(e=>{if(!film||e.name!=='NotAllowedError')return;FV.muted=true;$('fs').hidden=false;FV.play().catch(()=>{if(film)film.err=true})})}
const put=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
function filmLabel(){const f=mateFilm(),him=NAME[opp(role)],two=!solo&&mate;
 if(cur().start){for(const r of['n','e']){const ok=solo||r===role?film.x:!!f?.x||f?.k>film.k,here=solo||r===role||two;$('p'+r).classList.toggle('ready',ok);put('r'+r,ok?'Ready':here?'Not ready yet':'Dropped out');startFace(r,ok)}
  put('startbtn',!film.x?'Start':solo||two&&f?.x?'Starting…':two?`Waiting for ${him}…`:`Waiting for ${him} to come back…`);$('startbtn').disabled=film.x;return}
 const n=cur().n;put('skip',!two?'Skip '+n:film.x&&!f?.x?`Skip ${n} (1 of 2)`:f?.x&&!film.x?`${him} wants to skip. Skip?`:'Skip '+n);$('skip').setAttribute('aria-pressed',film.x);
 put('fm',film.err&&two?`The ${n} couldn’t load here. ${him} is still watching.`:film.x&&two&&!f?.x?`Waiting for ${him} to skip too.`:!film.r?`Loading the ${n}…`:!film.on||film.held>1.5?!solo?`Waiting for ${him}…`:'':'')}
function startFace(r,ok){const g=$('c'+r).getContext('2d');g.clearRect(0,0,360,460);(r==='n'?nora:elis)(g,180,440,1.55,T,ok?'wow':'ok')}
function filmTick(dt){if(!film)return;const f=mateFilm(),two=!solo&&!!mate;film.w+=dt;
 if((film.pub-=dt)<0){film.pub=.12;touch();filmLabel()}
 if(two&&(f?.d||mate.presence.st>1))return filmEnd();
 if(two&&f&&f.k>film.k&&f.k<SHOW.length)return filmStep(f.k);
 if(cur().start){if(film.x&&(solo||two&&f?.x)&&(film.go+=dt)>.9)filmNext();return}
 if(FV.ended&&film.on||film.err&&(!two||f?.t>900)||film.x&&(!two||f?.x))return filmNext();
 if(!film.r&&(film.err||FV.readyState>=4||FV.readyState>=3&&film.w>6))film.r=true;
 if(film.err||!film.r)return;
 if(!film.on){if(!solo&&!f?.r&&film.w<15)return;if(f&&f.t>1.5&&f.t<900)FV.currentTime=f.t+.3;filmPlay();return}
 if(!two||!f||film.free||f.t>900){if(film.held){film.held=0;FV.play().catch(()=>{})}return}
 const lead=FV.currentTime-f.t;
 if(film.held){film.held+=dt;if(lead<.3||film.held>12){if(film.held>12)film.free=true;film.held=0;FV.play().catch(()=>{})}}
 else if(lead>.9){film.held=dt;FV.pause()}}
const filmSkip=()=>{if(film&&!cur().start){audio();film.x=true;touch();filmLabel()}};
document.getElementById('skip').onclick=filmSkip;document.getElementById('fs').onclick=()=>{audio();FV.muted=muted;$('fs').hidden=true};
addEventListener('keydown',e=>{if(e.key==='Escape')filmSkip()});
document.getElementById('startbtn').onclick=()=>{if(!film||film.x)return;audio();sfx('click');film.x=true;touch();filmLabel()};
