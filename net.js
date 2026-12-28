// Two-player link for the hosted game (outside Claude). Same shape as Claude's `room`: peers(), onPeers(), presence().
// The two browsers find each other through free public MQTT brokers, then talk directly over WebRTC.
// If a direct line isn't possible, the brokers keep carrying the messages, more slowly.
const NET={hosted:!window.claude?.use,code:'',direct:false,up:0};
NET.brokers=window.__brokers||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
{
const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',newCode=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(v=>AB[v%AB.length]).join('');
NET.clean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
if(NET.hosted){const h=NET.clean(location.hash.slice(1));NET.code=h.length===6?h:newCode();NET.joined=h.length===6;history.replaceState(null,'','#'+NET.code);addEventListener('hashchange',()=>{if(NET.clean(location.hash.slice(1))!==NET.code)location.reload()})}
NET.link=()=>location.origin+location.pathname+'#'+NET.code;
const enc=new TextEncoder(),dec=new TextDecoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
NET.open=async()=>{
 const id=b64(crypto.getRandomValues(new Uint8Array(9))).replace(/\W/g,'x'),raw=await crypto.subtle.digest('SHA-256',enc.encode('cinema|'+NET.code)),hex=[...new Uint8Array(raw)].map(b=>b.toString(16).padStart(2,'0')).join(''),topic='cinema-room-v1/'+hex.slice(0,24);
 const key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('key|'+NET.code)),'AES-GCM',false,['encrypt','decrypt']);
 const dh=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey']),pk=b64(await crypto.subtle.exportKey('raw',dh.publicKey));let vcb=null,vq=Promise.resolve();
 let me={},n=0,cb=null,list=[],pend=0,lastRelay=0;const others=new Map(),links=new Map(),clients=[];
 const snap=()=>{const now=Date.now();for(const[k,o]of others)if(now-o.t>9000){others.delete(k);drop(k)}list=[{peer:id,sameTab:true,isMe:true,presence:me},...[...others].map(([peer,o])=>({peer,sameTab:false,isMe:false,presence:o.p}))];NET.direct=[...links.values()].some(l=>l.dc?.readyState==='open');cb?.({peers:list})};
 const relay=async m=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify({id,...m}))),s=b64(iv)+'.'+b64(c);for(const q of clients)if(q.connected)q.publish(topic,s,{qos:0})};
 const beat=()=>relay({k:'p',n:++n,p:me,pk});
 // voice through the relay gets its own key, agreed fresh between the two browsers, so the short room code alone can't open it
 const vkey=async o=>o.vk??=await crypto.subtle.deriveKey({name:'ECDH',public:await crypto.subtle.importKey('raw',un64(o.pk),{name:'ECDH',namedCurve:'P-256'},false,[])},dh.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const voice=m=>{for(const[k,o]of others){const d=links.get(k)?.dc;if(d?.readyState==='open'){if(d.bufferedAmount<200000)d.send(JSON.stringify({k:'v',m}))}else if(o.pk)vq=vq.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},await vkey(o),enc.encode(JSON.stringify(m)));await relay({k:'v',to:k,iv:b64(iv),d:b64(c)})}).catch(()=>{})}};
 const heardVoice=async(from,m)=>{const o=others.get(from);if(m.m)return vcb?.(from,m.m,true);if(m.to!==id||!o?.pk)return;vcb?.(from,JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(m.iv)},await vkey(o),un64(m.d)))),false)};
 const send=()=>{const m=JSON.stringify({k:'p',n:++n,p:me});let all=others.size>0;for(const k of others.keys()){const d=links.get(k)?.dc;if(d?.readyState==='open'){if(d.bufferedAmount<65536)d.send(m)}else all=false}
  if(all)return;const w=140-(Date.now()-lastRelay);if(w<=0){lastRelay=Date.now();beat()}else if(!pend)pend=setTimeout(()=>{pend=0;lastRelay=Date.now();beat()},w)};
 const got=(from,m)=>{if(from===id||typeof from!=='string')return;
  if(m.k==='bye'){others.delete(from);drop(from);return snap()}
  if(m.k==='p'&&m.p&&typeof m.p==='object'){const o=others.get(from);if(o&&!(m.n>o.n))return;const k2=typeof m.pk==='string'?m.pk:o?.pk;others.set(from,{p:m.p,n:m.n,t:Date.now(),pk:k2,vk:o&&o.pk===k2?o.vk:undefined});if(!o){beat();if(id<from)call(from)}return snap()}
  if(m.k==='v'){heardVoice(from,m).catch(()=>{});return}
  if(m.k==='sdp'&&m.to===id)answer(from,m).catch(()=>{})};
 // direct line: one side offers, the other answers; all network candidates travel inside the one message
 const drop=k=>{try{links.get(k)?.pc.close()}catch{}links.delete(k)};
 const line=k=>{drop(k);const pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]}),l={pc,dc:null};links.set(k,l);pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState)&&links.get(k)===l){drop(k);snap();if(id<k&&(l.tries=1))setTimeout(()=>others.has(k)&&!links.has(k)&&call(k),6000)}};return l};
 const use=(k,l,d)=>{l.dc=d;d.onopen=()=>{send();snap()};d.onclose=()=>snap();d.onmessage=e=>{try{got(k,JSON.parse(e.data))}catch{}}};
 const ice=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
 const call=async k=>{try{const l=line(k);use(k,l,l.pc.createDataChannel('g',{ordered:true}));await l.pc.setLocalDescription(await l.pc.createOffer());await ice(l.pc);relay({k:'sdp',to:k,d:l.pc.localDescription})}catch{}};
 const answer=async(k,m)=>{if(m.d?.type==='offer'){const l=line(k);l.pc.ondatachannel=e=>use(k,l,e.channel);await l.pc.setRemoteDescription(m.d);await l.pc.setLocalDescription(await l.pc.createAnswer());await ice(l.pc);relay({k:'sdp',to:k,d:l.pc.localDescription})}else if(m.d?.type==='answer'){const l=links.get(k);if(l?.pc.signalingState==='have-local-offer')await l.pc.setRemoteDescription(m.d)}};
 const seen=new Set();for(const u of NET.brokers){const c=mqtt.connect(u,{clientId:'cin_'+id+Math.random().toString(36).slice(2,6),reconnectPeriod:4000,connectTimeout:9000,keepalive:30,clean:true});clients.push(c);c.on('error',()=>{});c.on('connect',()=>c.subscribe(topic,e=>{if(!e){NET.up=clients.filter(q=>q.connected).length;beat();NET.ready?.()}}));c.on('close',()=>{NET.up=clients.filter(q=>q.connected).length});
  c.on('message',async(_,b)=>{const s=dec.decode(b);if(s.length>40000||seen.has(s))return;seen.add(s);if(seen.size>300)seen.delete(seen.values().next().value);try{const[a,d]=s.split('.'),m=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(a)},key,un64(d))));got(m.id,m)}catch{}})}
 setInterval(()=>{beat();snap()},2500);addEventListener('pagehide',()=>{relay({k:'bye'});for(const l of links.values())if(l.dc?.readyState==='open')l.dc.send(JSON.stringify({k:'bye'}))});
 await new Promise((ok,no)=>{NET.ready=ok;setTimeout(()=>NET.up?ok():no(new Error('no broker')),20000)});snap();
 return{voice,onVoice:f=>{vcb=f},peers:()=>list,onPeers:f=>{cb=f;setTimeout(snap,0)},presence:async p=>{me={...me,...p};for(const k in me)if(me[k]===null)delete me[k];list[0]={...list[0],presence:me};send()}}};
}
