// The painted projection booth (art/booth). boothView in game.js is the stand-in until the sprites load.
let BOO=null;
(async()=>{try{const M=await(await fetch('art/booth/manifest.json')).json(),s={};await Promise.all(M.sprites.map(async m=>{const im=new Image();im.src='art/booth/'+m.file;await im.decode();s[m.name]={...m,img:im}}));BOO={M,A:M.anchors,s,cam:0,reel:0,last:0,look:0,vent:0}}catch(e){console.warn('booth art',e)}})();
function boothPainted(g,t){const L=BOO,A=L.A,n=S.n,e=S.e,dead=tripped(),mineView=view==='e',heat=D.heat,hot=dead?0:clamp((heat-70)/30,0,1),sx=Math.sin(t*51)*hot*3,sy=Math.sin(t*43)*hot*2;
 const dt=clamp(t-L.last,0,.1);L.last=t;L.reel+=dt*(dead?0:.5+D.pw*.75);L.cam=lerp(L.cam,mineView?(ptr.x/W-.5)*2:0,.05);
 const put=(k,o={})=>{const m=L.s[k];g.save();g.translate(-L.cam*18*(m.depth-.42)+(o.dx||0),o.dy||0);if(o.px!=null){g.translate(o.px,o.py);g.rotate(o.r||0);g.translate(-m.pivot[0],-m.pivot[1])}g.drawImage(m.img,m.x,m.y,m.w,m.h);g.restore()};
 const glint=(x,y,r,c,a,ry)=>lamp(g,x,y,r,c,a,ry);
 put('wall');const V=clamp((D.lvl-20)/70,0,1),vj=Math.sin(t*37)*V*2.4;put('vent',{dx:vj});
 if(V>.02){g.save();g.beginPath();for(let i=0;i<4;i++)g.rect(164,168+i*32,202,11);g.clip();for(let i=0;i<30;i++)g.drawImage(L.s['pop'+i%4].img,162+(i*61)%196+vj,274-(i/30)*130*V,36,36);g.restore()}
 if(!dead){g.save();g.globalAlpha=.94+.06*Math.sin(t*9);put('cone');g.restore()}
 put('projector',{dx:sx*.6});A.reels.forEach(([x,y],i)=>put('reel',{px:x+sx*.6,py:y,r:L.reel*(i?1.13:1)}));
 if(!dead){const[lx,ly]=A.lens,[wx,wy]=A.port,f=.55+.25*Math.sin(t*31)*Math.sin(t*7);g.save();g.globalCompositeOperation='screen';const q=g.createLinearGradient(lx,0,wx+200,0);q.addColorStop(0,`rgba(255,244,210,${.95*f+.2})`);q.addColorStop(1,`rgba(170,220,255,${.4*f+.12})`);poly(g,[[lx+2,ly-22],[wx+320,wy-75],[wx+320,wy+75],[lx+2,ly+22]],q);g.restore();glint(lx+6,ly,95,'255,240,200',.9*f+.2);glint(wx+60,wy,120,'170,220,255',.6*f)}
 put('console',{dx:sx,dy:sy});const[cx,cy]=A.dial.centre;if(hot)glint(cx+190,cy+10,330,'255,70,50',hot*(.5+.3*Math.sin(t*12)));
 put('needle',{px:cx+sx,py:cy+sy,r:Math.PI*.8+clamp(heat+Math.sin(t*2.1)*.8+Math.sin(t*61)*hot*2.4,0,101)/100*Math.PI*1.4});
 A.fuses.x.forEach((x,i)=>{const u=e.fu[i];put(u?'fuse_up':'fuse_down',{px:x+sx,py:(u?A.fuses.up:A.fuses.down)+sy});if(u)put('light_on',{px:x+sx,py:A.fuses.light+sy});else if(Math.sin(t*9+i)>-.2)put('light_bad',{px:x+sx,py:A.fuses.light+sy})});
 const ly=840-D.pw*51;put('lever',{px:640+sx,py:ly+sy,r:dead?-.07:0});if(mineView&&drag?.h==='lever')glint(640,ly,130,'255,190,150',.4);put('lamp');if(!dead)glint(A.lamp[0],A.lamp[1],150,'255,214,130',.5);
 // popcorn from the vent: some lands on Elis's head and bounces off, the rest piles up around his feet
 const br=Math.sin(t*1.7)*1.6,wow=dead||hot>.35;L.look=lerp(L.look,mineView&&ptr.x<760&&ptr.y>560?1:0,.08);
 put('elis_shadow');put('elis_legs');put('elis_body',{dy:br*.35});put(wow?'elis_head_wow':Math.sin(t*1.1+2)>.985?'elis_head_blink':L.look>.4?'elis_head_look_down':'elis_head',{px:300,py:442.1,dy:br,r:Math.sin(t*.9)*.022+L.look*.05+(hot>.35?Math.sin(t*23)*.012:0)});put('elis_headphones',{dy:br*.8});put('elis_arm',{px:361.7,py:491.2,dy:br*.7,r:Math.sin(t*1.1)*.035-(wow?.07:0)});
 if(D.lvl>45){const k=clamp((D.lvl-45)/55,0,1),pop=(i,x,y,s)=>{g.save();g.translate(x,y);g.rotate(i*2.1);g.drawImage(L.s['pop'+i%4].img,-s/2,-s/2,s,s);g.restore()};
  for(let i=0;i<k*70;i++)pop(i,120+rnd(i)*390*(1-(i%5)*.13)+(i%5)*22,990-(i%5)*20+rnd(i+90)*14,42);
  if(!dead)for(let i=0;i<8;i++){const q=(t*.75+i/8)%1,s=rnd(i)>.5?1:-1,x0=190+rnd(i+20)*150;if(q<.18)pop(i,x0,290-(1-q/.18)*20,40);else{const u=(q-.18)/.82;pop(i+Math.floor(u*4),x0+s*(40+rnd(i+7)*130)*u,280-Math.sin(u*Math.PI*.35)*40+u*u*730,40)}}}
 put('props');
 if(dead){g.fillStyle='#0a0424c8';g.fillRect(0,0,W,H);A.fuses.x.forEach((x,i)=>e.fu[i]?glint(x,A.fuses.up,210,'95,240,216',.75):glint(x,A.fuses.light,190,'255,70,50',.55+.4*Math.sin(t*9+i)));glint(1600,560,760,'255,60,60',.24*(.6+.4*Math.sin(t*4)));text(g,'Push them back up!',1600,340,32,'#ffb35c')}
 const v=g.createRadialGradient(1000,540,380,960,560,1120);v.addColorStop(0,'#0e042800');v.addColorStop(.6,'#0e042824');v.addColorStop(1,'#0a0220cc');g.fillStyle=v;g.fillRect(0,0,W,H)}
