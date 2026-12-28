// Dialogue. One line at a time in its own strip, never over the puzzle, and every line is kept in the notepad.
// The detectives' names. Change them here and they change everywhere in the game.
const NAME={n:'Nora',e:'Axel'};document.querySelectorAll('[data-name]').forEach(x=>x.textContent=NAME[x.dataset.name]);
const SPK={n:[NAME.n+':','n'],e:[NAME.e+':','e'],hint:['Hint:','h'],info:['','h']};
const words=t=>t.split(/\s+/).length,readMin=t=>Math.max(2.8,1.2+words(t)*.36),readFull=t=>Math.max(5.5,2.8+words(t)*.62);
const talkBox=document.getElementById('talk'),talkLog=document.getElementById('log');
let spk=null,queue=[],introAt=0,introWait=0,okd='';
function lineEl(tag,w,t,extra){const d=document.createElement(tag),[nm,c]=SPK[w]||SPK.info;if(nm){const b=document.createElement('b');b.className='sp-'+c;b.textContent=extra?nm.replace(':',' wrote:'):nm;d.append(b,' ')}d.append(t);return d}
function logLine(w,t,wrote){if(w==='info')return;const d=lineEl('div',w,t,wrote);if(wrote)d.className='wrote';const end=talkLog.scrollHeight-talkLog.scrollTop-talkLog.clientHeight<40;talkLog.append(d);while(talkLog.children.length>120)talkLog.firstChild.remove();if(end)talkLog.scrollTop=1e6}
// key: story lines are never dropped, urgent lines go first, the rest are dropped if they'd come too late to make sense
const STORY=['mid','hi','vent0','two','three','story','phone1','phone1b','phone2'],URGENT=['light','jump','trip'];
function caption(w,t,key,quiet){if(!t)return;if(!quiet)logLine(w,t);const c={w,t,key,a:0,q:0};
 if(w==='hint'||w==='info'||URGENT.includes(key)){queue=queue.filter(q=>q.w!==w||STORY.includes(q.key));queue.unshift(c);if(spk&&(w==='hint'||w==='info'||!STORY.includes(spk.key)))spk.cut=true}else queue.push(c)}
function talkClear(){spk=null;queue=[];talkBox.replaceChildren()}
function talkTick(dt){if(trans>0||film)return;mouth(dt);
 for(const q of queue)q.q+=dt;queue=queue.filter(q=>q.q<7||STORY.includes(q.key)||q.w==='hint');
 if(spk){spk.a+=dt;const next=queue.length&&(spk.a>readMin(spk.t)||spk.cut&&spk.a>1);if(!next&&spk.a<readFull(spk.t))return;if(!next){spk=null;talkBox.classList.add('gone');return}}
 if(!queue.length)return;const had=!!spk;spk=queue.shift();const old=talkBox.lastElementChild;if(!had)talkBox.replaceChildren();else if(old){old.className='was';while(talkBox.children.length>1)talkBox.firstChild.remove()}
 talkBox.classList.remove('gone');const p=document.createElement('p');p.append(lineEl('span',spk.w,spk.t,spk.key==='note'));p.className='now';p.dataset.w=spk.w;if(spk.w==='n'||spk.w==='e')p.prepend(face(spk.w));talkBox.append(p)}
// Axel has face pictures, flipped so he looks towards Nora. Nora's face is a close-up of her figure.
const FACES={};for(const w of['axel'])for(const n of['calm','talk1','talk2'])(FACES[w[0]+n]=new Image()).src=`art/faces/${w}_${n}.webp`;
function drawFace(c,w,talking){const g=c.getContext('2d');g.fillStyle=w==='n'?'#5a1a1c':'#1c4a9c';g.fillRect(0,0,128,128);const f=FACES[(w==='n'?'n':'a')+(talking?['talk1','calm','talk2','calm'][Math.floor(T*7)%4]:'calm')];
 if(f?.complete&&f.naturalWidth){g.save();g.translate(128,0);g.scale(-1,1);g.drawImage(f,0,0,128,128);g.restore()}else(w==='n'?nora:elis)(g,64,64+(w==='n'?230:234)*1.5,1.5,T,'ok')}
function face(w){const c=document.createElement('canvas');c.width=c.height=128;c.setAttribute('aria-hidden','true');drawFace(c,w,true);return c}
let mouthT=0;function mouth(dt){if(!spk||(mouthT-=dt)>0)return;mouthT=.1;const c=talkBox.querySelector('.now canvas');if(c)drawFace(c,spk.w,spk.a<Math.min(3.2,words(spk.t)*.3))}

/* the talk between rooms: waits until both players have had time to read it, or have tapped */
const introLen=s=>1+INTRO[s].l.reduce((a,[,t])=>a+readMin(t)+.8,0)+1;
const introStart=(s,i)=>1+INTRO[s].l.slice(0,i).reduce((a,[,t])=>a+readMin(t)+.8,0);
const introKey=()=>run+'.'+st,bothRead=()=>!mate||mate.presence.okd===introKey()||mate.presence.st>st;
function introTap(){if(st>3||film||okd===introKey())return;const el=transMax-trans,i=INTRO[st].l.findIndex((_,i)=>introStart(st,i)>el);sfx('click');if(i>0)trans=transMax-introStart(st,i);else if(i<0){okd=introKey();touch()}}
function introTick(dt){if(st>3)return dt;if(trans>1&&okd===introKey()&&bothRead())trans=1;
 if(trans-dt>1||okd==='open')return dt;if(trans<1)return dt;if(okd!==introKey()){okd=introKey();touch()}if(bothRead()||(introWait+=dt)>10)return dt;trans=1;return 0}
function bubble(g,w,t,x,y,a){const css=cv.clientWidth/W,s=clamp(17/css,44,62),max=800;g.font=`700 ${s}px Figtree,sans-serif`;const nm=NAME[w]+': ',rows=[];let row=nm;for(const q of t.split(' ')){if(g.measureText(row+q).width>max){rows.push(row.trim());row=''}row+=q+' '}rows.push(row.trim());
 const m=Math.max(...rows.map(r=>g.measureText(r).width)),lh=s*1.25,h=rows.length*lh+36,L=x-m/2;g.save();g.globalAlpha=a;g.translate(0,(1-a)*18);rect(g,L-34,y,m+68,h,'#fff3dc',30);poly(g,[[x-18,y+h-2],[x+18,y+h-2],[x,y+h+32]],'#fff3dc');
 rows.forEach((r,i)=>{const Y=y+18+lh*(i+.54);if(!i){text(g,nm.trim(),L,Y,s,w==='n'?'#cc2a1c':'#1450d8','left');g.font=`700 ${s}px Figtree,sans-serif`;const nw=g.measureText(nm).width;text(g,r.slice(nm.length),L+nw,Y,s,'#2a0b1c','left')}else text(g,r,L,Y,s,'#2a0b1c','left')});g.restore()}
function introDraw(g,t){const el=transMax-trans,I=INTRO[st],c=ease(clamp(Math.min(el/.9,trans/.9),0,1));
 for(const d of[-1,1]){const x=d<0?-970+970*c:W-970*c;rect(g,x,0,970,H,d<0?'#7a4a10':'#0d4a50');for(let i=0;i<8;i++)rect(g,x+i*122,0,60,H,d<0?'#6b400d':'#0b4147')}
 if(c<=.9)return;const q=clamp((c-.9)*10,0,1),on=I.l.map((_,i)=>el>introStart(st,i)),who=on[1]?I.l[1][0]:on[0]?I.l[0][0]:'';g.globalAlpha=q;rect(g,954,0,12,H,'#f2b33d');nora(g,470,1010,2.1,t,who==='n'?'wow':'ok');elis(g,1450,1010,2.1,t,who==='e'?'wow':'ok');text(g,I.h,960,100,84,'#ffe9c9','center','Limelight,serif',400);
 I.l.forEach(([w,s],i)=>{if(on[i])bubble(g,w,s,w==='n'?480:1440,185,q*ease(clamp((el-introStart(st,i))*4,0,1)))});
 const wait=okd===introKey()&&!bothRead();if(on[0]){const s=wait?`Waiting for ${NAME[opp(role)]}…`:'Tap to continue';g.globalAlpha=q;const z=clamp(14/(cv.clientWidth/W),34,52);g.font=`700 ${z}px Figtree,sans-serif`;const m=g.measureText(s).width;rect(g,960-m/2-28,1050-z*1.8,m+56,z*1.8,'#1d0714e6',z*.9);text(g,s,960,1050-z*.88,z,'#ffe9c9')}g.globalAlpha=1}
addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&trans>0&&!/INPUT|BUTTON|SUMMARY|A/.test(e.target.tagName))introTap()});
