// how far the popcorn carries Nora per level
const RISE=()=>LOB?3.9:5.3;
// The painted lobby. Uses the art thread's sprites (art/lobby/manifest.json); lobbyView in game.js is the stand-in until they load.
let LOB=null;
(async()=>{try{const M=await(await fetch('art/lobby/manifest.json')).json(),s={};await Promise.all(M.sprites.map(async m=>{const im=new Image();im.src='art/lobby/'+m.file;await im.decode();s[m.name]={...m,img:im}}));
 // popcorn sea, baked once so 200 kernels cost one image
 const c=document.createElement('canvas');c.width=2112;c.height=620;const q=c.getContext('2d');for(let r=0;r<17;r++)for(let i=-1;i<56;i++){const p=s['pop'+Math.floor(rnd(i+r*70)*4)],x=(i*40+(r%2)*20),y=26+r*36+rnd(i*3+r*31)*16;q.save();q.translate(x,y);q.rotate(rnd(i+r*9)*6);q.drawImage(p.img,-29,-29,58,58);q.restore()}
 q.globalCompositeOperation='source-atop';const d=q.createLinearGradient(0,0,0,620);d.addColorStop(0,'#5a1c3000');d.addColorStop(1,'#5a1c30d0');q.fillStyle=d;q.fillRect(0,0,2112,620);LOB={M,A:M.anchors,s,sea:c,lights:{},cam:0,arm:0,look:0,steam:0}}catch(e){console.warn('lobby art',e)}})();
const flakes=Array.from({length:90},(_,i)=>[rnd(i)*520,rnd(i+300)*560,rnd(i+600)]),motes=Array.from({length:34},(_,i)=>[rnd(i+40)*1920,150+rnd(i+80)*750,rnd(i+120)]);
const LIGHTS={};function lamp(g,x,y,r,col,al,ry=r){let c=LIGHTS[col];if(!c){c=LIGHTS[col]=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),d=q.createRadialGradient(64,64,0,64,64,64);for(const[s,v]of[[0,1],[.12,.72],[.3,.34],[.55,.11],[.8,.025],[1,0]])d.addColorStop(s,`rgba(${col},${v})`);q.fillStyle=d;q.fillRect(0,0,128,128)}g.save();g.globalCompositeOperation='screen';g.globalAlpha*=clamp(al,0,1);g.drawImage(c,x-r,y-ry,r*2,ry*2);g.restore()}
function lobbyPainted(g,t){const L=LOB,A=L.A,n=S.n,e=S.e,dead=tripped(),heat=dead?0:clamp(D.heat/100,0,1),hotk=Math.max(0,heat-.6),mx=Math.sin(t*47)*hotk*9,my=-Math.abs(Math.sin(t*39))*hotk*7;
 const mineView=view==='n';L.cam=lerp(L.cam,mineView?(ptr.x/W-.5)*2:0,.05);
 const put=(k,o={})=>{const m=L.s[k];g.save();g.translate(-L.cam*18*(m.depth-.52)+(o.dx||0),o.dy||0);if(o.px!=null){g.translate(o.px,o.py);g.rotate(o.r||0);g.scale(o.sx||1,o.sy||1);g.translate(-m.pivot[0],-m.pivot[1])}g.drawImage(m.img,m.x,m.y,m.w,m.h);g.restore()};
 put('street');g.fillStyle='#fff';for(const f of flakes){g.globalAlpha=.4+.6*f[2];g.beginPath();g.arc(45+(f[0]+Math.sin(t*.7+f[2]*9)*14+t*9)%520,235+(f[1]+t*(38+f[2]*70))%560,1+f[2]*2.6,0,TAU);g.fill()}g.globalAlpha=1;
 put('floor');put('wall');
 // street doors standing open: cold light, snow blowing in and popcorn rolling out
 if(D.dopen>.02){const o=D.dopen;g.save();g.beginPath();g.rect(98,300,374,500);g.clip();g.globalAlpha=o;g.drawImage(L.s.street.img,18,86,585,732);rect(g,98,300,374,500,'#24124a88');g.fillStyle='#fff';for(const f of flakes){g.beginPath();g.arc(98+(f[0]+t*50)%374,300+(f[1]+t*(90+f[2]*120))%500,1.5+f[2]*3,0,TAU);g.fill()}g.restore();for(const d of[0,1]){const x=d?472:98,w=(d?-1:1)*lerp(187,52,o);poly(g,[[x,300],[x+w,300+o*34],[x+w,800+o*30],[x,800]],'#3c1226');poly(g,[[x+w*.2,340+o*10],[x+w*.8,345+o*26],[x+w*.8,600+o*14],[x+w*.2,590]],'#2b1f5e');line(g,[[x+w*.9,540],[x+w*.9,640]],'#e8b04a',7)}lamp(g,285,850,360,'150,190,255',.4*o,130)}
 [536,852,1352].forEach((x,i)=>lamp(g,x,360,230,'255,170,90',dead?0:.3+.07*Math.sin(t*7+i*2)));lamp(g,705,500,150,'150,225,240',.16+.1*Math.sin(t*11)*Math.sin(t*3.1));
 {const k=D.lock||0;g.save();g.translate(705+Math.sin(k*40)*k*16,560);rect(g,-78,-30,156,60,'#2a0b1c',10);rect(g,-73,-25,146,50,'#e8b04a',8);text(g,'Locked',0,2,30,'#2a0b1c');g.restore()}
 put('shelf');g.save();if(dead)g.globalAlpha=.25;put('neon');g.restore();if(!dead)lamp(g,1660,128,260,'40,224,208',.34,150);
 const near=n.lvl>=88;put('key',{px:1600,py:240,r:Math.sin(t*(near?5:1.1))*(near?.16:.05)});lamp(g,1600,266,near?150:70,'255,208,80',(near?.55:.22)+.1*Math.sin(t*(near?7:2)));{const k=(t%(near?1.2:4.2))/.8;if(k<1){const a=Math.sin(k*Math.PI)*(near?26:17);g.fillStyle='#fffbe0';g.beginPath();for(let i=0;i<8;i++){const q=i*TAU/8+k*.6,l=i%2?a*.16:a;g.lineTo(1589+Math.cos(q)*l,247+Math.sin(q)*l)}g.fill()}}
 put('cat_tail',{px:1782,py:334,r:Math.sin(t*1.25)*.13+Math.sin(t*2.9)*.04});put('cat',{px:1752,py:330,sy:1+Math.sin(t*1.7)*.008});{const shut=Math.sin(t*.83)>.992,lx=mineView?clamp((ptr.x-1750)/420,-1,1):-1,ly=clamp((ptr.y-260)/420,-1,1);for(const[x,y]of A.catEyes){if(shut){g.strokeStyle='#ffd98a';g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(x,y+5,8.5,Math.PI*1.12,Math.PI*1.88);g.stroke();continue}
   g.save();g.beginPath();g.ellipse(x,y,12.6,13.6,0,0,TAU);g.fillStyle='#ffd65c';g.fill();g.clip();g.fillStyle='#ffb03a';g.beginPath();g.ellipse(x,y+10,14,8,0,0,TAU);g.fill();const px=x+lx*3.6,py=y+ly*2.8;g.fillStyle='#140826';g.beginPath();g.ellipse(px,py,lerp(7.4,9.8,D.lvl/100),10.3,0,0,TAU);g.fill();circ(g,px-3,py-4.2,3.3,'#fff');circ(g,px+3,py+4,1.6,'#fff');g.restore()}}
 put('ropes');put('counter');
 if(!dead)lamp(g,1067,560,620,'255,140,60',.12+.26*heat);put('machine_shadow');const m={dx:mx,dy:my};put('machine_inside',m);if(!dead)lamp(g,1067,520,170,'255,240,190',.2+.45*heat);
 {g.save();g.beginPath();g.rect(932,408,270,234);g.clip();const f=clamp(D.lvl*2.1+14,14,215);g.drawImage(L.sea,300,0,520,330,925,640-f,290,184);if(f>150)g.drawImage(L.sea,900,40,520,290,925,640-f+110,290,162);g.restore()}
 put('machine',m);put('bulbs_off',m);if(!dead){const s=Math.floor(t*(3+heat*9));A.bulbs.forEach(([x,y],i)=>{if((i-s%3+3)%3)return;lamp(g,x+mx,y+my,23,'255,179,71',.9);circ(g,x+mx,y+my,5,'#fff4cf')})}
 // the machine's face: eyes follow the heat, eyebrows give it away, and it shuts its eyes when the fuse goes
 A.needles.forEach(([x,y],i)=>put('needle',{px:x+mx,py:y+my,r:dead?3.1:lerp(-1.75,1.6,clamp(heat+.03*Math.sin(t*(3+i))+(heat>.7?.05*Math.sin(t*40+i*2):0),0,1))}));A.brows.forEach(([x,y],i)=>{const s=i?1:-1,w=Math.max(0,heat-.45);put('brow',{px:x+mx,py:y+my-w*22+(dead?9:-Math.sin(t*1.1+i)),sx:s,r:s*(dead?-.35:w*.55-.05)})});
 if(heat>.5)for(let i=0;i<7;i++){const q=(t*.45+i/7)%1;lamp(g,1067+Math.sin(i*4+q*5)*80,275-q*200,30+q*60,'255,226,196',(1-q)*(heat-.4)*.8)}
 // Nora rides the popcorn
 const y=940-D.lvl*RISE(),on=D.lvl>1.5,bob=on?Math.sin(t*2)*5:0,off=y-940+(on?22:0)+bob,by=Math.sin(t*1.55)*1.5,crank=n.c>1;if(!on)put('nora_shadow');put('nora_legs',{dy:off});put('nora_body',{dy:off+by*.35});
 L.look=lerp(L.look,near?1:crank?-1:mineView?clamp((ptr.x-1330)/260,-1,1):0,.08);const hd=Math.sin(t*1.3)>.985?'nora_head_blink':L.look<-.45?'nora_head_look_left':L.look>.45?'nora_head_look_right':'nora_head';put(hd,{px:L.s[hd].pivot[0],py:L.s[hd].pivot[1],dy:off+by,r:L.look*.035});put('nora_scarf',{dy:off+by*.9});
 L.arm=lerp(L.arm,crank?.75+Math.sin(D.a)*.16:0,.12);put('nora_arm',{px:1392.4,py:584.7,dy:off+by,r:L.arm});
 if(on){const w=(k,s)=>Math.sin(t*k)*s;g.save();g.translate(-60+w(.7,10),y-34);g.drawImage(L.sea,0,0,2112,620,0,0,2112,620);g.restore();if(!dead)lamp(g,1067,y+40,620,'255,190,110',.3+.3*heat,150)}
 for(const p of pops){const m=L.s['pop'+p.i%4],s=p.i%3?46:58;g.save();g.translate(p.x+127,p.y);g.rotate(p.x*.03+p.i);g.drawImage(m.img,-s/2,-s/2,s,s);g.restore()}
 put('crank',{px:1262+mx,py:620+my,r:D.a});
 if(!dead&&n.c<.5&&stageT<14&&trans<=0){g.strokeStyle=`rgba(255,233,201,${.4+.3*Math.sin(t*4)})`;g.lineWidth=7;g.lineCap='round';g.beginPath();g.arc(1262,620,125,t*2,t*2+4.4);g.stroke()}
 if(!dead)for(const d of motes)lamp(g,(d[0]+t*(5+d[2]*7))%1920,d[1]+Math.sin(t*.4+d[2]*6)*26,3+d[2]*5,'255,220,160',.35);
 put('palm',{dx:Math.sin(t*.6)*2.5});put('drape');
 if(dead){g.fillStyle='#0a0218d9';g.fillRect(0,0,W,H);for(const[x,y]of A.catEyes)circ(g,x,y,11,'#ffd65c');const q=Math.sin(t*1.3)>.97?1:7;for(const x of[1433,1459]){g.fillStyle='#fff';g.beginPath();g.ellipse(x,492+off,7,q,0,0,TAU);g.fill()}}
 else if(heat>.8&&Math.random()<.2){g.fillStyle='#0a02184d';g.fillRect(0,0,W,H)}
 const v=g.createRadialGradient(1040,580,330,1000,590,1100);v.addColorStop(0,'#14042800');v.addColorStop(.6,'#14042833');v.addColorStop(1,'#0c0220cc');g.fillStyle=v;g.fillRect(0,0,W,H)}
