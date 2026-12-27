/* ---------- 音效與音樂：音效即時合成；城鎮曲用 sounds.js 的樂器取樣（FluidR3 GM，CC BY 3.0） ---------- */
const AU=(()=>{
  let C=null,mus,sfx,rev,rs,nb,buf=null,smp=0,cur='',song=null,step=0,nextT=0,bus=null,want='';const PK='stardust-rpg-audio';let pf={m:.55,s:.75};try{pf=Object.assign(pf,JSON.parse(localStorage.getItem(PK)||'{}'))}catch(e){}
  const vol=()=>{if(!C)return;mus.gain.setTargetAtTime(pf.m*pf.m*2.4,C.currentTime,.05);sfx.gain.setTargetAtTime(pf.s*pf.s*.9,C.currentTime,.02)};
  function init(){if(C){if(C.state!=='running'&&!document.hidden)C.resume();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{C=new AC()}catch(e){return}
    const cp=C.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.connect(C.destination);mus=C.createGain();sfx=C.createGain();mus.gain.value=sfx.gain.value=0;mus.connect(cp);sfx.connect(cp);
    nb=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const verb=(len,pw,lp,g,to)=>{const n=C.sampleRate*len|0,ir=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);let y=0;for(let i=0;i<n;i++){const k=lp+(1-lp)*(i/n);y+=((Math.random()*2-1)-y)*(1-k*.9);q[i]=y*Math.pow(1-i/n,pw)}}const v=C.createConvolver(),w=C.createGain();v.buffer=ir;w.gain.value=g;v.connect(w);w.connect(to);return v},lite=typeof LITE!=='undefined'&&LITE;
    rev=verb(lite?1.2:1.9,2.8,.35,.55,mus);rs=verb(lite?.6:.9,3.2,.25,.9,sfx);loadSnd();
    vol();if(want)play(want)}
  const tone=(f,t,dur,{type='sine',g=.2,to=0,a=.004,dest,lp=0,det=0}={})=>{const o=C.createOscillator(),v=C.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);if(det)o.detune.value=det;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0006,t+dur);let n=o;if(lp){const q=C.createBiquadFilter();q.type='lowpass';q.frequency.value=lp;o.connect(q);n=q}n.connect(v);v.connect(dest||sfx);o.start(t);o.stop(t+dur+.03)};
  const nz=(t,dur,{f=1200,to=0,q=1,type='bandpass',g=.3,a=.002,dest}={})=>{const s=C.createBufferSource(),b=C.createBiquadFilter(),v=C.createGain();s.buffer=nb;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+dur);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0006,t+dur);s.connect(b);b.connect(v);v.connect(dest||sfx);s.start(t,Math.random()*.8);s.stop(t+dur+.03)};
  /* --- 音效積木 --- */
  let out=null,pv=1,live=0;const R=Math.random;
  const env=(t,a,d,g)=>{const v=C.createGain();v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0005,t+Math.max(d,a+.01));v.connect(out);return v};
  const T=(f,t,d,{type='sine',g=.2,to=0,a=.003,lp=0,vib=0}={})=>{const o=C.createOscillator();o.type=type;f*=pv;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to*pv,t+d*.9);let n=o;if(vib){const l=C.createOscillator(),m=C.createGain();l.frequency.value=vib;m.gain.value=f*.012;l.connect(m);m.connect(o.frequency);l.start(t);l.stop(t+d+.05)}if(lp){const q=C.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(lp,t);q.frequency.exponentialRampToValueAtTime(Math.max(120,lp*.3),t+d);o.connect(q);n=q}n.connect(env(t,a,d,g));live++;o.onended=()=>live--;o.start(t);o.stop(t+d+.05)};
  const N=(t,d,{f=1200,mid=0,to=0,q=1,type='bandpass',g=.3,a=.002}={})=>{const s=C.createBufferSource(),b=C.createBiquadFilter();s.buffer=nb;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f*pv,t);if(mid)b.frequency.exponentialRampToValueAtTime(mid*pv,t+d*.4);if(to)b.frequency.exponentialRampToValueAtTime(to*pv,t+d);s.connect(b);b.connect(env(t,a,d,g));live++;s.onended=()=>live--;s.start(t,R()*.8);s.stop(t+d+.05)};
  const metal=(f,t,d,g)=>[1,1.483,2.09,2.756,3.61,5.12].forEach((m,i)=>T(f*m,t,d*(1-.12*i),{g:g/(1+i*.7),type:i<2?'triangle':'sine'}));
  const bell=(f,t,d,g)=>{T(f,t,d,{g});T(f*2.004,t,d*.7,{g:g*.4});T(f*3.01,t,d*.4,{g:g*.18});T(f*5.4,t,d*.12,{g:g*.14})};
  const thump=(f,t,d,g)=>T(f,t,d,{to:f*.32,g,a:.002});
  const whoosh=(t,d,g,lo=500,hi=3400)=>{N(t,d,{f:lo,mid:hi,to:lo*1.4,q:.9,g,a:d*.38});N(t+d*.1,d*.7,{f:hi*1.6,to:hi*.8,q:.6,g:g*.35,a:d*.25})};
  const spark=(t,n,sp,g,lo=2200,hi=5200)=>{for(let i=0;i<n;i++)T(lo+R()*(hi-lo),t+i*sp+R()*sp*.6,.12+R()*.16,{g:g*(1-.5*i/n)})};
  /* [殘響量, 做法] */
  const FX={
    swing:[.10,t=>whoosh(t,.2,.34)],
    hit:[.12,t=>{N(t,.05,{f:3200,to:900,q:.6,g:.5});thump(210,t,.13,.55);N(t+.008,.11,{f:700,to:260,q:.8,g:.34})}],
    crit:[.28,t=>{N(t,.07,{f:4200,to:900,q:.5,g:.6});thump(240,t,.24,.75);metal(1250,t+.004,.5,.10);N(t+.02,.26,{f:900,to:180,type:'lowpass',g:.45})}],
    hurt:[.10,t=>{thump(170,t,.16,.55);N(t,.09,{f:900,to:380,q:.8,g:.42});T(330,t+.01,.17,{type:'triangle',to:170,g:.14})}],
    miss:[.05,t=>whoosh(t,.17,.16,900,3000)],
    arrow:[.10,t=>{T(196,t,.16,{type:'triangle',to:150,g:.34});T(590,t,.06,{type:'triangle',to:300,g:.18});whoosh(t+.02,.22,.22,1500,5200)}],
    kill:[.22,t=>{thump(260,t,.18,.5);N(t,.16,{f:1300,to:300,q:.6,g:.32});[880,660,440].forEach((f,i)=>T(f,t+.05+i*.055,.14,{type:'triangle',g:.13}))}],
    coin:[.18,t=>{metal(2350,t,.22,.075);metal(3130,t+.065,.42,.085)}],
    item:[.22,t=>[784,1175,1568].forEach((f,i)=>bell(f,t+i*.055,.38,.16))],
    potion:[.18,t=>{for(let i=0;i<4;i++)T(260+i*70+R()*40,t+i*.075,.075,{to:620+i*110,g:.24});N(t,.3,{f:900,to:1700,q:3,g:.05,a:.05});bell(1318,t+.32,.5,.09);bell(1760,t+.38,.55,.07)}],
    equip:[.15,t=>{N(t,.09,{f:1500,to:600,q:.7,g:.26});metal(980,t+.07,.32,.10);thump(180,t+.07,.09,.28)}],
    ui:[.03,t=>{T(880,t,.045,{type:'triangle',to:1180,g:.17});N(t,.012,{f:3500,g:.10})}],
    lv:[.45,t=>{[523.3,659.3,784,1046.5].forEach((f,i)=>{bell(f,t+i*.095,.9,.20);T(f/2,t+i*.095,.35,{type:'triangle',g:.12})});for(const f of[1046.5,1318.5,1568,2093])bell(f,t+.42,1.5,.12);spark(t+.45,9,.055,.045)}],
    refine:[.35,t=>{for(const d of[0,.24]){metal(1480,t+d,.4,.13);thump(230,t+d,.1,.5);N(t+d,.03,{f:5200,g:.4})}[1046.5,1318.5,1568].forEach((f,i)=>bell(f,t+.52+i*.07,.9,.15))}],
    fail:[.2,t=>{metal(620,t,.25,.12);thump(140,t,.18,.5);N(t+.02,.2,{f:1500,to:300,q:.7,g:.26});T(311,t+.16,.3,{type:'triangle',to:233,g:.17})}],
    quest:[.4,t=>{[[784,0],[784,.13],[784,.2],[1046.5,.3],[988,.52],[1174.7,.64],[1568,.78]].forEach(([f,d])=>{bell(f,t+d,.55,.15);T(f/2,t+d,.22,{type:'triangle',g:.13})});for(const f of[1046.5,1318.5])bell(f,t+.78,1.2,.10)}],
    bash:[.2,t=>{whoosh(t,.17,.36,380,2600);N(t+.13,.07,{f:3600,to:700,q:.5,g:.6});thump(170,t+.13,.3,.85);metal(760,t+.135,.35,.09)}],
    whirl:[.2,t=>{for(let i=0;i<4;i++){whoosh(t+i*.105,.2,.30-.03*i,420+i*70,2800+i*350)}metal(1900,t+.1,.5,.035)}],
    holyblade:[.45,t=>{whoosh(t,.3,.3,500,4200);[784,1174.7,1568].forEach((f,i)=>bell(f,t+i*.03,.9,.11));thump(130,t+.24,.45,.8);N(t+.24,.4,{f:2600,to:200,type:'lowpass',g:.42});spark(t+.28,8,.04,.05)}],
    guard:[.4,t=>{metal(520,t,.9,.14);thump(150,t,.2,.4);[523.3,784,1046.5].forEach((f,i)=>T(f,t+.06+i*.05,1,{g:.10,a:.12}))}],
    fireball:[.2,t=>{N(t,.5,{f:260,mid:1500,to:500,type:'lowpass',g:.6,a:.1});T(95,t,.45,{type:'sawtooth',to:60,g:.16,lp:600,a:.06});for(let i=0;i<7;i++)N(t+.06+R()*.36,.03,{f:1800+R()*2600,q:2,g:.17})}],
    boom:[.35,t=>{N(t,.06,{f:3800,to:900,q:.4,g:.6});thump(120,t,.65,1);N(t,.8,{f:1500,to:90,type:'lowpass',g:.75});for(let i=0;i<6;i++)N(t+.12+R()*.4,.05,{f:500+R()*1200,q:1.5,g:.14})}],
    thunder:[.4,t=>{for(const[d,g]of[[0,.8],[.07,.5],[.16,.62]])N(t+d,.09,{f:6500,to:1400,q:.4,g});N(t+.05,1.3,{f:900,to:70,type:'lowpass',g:.75,a:.03});thump(85,t+.04,.9,.75);T(2400,t,.07,{type:'sawtooth',to:300,g:.12})}],
    meteor:[.45,t=>{T(900,t,.62,{to:140,g:.15,a:.08});N(t,.62,{f:2600,to:350,q:.8,g:.36,a:.3});const u=t+.6;N(u,.07,{f:3000,q:.4,g:.7});thump(95,u,1,1);N(u,1.3,{f:1100,to:60,type:'lowpass',g:.95});for(let i=0;i<9;i++)N(u+.15+R()*.7,.06,{f:300+R()*900,q:1.5,g:.16})}],
    nova:[.5,t=>{N(t,.5,{f:7500,to:2600,type:'highpass',g:.13,a:.05});[1396.9,1864.7,2349.3,2793.8].forEach((f,i)=>bell(f,t+i*.035,.8,.10));spark(t+.08,14,.035,.06,3200,7200);thump(190,t,.3,.42);N(t+.22,.1,{f:5200,q:1.2,g:.24})}],
    double:[.12,t=>{for(const d of[0,.13]){T(196+d*200,t+d,.13,{type:'triangle',to:150,g:.32});whoosh(t+d+.015,.17,.22,1700,5400)}}],
    rain:[.22,t=>{T(165,t,.2,{type:'triangle',to:120,g:.32});for(let i=0;i<11;i++){const d=.12+i*.045+R()*.02;N(t+d,.12,{f:5200-R()*1500,to:1700,q:1.8,g:.17,a:.03});N(t+d+.11,.035,{f:700+R()*500,q:1,g:.2})}}],
    snipe:[.35,t=>{T(110,t,.28,{type:'triangle',to:260,g:.18,a:.2});const u=t+.26;T(150,u,.2,{type:'triangle',to:90,g:.5});N(u,.05,{f:4200,q:.5,g:.5});whoosh(u+.01,.34,.42,1400,7200);metal(2600,u+.02,.35,.03)}],
    haste:[.3,t=>{whoosh(t,.3,.24,500,2600);whoosh(t+.18,.36,.26,700,4200);[659.3,880,1174.7,1568].forEach((f,i)=>bell(f,t+.06+i*.06,.45,.09))}],
    stab:[.18,t=>{whoosh(t,.13,.28,1200,5200);metal(2100,t+.1,.22,.065);N(t+.1,.05,{f:3400,to:1200,q:.6,g:.45});thump(230,t+.1,.12,.45)}],
    fan:[.2,t=>{for(let i=0;i<8;i++){N(t+i*.038,.11,{f:3600+R()*2200,to:1700,q:1.6,g:.2,a:.02});metal(2300+R()*1400,t+i*.038,.13,.022)}}],
    shadow:[.22,t=>{for(let i=0;i<5;i++){const u=t+i*.075;whoosh(u,.1,.25,1000,4600+i*300);N(u+.05,.035,{f:3600,q:.6,g:.34});metal(1700+i*190,u+.05,.15,.035)}thump(180,t+.36,.25,.7)}],
    veil:[.35,t=>{T(72,t,.9,{type:'sawtooth',to:58,g:.22,a:.2,lp:480});for(const d of[0,.24]){thump(88,t+d,.18,.75)}N(t,.7,{f:420,mid:1500,to:300,q:1.4,g:.17,a:.3});metal(1850,t+.42,.5,.035)}],
    holy:[.35,t=>{[1046.5,1568].forEach((f,i)=>bell(f,t+i*.03,.5,.15));T(700,t,.24,{to:1700,g:.10});N(t,.22,{f:2200,to:5200,q:1.2,g:.09,a:.05})}],
    healing:[.55,t=>{[523.3,659.3,784,1046.5,1318.5].forEach((f,i)=>{bell(f,t+i*.075,.95,.13);T(f/2,t+i*.075,.7,{g:.06,a:.06})});spark(t+.2,9,.07,.035)}],
    judge:[.55,t=>{for(const f of[261.6,392,523.3,659.3])T(f,t,1.1,{type:'triangle',g:.11,a:.16});N(t+.18,.7,{f:5200,to:240,type:'lowpass',g:.5,a:.02});thump(110,t+.18,.6,.8);[1046.5,1568,2093].forEach((f,i)=>bell(f,t+.2+i*.05,1.1,.10));spark(t+.35,10,.05,.045)}],
    bless:[.6,t=>{for(const f of[392,493.9,587.3,784])T(f,t,1.3,{g:.09,a:.25,vib:5});[1568,1975.5,2349.3].forEach((f,i)=>bell(f,t+.22+i*.1,.9,.08));spark(t+.4,8,.08,.03)}],
    combo:[.12,t=>{[0,.1,.23].forEach((d,i)=>{whoosh(t+d-.0,.08,.16,700,2200);N(t+d+.045,.04,{f:1900,to:700,q:.6,g:.46});thump(200-i*25,t+d+.045,.12+i*.05,.55+i*.13)})}],
    quake:[.4,t=>{thump(105,t,.6,1);N(t,.9,{f:650,to:70,type:'lowpass',g:.8});for(let i=0;i<10;i++)N(t+.06+R()*.55,.055,{f:260+R()*900,q:1.6,g:.24*(1-i/14)})}],
    dragon:[.4,t=>{T(140,t,.42,{type:'sawtooth',to:620,g:.15,lp:1600,a:.05});whoosh(t,.4,.36,320,4200);const u=t+.2;N(u,.07,{f:3200,to:700,q:.5,g:.6});thump(190,u,.42,.95);N(u,.5,{f:1700,to:150,type:'lowpass',g:.4})}],
    focus:[.35,t=>{T(98,t,.95,{type:'sawtooth',to:196,g:.17,a:.3,lp:700});N(t,.9,{f:300,mid:900,to:1900,q:1.6,g:.2,a:.35});thump(130,t+.62,.3,.6);[392,587.3].forEach(f=>T(f,t+.62,.6,{g:.10}))}],
    roar:[.5,t=>{for(const[f,g]of[[92,.36],[97,.30],[139,.16]])T(f,t,1.35,{type:'sawtooth',to:f*.48,g,a:.14,lp:900,vib:23});N(t,1.25,{f:750,to:170,type:'lowpass',g:.55,a:.14});N(t+.05,.9,{f:1500,to:600,q:1.2,g:.13,a:.2})}],
    warp:[.5,t=>{T(280,t,.8,{to:1650,g:.13,a:.15});T(420,t+.06,.8,{to:2450,g:.08,a:.15});N(t,.8,{f:700,to:6000,q:1.4,g:.15,a:.4});spark(t+.45,9,.045,.05)}],
    die:[.45,t=>[[392,0],[349.2,.24],[311.1,.48],[196,.76]].forEach(([f,d],i)=>{T(f,t+d,.6+i*.12,{type:'triangle',g:.2,a:.02});bell(f*2,t+d,.5,.05)})],
    bolt:[.2,t=>{T(700,t,.2,{to:1500,g:.22});T(1050,t+.03,.2,{to:2100,g:.12});bell(1760,t+.02,.25,.05)}],
    warn:[.1,t=>{for(let i=0;i<2;i++)T(440,t+i*.2,.16,{type:'square',g:.16,lp:2000})}],
    chat:[.05,t=>{T(980,t,.07,{g:.2});T(1300,t+.07,.1,{g:.2})}],
    join:[.25,t=>[660,880].forEach((f,i)=>bell(f,t+i*.1,.5,.2))]
  };
  FX.heal=FX.healing;FX.fire=FX.fireball;
  const LV={whirl:1.8,fan:2.2,fireball:1.5,rain:1.3,boom:.85,meteor:.85,quake:.85,item:.8,combo:.8,shadow:.8,hurt:.85},SOFT={hit:1,miss:1,coin:1,kill:1,item:1,ui:1},MAXV=typeof LITE!=='undefined'&&LITE?40:80;
  const lastFx={};
  /* 樂器取樣：第一次點畫面後才在背景下載，失敗就用原本的合成版 */
  function loadSnd(){if(smp)return;smp=1;const no=()=>{smp=3;if(cur==='town'&&!song){cur='';play('town')}},s=document.createElement('script');s.src='sounds.js';s.onerror=no;s.onload=()=>loadSamples(window.SND,C).then(b=>{window.SND=null;buf=b;for(const k in b)inst[k]=Object.keys(b[k]).map(Number).sort((p,q)=>p-q);smp=2;if(cur==='town'&&!song){cur='';play('town')}}).catch(no);document.head.appendChild(s)}
  const NT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},mid=s=>{const m=/^([A-G])(#?)(\d)$/.exec(s);return 12*(+m[3]+1)+NT[m[1]]+(m[2]?1:0)};
  const mel=s=>{let p=0;const r=[];for(const x of s.split(/[\s|]+/).filter(Boolean)){const[n,l]=x.split(':');if(n!=='-')r.push([p,mid(n),+l]);p+=+l}return r};
  const A1='B4:3 D5:1 G5:3 F#5:1|E5:2 D5:2 A4:4|B4:3 D5:1 G5:2 A5:2|F#5:6 -:2|E5:3 F#5:1 G5:2 E5:2|D5:3 B4:1 G4:2 B4:2|C5:3 B4:1 A4:2 C5:2|A4:6 D5:2|',A2='B4:3 D5:1 G5:3 F#5:1|E5:2 D5:2 A4:4|B4:3 D5:1 G5:2 A5:2|F#5:6 -:2|E5:3 F#5:1 G5:2 E5:2|D5:3 B4:1 G4:2 B4:2|C5:2 E5:2 D5:2 F#4:2|G4:6 -:2|',
    BB='G5:2 F#5:1 E5:1 B4:4|D5:2 E5:1 D5:1 B4:4|C5:2 D5:1 E5:1 G5:3 E5:1|D5:6 -:2|C5:2 B4:1 A4:1 E5:3 C5:1|B4:2 G4:1 B4:1 E5:4|E5:2 F#5:1 G5:1 A5:2 G5:2|F#5:4 A5:2 D5:2|';
  const LD=mel(A1+A2+BB+A2),CH={G:[43,[59,62,67]],D:[50,[57,62,66]],Df:[42,[57,62,66]],Em:[40,[55,59,64]],Bm:[47,[59,62,66]],C:[48,[55,60,64]],Gb:[47,[55,62,67]],Am:[45,[57,60,64]]};
  const a1='G Df Em Bm C Gb Am D',a2='G Df Em Bm C Gb Am/D G',PR=(a1+' '+a2+' Em Bm C G Am Em C D '+a2).split(' '),BPM=104,ET=30/BPM,LEN=PR.length*8;
  const inst={};
  const note=(k,m,t,d,g,dst,pan=0,rel=.12)=>{const L=inst[k];let b=L[0];for(const x of L)if(Math.abs(x-m)<Math.abs(b-m))b=x;const z=buf[k][b],s=C.createBufferSource(),v=C.createGain();s.buffer=z.b;s.playbackRate.value=Math.pow(2,(m-b)/12+(z.c||0)/1200);const G=g*z.g,at=k==='st'?.22:k==='cl'?.05:k==='fl'?.03:.002;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(G,t+at);v.gain.setValueAtTime(G,t+Math.max(at,d));v.gain.linearRampToValueAtTime(.0001,t+Math.max(at,d)+rel);let n=v;if(C.createStereoPanner){n=C.createStereoPanner();n.pan.value=pan;v.connect(n)}s.connect(v);n.connect(dst);s.start(t,z.o);s.stop(t+Math.max(at,d)+rel+.05)};
  const shaker=(t,g,dst)=>{const s=C.createBufferSource(),f=C.createBiquadFilter(),v=C.createGain();s.buffer=nb;f.type='bandpass';f.frequency.value=6800;f.Q.value=.8;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+.012);v.gain.exponentialRampToValueAtTime(.0004,t+.075);s.connect(f);f.connect(v);v.connect(dst);s.start(t,R()*.8,.1)};
  function stepAt(i,t,dst){const bar=i>>3,b=i&7,sec=bar>>3,cs=PR[bar].split('/'),half=cs.length>1&&b>=4,[ro,vc]=CH[cs[half?1:0]],h=()=>(R()-.5)*.012,iv=/^(Df|Gb)$/.test(cs[0])?8:7,first=b===0||(cs.length>1&&b===4),span=cs.length>1?4:8;
    const lo=ro<43?ro+12:ro,pt=[lo,vc[0],vc[1],vc[2],vc[1]+0,vc[2],vc[0],vc[1]][b];note('gt',pt,t+Math.max(0,h()+.006),ET*(b===0?3:1.9),(b===0?.34:b===4?.28:.21)*(.92+R()*.16),dst,-.28,.25);if(b===4)note('gt',lo+(cs.length>1?0:iv)-(lo+iv>55?12:0),t+.003,ET*2,.22,dst,-.28,.25);
    if(first||b===4)note('bs',(ro>47?ro-12:ro)+(b===4&&!first?(ro>43?iv-12:iv):0),t,ET*(b===4?2.6:3.2),.42,dst);if(b===7&&sec>1)note('bs',(ro>47?ro-12:ro),t,ET*.8,.26,dst);
    if(first&&sec>0)vc.forEach((n,j)=>note('st',n,t,ET*span-.05,(sec===3?.13:sec===2?.115:.085),dst,[.45,-.1,.25][j],.5));
    for(const[p,n,l]of LD)if(p===i){if(sec===2){note('cl',n,t+Math.max(0,h()+.006),ET*l*.94,.30,dst,.12);if(l>=3&&bar%2===0)note('gl',n+12,t,1.2,.07,dst,.35)}else{note('fl',n,t+Math.max(0,h()+.006),ET*l*.95,.36,dst,.08);if(sec===3){const v=[...vc,vc[0]+12,vc[1]+12].filter(x=>x<n-2&&x>=55).pop();if(v)note('cl',v,t,ET*l*.92,.15,dst,-.15)}}}
    if(sec!==2&&(b===3||b===6)&&bar%4===3)note('gl',vc[b===3?1:2]+24,t,1.2,.085,dst,.4);if(sec===3&&b%4===2)note('gl',vc[b>4?0:2]+12,t,1,.05,dst,.4);
    if(sec>0)shaker(t+Math.abs(h()),b%2?.03:b===4?.085:.05,dst)}
  /* 曲子：音階級數；. 延續、- 休止 */
  const MJ=[0,2,4,5,7,9,11],MN=[0,2,3,5,7,8,10],DO=[0,2,3,5,7,9,10],PH=[0,1,3,5,7,8,10],LY=[0,2,4,6,7,9,11];
  const SG={
    town:{bpm:96,key:60,sc:MJ,ch:[0,4,5,3,0,3,1,4],lead:'flute',arp:1,mel:'4 . . 2 4 . 7 . 6 . . 4 1 . . . 5 . . 4 2 . 0 . 3 . 4 . 5 . . . 4 . . 2 4 . 7 . 9 . 8 . 7 . 5 . 3 . 5 . 4 . 3 . 4 . . . - . . .'},
    field:{bpm:126,key:55,sc:MJ,ch:[0,0,3,4,5,3,1,4],lead:'reed',arp:1,dr:1,mel:'7 . 7 8 9 . 7 . 4 . . . 7 . 8 . 10 . 9 . 8 . 7 . 8 . . . 4 . 6 . 9 . 9 10 11 . 9 . 7 . . . 5 . 7 . 8 . 7 . 5 . 3 . 4 . . . - . 4 6'},
    hills:{bpm:110,key:57,sc:DO,ch:[0,3,0,6,0,3,6,0],lead:'reed',arp:1,dr:1,mel:'0 . 2 . 4 . . 3 5 . 4 . 3 . . . 0 . 2 . 4 . 7 . 6 . . . 4 . . . 7 . . 6 5 . 4 . 3 . 5 . 4 . 2 . 1 . 3 . 6 . 4 . 0 . . . - . . .'},
    forest:{bpm:88,key:57,sc:MN,ch:[0,5,3,4,0,5,1,4],lead:'flute',arp:1,mel:'- . 4 . 7 . . . 5 . . 4 2 . . . - . 3 . 5 . 7 . 6 . . . 4 . . . - . 4 . 9 . 8 . 7 . 5 . 7 . . . 5 . 4 . 3 . 1 . 1 . 2 . 4 . . .'},
    snow:{bpm:84,key:65,sc:LY,ch:[0,1,5,4,0,1,3,4],lead:'bell',arp:2,mel:'4 . . . 7 . 8 . 5 . . . - . . . 9 . . 8 7 . 4 . 6 . . . - . . . 4 . . . 9 . 11 . 8 . . . 5 . . . 7 . 5 . 3 . . . 4 . . . - . . .'},
    lava:{bpm:112,key:50,sc:PH,ch:[0,1,0,6,0,5,1,0],lead:'brass',dr:2,mel:'0 . . 1 0 . - . 4 . 5 . 4 . . . 7 . . 5 4 . 3 . 1 . . . - . . . 7 . 8 . 7 . 5 . 4 . . . 5 . 4 . 3 . 1 . 3 . 1 . 0 . . . - . . .'},
    boss:{bpm:148,key:52,sc:MN,ch:[0,0,5,6,0,3,4,4],lead:'brass',dr:3,arp:1,mel:'0 . 0 2 4 . 3 . 2 . 4 . 7 . . . 5 . 7 . 9 . 7 . 6 . 8 . 6 . 4 . 7 . 7 9 11 . 9 . 10 . 9 . 7 . 5 . 6 . 4 . 6 . 8 . 8 . . . - . . .'},
    dragon:{bpm:160,key:50,sc:MN,ch:[0,5,6,0,3,0,5,4],lead:'brass',dr:3,arp:1,mel:'7 . . 7 6 . 7 . 9 . . 7 5 . . . 8 . . 8 10 . 8 . 7 . . . 4 . 6 . 10 . . 9 8 . 7 . 7 . 9 . 11 . . . 12 . 11 . 9 . 7 . 8 . 6 . 4 . . .'}};
  for(const k in SG)SG[k].m=SG[k].mel.split(' ');
  const hz=(s,d,o=0)=>{const L=s.sc.length,q=Math.floor(d/L),r=((d%L)+L)%L;return 440*Math.pow(2,(s.key+s.sc[r]+12*(q+o)-69)/12)};
  const LEAD={flute:(f,t,d,o)=>{tone(f,t,d*1.05,{type:'triangle',g:.17,a:.03,dest:o});tone(f*2,t,d*.7,{g:.028,a:.03,dest:o})},reed:(f,t,d,o)=>{tone(f,t,d,{type:'square',g:.062,a:.012,lp:1900,dest:o});tone(f,t,d,{type:'triangle',g:.11,a:.012,dest:o})},bell:(f,t,d,o)=>{tone(f,t,d+1,{g:.13,dest:o});tone(f*2.76,t,.5,{g:.026,dest:o});tone(f*2,t,d+.5,{g:.05,dest:o})},brass:(f,t,d,o)=>{tone(f,t,d,{type:'sawtooth',g:.09,a:.02,lp:1500,dest:o});tone(f,t,d,{type:'sawtooth',g:.07,a:.02,lp:1200,det:9,dest:o})}};
  function play(k){want=k;if(!C||cur===k)return;cur=k;const t=C.currentTime;if(bus){const b=bus;b.gain.cancelScheduledValues(t);b.gain.setValueAtTime(b.gain.value,t);b.gain.linearRampToValueAtTime(0,t+.9);setTimeout(()=>b.disconnect(),1400)}
    song=k==='town'&&smp<3?(smp===2?{smp:1}:null):SG[k]||null;if(!song)return;bus=C.createGain();bus.gain.setValueAtTime(0,t+.3);bus.gain.linearRampToValueAtTime(song.smp?.8:1,t+1.6);bus.connect(mus);bus.connect(rev);step=0;nextT=t+.45}
  function sched(){if(!C||!song||C.state!=='running')return;const s=song,e=s.smp?ET:30/s.bpm;if(nextT<C.currentTime-.3)nextT=C.currentTime+.05;
    while(nextT<C.currentTime+.32){if(s.smp){stepAt(step%LEN,nextT,bus);nextT+=e;step++;continue}const i=step%64,bar=i>>3,b=i&7,c=s.ch[bar],t=nextT,rep=(step>>6)&1;
      if(b===0){for(const n of[0,2,4]){tone(hz(s,c+n),t,e*8.2,{type:'triangle',g:.034,a:.18,dest:bus});tone(hz(s,c+n),t,e*8.2,{type:'sawtooth',g:.012,a:.25,lp:700,det:7,dest:bus})}}
      if(s.dr===3?b%2===0:(b===0||b===4||(b===6&&s.dr)))tone(hz(s,c+(b===4?4:0),-2),t,e*(s.dr===3?1.5:3),{type:'triangle',g:.24,a:.008,dest:bus});
      if(s.arp){const p=s.arp===2?[0,4,7,9,7,4,2,4]:[0,2,4,7,4,2,4,2];tone(hz(s,c+p[b],s.arp===2?1:0),t,s.arp===2?.9:.3,{type:s.arp===2?'sine':'triangle',g:s.arp===2?.035:.045,dest:bus})}
      const m=s.m[i];if(m!=='.'&&m!=='-'){let l=1;while(s.m[(i+l)%64]==='.'&&l<8)l++;const o=s.lead==='bell'?0:(rep&&s.lead==='flute'?1:0);LEAD[s.lead](hz(s,+m,o+(s.lead==='brass'?1:0)),t,e*l*.95,bus)}
      if(s.dr){if(b===0||(s.dr>1&&b===4)||(s.dr===3&&b===3))tone(120,t,.16,{to:42,g:.34,dest:bus});if(b===2||b===6)nz(t,.11,{f:1900,type:'highpass',g:s.dr===3?.11:.05,dest:bus});nz(t,.035,{f:7500,type:'highpass',g:b%2?.018:.03,dest:bus})}
      nextT+=e;step++}}
  setInterval(sched,90);
  for(const ev of['pointerdown','pointerup','keydown','touchend'])addEventListener(ev,init,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!C)return;document.hidden?C.suspend():C.resume()});
  return{play,fx(k){const d=FX[k];if(!d||!C||C.state!=='running'||!pf.s)return;const t=C.currentTime;if(t-(lastFx[k]||-9)<.045||live>MAXV*(SOFT[k]?1:2))return;lastFx[k]=t;const o=C.createGain(),w=C.createGain();o.gain.value=.5*(LV[k]||1);w.gain.value=d[0];o.connect(sfx);o.connect(w);w.connect(rs);out=o;pv=/^(lv|quest|refine|join)$/.test(k)?1:.95+R()*.1;d[1](t+.005);setTimeout(()=>{o.disconnect();w.disconnect()},4000)},get:k=>pf[k],set(k,v){pf[k]=v;vol();try{localStorage.setItem(PK,JSON.stringify(pf))}catch(e){}},songs:Object.keys(SG),fxs:Object.keys(FX),get live(){return live},get smp(){return smp},get state(){return C?C.state+' '+cur+' '+step:'none'}}
})();

/* 樣本解成 24kHz 單聲道，量好音量和起點，手機只佔幾 MB */
async function loadSamples(J,C){let D=C;try{D=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,24000)}catch(e){}
  const o={};for(const k in J){o[k]={};await Promise.all(Object.keys(J[k]).map(async n=>{const s=atob(J[k][n]),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);const b=await new Promise((r,x)=>{const p=D.decodeAudioData(u.buffer,r,x);if(p&&p.then)p.then(r,x)}),d=b.getChannelData(0);let i=0,pk=0;for(const v of d)pk=Math.max(pk,Math.abs(v));while(i<d.length&&Math.abs(d[i])<pk*.02)i++;let e=0;const m=Math.min(d.length-i,b.sampleRate*.7|0);for(let j=0;j<m;j++)e+=d[i+j]**2;o[k][n]={b,c:k==='st'&&n==='55'?17:0,o:Math.max(0,i/b.sampleRate-.004),g:Math.min(12,.16/Math.sqrt(e/m+1e-9)),pk}}))}return o}
