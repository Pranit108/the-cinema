// The opening film. Plays once, before the first room, for both players at the same moment.
// Each player publishes f: r ready, t position, x wants to skip, d done. Whoever is ahead waits; nobody jumps while it plays.
let film=null,filmDone=false;
const FV=document.getElementById('fv');
addEventListener('load',()=>{FV.preload='auto'});
FV.onerror=()=>{if(film)film.err=true;else FV.dataset.err=1};
const filmPub=()=>film?{r:film.r?1:0,t:film.err?999:R(FV.currentTime),x:film.x?1:0,d:0}:{r:0,t:0,x:0,d:filmDone?1:0};
const mateFilm=()=>{const f=mate?.presence.f;return f&&typeof f==='object'?{r:!!f.r,t:+f.t||0,x:!!f.x,d:!!f.d}:null};
// Phones only allow sound later if the film was first started by a tap, so touch it when a detective is picked.
function filmPrime(){if(filmDone||film||FV.dataset.err)return;FV.volume=0;FV.play().then(()=>{if(!film?.on){FV.pause();FV.currentTime=0}}).catch(()=>{})}
function filmWanted(was){if(filmDone||run!==1||was>0)return false;if(solo)return true;const q=mate?.presence;return !q||!(q.st>0)||!!q.f&&!q.f.d}
function filmStart(){film={r:false,on:false,x:false,w:0,held:0,free:false,pub:0,err:!!FV.dataset.err};FV.volume=.8;FV.muted=muted;$('film').hidden=false;$('film').classList.remove('out');$('fs').hidden=true;$('skip').focus({preventScroll:true});filmLabel()}
function filmEnd(cut){if(!film)return;film=null;filmDone=true;FV.pause();$('skip').blur();save();touch();if(cut){$('film').hidden=true;return}
 trans=transMax-.95;sfx('curtain');$('film').classList.add('out');setTimeout(()=>{$('film').hidden=true;FV.removeAttribute('src');FV.load()},950)} // fades onto the closed curtains, which then open
function filmPlay(){film.on=true;FV.play().catch(e=>{if(!film||e.name!=='NotAllowedError')return;FV.muted=true;$('fs').hidden=false;FV.play().catch(()=>{if(film)film.err=true})})}
function filmLabel(){const f=mateFilm(),him=NAME[opp(role)],two=!solo&&mate;
 const s=!two?'Skip film':film.x&&!f?.x?`Skip film (1 of 2)`:f?.x&&!film.x?`${him} wants to skip. Skip?`:'Skip film';if($('skip').textContent!==s)$('skip').textContent=s;$('skip').setAttribute('aria-pressed',film.x);
 const m=film.err&&two?`The film couldn’t load here. ${him} is still watching.`:film.x&&two&&!f?.x?`Waiting for ${him} to skip too.`:!film.r?'Loading the film…':!film.on||film.held>1.5?!solo?`Waiting for ${him}…`:'':'';if($('fm').textContent!==m)$('fm').textContent=m}
function filmTick(dt){if(!film)return;const f=mateFilm(),two=!solo&&!!mate;film.w+=dt;
 if((film.pub-=dt)<0){film.pub=.12;touch();filmLabel()}
 if(FV.ended||film.err&&!two||film.x&&(!two||f?.x)||two&&(f?.d||mate.presence.st>1))return filmEnd();
 if(!film.r&&(film.err||FV.readyState>=4||FV.readyState>=3&&film.w>6))film.r=true;
 if(film.err||!film.r)return;
 if(!film.on){if(!solo&&!f?.r&&film.w<15)return;if(f&&f.t>1.5&&f.t<900)FV.currentTime=f.t+.3;filmPlay();return}
 if(!two||!f||film.free||f.t>900){if(film.held){film.held=0;FV.play().catch(()=>{})}return}
 const lead=FV.currentTime-f.t;
 if(film.held){film.held+=dt;if(lead<.3||film.held>12){if(film.held>12)film.free=true;film.held=0;FV.play().catch(()=>{})}}
 else if(lead>.9){film.held=dt;FV.pause()}}
const filmSkip=()=>{if(film){audio();film.x=true;touch();filmLabel()}};
document.getElementById('skip').onclick=filmSkip;document.getElementById('fs').onclick=()=>{audio();FV.muted=muted;$('fs').hidden=true};
addEventListener('keydown',e=>{if(e.key==='Escape')filmSkip()});
