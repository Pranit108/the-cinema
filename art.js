// Placeholder art: flat shapes only. Every function takes the drawing context first.
const TAU=Math.PI*2;
const rect=(g,x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const circ=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fill()};
const poly=(g,p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};
const line=(g,p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
const text=(g,s,x,y,size,c,al='center',f='Figtree,sans-serif',w=700)=>{g.font=`${w} ${size}px ${f}`;g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)};
const glow=(g,x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
const at=(g,x,y,s,f)=>{g.save();g.translate(x,y);g.scale(s,s);f();g.restore()};
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};

// Feet at (x,y). About 230 units tall at s=1. mood: ok, wow, flat
function nora(g,x,y,s,t,mood='ok'){if(LOB)return puppet(g,LOB,'nora',1445,940,x,y,s*.5,t,mood);at(g,x,y,s,()=>{
  rect(g,-26,-40,18,40,'#2b1a2a');rect(g,8,-40,18,40,'#2b1a2a');rect(g,-32,-8,28,9,'#170d18',4);rect(g,6,-8,28,9,'#170d18',4);
  poly(g,[[-34,-150],[34,-150],[52,-32],[-52,-32]],'#e0a024');poly(g,[[4,-150],[34,-150],[52,-32],[14,-32]],'#b87a14');
  poly(g,[[-34,-148],[-54,-84],[-40,-76],[-22,-118]],'#c98a1a');poly(g,[[34,-148],[56,-88],[42,-78],[24,-118]],'#9a640f');circ(g,-47,-77,8,'#f0c09a');circ(g,49,-80,8,'#e0a880');
  rect(g,-27,-164,54,20,'#c4122f',8);poly(g,[[8,-150],[24,-150],[28,-104],[12,-100]],'#9d0c24');
  poly(g,[[-26,-218],[26,-218],[24,-176],[0,-160],[-24,-176]],'#f0c09a');
  poly(g,[[-33,-176],[-34,-222],[-12,-238],[24,-234],[34,-214],[33,-178],[24,-186],[22,-210],[-8,-214],[-24,-204],[-24,-184]],'#2a1626');
  const b=Math.sin(t*1.3)>.985?.15:1;for(const e of[-11,12]){g.fillStyle='#fff';g.beginPath();g.ellipse(e,-194,6,(mood==='wow'?8:5)*b,0,0,TAU);g.fill();circ(g,e+1,-194,2.8*b,'#2a1626')}
  line(g,mood==='wow'?[[-18,-209],[-5,-211]]:[[-18,-204],[-5,-202]],'#2a1626',3);line(g,mood==='wow'?[[6,-211],[19,-208]]:[[6,-205],[19,-209]],'#2a1626',3);
  mood==='wow'?circ(g,1,-174,5,'#7a2130'):line(g,mood==='flat'?[[-6,-174],[8,-174]]:[[-6,-175],[2,-172],[9,-177]],'#7a2130',3)})}
function elis(g,x,y,s,t,mood='ok'){if(BOO)return puppet(g,BOO,'elis',300,965,x,y,s*.4,t,mood);at(g,x,y,s,()=>{
  rect(g,-24,-50,18,50,'#33405e');rect(g,6,-50,18,50,'#33405e');rect(g,-32,-8,28,9,'#1a1f30',4);rect(g,4,-8,28,9,'#1a1f30',4);
  rect(g,-42,-150,84,112,'#1c8a8c',34);rect(g,4,-150,38,112,'#14696e',30);for(let i=0;i<3;i++)line(g,[[-34,-110+i*22],[34,-110+i*22]],'#0f565c',3);
  line(g,[[-36,-128],[-54,-86]],'#1c8a8c',20);line(g,[[36,-128],[54,-88]],'#14696e',20);circ(g,-56,-76,9,'#f7d0b0');circ(g,56,-78,9,'#eabd9b');
  circ(g,0,-190,32,'#f7d0b0');[[-26,-210,14],[-14,-222,16],[4,-226,17],[20,-218,15],[30,-204,12],[-32,-196,9]].forEach(h=>circ(g,h[0],h[1]+Math.sin(t*2+h[0])*.8,h[2],'#ecc65a'));
  const b=Math.sin(t*1.1+2)>.985?.15:1;for(const e of[-13,13]){circ(g,e,-190,12,'#1a1f30');circ(g,e,-190,9.5,'#eafcff');g.fillStyle='#1a1f30';g.beginPath();g.ellipse(e+1,-190,3,(mood==='wow'?5:3.4)*b,0,0,TAU);g.fill()}
  line(g,[[-2,-191],[2,-191]],'#1a1f30',3);mood==='wow'?circ(g,0,-169,5,'#8a3a3a'):line(g,mood==='flat'?[[-6,-170],[6,-170]]:[[-7,-171],[0,-167],[8,-172]],'#8a3a3a',3);
  line(g,[[-28,-154],[-16,-145],[16,-145],[28,-154]],'#e8583f',7);circ(g,-29,-154,10,'#33212b');circ(g,29,-154,10,'#33212b')})}
function cat(g,x,y,s,t,pose='sit',dir=1){if(RM.corridor)return paintedCat(g,x,y,s,t,pose,dir);g.save();g.translate(x,y);g.scale(s*dir,s);const c='#1a1220',w=pose==='walk'?Math.sin(t*12):0;
  if(pose==='walk'){g.fillStyle=c;g.beginPath();g.ellipse(0,-42,46,21,0,0,TAU);g.fill();[-32,-20,22,34].forEach((l,i)=>line(g,[[l,-34],[l+w*(i%2?9:-9),-3]],c,9));line(g,[[-42,-48],[-66,-70],[-62,-94+w*4]],c,9);g.translate(48,-66)}
  else{poly(g,[[-34,0],[-26,-54],[-10,-76],[14,-76],[26,-40],[30,0]],c);line(g,[[-28,-6],[-54,-10],[-60,-34+Math.sin(t*3)*7]],c,10);g.translate(4,-88)}
  circ(g,0,0,24,c);poly(g,[[-23,-8],[-21,-38],[-4,-20]],c);poly(g,[[23,-8],[21,-38],[4,-20]],c);
  const e=pose==='eat'?.25:1;for(const q of[-9,10]){g.fillStyle='#ffd84a';g.beginPath();g.ellipse(q,-3,6,7*e,0,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(q+1,-3,2,6*e,0,0,TAU);g.fill()}
  poly(g,[[-3,7],[4,7],[0,11]],'#d97a8a');g.restore()}
const kernel=(g,x,y,r,i)=>{const a=rnd(i)*6;circ(g,x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.7,'#e9c778');circ(g,x-r*.35,y,r*.68,'#fff3cf');circ(g,x+r*.35,y-r*.25,r*.68,'#fffaf0');circ(g,x,y+r*.35,r*.6,'#fff3cf')};

// Stage props. Order: vase (body), globe (head), squashed crown (ears), cane (tail). Centred, unit = shadow radius.
function prop(g,i,x,y,s,sh){if(sh&&RM.shapes)return at(g,x,y,s,()=>{const p=RM.shapes[i];if(!p)return circ(g,0,0,58,sh);if(i<3){g.fillStyle=sh;g.fill(p)}else{g.strokeStyle=sh;g.lineWidth=20;g.lineCap='round';g.stroke(p)}});at(g,x,y,s,()=>{const c=sh||['#2f8f9a','#5aa7d6','#f2b33d','#a5552e'][i],d=sh||['#1f6d78','#3b7fb0','#c98a1a','#7a3a1c'][i];
  if(i===0){poly(g,[[-34,-84],[34,-84],[46,-40],[78,20],[84,62],[70,84],[-70,84],[-84,62],[-78,20],[-46,-40]],c);if(!sh){poly(g,[[10,-84],[34,-84],[46,-40],[78,20],[84,62],[70,84],[30,84]],d);line(g,[[-74,24],[76,24]],'#f2b33d',7)}}
  if(i===1){circ(g,0,0,58,c);if(!sh){poly(g,[[-30,-34],[4,-44],[10,-10],[-22,6]],'#4d9a4f');poly(g,[[12,8],[42,-4],[34,34],[14,38]],'#4d9a4f')}}
  if(i===2){poly(g,[[-50,26],[-52,-34],[-14,8],[14,8],[52,-34],[50,26]],c);if(!sh){rect(g,-50,12,100,14,d);circ(g,0,19,6,'#c4122f')}}
  if(i===3){g.strokeStyle=c;g.lineWidth=20;g.lineCap='round';g.beginPath();g.moveTo(-52,74);g.lineTo(6,70);g.quadraticCurveTo(44,56,36,0);g.quadraticCurveTo(26,-62,-14,-46);g.stroke()}})}

// The photo. k 0..1 = how far it has developed, z = zoom towards the coat belt.
function photo(g,x,y,w,h,k,z=1,ring=0){g.save();rect(g,x,y,w,h,'#d9d2c4');g.beginPath();g.rect(x,y,w,h);g.clip();g.globalAlpha*=Math.min(1,k);
  g.translate(x+w/2,y+h/2);g.scale(w/600*z,w/600*z);g.translate(0,-30*(z-1)/Math.max(z,1));
  if(RM.photo){const p=RM.photo.s;g.drawImage(p.photo.img,-300,-200,600,400);if(z>1.5){const b=p.photo_belt,o=g.globalAlpha;g.globalAlpha=o*Math.min(1,(z-1.5)/.5);g.drawImage(b.img,b.x,b.y,b.w,b.h);g.globalAlpha=o}if(ring){g.globalAlpha=ring;g.strokeStyle='#c4122f';g.lineWidth=3;g.beginPath();g.arc(32,20,15,0,TAU);g.stroke()}g.restore();return}
  rect(g,-400,-300,800,600,'#3a3a40');for(let i=0;i<7;i++){const q=-340+i*100;rect(g,q,-230+rnd(i)*50,92,330,i%2?'#26262b':'#2e2e34');for(let j=0;j<6;j++)if(rnd(i*9+j)>.6)rect(g,q+16+(j%2)*36,-150+(j>>1)*62,20,30,'#77736a')}
  poly(g,[[-400,90],[400,70],[400,300],[-400,300]],'#b8b5ae');glow(g,190,-110,150,'#ffffffaa');rect(g,186,-110,9,210,'#17171a');rect(g,172,-128,36,24,'#f3efe4',4);
  // the killer, from behind
  rect(g,-34,150,28,44,'#141417');rect(g,8,150,28,44,'#141417');
  poly(g,[[-58,-74],[58,-74],[80,160],[-80,160]],'#70706f');poly(g,[[6,-74],[58,-74],[80,160],[10,160]],'#5b5b5c');
  poly(g,[[-58,-72],[-88,54],[-62,62],[-44,-10]],'#676766');poly(g,[[58,-72],[88,50],[64,62],[46,-10]],'#4e4e50');
  line(g,[[0,44],[2,158]],'#444446',3);poly(g,[[-34,-94],[34,-94],[44,-66],[-44,-66]],'#4a4a4c');
  circ(g,0,-112,27,'#2a2a2d');poly(g,[[-30,-120],[-24,-152],[24,-152],[30,-120]],'#1c1c1f');rect(g,-46,-124,92,10,'#1c1c1f',5);
  rect(g,-46,8,92,22,'#48484a',5);circ(g,-32,19,7.5,'#d8d4c8');circ(g,-34,17,1.4,'#222');circ(g,-30,21,1.4,'#222');
  line(g,[[30,16],[34,21],[31,25],[37,31]],'#d8d4c8',1.6);circ(g,32,18,1.6,'#1a1a1c');
  if(ring){g.globalAlpha=ring;g.strokeStyle='#c4122f';g.lineWidth=3;g.beginPath();g.arc(32,20,15,0,TAU);g.stroke()}
  g.restore()}

// The painted detectives, once their sprites are in: drawn from the lobby and booth parts at any size
function puppet(g,L,n,fx,fy,x,y,s,t,mood){const by=Math.sin(t*1.6)*1.5,put=(k,dy=0,r=0)=>{const m=L.s[n+'_'+k];if(!m)return;const p=m.pivot||[0,0];g.save();g.translate(p[0],p[1]+dy);g.rotate(r);g.drawImage(m.img,m.x-p[0],m.y-p[1],m.w,m.h);g.restore()};
 g.save();g.translate(x,y);g.scale(s,s);g.translate(-fx,-fy);put('shadow');put('legs');put('body',by*.35);const blink=Math.sin(t*1.3+fx)>.985,head=blink?'head_blink':mood==='wow'&&L.s[n+'_head_wow']?'head_wow':mood==='flat'&&L.s[n+'_head_flat']?'head_flat':n==='nora'&&mood!=='flat'?'head_look_right':'head',up=n==='nora'&&mood==='wow'&&(trans>0||film)&&L.s.nora_arm_up; // hand to her headphones on the Start screen and between rooms, where she isn't holding the torch beam
 if(n==='nora'&&!up)put('arm',by);put(head,by,Math.sin(t*.8)*.015);put(n==='nora'?'scarf':'headphones',by*.9);if(up)put('arm_up',by);if(n==='elis')put('arm',by*.7);g.restore()}
