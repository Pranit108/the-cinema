// The phone: texts between the two players, and every line of dialogue so far. In 1986 nobody knows what it is.
const PH={unread:0,tab:'t',j1:false,j2:false,bt:0};const phEl=i=>document.getElementById(i);
function phoneTab(t){PH.tab=t;phEl('texts').hidden=t!=='t';phEl('f').hidden=t!=='t';phEl('log').hidden=t!=='d';phEl('tabT').setAttribute('aria-selected',t==='t');phEl('tabD').setAttribute('aria-selected',t==='d');const l=phEl(t==='t'?'texts':'log');l.scrollTop=1e6}
function phoneOpen(o=phEl('pad').hidden){phEl('pad').hidden=!o;phEl('note').setAttribute('aria-expanded',o);document.body.classList.toggle('phone',o);if(!o)return phEl('note').focus({preventScroll:true});PH.unread=0;badge();phEl('banner').hidden=true;phEl('who').textContent=NAME[opp(role||view)];const c=phEl('ava');drawFace(c,opp(role||view),false);phoneTab(PH.tab);if(PH.tab==='t'&&matchMedia('(hover:hover)').matches)phEl('msg').focus();
 if(!PH.j1&&st>0){PH.j1=true;say('n','What is this thing?','phone1');say('e','No idea. There’s no cord. I don’t trust it.','phone1b')}}
function badge(){const b=phEl('badge');b.hidden=!PH.unread;b.textContent=PH.unread;phEl('note').setAttribute('aria-label',PH.unread?`Phone, ${PH.unread} new`:'Phone')}
function note(w,t){const me=solo?view:role,d=document.createElement('p');d.className=w===me?'mine':'theirs';d.textContent=t;phEl('empty')?.remove();const l=phEl('texts');l.append(d);while(l.children.length>120)l.firstChild.remove();l.scrollTop=1e6;sfx('note');
 if(w!==me){if(phEl('pad').hidden||PH.tab!=='t'){PH.unread++;badge();const b=phEl('banner');phEl('bn').textContent=NAME[w];phEl('bt').textContent=t;b.hidden=false;PH.bt=7;phEl('note').classList.remove('buzz');void phEl('note').offsetWidth;phEl('note').classList.add('buzz')}}
 else if(!PH.j2&&!solo&&st>0){PH.j2=true;say(opp(role),opp(role)==='e'?'It buzzed at me. Is it angry?':'It buzzed. I nearly arrested it.','phone2')}}
function phoneTick(dt){if(PH.bt>0&&(PH.bt-=dt)<=0)phEl('banner').hidden=true}
phEl('note').onclick=()=>phoneOpen();phEl('home').onclick=()=>phoneOpen(false);phEl('banner').onclick=()=>{PH.tab='t';phoneOpen(true)};phEl('tabT').onclick=()=>phoneTab('t');phEl('tabD').onclick=()=>phoneTab('d');
addEventListener('keydown',e=>{if(e.key==='Escape'&&!phEl('pad').hidden)phoneOpen(false)});
// the phone and the walkie-talkie sit beside the picture when there's room, and shrink to buttons when there isn't
function gadgets(mw,mh,cw,ch){const side=(mw-cw)/2,k=Math.min(1.15,side/132,mh/330);document.body.classList.toggle('mini',k<.6);document.body.style.setProperty('--gk',k<.6?1:k.toFixed(3));document.body.style.setProperty('--side',Math.max(0,side)+'px')}
