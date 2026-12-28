// Walkie-talkie. The microphone is opened when the button goes down and closed when it comes up, never in between.
// Voice travels as small chunks over the direct line between the two browsers, or through the relay (about a second late) if there isn't one.
const VO={state:'idle',stream:null,src:null,node:null,hold:false,sid:0,seq:0,buf:[],pos:0,hear:null,off:false,told:false,timer:0};
const wk=document.getElementById('walkie'),lcd=document.getElementById('lcd');
const voiceOk=()=>!solo&&!!mate&&!!room?.voice&&!!navigator.mediaDevices?.getUserMedia;
const mu=x=>{const s=x<0?-1:1,v=Math.log1p(255*Math.min(1,Math.abs(x)))/Math.log(256);return Math.round((s*v+1)*127.5)};
const unmu=b=>{const y=b/127.5-1;return Math.sign(y)*(Math.pow(256,Math.abs(y))-1)/255};
function duck(){if(master)master.gain.setTargetAtTime(muted?0:VO.hear||VO.state==='talk'?.14:.5,ac.currentTime,.08)}
function squelch(up){if(!ac||VO.off)return;const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type='bandpass';f.frequency.value=2100;f.Q.value=.7;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+(up?.09:.2));s.connect(f).connect(g).connect(ac.destination);s.start(t,Math.random()*.5,.25);
 const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=up?1250:900;q.gain.setValueAtTime(.07,t);q.gain.setTargetAtTime(0,t+.06,.015);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+.18)}
async function talkStart(){if(VO.hold)return;audio();if(!voiceOk()){caption('info',solo?'There’s nobody on the other end. You’re playing alone.':!mate?`${NAME[opp(role)]} isn’t connected yet.`:'Voice isn’t available in this browser.');return}
 VO.hold=true;VO.state='open';voiceUI();let st;
 try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
 catch(e){VO.hold=false;VO.state='idle';voiceUI();caption('info',e.name==='NotFoundError'?'No microphone found.':'The microphone is blocked. Allow it in your browser, then try again.');return}
 if(!VO.hold){st.getTracks().forEach(t=>t.stop());VO.state='idle';voiceUI();caption('info','The microphone works. Now hold the button while you talk.');return}
 try{if(!VO.work)VO.work=ac.audioWorklet.addModule(URL.createObjectURL(new Blob(["registerProcessor('mic',class extends AudioWorkletProcessor{process(i){if(i[0][0])this.port.postMessage(i[0][0].slice());return true}})"],{type:'text/javascript'})));await VO.work}catch{st.getTracks().forEach(t=>t.stop());VO.work=null;VO.hold=false;VO.state='idle';voiceUI();return}
 if(!VO.hold){st.getTracks().forEach(t=>t.stop());VO.state='idle';voiceUI();return}
 const direct=NET.direct;VO.rate=direct?16000:8000;VO.chunk=VO.rate*(direct?.1:.3);VO.stream=st;VO.sid=Date.now();VO.seq=0;VO.buf=[];VO.pos=0;
 const s=VO.src=ac.createMediaStreamSource(st),lp=ac.createBiquadFilter(),n=VO.node=new AudioWorkletNode(ac,'mic');lp.type='lowpass';lp.frequency.value=VO.rate*.42;s.connect(lp).connect(n);const mute=ac.createGain();mute.gain.value=0;n.connect(mute).connect(ac.destination);
 const step=ac.sampleRate/VO.rate;n.port.onmessage=e=>{if(!VO.stream)return;const d=e.data;while(VO.pos<d.length){VO.buf.push(mu(d[VO.pos|0]));VO.pos+=step}VO.pos-=d.length;while(VO.buf.length>=VO.chunk)voiceSend(VO.buf.splice(0,VO.chunk))};
 VO.state='talk';squelch(true);duck();voiceUI();clearTimeout(VO.timer);VO.timer=setTimeout(talkStop,60000);
 if(!direct&&!VO.told){VO.told=true;caption('info','No direct line between you two, so voices arrive about a second late.')}}
function voiceSend(b,end){room?.voice?.({s:VO.sid,i:VO.seq++,r:VO.rate,d:btoa(String.fromCharCode(...b)),e:end?1:0})}
function talkStop(){if(!VO.hold)return;VO.hold=false;clearTimeout(VO.timer);if(!VO.stream)return;VO.stream.getTracks().forEach(t=>t.stop());VO.stream=null;VO.src.disconnect();VO.node.port.onmessage=null;VO.node.disconnect();voiceSend(VO.buf,true);VO.buf=[];VO.state='idle';squelch(false);duck();voiceUI()}
// hearing the partner
let vBus=null;function bus(){if(vBus)return vBus;const hp=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),sh=ac.createWaveShaper(),g=ac.createGain();hp.type='highpass';hp.frequency.value=280;lp.type='lowpass';lp.frequency.value=4200;const c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*1.8)/Math.tanh(1.8);sh.curve=c;g.gain.value=1.1;hp.connect(sh).connect(lp).connect(g).connect(ac.destination);return vBus={in:hp,g}}
function voiceIn(m,direct){if(typeof m.d!=='string'||m.d.length>12000||!Number.isFinite(m.i))return;const r=m.r===16000?16000:8000;let h=VO.hear;
 if(!h||h.s!==m.s){if(m.e||VO.last===m.s)return;h=VO.hear={s:m.s,i:-1,t:0,at:T};voiceUI();if(ac?.state==='running'){squelch(true);duck();h.hiss=ac.createBufferSource();h.hiss.buffer=noise;h.hiss.loop=true;const g=ac.createGain();g.gain.value=.006;h.hiss.connect(g).connect(bus().in);h.hiss.start()}}
 if(m.i<=h.i)return;h.i=m.i;h.at=T;const raw=atob(m.d);
 if(raw.length&&ac?.state==='running'){const b=ac.createBuffer(1,raw.length,r),d=b.getChannelData(0);for(let i=0;i<raw.length;i++)d[i]=unmu(raw.charCodeAt(i));const now=ac.currentTime;if(h.t<now+.01)h.t=now+(direct?.14:.7);bus().g.gain.value=VO.off?0:1.1;const s=ac.createBufferSource();s.buffer=b;s.connect(bus().in);s.start(h.t);h.t+=b.duration}
 if(m.e){VO.last=m.s;setTimeout(()=>hearEnd(h),Math.max(0,(h.t-(ac?.currentTime||0))*1000))}}
function hearEnd(h){if(VO.hear!==h)return;try{h.hiss?.stop()}catch{}VO.hear=null;squelch(false);if(ac)duck();voiceUI()}
let vuT=0;function voiceTick(dt){if(VO.hear&&T-VO.hear.at>3.5)hearEnd(VO.hear);if(VO.hold&&!mate)talkStop();if((vuT-=dt)<0){vuT=.4;voiceUI()}}
function voiceUI(){const him=NAME[opp(role||view)],s=VO.state==='talk'?'Talk now':VO.state==='open'?'Wait…':VO.hear?him+(VO.hear&&VO.off?' (muted)':' is talking'):solo?'Nobody there':!mate?'No signal':NET.hosted&&!NET.direct?'Slow line':'Hold to talk';
 wk.classList.toggle('tx',VO.state==='talk');wk.classList.toggle('rx',!!VO.hear);wk.classList.toggle('dead',!voiceOk());if(lcd.textContent!==s)lcd.textContent=s}
{const b=document.getElementById('ptt');b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}talkStart()};b.onpointerup=b.onpointercancel=b.onlostpointercapture=talkStop;b.oncontextmenu=e=>e.preventDefault();
 b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();talkStart()}};b.onkeyup=e=>{if(e.key===' '||e.key==='Enter')talkStop()};
 addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/INPUT/.test(e.target.tagName)&&!film&&st>0)talkStart()});addEventListener('keyup',e=>{if(e.code==='KeyV')talkStop()});
 addEventListener('blur',talkStop);addEventListener('pagehide',talkStop);document.addEventListener('visibilitychange',()=>document.hidden&&talkStop());
 document.getElementById('rmute').onclick=e=>{VO.off=!VO.off;if(vBus)vBus.g.gain.value=VO.off?0:1.1;const m=e.currentTarget;m.setAttribute('aria-pressed',VO.off);m.textContent=VO.off?'Muted':'Mute';voiceUI()}}
