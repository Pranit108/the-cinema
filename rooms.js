// Painted screen, stage, corridor, darkroom and photo. The plain views in game.js stand in for any room that hasn't loaded.
const RM={};
(async()=>{const load=async f=>{const im=new Image();im.src=f;await im.decode();return im};
 for(const r of['corridor','screen','stage','darkroom','photo'])try{const M=await(await fetch(`art/${r}/manifest.json`)).json(),s={};
  await Promise.all(M.sprites?M.sprites.map(async m=>{s[m.name]={...m,img:await load(`art/${r}/${m.file}`)}}):Object.entries(M.images).map(async([k,m])=>{s[k]={...m,img:await load(`art/${r}/${m.file}`)}}));
  RM[r]={s,A:M.anchors};if(r==='stage'){RM.shapes=M.anchors.outlines.map(d=>d&&new Path2D(d));outline=null}}catch(e){console.warn(r,e)}})();
let camR=0;
function putter(g,r){const L=RM[r];return(k,x,y,o={})=>{const m=L.s[k];g.save();g.translate(-camR*18*m.depth,0);if(x!=null&&m.pivot){g.translate(x,y);g.rotate(o.r||0);g.scale(o.sx||o.s||1,o.sy||o.s||1);g.translate(-m.pivot[0],-m.pivot[1])}else g.translate(o.dx||0,o.dy||0);g.drawImage(m.img,m.x,m.y,m.w,m.h);g.restore()}}
const sway=r=>{camR=view===r?lerp(camR,(ptr.x/W-.5)*2,.05):0};
const dim=(g,a=.5)=>{const v=g.createRadialGradient(960,520,460,960,540,1150);v.addColorStop(0,'#14042800');v.addColorStop(1,`rgba(12,2,32,${a})`);g.fillStyle=v;g.fillRect(0,0,W,H)};
function paintedCat(g,x,y,s,t,pose,dir){const S0=RM.corridor.s,k=pose==='walk'?'cat_walk'+(Math.floor(t*9)%4):pose==='eat'?'cat_eat'+(Math.floor(t*5)%2):pose==='push'?'cat_push'+(Math.floor(t*4)%2):pose==='jump'?'cat_jump':Math.sin(t*.83)>.985?'cat_sit_blink':pose==='look'?'cat_sit_look_right':'cat_sit',m=S0[k];
 g.save();g.translate(x,y);g.scale(s*.65*dir,s*.65);g.drawImage(m.img,m.x-600,m.y-600,m.w,m.h);g.restore()}
function screenPainted(g,t){sway('e');const put=putter(g,'screen'),e=S.e;put('room');const ox=-camR*0;g.save();g.beginPath();g.rect(240,90,1440,720);g.clip();lamp(g,960+D.lx*1.5,450+D.ly*1.5,760,'255,251,232',.75);
 for(let i=0;i<4;i++){const q=shadow(i,D);g.globalAlpha=.94;prop(g,i,960+q.x*1.5+ox,450+q.y*1.5,q.s*1.5,e.hit[i]?'#23102e':'#5f4166')}g.globalAlpha=.9;g.drawImage(dotted(),0,0);g.globalAlpha=1;
 if(e.hit.every(Boolean))for(const x of[-28,14]){lamp(g,963+x*1.5,376,60,'255,216,74',.7);circ(g,963+x*1.5,376,11,'#ffd84a')}
 for(let i=0;i<5;i++)circ(g,300+rnd(i+Math.floor(t*12))*1300,100+rnd(i*7+Math.floor(t*12))*700,3,'#a8895c66');g.restore();
 put('seats');elis(g,250,1150,1.6,t,e.hit.every(Boolean)?'wow':'ok');put('lens',960+D.lx*.3,960);lamp(g,960+D.lx*.3,955,230,'255,244,200',.55+.06*Math.sin(t*17));put('aim_panel');put('aim_knob',1640+D.lx/160*130,915+D.ly/140*80,{s:view==='e'&&drag?.h==='pad'?1.12:1});dim(g,.45)}
function stagePainted(g,t){sway('n');const put=putter(g,'stage');put('house');cat(g,430,520,.95,t,'sit',-1);put('seats_front');
 const gx=960-D.lx*.55,gy=158+D.ly*.35;put('floor');g.save();g.globalCompositeOperation='screen';const q=g.createLinearGradient(0,gy,0,1080);q.addColorStop(0,'#fff0b855');q.addColorStop(1,'#fff0b80a');poly(g,[[gx-16,gy],[gx+16,gy],[1900,1080],[20,1080]],q);g.restore();lamp(g,gx,gy,430,'255,246,208',.85+.05*Math.sin(t*19));lamp(g,gx,gy,900,'255,220,160',.25);circ(g,gx,gy,30,'#fffbe8');
 [0,1,2,3].sort((a,b)=>D.row[b]-D.row[a]).forEach(i=>{const p=propXY(i,D),held=drag?.i===i&&view==='n',l=held?16:0,s=p.s*.95/1.5,low=i===0||i===3?13*p.s:0;g.save();g.globalAlpha=.42;g.fillStyle='#1d0714';g.beginPath();g.ellipse(p.x+(p.x-gx)*.03,p.y+95*p.s,86*p.s*(held?.86:1),15*p.s,0,0,TAU);g.fill();g.restore();
  if(i===1||i===2)put('stand',p.x,p.y-l-(i===2?14*p.s*.95:0),{s});if(held)lamp(g,p.x,p.y-l,170*p.s,'255,226,150',.45);put(['prop0_vase','prop1_globe','prop2_crown','prop3_cane'][i],p.x,p.y-l+low,{sx:-s,sy:s,r:held?clamp((p.x-(D.lastX??p.x))*.004,-.12,.12):0});if(held)D.lastX=lerp(D.lastX??p.x,p.x,.12)});
 put('curtains');dim(g,.45)}
function corridorPainted(g,t){sway('n');const n=S.n,put=putter(g,'corridor'),pass=n.tram<=0,q=clamp(-n.tram/2.6,0,1),b=D.blind,dy=-(1-b)*318;g.fillStyle='#14102c';g.fillRect(0,0,W,H);
 g.save();g.beginPath();g.rect(690,200,360,390);g.clip();put('outside');g.fillStyle='#fff';for(let i=0;i<16;i++){g.beginPath();g.arc(700+(i*71+t*16)%330,215+(i*97+t*62)%365,2+i%3,0,TAU);g.fill()}if(n.tram<3.2&&!pass)lamp(g,720,480,140+(3.2-n.tram)*90,'255,233,160',.75);if(pass){const x=690+q*960;put('tram',x,545,{s:.9});lamp(g,x,505,300,'255,246,208',.95)}
 lamp(g,870,400,1,'255,255,255',0);put('blind',null,0,{dy});g.restore();put('wall');put('glass');put('blind_pull',870,570+dy);put(n.tram<3.2?pass?'sign_now':Math.sin(t*12)>-.3?'sign_soon':'sign_off':'sign_off');
 if(pass&&b<.6)poly(g,[[720,590],[1020,590],[1290+q*460,1080],[740+q*460,1080]],`rgba(255,240,184,${.32*(1-b)})`);
 for(const x of[505,1245])lamp(g,x,150,250,'255,214,130',.3+.03*Math.sin(t*9+x));
 rect(g,1470,345,270,615,'#25020a');lamp(g,1640,650,260,'255,50,40',.55*D.door);put('door',1470,345,{sx:1-D.door*.72,sy:1});put('lamp_red',1605,276);lamp(g,1605,276,150+10*Math.sin(t*3),'255,74,74',.55);put('crate');
 if(n.treat>=0)for(let i=0;i<6;i++){const m=LOB?.s['pop'+i%4],x=n.treat+(i-2.5)*20,y=960+rnd(i)*18;m?g.drawImage(m.img,x-18,y-18,36,36):kernel(g,x,y,13,i)}
 nora(g,1240,975,1.62,t,n.cat==='door'?'wow':n.cat==='vent'?'flat':'ok');
 if(n.cat!=='vent'){g.save();g.globalAlpha=.35;g.fillStyle='#1d0714';g.beginPath();g.ellipse(D.cx,972,76,10,0,0,TAU);g.fill();g.restore();cat(g,D.cx,972,1.35,t,n.cat==='door'?'push':/^to|walk/.test(n.cat)?'walk':n.cat==='eat'?'eat':'sit',n.cat==='door'?1:n.dir)}
 rect(g,60,50,300,64,'#120a1ecc',32);for(let i=0;i<5;i++){g.save();g.globalAlpha=i<n.bag?1:.22;const m=LOB?.s['pop'+i%4];m?g.drawImage(m.img,110+i*50-21,61,42,42):kernel(g,110+i*50,82,18,i);g.restore()}dim(g,.5)}
function darkPainted(g,t){sway('e');const n=S.n,e=S.e,put=putter(g,'darkroom');put('room');lamp(g,840,80,620,'255,70,50',.3+.03*Math.sin(t*11));
 e.bin.forEach((b,i)=>{const x=200+i*190;put(b?'print_dark':i%2?'print_cat':'print_fog',x,185-39*((x-700)/680)**2,{r:Math.sin(t*1.3+i)*.05})});
 for(let i=1;i<4;i++){const x=345+(i-1)*495,a=e.tray===i,r=a?D.tilt*.05:0;put('tray',x,745,{r});g.save();g.translate(x-camR*7,745);g.rotate(r);
  if(a){const k=clamp(e.dev/85,0,1.4);g.save();g.translate(D.tilt*24,0);photo(g,-138,-92,276,184,k);if(e.dev>95)rect(g,-138,-92,276,184,`rgba(0,0,0,${clamp((e.dev-95)/32,0,.95)})`);if(e.fog)rect(g,-138,-92,276,184,`rgba(255,235,225,${clamp(e.fog/105,0,.95)})`);g.globalCompositeOperation='multiply';rect(g,-138,-92,276,184,'#ff9a8a');g.restore()}g.restore();
  g.save();g.globalAlpha=.42;put('ripple',x+Math.sin(t*1.4+i)*5-(a?D.tilt*20:0),745,{r});g.restore();if(a&&e.cov)put('cover',x,745);
  const v=[e.dev/100,e.stp/100,e.fix/100][i-1],gold=i===1&&a&&e.dev>=78&&e.dev<=100||i===2&&a&&e.stp>=100||i===3&&e.fix>=99,rx=x-camR*3.6;if(v>0){if(gold)lamp(g,rx,950,120,'255,216,74',.5+.25*Math.sin(t*8));g.strokeStyle=gold?'#ffd84a':v>1?'#fff':'#ff8a6a';g.lineWidth=17;g.lineCap='round';g.beginPath();g.arc(rx,950,44,-Math.PI/2,-Math.PI/2+Math.min(1,v)*TAU);g.stroke()}
  if(i===e.tray+1&&(i===1||(i===2?e.dev>=78:e.stp>=100))){const b=Math.sin(t*7)*10;poly(g,[[x-32,555+b],[x+32,555+b],[x,595+b]],'#ffd84a')}}
 put(e.cov?'button_down':'button_up',1690,495);
 if(n.cat==='vent'){const j=n.jump;if(j<1){cat(g,1680+(j>.75?Math.sin(t*40)*4:0),272,1.09,t,j>.5?'look':'sit',-1);rect(g,1580,310,200,16,'#1a0206',8);rect(g,1580,310,200*j,16,j>.6?'#ffd84a':'#ff8a7a',8)}else{const q=clamp((j-1)/.12,0,1);cat(g,lerp(1680,345+Math.max(0,e.tray-1)*495,q),lerp(272,720,q)-Math.sin(q*Math.PI)*220,1.2,t,'jump',-1)}}
 if(D.light>.02){poly(g,[[1920,0],[1920,1080],[1920-1750*D.light,1080],[1920-900*D.light,0]],`rgba(255,244,214,${.6*D.light})`);rect(g,0,0,W,H,`rgba(255,244,214,${.16*D.light})`)}dim(g,.5)}
