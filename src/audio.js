/* ---------- 音效與音樂（全部即時合成，沒有音檔） ---------- */
const AU=(()=>{
  let C=null,mus,sfx,rev,nb,cur='',song=null,step=0,nextT=0,bus=null,want='';const PK='stardust-rpg-audio';let pf={m:.55,s:.75};try{pf=Object.assign(pf,JSON.parse(localStorage.getItem(PK)||'{}'))}catch(e){}
  const vol=()=>{if(!C)return;mus.gain.setTargetAtTime(pf.m*pf.m*2.4,C.currentTime,.05);sfx.gain.setTargetAtTime(pf.s*pf.s*.9,C.currentTime,.02)};
  function init(){if(C){if(C.state!=='running'&&!document.hidden)C.resume();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{C=new AC()}catch(e){return}
    const cp=C.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.connect(C.destination);mus=C.createGain();sfx=C.createGain();mus.gain.value=sfx.gain.value=0;mus.connect(cp);sfx.connect(cp);
    nb=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    rev=C.createConvolver();const n=C.sampleRate*1.5|0,ir=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}rev.buffer=ir;const rg=C.createGain();rg.gain.value=.32;rev.connect(rg);rg.connect(mus);
    vol();if(want)play(want)}
  const tone=(f,t,dur,{type='sine',g=.2,to=0,a=.004,dest,lp=0,det=0}={})=>{const o=C.createOscillator(),v=C.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);if(det)o.detune.value=det;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0006,t+dur);let n=o;if(lp){const q=C.createBiquadFilter();q.type='lowpass';q.frequency.value=lp;o.connect(q);n=q}n.connect(v);v.connect(dest||sfx);o.start(t);o.stop(t+dur+.03)};
  const nz=(t,dur,{f=1200,to=0,q=1,type='bandpass',g=.3,a=.002,dest}={})=>{const s=C.createBufferSource(),b=C.createBiquadFilter(),v=C.createGain();s.buffer=nb;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+dur);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0006,t+dur);s.connect(b);b.connect(v);v.connect(dest||sfx);s.start(t,Math.random()*.8);s.stop(t+dur+.03)};
  const FX={
    swing:t=>nz(t,.16,{f:900,to:3200,q:1.4,g:.22,a:.03}),
    hit:t=>{nz(t,.09,{f:1800,to:500,g:.34,q:.8});tone(190,t,.12,{type:'triangle',to:80,g:.34})},
    crit:t=>{nz(t,.14,{f:2800,to:600,g:.4,q:.7});tone(260,t,.2,{type:'triangle',to:70,g:.42});tone(1320,t+.02,.2,{g:.1,type:'square',lp:3000})},
    hurt:t=>{tone(330,t,.18,{type:'sawtooth',to:130,g:.2,lp:1500});nz(t,.08,{f:700,g:.22})},
    miss:t=>nz(t,.12,{f:2400,to:900,g:.1,a:.02}),
    arrow:t=>{tone(620,t,.09,{type:'triangle',to:240,g:.2});nz(t+.01,.17,{f:3800,to:1500,q:2,g:.17})},
    bolt:t=>{tone(700,t,.2,{to:1500,g:.13});tone(1050,t+.03,.2,{to:2100,g:.07})},
    fire:t=>{nz(t,.45,{f:350,to:1300,type:'lowpass',g:.4,a:.05});tone(130,t,.4,{type:'sawtooth',to:70,g:.12,lp:500})},
    boom:t=>{nz(t,.55,{f:1400,to:110,type:'lowpass',g:.6});tone(110,t,.5,{to:34,g:.5})},
    thunder:t=>{for(let i=0;i<4;i++)nz(t+i*.08,.3,{f:4200-i*700,to:180,type:'lowpass',g:.42})},
    whirl:t=>{for(let i=0;i<4;i++)nz(t+i*.09,.16,{f:700,to:2600,q:1.3,g:.24,a:.04})},
    rain:t=>{for(let i=0;i<9;i++)nz(t+.05+i*.045,.1,{f:4200-Math.random()*1600,to:1300,q:2,g:.13})},
    kill:t=>{tone(520,t,.12,{type:'triangle',to:240,g:.2});tone(300,t+.07,.2,{type:'triangle',to:90,g:.2})},
    coin:t=>{tone(1318,t,.09,{type:'square',g:.055,lp:5000});tone(1760,t+.06,.2,{type:'square',g:.055,lp:5000})},
    item:t=>[784,988,1318].forEach((f,i)=>tone(f,t+i*.055,.17,{type:'triangle',g:.15})),
    potion:t=>{[520,660,820,1040].forEach((f,i)=>tone(f,t+i*.045,.13,{to:f*1.3,g:.12}))},
    equip:t=>{nz(t,.06,{f:3000,g:.25});tone(880,t+.03,.25,{type:'triangle',g:.14});tone(1320,t+.03,.3,{g:.07})},
    ui:t=>tone(740,t,.06,{type:'triangle',to:980,g:.1}),
    lv:t=>{[523,659,784,1046,1318].forEach((f,i)=>{tone(f,t+i*.09,.5,{type:'triangle',g:.2});tone(f*2,t+i*.09,.35,{g:.06})});tone(1568,t+.5,.9,{type:'triangle',g:.16})},
    heal:t=>[659,784,988,1318].forEach((f,i)=>tone(f,t+i*.08,.6,{g:.12})),
    die:t=>[392,349,311,233].forEach((f,i)=>tone(f,t+i*.2,.5,{type:'triangle',g:.2})),
    warn:t=>{for(let i=0;i<2;i++)tone(440,t+i*.2,.16,{type:'square',g:.08,lp:2000})},
    roar:t=>{tone(95,t,1.1,{type:'sawtooth',to:44,g:.34,a:.12,lp:520});tone(101,t,1.1,{type:'sawtooth',to:40,g:.28,a:.12,lp:420});nz(t,1,{f:420,to:140,type:'lowpass',g:.45,a:.12})},
    warp:t=>{tone(300,t,.7,{to:1700,g:.14,a:.1});tone(450,t+.08,.7,{to:2300,g:.09,a:.1})},
    chat:t=>{tone(980,t,.07,{g:.1});tone(1300,t+.07,.1,{g:.1})},
    join:t=>[660,880].forEach((f,i)=>tone(f,t+i*.1,.3,{type:'triangle',g:.14}))};
  const lastFx={};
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
    song=SG[k]||null;if(!song)return;bus=C.createGain();bus.gain.setValueAtTime(0,t+.3);bus.gain.linearRampToValueAtTime(1,t+1.6);bus.connect(mus);bus.connect(rev);step=0;nextT=t+.45}
  function sched(){if(!C||!song||C.state!=='running')return;const s=song,e=30/s.bpm;if(nextT<C.currentTime-.3)nextT=C.currentTime+.05;
    while(nextT<C.currentTime+.32){const i=step%64,bar=i>>3,b=i&7,c=s.ch[bar],t=nextT,rep=(step>>6)&1;
      if(b===0){for(const n of[0,2,4]){tone(hz(s,c+n),t,e*8.2,{type:'triangle',g:.034,a:.18,dest:bus});tone(hz(s,c+n),t,e*8.2,{type:'sawtooth',g:.012,a:.25,lp:700,det:7,dest:bus})}}
      if(s.dr===3?b%2===0:(b===0||b===4||(b===6&&s.dr)))tone(hz(s,c+(b===4?4:0),-2),t,e*(s.dr===3?1.5:3),{type:'triangle',g:.24,a:.008,dest:bus});
      if(s.arp){const p=s.arp===2?[0,4,7,9,7,4,2,4]:[0,2,4,7,4,2,4,2];tone(hz(s,c+p[b],s.arp===2?1:0),t,s.arp===2?.9:.3,{type:s.arp===2?'sine':'triangle',g:s.arp===2?.035:.045,dest:bus})}
      const m=s.m[i];if(m!=='.'&&m!=='-'){let l=1;while(s.m[(i+l)%64]==='.'&&l<8)l++;const o=s.lead==='bell'?0:(rep&&s.lead==='flute'?1:0);LEAD[s.lead](hz(s,+m,o+(s.lead==='brass'?1:0)),t,e*l*.95,bus)}
      if(s.dr){if(b===0||(s.dr>1&&b===4)||(s.dr===3&&b===3))tone(120,t,.16,{to:42,g:.34,dest:bus});if(b===2||b===6)nz(t,.11,{f:1900,type:'highpass',g:s.dr===3?.11:.05,dest:bus});nz(t,.035,{f:7500,type:'highpass',g:b%2?.018:.03,dest:bus})}
      nextT+=e;step++}}
  setInterval(sched,90);
  for(const ev of['pointerdown','pointerup','keydown','touchend'])addEventListener(ev,init,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!C)return;document.hidden?C.suspend():C.resume()});
  return{play,fx(k,v){if(!C||C.state!=='running'||!pf.s||!FX[k])return;const t=C.currentTime;if(t-(lastFx[k]||-9)<.045)return;lastFx[k]=t;FX[k](t)},get:k=>pf[k],set(k,v){pf[k]=v;vol();try{localStorage.setItem(PK,JSON.stringify(pf))}catch(e){}},songs:Object.keys(SG),fxs:Object.keys(FX),get state(){return C?C.state+' '+cur+' '+step:'none'}}
})();
