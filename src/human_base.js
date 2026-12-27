/* ===== 骨架（名稱、父骨、綁定位置） ===== */
const BD=[['root',null,0,0,0],['hips','root',0,2.7,0],['chest','hips',0,3.2,0],['head','chest',0,4.3,-.05],['ahoge','head',.02,6.42,-.12]];
for(const [s,k] of [['L',1],['R',-1]])BD.push(['pd'+s,'chest',.7*k,3.95,0],['ua'+s,'chest',.7*k,3.95,0],['la'+s,'ua'+s,.93*k,3.27,0],['ha'+s,'la'+s,1.08*k,2.84,.02],['th'+s,'hips',.4*k,2.45,0],['sh'+s,'th'+s,.46*k,1.58,.02],['ft'+s,'sh'+s,.47*k,.42,-.05]);
BD.push(['sword','haR',-1.17,2.5,.1],['pouch','hips',.68,2.9,.36]);
if(C.wep==='bow')BD.push(['str','sword',0,0,0]);
BI={};BD.forEach((b,i)=>BI[b[0]]=i);

/* ===== 身材比例：把 Q 版座標轉成修長版（頭縮小、腿拉長、肩加寬） ===== */
const ST=C.sty?STY[C.sty]:{h:.85,hx:.835,leg:1.42,tor:1.07,arm:.17,lt:.88,sw:1,bx:1,jaw:0,at:1,eye:1};const Y0=.9+1.55*ST.leg,Y=y=>y<.9?y:y<2.45?.9+(y-.9)*ST.leg:Y0+(y-2.45)*ST.tor;
const SH0=V(.7,3.95,0),AD0=V(.23,-.68,0).normalize(),SH1=V(.73*ST.sw,Y(3.95),0),HAND=V(-1.17,2.5,.1);
const fat=C.fat||1;MAP={body:q=>V(lerp(C.sty?1.08:1,ST.bx,ss(2.45,3.1,q.y))*(C.sty===4?1-.20*ss(3.95,4.25,q.y):1)*fat*q.x*(1+.07*ss(3.35,3.9,q.y)-.04*ss(3.5,3.2,q.y)),Y(q.y),q.z*fat*lerp(C.sty?1.09:1,lerp(1,ST.bx,.6),ss(2.45,3.1,q.y))),
 head:q=>V(q.x*ST.hx*(1-ST.jaw*ss(5.15,4.35,q.y)),Y(4.32)+(C.sty===4?.06:.1)+(q.y-4.32)*ST.h,q.z*ST.h),
 leg:q=>{const k=Math.sign(q.x)||1,c=.46*k,b=ss(2.7,2.2,q.y);return V(lerp(q.x,.4*k+(q.x-c)*ST.lt,b),Y(q.y),q.z*lerp(1,ST.lt+.02,b))},
 arm:q=>{const k=q.x<0?-1:1,p=V(q.x*k,q.y,q.z).sub(SH0),d=p.dot(AD0);p.addScaledVector(AD0,-d);if(C.sty){const e=Math.max(0,d-.45),n=Math.min(Math.max(0,d),.45);p.multiplyScalar(lerp(1,ST.at,ss(.4,.75,d))*(C.sty===4&&d>1.12?lerp(1,.88,ss(1.12,1.3,d)):1)).addScaledVector(AD0,d+n*.17+e*((ST.arm*1.25-.17*.45)/.80)-(C.sty===4?Math.max(0,d-1.3)*.35:0))}else p.addScaledVector(AD0,d+Math.max(0,d)*.17);p.add(SH1);p.x*=k;return p}};
{const h=MAP.arm(HAND).sub(HAND);MAP.sword=q=>q.clone().sub(HAND).multiplyScalar(1.08).add(HAND).add(h);if(C.sty&&C.wep==='staff'){const m0=MAP.sword,G=V(-.34,-.52,.78).normalize(),kk=Y(2.5)/3.155-1;MAP.sword=q=>{const a=q.clone().sub(HAND).dot(G),p=m0(q);return p.addScaledVector(G,Math.min(0,a)*kk*1.25)}}MAP.lhand=q=>V(q.x-h.x*Math.sign(q.x),q.y+h.y,q.z+h.z)}
mode='head';
/* 握劍座標：a 劍身方向、u 朝手腕、o 手背外側 */
const GA=V(-.34,-.52,.78).normalize(),GU=V(.32,.947,0);GU.addScaledVector(GA,-GU.dot(GA)).normalize();const GO=GA.clone().cross(GU);if(GO.x>0)GO.negate();
const gp=(a,o,u)=>HAND.clone().addScaledVector(GA,a).addScaledVector(GO,o).addScaledVector(GU,u);
/* ===== 色票（取自設定圖） ===== */
const K={skin:'#fde0c4',hair:'#f7c65a',hairD:'#e3a13c',blue:'#5478bb',blueD:'#4a6cab',trim:'#d9d6d8',steel:'#d3d3da',lea:'#97643f',leaD:'#7a4c30',boot:'#94603b',bootD:'#6f4429',sole:'#6b4530',pants:'#f3e6d0',gold:'#f0b83c',gem:'#2f6fd0',blade:'#e6e6ec',sock:'#7f8597',pouch:'#b0713f',hairK:'#c98328',cap:'#cf8a2e',glove:'#7d4c2e',gloveM:'glove',foot:'#4a2d1b',belt:'#97643f',collar:'#5478bb',...C.K};
const is={};is[C.id]=1;const GR=C.gear||{},HATTED=GR.head==='cap'||GR.head==='helm'||(!GR.head&&(is.mage||is.archer)),PADS=(is.sword&&!GR.nopad)||GR.pads,GX=GR.x||{};is.robe=is.mage||is.priest;is.tun=is.sword||is.archer||is.thief||is.monk;is.brace=is.sword||is.archer||is.thief;is.strap=is.sword||is.archer||is.thief;is.pch=is.strap||is.shop;const DUAL=C.wep==='dagger'||C.wep==='fist';MAP.lsword=q=>{const p=MAP.sword(V(-q.x,q.y,q.z));p.x*=-1;return p};

/* ===== 頭 ===== */
const HC=V(0,5.45,-.04);
{
  const prof=(P,t)=>{let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const q=j=>P[clamp(j,0,P.length-1)][1],k=clamp((t-P[i][0])/(P[i+1][0]-P[i][0]),0,1);return lerp(lerp(q(i),q(i+1),k),cat(q(i-1),q(i),q(i+1),q(i+2),k),.45)};
  const g=sell(1,1,1,2,2,72,72);
  g.p.forEach(q=>{let x=q.x*.93,y=q.y,z=q.z*(q.z>0?.98:1.0);
    if(y<0){const t=-y,e=Math.sqrt(Math.max(1e-4,1-t*t)),w=prof([[0,.905],[.2,.895],[.4,.86],[.58,.782],[.74,.61],[.87,.375],[.955,.2],[1,.01]],t),f=prof([[0,.98],[.3,.955],[.6,.88],[.8,.785],[.92,.66],[.975,.45],[1,.01]],t);
      x=q.x/e*w;if(z>0)z=q.z/e*f;else z*=1-.2*t*t;y*=1.15}
    // 臉頰與下巴
    y+=0;const f=Math.max(0,q.z);z+=.05*f*Math.exp(-(((q.y+.72)/.2)**2))*Math.exp(-((x/.3)**2));
    x+=Math.sign(x)*.012*f*Math.exp(-(((q.y+.5)/.22)**2))*ss(.25,.6,Math.abs(x));
    z+=.075*f*Math.exp(-(((q.y+.56)/.085)**2))*Math.exp(-((x/.075)**2)); // 鼻尖
    q.set(HC.x+x,HC.y+y,HC.z+z)});
  add(g,{c:K.skin,m:'skin',w:'head',face:true,ao:q=>1-.35*ss(5.45,5.75,q.y)});
  for(const s of [1,-1]){ // 耳朵
    const e=sell(.13,.23,.17,2,2,16,12);e.p.forEach(q=>{if(q.x>0&&Math.hypot(q.y/.23,q.z/.17)<.62)q.x-=.09});
    xf(e,{t:[.94,4.97,-.1],r:[0,-.35,-.18]});add(s>0?e:mir(e),{c:(q)=>C3(K.skin).lerp(C3('#f2b08e'),Math.abs(q.x)<.97?.55:0),m:'skin',w:'head',ol:.8})}
}
/* ===== 頭髮：每一束都是貼著頭皮掃出來的曲面 ===== */
const HR=[1.0,1.12,1.08];
const hp=(az,th,r)=>V(HC.x+HR[0]*r*Math.sin(th)*Math.sin(az),HC.y+HR[1]*r*Math.cos(th),HC.z+HR[2]*r*Math.sin(th)*Math.cos(az));
const D=PI/180;
let hid=0;const huv=()=>{const id=++hid;return(q,k,g)=>[id*10+Math.cos((k%g.cols)/g.cols*PI*2),Math.min(1,Math.floor(k/g.cols)/(g.rows-1))]};
function lock(a0,t0,a1,t1,r1,w,{r0=1.03,bul=.1,th=.13,cur=0,tone=0,lift=0,fl=0}={}){
  if(C.hs){a0*=-1;a1*=-1;cur*=-1}if(GR.head==='helm'){r1=1+(r1-1)*.4;bul*=.35}else if(HATTED&&!is.mage){r1=1+(r1-1)*.72;bul*=.6}a0*=D;t0*=D;a1*=D;t1*=D;
  const P=t=>{const az=lerp(a0,a1,t**1.15)+cur*D*Math.sin(t*PI),el=lerp(t0,t1,t),r=r0+bul*Math.sin(Math.min(1,t*1.15)*PI*.8)+(r1-r0-bul*.35)*t**2.3;const q=hp(az,el,r);const o=Math.max(0,(t-.3)/.7)**1.7;q.y+=lift*o;q.x+=Math.sin(a1)*fl*o;q.z+=Math.cos(a1)*fl*o;return q};
  const N=t=>{const q=P(t).sub(HC);q.y*=.9;return q.normalize()};
  const g=sweep(P,N,t=>{const k=t<.45?lerp(.5,1,ss(0,.45,t)):Math.pow(Math.max(0,1-((t-.45)/.55)**1.6),.85);return[Math.max(.004,w*k),Math.max(.004,th*(.4+.6*k)*(t>.88?(1-t)/.12*.9+.1:1)),1.7]},22,14);
  const A=C3(K.hair),B=C3(K.hairD),Dk=C3(K.hairK);
  add(g,{uv:huv(),c:(q,n,k,g)=>{const t=Math.min(1,Math.floor(k/g.cols)/(g.rows-1)),e=Math.abs(Math.cos((k%g.cols)/g.cols*PI*2));return A.clone().lerp(B,clamp(tone+.42*ss(.5,1,t)+.3*ss(.2,0,t),0,1)).lerp(Dk,.55*ss(.72,1,e)*(k<g.cols*g.rows?1:0))},m:'hair',w:'head',ol:.8})}
{
  const cap=grid(26,48,(v,u)=>{const az=u*PI*2,f=Math.cos(az);const m=lerp(116,58,ss(.05,.75,f))*D;return hp(az,.001+v*m,1.03-.03*v)},{capA:true,capB:true});
  add(cap,{c:K.cap,m:'hair',w:'head',ol:0});
  // 翹起的髮尾
  const tuft=(pts,w,b)=>{const P=poly(pts),e=V(...pts[0]);const g=sweep(P,()=>V(.15,.35,1),t=>{const k=t<.3?lerp(.7,1,t/.3):Math.pow(Math.max(0,1-((t-.3)/.7)**1.6),.9);return[Math.max(.004,w*k),Math.max(.004,w*.55*k),1.9]},22,12);
    add(g,{uv:huv(),c:q=>C3(K.hair).lerp(C3(K.hairD),.45*ss(.1,.9,q.distanceTo(e))),m:'hair',w:b,ol:.85})};
  if(C.hair==='old'){for(let i=0;i<9;i++){const k=i-4;lock(180+k*20,58,180+k*24,118-(i%2)*8,1.1,.26,{tone:(i%2)*.3,bul:.05,th:.1,fl:.1})}for(const s of[1,-1]){lock(s*74,58,s*78,116,1.05,.17,{tone:.2,bul:.04,th:.08});lock(s*96,56,s*100,114,1.1,.2,{bul:.05,th:.1,fl:.08})}}
  if(C.hair==='knight'||C.hair==='archer'){
  // 後腦：下、中、上三層
  for(let i=0;i<7;i++){const k=i-3;lock(180+k*18,60,180+k*25,131-Math.abs(k)*2,1.06+.04*Math.abs(k),.31,{tone:.55,bul:.06,th:.13,cur:k%2?4:-4,fl:.05*Math.abs(k)})}
  for(let i=0;i<7;i++){const k=i-3;lock(180+k*20+[3,-4,5,-3,4,-5,2][i],26,180+k*30+[4,-7,6,-5,8,-3,5][i],[106,116,103,118,108,114,102][i],1.2,[.36,.4,.33,.42,.35,.4,.34][i],{bul:.13,tone:.14,th:.16,cur:i%2?7:-7,fl:.3+.03*Math.abs(k)-(i%2)*.1,lift:.05})}
  for(let i=0;i<6;i++){const k=i-2.5;lock(180+k*26,8,180+k*35+[6,-8,5,-6,9,-4][i],[80,97,84,93,78,95][i],1.26,[.38,.43,.35,.42,.36,.4][i],{bul:.15,th:.16,cur:i%2?-9:9,fl:.34-(i%2)*.12,lift:.1})}
  // 兩側：往外翹
  for(const s of [1,-1]){const j=s>0?0:1;
    lock(s*70,46,s*76,113,1.04,.14,{tone:.25,bul:.05,th:.09,cur:s*4});
    lock(s*92,42,s*100,110,1.13,.22,{tone:.3,bul:.08,th:.12,fl:.12});
    lock(s*112,40,s*122,119,1.18,.32,{tone:.34,bul:.08,th:.14,fl:.26,lift:.05});
    lock(s*76,24,s*93,101,1.28,.28,{bul:.12,th:.15,cur:s*-6,tone:.06,fl:.22,lift:.02});
    lock(s*90,22,s*100,101-j*4,1.28,.38,{bul:.14,th:.17,cur:s*-8,tone:.05,fl:.46,lift:.08});
    lock(s*120,20,s*130,99,1.28,.38,{bul:.14,th:.17,cur:s*-8,fl:.4,lift:.08});
    lock(s*58,13,s*82,81+j*5,1.28,.36,{bul:.15,th:.16,cur:s*-10,fl:.26,lift:.02});
    lock(s*98,10,s*112,73+j*4,1.28,.4,{bul:.15,th:.17,cur:s*-10,fl:.36,lift:.12});
  }
  }
  if(C.hair==='knight'||C.hair==='archer'){
  // 瀏海：右側分線，大片往左撥，前短後長、粗細交錯
  lock(8,30,-20,86,1.10,.2,{bul:.07,cur:-6,th:.09,tone:.4});                 // 內層陰影髮
  lock(-14,30,-52,92,1.12,.2,{bul:.07,cur:-6,th:.09,tone:.4});
  lock(36,30,44,90,1.12,.2,{bul:.07,cur:5,th:.09,tone:.4});
  lock(20,15,-60,101,1.24,.27,{bul:.13,cur:-17,th:.14,fl:.09});              // 最長的一束，掃過眉尾
  lock(23,16,-36,94,1.21,.25,{bul:.13,cur:-15,th:.14,fl:.03});
  lock(25,17,-13,99,1.19,.22,{bul:.12,cur:-11,th:.14,fl:.02});
  lock(26,18,4,89,1.18,.17,{bul:.11,cur:-6,th:.12});
  lock(27,19,13,103,1.17,.105,{bul:.11,cur:-3,th:.09,fl:.03});               // 眉心細束
  lock(31,18,37,93,1.2,.21,{bul:.11,cur:9,th:.13});
  lock(33,17,57,99,1.25,.24,{bul:.12,cur:13,th:.14,fl:.09});
  lock(12,12,-72,88,1.31,.31,{bul:.14,cur:-14,th:.15,fl:.22,lift:.05});
  lock(44,13,70,84,1.3,.28,{bul:.13,cur:8,th:.15,fl:.2,lift:.06});
  }
  /* ===== 更多髮型 ===== */
  const LW=q=>{const t=ss(4.7,3.7,q.y);return[['head',1-t*.55],['chest',t*.55]]};
  const strand=(pts,w,{th=.42,tone=0,wg='head',tp=.45,k0=.6,nz=0}={})=>{const P=poly(pts.map(p=>{const q=p.isVector3?p.clone():V(...p);if(HATTED&&q.y>5.75){const d=q.clone().sub(HC),m=Math.hypot(d.x/HR[0],d.y/HR[1],d.z/HR[2]);if(m>1.04)d.multiplyScalar(1.04/m);q.copy(HC).add(d)}return q.toArray()})),L=P(0).clone(),E=P(1).clone();const g=sweep(P,t=>{const q=P(t).clone().sub(HC);if(nz)q.y*=.15;return q.normalize()},t=>{const k=t<tp?lerp(k0,1,ss(0,tp,t)):Math.pow(Math.max(0,1-((t-tp)/(1-tp))**1.8),.85);return[Math.max(.004,w*k),Math.max(.004,w*th*k),1.8]},24,12);
    add(g,{uv:huv(),c:(q,n,k,g)=>{const t=Math.min(1,Math.floor(k/g.cols)/(g.rows-1));return C3(K.hair).lerp(C3(K.hairD),clamp(tone+.4*ss(.55,1,t)+.25*ss(.18,0,t),0,1))},m:'hair',w:wg,ol:.85})};
  const Hs=C.hair,isH=(...a)=>a.includes(Hs);
  // 沿著頭皮、x 固定，從前額(φ=60)往後(φ=-110)
  const over=(x,f0,f1,r0,r1)=>Array.from({length:6},(_,i)=>{const t=i/5,f=lerp(f0,f1,t)*D,r=lerp(r0,r1,t),k=Math.sqrt(Math.max(.05,1-(x/1.12)**2));return[x*(1+.05*t),HC.y+HR[1]*r*k*Math.cos(f),HC.z+HR[2]*r*k*Math.sin(f)]});
  const tie=(x,y,z,r=.17,c)=>add(xf(sweep(t=>V(r*Math.cos(t*PI*2),0,r*Math.sin(t*PI*2)),t=>V(Math.cos(t*PI*2),0,Math.sin(t*PI*2)),()=>[.07,.055,2.2],18,8,true),{t:[x,y,z],r:c||[.9,0,0]}),{c:K.gold,m:'trim',w:'head',ol:.7});
  // 沿著頭皮從 a 梳到綁點：方向做球面內插，頭頂不會露出來
  const dirOf=v=>V((v.x-HC.x)/HR[0],(v.y-HC.y)/HR[1],(v.z-HC.z)/HR[2]).normalize();
  const comb=(a,T,w,tone=0)=>{const A=dirOf(a),B=dirOf(V(...T)),an=Math.acos(clamp(A.dot(B),-1,1)),sn=Math.max(.001,Math.sin(an)),pts=[];for(let i=0;i<=6;i++){const t=i/6,p=an<.05?B.clone():A.clone().multiplyScalar(Math.sin((1-t)*an)/sn).addScaledVector(B,Math.sin(t*an)/sn),r=lerp(1.0,1.10,ss(0,.35,t))+.03*Math.sin(t*PI);pts.push([HC.x+p.x*HR[0]*r,HC.y+p.y*HR[1]*r,HC.z+p.z*HR[2]*r])}pts[6]=T;strand(pts,w,{th:.36,tone,k0:.8,tp:.55})};
  const hairline=a=>{const f=Math.abs(a);return hp(a*D,(f<50?60:f<75?lerp(60,96,(f-50)/25):f<105?100:lerp(104,123,Math.min(1,(f-105)/45)))*D,1.0)};
  const midline=f=>V(0,HC.y+HR[1]*1.02*Math.cos(f*D),HC.z+HR[2]*1.02*Math.sin(f*D));
  if(isH('spike')){ // 沖天刺髮
    const sp=(a,t,l,w,up=.2,bk=.25)=>{const p=hp(a*D,t*D,.93),d=p.clone().sub(HC).normalize();d.y+=up;d.z-=bk;d.normalize();const q=p.clone().addScaledVector(d,l*.45),e=p.clone().addScaledVector(d,l);e.y-=.10*l;e.z-=.14*l;strand([p,q,e],w,{th:.70,tp:.22,k0:.95,tone:.08*(Math.round(a)%3)})};
    for(let i=0;i<4;i++)sp(i*90+40,10,[.95,.80,.88,.98][i],.42,.12,.35);for(let i=0;i<8;i++)sp(i*45+8,33+[-6,5,-3,7,-5,4,-7,3][i],[.98,.82,.92,.78,.95,.86,.90,.80][i],.43,.16,.28);for(let i=0;i<11;i++)sp(i*32.7+22,55+(i%2?7:-6),[.80,.92,.74,.86,.94,.80,.90,.76,.88,.78,.86][i],.40,.10,.16);for(let i=0;i<9;i++)sp(84+i*24,80+(i%2?6:-7),[.62,.74,.66,.78,.70,.76,.64,.72,.60][i],.37,-.06,.02);for(let i=0;i<7;i++)lock(110+i*23.3,74,106+i*24.6,122-(i%2)*7,1.1,.26,{tone:.35,bul:.05,th:.11,fl:.12});
    for(const s of[1,-1]){lock(s*72,50,s*78,112,1.05,.15,{tone:.25,bul:.05,th:.09});lock(s*92,52,s*98,110,1.12,.2,{tone:.2,bul:.06,th:.11,fl:.1})}
    [[-34,30,-46,84],[-12,28,-18,80],[14,28,8,86],[34,30,44,82]].forEach(([a,t,b,u],i)=>lock(a,t,b,u,1.2,.2,{bul:.12,th:.13,fl:.1}))}
  if(isH('part','bob','bun')){ // 共用：後腦層次
    const Lb=Hs==='bob'?[126,1.12]:[124,1.12];for(let i=0;i<9;i++){const k=i-4;lock(180+k*17,50,180+k*(Hs==='bob'?19:23),Lb[0]-(Hs==='bob'?0:(i%2)*6),Lb[1],.32,{tone:.35,bul:.07,th:.12,fl:Hs==='bob'?0:.08})}
    for(let i=0;i<9;i++){const k=i-4;lock(180+k*22,10,180+k*24,(Hs==='bob'?120:108)-(Hs==='bob'?0:(i%2)*10),1.2,.36,{bul:.15,th:.15,cur:i%2?-5:5,fl:Hs==='bob'?-.05:.14})}}
  if(isH('part')){for(const s of[1,-1]){lock(s*3,14,s*30,66,1.22,.24,{bul:.12,th:.13,cur:s*6});lock(s*4,12,s*58,99,1.26,.30,{bul:.16,cur:s*17,th:.15,fl:.12});lock(s*5,16,s*40,96,1.22,.22,{bul:.15,cur:s*19,th:.13,fl:.05});lock(s*10,8,s*80,108,1.26,.34,{bul:.15,cur:s*9,th:.16,fl:.16});lock(s*84,30,s*92,112,1.2,.26,{tone:.2,bul:.1,th:.13,fl:.12});lock(s*66,40,s*70,110,1.08,.15,{tone:.3,bul:.05,th:.09})}
    for(let i=0;i<6;i++){const a=i*60+30;lock(a,2,a+6,58,1.15,.32,{r0:1.05,bul:.1,th:.11})}}
  if(isH('slick')){ // 後梳
    {const T=[0,4.75,-1.16];for(const s of[1,-1])for(let i=0;i<4;i++)comb(hp(s*(56+i*24)*D,(44-i*4)*D,1.05),T,.32,.08*(i%2));for(let i=0;i<30;i++)comb(hairline(i*12-174),T,.21,.13*(i%3));for(let i=0;i<9;i++){const x=(i-4)*.2;strand(over(x,56-Math.abs(x)*22,-104+(i%2)*9,1.0,1.17),.23,{th:.42,tone:.12*(i%2),tp:.5,k0:.5})}}
    for(let i=0;i<5;i++)lock(140+i*20,84,136+i*22,126-(i%2)*6,1.16,.26,{tone:.4,bul:.05,th:.11,fl:.1});lock(14,46,36,93,1.2,.12,{bul:.10,cur:8,th:.1,fl:.05});lock(12,48,14,84,1.18,.07,{bul:.09,cur:-4,th:.08})}
  if(isH('bob')){for(const s of[1,-1]){lock(s*60,34,s*62,121,1.12,.24,{bul:.12,th:.13,cur:s*4});lock(s*82,26,s*80,125,1.14,.30,{bul:.15,th:.15,cur:s*6});lock(s*104,24,s*104,124,1.14,.32,{bul:.14,th:.15})}}
  if(isH('bob','bun','twin')){[[-48,92],[-32,87],[-16,85],[0,84],[16,85],[32,87],[48,92]].forEach(([a,u],i)=>lock(a*.45,14,a,u,1.19,.205,{bul:.14,th:.13,tone:(i%2)*.08}));for(let i=0;i<7;i++){const a=i*51+20;lock(a,2,a+6,60,1.15,.34,{r0:1.05,bul:.1,th:.11})}}
  if(isH('bun')){for(const s of[1,-1]){add(xf(sell(.44,.42,.42,2,2,22,16),{t:HATTED?[s*1.12,5.35,-.45]:[s*.80,6.55,-.28]}),{c:q=>C3(K.hair).lerp(C3(K.hairD),ss(6.6,6.2,q.y)*.6),m:'hair',w:'head',uv:(q,k,g)=>[s*3+Math.atan2(q.z+.28,q.x-s*.8)*2,q.y]});if(!HATTED)tie(s*.66,6.24,-.24,.27,[0,0,-s*.55]);lock(s*62,40,s*68,118,1.09,.16,{tone:.2,bul:.08,th:.1});lock(s*56,30,s*60,112,1.14,.11,{bul:.08,th:.09,fl:.06})}}
  if(isH('pony','twin','braid')){const N=Hs==='pony'?22:20;
    if(Hs==='pony'){const T=[0,6.30,-1.06];for(let i=0;i<N;i++)comb(hairline(i*360/N-180),T,.25,.12*(i%3))}
    else if(Hs==='braid'){const T=[.80,4.72,-.74];for(let i=0;i<9;i++)comb(hairline(-88-i*15),T,.27,.12*(i%3));comb(hairline(100),T,.24);comb(hp(84*D,70*D,1.0),T,.26,.1);comb(hp(70*D,50*D,1.02),T,.30);comb(hp(92*D,42*D,1.02),T,.32,.08);comb(hp(76*D,84*D,1.0),T,.24);lock(82,26,92,104,1.13,.30,{bul:.09,th:.12});lock(-84,26,-94,106,1.13,.30,{bul:.09,th:.12});for(let i=0;i<6;i++)comb(midline(8-i*20),T,.33,.1*(i%2));for(let i=0;i<4;i++)comb(hp((-84-i*20)*D,58*D,1.02),T,.34,.1*(i%2));for(let i=0;i<8;i++){const a=i*45+20;lock(a,2,a+6,62,1.16,.36,{r0:1.06,bul:.1,th:.11})}}
    else for(const s of[1,-1]){const T=[s*1.0,6.02,-.42];for(let i=0;i<9;i++)comb(midline(56-i*21),T,.27,.12*(i%2));for(let i=0;i<9;i++)comb(hairline(s*(18+i*20)),T,.24,.12*(i%3))}
    if(Hs!=='twin'){lock(10,14,-44,93,1.22,.24,{bul:.13,cur:-12,th:.13,fl:.05});lock(12,15,-22,90,1.2,.2,{bul:.12,cur:-8,th:.12});lock(14,16,0,87,1.18,.17,{bul:.11,cur:-4,th:.11});lock(16,16,24,90,1.19,.2,{bul:.12,cur:6,th:.12});lock(18,15,48,95,1.23,.24,{bul:.13,cur:10,th:.13,fl:.05})}
    for(const s of[1,-1]){lock(s*62,34,s*66,122,1.08,.12,{bul:.08,th:.09});lock(s*70,40,s*74,113,1.07,.12,{tone:.2,bul:.06,th:.08})}}
  if(isH('pony')){tie(0,6.32,-1.10,.2,[-.9,0,0]);[[0,0,.34,3.2],[.26,.05,.26,3.5],[-.26,.05,.26,3.55],[.12,-.16,.24,3.8],[-.14,-.18,.24,3.9]].forEach(([x,z,w,e],i)=>strand([[x*.3,6.32,-1.04],[x*.9,6.60,-1.42],[x*1.5,5.9,-1.84+z],[x*1.6,4.8,-1.76+z],[x*1.2,e,-1.46+z]],w,{th:.72,tone:.1*i,wg:LW,nz:1,k0:.25,tp:.35}))}
  if(isH('twin'))for(const s of[1,-1]){tie(s*1.1,6.04,-.44,.17,[0,0,-s*1.1]);[[0,0,.32,3.1],[.18,.2,.24,3.5],[.05,-.24,.25,3.4],[-.14,.06,.2,3.8]].forEach(([x,z,w,e],i)=>strand([[s*1.1,6.06,-.44],[s*(1.5+x),6.16,-.46+z*.5],[s*(1.82+x),5.3,-.5+z],[s*(1.72+x),4.2,-.45+z],[s*(1.5+x*.6),e,-.36+z]],w,{th:.75,tone:.09*i,wg:LW,nz:1,k0:.45,tp:.4}))}
  if(isH('braid')){const P=poly([[.80,4.66,-.74],[1.12,4.35,-.35],[1.06,3.95,.30],[.86,3.45,.66],[.78,2.95,.74]]);for(let i=0;i<9;i++){const t=i/8.6,p=P(t),w=lerp(.25,.17,t);for(const s of[1,-1])add(xf(sell(w*.72,w*.95,w*.72,2,2,12,9),{t:[p.x+s*w*.38,p.y,p.z],r:[0,0,s*.55]}),{c:q=>C3(K.hair).lerp(C3(K.hairD),.15*(i%2)+.25),m:'hair',w:LW,uv:(q,k)=>[i*4+s,(k%12)/12],ol:.8})}
    {const p=P(1);add(xf(sell(.13,.07,.13),{t:[p.x,p.y+.02,p.z]}),{c:K.gold,m:'trim',w:'chest',ol:.7});strand([[p.x,p.y,p.z],[p.x-.02,p.y-.2,p.z+.05],[p.x-.03,p.y-.5,p.z+.02]],.17,{th:.7,wg:'chest',tp:.4,nz:1})}}
  if(isH('wave')){ // 長捲髮
    const wv=(a,w,e,ph,o={})=>{const p0=hp(a*D,18*D,1.08),p1=hp(a*D,60*D,1.24),p2=hp(a*D,95*D,1.24),N=6,pts=[p0.toArray(),p1.toArray(),p2.toArray()];for(let i=1;i<=N;i++){const t=i/N,y=lerp(p2.y,e,t),s=Math.sin(i*1.7+ph)*.15,rr=1.12+.10*t;pts.push([p2.x*rr+Math.cos(a*D)*s,y,p2.z*rr-Math.sin(a*D)*s])}strand(pts,w,{th:.5,tp:.75,k0:.55,wg:LW,nz:1,...o})};
    for(let i=0;i<9;i++)wv(180+(i-4)*21,.33,[3.35,3.1,3.25,2.95,3.05,2.9,3.2,3.05,3.4][i],i*1.3,{tone:(i%2)*.16});for(let i=0;i<6;i++)wv(180+(i-2.5)*30,.26,[3.7,3.4,3.55,3.45,3.6,3.75][i],i*2.1+1,{});for(const s of[1,-1]){wv(s*74,.21,3.35,s,{});wv(s*62,.13,3.7,s*2,{tone:.1})}
    lock(-6,12,-62,100,1.25,.27,{bul:.15,cur:-14,th:.14,fl:.08});lock(-4,14,-36,92,1.21,.22,{bul:.13,cur:-10,th:.13});lock(0,15,-12,88,1.19,.19,{bul:.12,cur:-5,th:.12});lock(4,14,14,89,1.19,.19,{bul:.12,cur:4,th:.12});lock(8,13,40,94,1.22,.23,{bul:.13,cur:11,th:.13});lock(10,12,64,102,1.25,.26,{bul:.15,cur:12,th:.14,fl:.08});for(let i=0;i<7;i++){const a=i*51+20;lock(a,2,a+8,64,1.17,.34,{r0:1.05,bul:.11,th:.11})}}
  if((C.hair==='knight'||C.hair==='archer')&&!HATTED){
  // 頭頂：從髮旋放射
  for(let i=0;i<8;i++){const a=i*45+14;lock(a,2,a+16,54+[0,14,5,18,2,12,8,16][i],1.17,[.33,.27,.36,.3,.34,.26,.35,.3][i],{r0:1.045,bul:.1,th:.11,cur:14})}
  }
  if(C.hair==='knight'&&!HATTED){
  tuft([[.08,6.48,-.12],[.22,6.72,-.1],[.16,6.97,-.08],[-.18,7.1,-.06],[-.56,7.07,-.04]],.17,'ahoge');
  tuft([[.16,6.5,-.16],[.38,6.68,-.15],[.62,6.71,-.13],[.84,6.6,-.12]],.1,'ahoge');
  tuft([[-.6,6.2,-.05],[-.9,6.34,-.02],[-1.18,6.34,.0],[-1.42,6.5,.02]],.23,'head');
  tuft([[.66,6.1,-.3],[.98,6.22,-.34],[1.24,6.16,-.36],[1.44,6.28,-.38]],.2,'head');
  }
  extraHair(tuft);
}

//@@HEADGEAR
/* ===== 軀幹 ===== */
mode='body';
const TR=[[4.16,0,-.04,.3,.24,2],[4.06,0,-.03,.5,.33,2.1],[3.9,0,-.01,.63,.41,2.3],[3.62,0,.01,.635,.45,2.4],[3.35,0,.01,.59,.43,2.3],[3.1,0,0,.6,.43,2.2]];
const bodyW=q=>{const t=ss(2.85,3.45,q.y);return[['chest',t],['hips',1-t]]};
add(loft(TR,40,26),{c:K.blue,w:bodyW,ao:q=>1-.45*ss(3.85,4.15,q.y)});
const surf=(a,y,o=0)=>{let lo=0,hi=1;for(let i=0;i<18;i++){const m=(lo+hi)/2;interp(TR,m)[0]>y?lo=m:hi=m}const q=interp(TR,lo);q[3]+=o;q[4]+=o;const p=ringPt(q,a);p.y=y;return p};
const outN=(a)=>V(Math.sin(a)*.8,0,Math.cos(a)*1.2).normalize();
add(loft([[4.5,0,-.05,.27,.27],[4.2,0,-.04,.26,.26],[4.0,0,.06,.24,.3],[3.86,0,.13,.12,.28]],22,12),{c:K.skin,m:'skin',w:q=>[['head',ss(4.15,4.45,q.y)],['chest',1-ss(4.15,4.45,q.y)]],ao:()=>.52,ol:.6});
// 開襟薄殼（領子、下襬共用）：a 從前方缺口繞一圈
const shell=(R,gap,th,rows,cols)=>grid(rows*2,cols,(v,u)=>{const inn=v>.5,t=inn?(1-v)*2:v*2,q=R(t),g=gap(t),a=g+u*(PI*2-2*g);const e=inn?-th:0;const c=q.slice();c[3]+=e;c[4]+=e;if(q.f)c[0]+=q.f(a);return ringPt(c,a)},{wrapU:false,wrapV:true});
const edgePath=(R,gap,off)=>{const pt=(t,a)=>{const q=R(t),c=q.slice();c[3]+=off;c[4]+=off;if(q.f)c[0]+=q.f(a);return ringPt(c,a)};
  const pts=[],ns=[];const ad=(t,a)=>{pts.push(pt(t,a));ns.push(outN(a))};
  for(let i=0;i<=8;i++)ad(i/8,gap(i/8));const g=gap(1);for(let i=1;i<48;i++)ad(1,g+(PI*2-2*g)*i/48);for(let i=8;i>=0;i--)ad(i/8,PI*2-gap(i/8));
  return[t=>{const f=clamp(t,0,1)*(pts.length-1),i=Math.min(pts.length-2,Math.floor(f));return pts[i].clone().lerp(pts[i+1],f-i)},t=>{const f=clamp(t,0,1)*(pts.length-1),i=Math.min(pts.length-2,Math.floor(f));return ns[i].clone().lerp(ns[i+1],f-i).normalize()}]};
if(C.collar!==0){ // 立領
  const R=t=>{const q=[lerp(4.02,4.42,t),0,lerp(-.03,-.06,t),lerp(.44,.62,t),lerp(.33,.5,t),2.1];q.f=a=>.07*t*Math.cos(a+PI)+.05*t*Math.exp(-(((Math.min(a,PI*2-a)-.42)/.3)**2));return q},gap=t=>lerp(.16,.52,t);
  add(shell(R,gap,.05,8,48),{c:K.collar,w:'chest',ao:(q,n)=>n.x*q.x+n.z*q.z<0?.5:1});
  const [P,N]=edgePath(R,gap,-.02);add(sweep(P,N,()=>[.042,.05,3],110,10),{c:K.trim,m:'trim',w:'chest',ol:.8});
}
const SK=t=>{const q=[lerp(3.14,2.3,t),0,0,lerp(.6,.83,t**.85),lerp(.43,.64,t**.85),2.15];q.f=a=>-.07*t*Math.exp(-(((Math.min(a,PI*2-a)-.42)/.35)**2));return q};
const legMix=(q,k)=>{const s=ss(-.18,.18,q.x);return[['hips',1-k],['thL',k*s],['thR',k*(1-s)]]};
const skW=q=>legMix(q,.42*ss(2.85,2.3,q.y)*(q.z>0?2.15:1.4));
if(is.tun){ // 下襬
  const gap=t=>.03+.36*t**1.2;
  add(shell(SK,gap,.05,12,64),{c:K.blue,w:skW,ao:(q,n)=>n.x*q.x+n.z*q.z<0?.35:1-.2*ss(2.85,3.0,q.y)});
  const [P,N]=edgePath(SK,gap,0);add(sweep(P,N,()=>[.05,.035,3],140,10),{c:K.trim,m:'trim',w:skW,ol:.8});
}
// 前襟、十字扣
add(sweep(t=>surf(0,lerp(3.95,3.2,t),.012),()=>V(0,0,1),()=>[.035,.02,3],14,8),{c:K.trim,m:'trim',w:bodyW,ol:.6});
if(is.sword){const z=surf(0,3.8).z+.05;const bx=(w,h,x,y,d=.045)=>add(xf(sell(w,h,d,3,3),{t:[x,y,z]}),{c:K.trim,m:'metal',w:'chest',ol:.8});bx(.17,.045,0,3.82);bx(.05,.16,0,3.82);for(const [x,y] of [[-.17,3.82],[.17,3.82],[0,3.97],[0,3.67]])bx(.058,.058,x,y,.052)}
// 斜背帶
if(is.strap){const P=t=>{const a=t*PI*2,y=3.63+.37*Math.sin(a);return surf(a,y,.028)};add(sweep(P,t=>outN(t*PI*2),()=>[.078,.026,3.5],72,10,true),{c:K.lea,m:'leather',w:bodyW,ol:.85})}
// 腰帶
const beltP=(y,o)=>t=>{const a=t*PI*2;return ringPt([y,0,0,.6+o,.43+o,2.2],a)};
add(sweep(beltP(3.12,.03),t=>outN(t*PI*2),()=>[.135,.04,4],72,12,true),{c:K.belt,m:'leather',w:'hips'});
for(const a of [.62,-.62,1.5,-1.5,PI]){const p=ringPt([3.12,0,0,.67,.5,2.2],a);add(xf(sell(.05,.165,.035,3,4),{t:[p.x,p.y,p.z],r:[0,Math.atan2(Math.sin(a)*.8,Math.cos(a)*1.2),0]}),{c:K.leaD,m:'leather',w:'hips',ol:.7})}
const frame=(w,h,r,n=5)=>sweep(t=>{const a=t*PI*2;return V(w*spow(Math.cos(a),2/n),h*spow(Math.sin(a),2/n),0)},()=>V(0,0,1),()=>[r,r*.8,3],48,8,true);
add(xf(frame(.17,.15,.04),{t:[0,3.12,.52]}),{c:K.trim,m:'metal',w:'hips'});
add(xf(sell(.1,.025,.025),{t:[-.06,3.12,.55]}),{c:K.trim,m:'metal',w:'hips',ol:.7});
// 斜掛小腰帶與腰包
if(is.pch){const P=t=>{const a=t*PI*2,y=2.9-.13*Math.sin(a),k=(3.14-y)/.84,q=SK(k);q[3]+=.035;q[4]+=.035;const p=ringPt(q,a);p.y=y;return p};add(sweep(P,t=>outN(t*PI*2),()=>[.065,.026,3.5],72,10,true),{c:K.leaD,m:'leather',w:'hips',ol:.8});
  const at=(g,o)=>add(xf(xf(g,{r:[.06,.72,-.06]}),{t:[.68,2.55,.5]}),{w:'pouch',m:'leather',...o});
  at(sell(.225,.27,.13,4,4,28,18),{c:K.pouch});at(xf(sell(.24,.17,.15,4,4,28,16),{t:[0,.12,.012]}),{c:'#9c6036'});at(xf(sell(.045,.09,.03,3,3),{t:[0,-.05,.155]}),{c:K.trim,m:'metal',ol:.7})}

/* ===== 手臂 ===== */
mode='arm';
const armDir=V(.23,-.68,0).normalize(),SH=V(.7,3.95,0);
const armAt=(d,o=0)=>SH.clone().addScaledVector(armDir,d);
const armLoft=(R,seg=24,rows=16)=>{const g=loft(R.map(r=>[-r[0],0,r[3]||0,r[1],r[2],2.1]),seg,rows);return xf(g,{t:[SH.x,SH.y,SH.z],r:[0,0,Math.atan2(armDir.x,-armDir.y)]})};
for(const [s,sg] of [['L',1],['R',-1]]){
  mode='arm';const put=(g,o)=>add(sg>0?g:mir(g),o),A='ua'+s,F='la'+s,H='ha'+s,el=q=>{const t=ss(3.45,3.1,q.y);return[[A,1-t],[F,t]]};
  if(!C.sleeve){put(armLoft([[-.06,.1,.12],[.0,.2,.21],[.2,.235,.25],[.45,.27,.28],[.56,.285,.29],[.58,.2,.2]]),{c:K.blue,w:q=>{const k=ss(.5,.85,Math.abs(q.x)),c=1-ss(.42,.6,Math.abs(q.x));return[[A,k],['chest',c],['pd'+s,Math.max(0,1-k-c)]]},ao:q=>1-.4*ss(3.6,3.75,q.y)});
  put(armLoft([[.53,.285,.29],[.56,.3,.305],[.6,.297,.302],[.62,.22,.22]],24,10),{c:K.blueD,w:A,ol:.7})}else C.sleeve(put,armLoft,el,{A,F,H,s,K});
  put(armLoft([[.42,.155,.16],[.58,.16,.165],[.72,.15,.16],[.86,.155,.16],[1.05,.125,.13],[1.2,.11,.115]]),{c:K.skin,m:'skin',w:el,ao:q=>1-.5*ss(3.28,3.42,q.y)});
  // 護腕
  if(is.brace||GX.hand){
  put(armLoft([[.84,.17,.17],[.83,.235,.24],[.88,.25,.255],[1.04,.225,.23],[1.14,.205,.21],[1.16,.14,.14]],28,16),{c:K.cuff||K.lea,m:K.cuffM||'glove',w:F});
  put(armLoft([[1.1,.15,.15],[1.11,.215,.22],[1.145,.23,.235],[1.18,.215,.22],[1.19,.13,.13]],28,12),{c:K.cuffT||(is.sword?K.trim:K.leaD),m:K.cuffT||is.sword?'trim':'leather',w:F,ol:.8})}
  // 手：手掌＋四指＋拇指，每根手指有指節
  const GL=K.glove,GM=K.gloveM,gut=f=>(q,n,k,g)=>C3(GL).multiplyScalar(1.05).lerp(GM==='skin'?C3('#d99a78'):C3(GL).multiplyScalar(.45),.92*ss(.62,.97,Math.abs(f((k%g.cols)/g.cols*PI*2)))),hc=armAt(1.36),fin=(pts,r,o)=>{const P=poly(pts);return[sweep(P,o||(()=>V(1,0,.01)),t=>{const j=1+.10*Math.exp(-(((t-.36)/.07)**2))+.08*Math.exp(-(((t-.68)/.07)**2)),e=t>.86?Math.sqrt(Math.max(.02,1-((t-.86)/.14)**2)):1,k=r*(1.06-.2*t)*j*e;return[k,k*.95,2.1]},24,12)]};
  if((s==='L'&&!DUAL)||!C.wep){const sg2=sg; // 左手：自然微彎的張開手掌
    mode='lhand';const at=(g,o={})=>add((q=>sg2>0?q:mir(q))(xf(g,{t:[hc.x,hc.y,hc.z+.02],r:[-.1,-.42,Math.atan2(armDir.x,-armDir.y)*.45],s:[1.06,1.06,1.06]})),{c:GL,m:GM,w:H,...o});
    at(loft([[.24,0,0,.12,.13],[.12,0,0,.115,.14],[0,0,.0,.105,.185,2.6],[-.12,-.005,.0,.095,.2,2.8],[-.19,-.01,0,.075,.19,2.8],[-.22,-.01,0,.03,.15,2.6]],26,18));
    [[.172,.92,.0],[.058,1.05,.0],[-.058,.99,.0],[-.165,.8,.0]].forEach(([z,l],i)=>{const c=.05+.045*i;fin([[.012,-.12,z*.92],[.022,-.2,z*1.04],[.012-c*.25,-.2-.135*l,z*1.1],[-.03-c*.75,-.2-.25*l,z*1.08],[-.085-c*1.1,-.2-.325*l,z*1.0]],.0565-(i===3?.007:0)).forEach(g=>at(g,{ol:.8,c:gut(Math.cos)}))});
    fin([[-.02,.1,.1],[-.04,.0,.2],[-.055,-.11,.245],[-.075,-.215,.245]],.06).forEach(g=>at(g,{ol:.7}));
    if(GM!=='skin')at(xf(sell(.028,.1,.15,3,3),{t:[.095,-.03,0]}),{c:K.lea,ol:.6}); // 手背皮片
    if(GX.ring&&s==='L'){at(sweep(t=>V(.024+.074*Math.cos(t*PI*2),-.225,.062+.074*Math.sin(t*PI*2)),t=>V(Math.cos(t*PI*2),0,Math.sin(t*PI*2)),()=>[.026,.018,2.4],16,6,true),{c:GX.ring.m,m:'metal',ol:.6});at(xf(sell(.05,.05,.05,2,2,10,8),{t:[.115,-.225,.062]}),{c:GX.ring.c,m:'gem',ol:.6})}
  }else{ // 右手：手背→指節→四指由外往下往內扣，拇指從另一側壓住
    const LS=s==='L';mode=LS?'lsword':'sword';const at=(g,o={})=>add(LS?mir(g):g,{c:GL,m:GM,w:H,...o}),W=armAt(1.17);W.x*=-1;const wl=W.clone().sub(HAND),wa=wl.dot(GA),wo=wl.dot(GO),wu=wl.dot(GU);
    const slab=(pts,ws,th,n)=>{const P=poly(pts.map(p=>gp(...p).toArray()));return sweep(P,()=>n,t=>{const k=interp(ws,t);return[k[0],k[1],2.6]},20,18)};
    at(slab([[wa,wo,wu],[wa*.55+.0,.055,.27],[.02,.13,.14],[.02,.165,.03]],[[.13,.12],[.155,.115],[.205,.085],[.205,.06]],0,GO));           // 手背
    at(slab([[wa,wo,wu],[wa*.5,-.02,.24],[.0,-.085,.13],[-.02,-.115,.02]],[[.125,.12],[.15,.11],[.17,.075],[.15,.045]],0,GO));              // 掌心側
    [[.168,.0],[.06,.012],[-.05,.004],[-.152,-.016]].forEach(([av,e],i)=>{const r=.0545-(i===3?.006:0),k=1+e*4;
      const P=poly([[av*.98,.135,.085],[av,.178*k,.005],[av,.155*k,-.105],[av,.03,-.172*k],[av,-.09,-.145*k],[av,-.135,-.05],[av,-.112,.03]].map(p=>gp(...p).toArray()));
      at(sweep(P,()=>GA,t=>{const j=1+.13*Math.exp(-(((t-.17)/.06)**2))+.12*Math.exp(-(((t-.5)/.06)**2))+.06*Math.exp(-(((t-.78)/.05)**2)),c=t>.9?Math.sqrt(Math.max(.03,1-((t-.9)/.1)**2)):1,q=r*(1.05-.15*t)*j*c;return[q,q*.98,2.1]},34,12),{ol:.8,c:gut(Math.sin)})});
    const T=poly([[.03,-.06,.25],[.14,-.13,.17],[.165,-.185,.06],[.10,-.2,-.04],[.045,-.185,-.1]].map(p=>gp(...p).toArray()));
    at(sweep(T,()=>GA,t=>{const j=1+.1*Math.exp(-(((t-.55)/.08)**2)),c=t>.88?Math.sqrt(Math.max(.03,1-((t-.88)/.12)**2)):1,q=lerp(.085,.056,ss(0,.55,t))*j*c;return[q,q*.95,2.1]},24,12),{ol:.8});
    if(GX.ring&&LS){at(sweep(t=>gp(.06+.075*Math.cos(t*PI*2),.168+.075*Math.sin(t*PI*2),-.045),t=>GA.clone().multiplyScalar(Math.cos(t*PI*2)).addScaledVector(GO,Math.sin(t*PI*2)),()=>[.026,.018,2.4],16,6,true),{c:GX.ring.m,m:'metal',ol:.6});at(xf(sell(.05,.05,.05,2,2,10,8),{t:gp(.06,.26,-.045).toArray()}),{c:GX.ring.c,m:'gem',ol:.6})}
  }
  mode='arm';
  if(PADS){
  // 肩甲：圓頂＋下層甲片＋鑲邊
  const pw='pd'+s,pt=(g,o)=>put(xf(C.sty?xf(g,{s:[.93,.93,.93]}):g,{t:[.84,3.86,0],r:[0,0,-.36]}),{m:GR.padM||'metal',w:pw,...o});
  const dome=(rx,ry,rz,y1,th=.035)=>grid(22,30,(v,u)=>{const inn=v>.5,t=inn?(1-v)*2:v*2,e=inn?th:0,a=u*PI*2,f=.02+t*(PI/2+y1);return V((rx-e)*Math.sin(f)*Math.sin(a),(ry-e)*Math.cos(f),(rz-e)*Math.sin(f)*Math.cos(a))},{capA:true});
  pt(xf(dome(.41,.36,.45,.12),{t:[.05,-.13,0]}),{c:K.pad2||'#c6c6cf'});
  pt(dome(.39,.36,.43,.02),{c:K.pad||K.steel});
  const rim=(rx,rz,y,r)=>sweep(t=>V(rx*Math.sin(t*PI*2),y,rz*Math.cos(t*PI*2)),t=>V(Math.sin(t*PI*2),0,Math.cos(t*PI*2)),()=>[r,r*.8,3],44,8,true);
  pt(rim(.395,.435,-.005,.035),{c:K.padR||'#e4e3e8',ol:.8});pt(xf(rim(.41,.45,-.175,.032),{t:[.05,0,0]}),{c:K.padR||'#e4e3e8',ol:.8});
  pt(xf(sell(.035,.035,.035),{t:[-.18,.05,.38]}),{c:'#efeef2',ol:.6});pt(xf(sell(.035,.035,.035),{t:[.22,.05,.37]}),{c:'#efeef2',ol:.6});

  }
  /* ===== 腿 ===== */
  mode='leg';
  const T='th'+s,S='sh'+s,Fo='ft'+s,kn=q=>{const t=ss(1.82,1.36,q.y);return[[T,1-t],[S,t]]};
  const fold=g=>{g.p.forEach(q=>{const a=Math.atan2(q.x-.46,q.z),e=.95*Math.exp(-(((q.y-1.5)/.13)**2))+.45*Math.exp(-(((q.y-1.78)/.12)**2))*Math.max(0,-Math.cos(a))+.35*Math.exp(-(((q.y-2.35)/.14)**2))*Math.max(0,Math.cos(a)),k=1+.055*e*Math.sin(q.y*47+1.7*Math.sin(a+.6)+a);q.x=.46+(q.x-.46)*k;q.z*=k});return g};
  put(fold(loft([[2.86,.3,0,.12,.2],[2.75,.32,0,.3,.36],[2.45,.395,0,.375,.42],[2.12,.43,.01,.385,.42],[1.84,.448,.025,.345,.37],[1.64,.455,.035,.32,.35],[1.5,.46,.01,.335,.355],[1.4,.465,0,.325,.34],[1.34,.465,0,.27,.28],[1.31,.465,0,.18,.2]],56,110)),{c:K.pants,m:'linen',w:q=>{const h=ss(2.35,2.8,q.y);return[...kn(q).map(a=>[a[0],a[1]*(1-h)]),['hips',h]]},ao:q=>1-.5*ss(2.05,2.35,q.y)-.2*ss(.22,.05,Math.abs(q.x))});
  put(loft([[1.4,.465,0,.24,.25],[1.3,.465,0,.24,.25],[1.2,.465,0,.22,.23]],22,8),{c:K.sock,w:S,ao:()=>.6});
  // 靴子
  const cx=.468;
  put(loft([[1.33,cx,-.01,.22,.23],[1.345,cx,-.01,.285,.30],[1.3,cx,-.01,.31,.325],[1.17,cx,-.015,.305,.32],[1.07,cx,-.02,.30,.315],[1.04,cx,-.02,.285,.30],[1.05,cx,-.02,.21,.22]],32,24),{c:K.bootC||K.lea,m:'boot',w:S});
  const an=q=>{const t=ss(.75,.4,q.y);return[[S,1-t],[Fo,t]]};
  put(loft([[1.12,cx,-.02,.245,.265],[.98,cx,-.035,.25,.285],[.84,cx,-.04,.232,.27],[.7,cx,-.045,.2,.225],[.56,cx,-.045,.186,.215],[.44,cx,-.05,.192,.235],[.32,cx,-.055,.2,.265],[.2,cx,-.06,.198,.265]],28,24),{c:K.boot,m:'boot',w:an,ao:q=>1-.45*ss(.85,1.02,q.y)});
  const ft=(g,o)=>put(xf(g,{t:[cx,0,-.04],r:[0,.24,0]}),{m:'boot',w:Fo,...o});
  const FS=[[-.32,.06,.2],[-.30,.14,.3],[-.2,.19,.4],[-.02,.208,.5],[.14,.216,.49],[.32,.24,.385],[.5,.262,.31],[.68,.245,.255],[.82,.17,.2],[.89,.07,.13],[.905,.03,.08]];
  const fq=t=>interp(FS,t);
  ft(sweep(t=>{const q=fq(t);return V(0,.09+q[2]/2,q[0])},()=>V(0,1,0),t=>{const q=fq(t);return[Math.max(.02,q[1]),q[2]/2,2.35]},34,26),{c:K.boot});
  const so=t=>interp([[-.35,.08],[-.32,.17],[-.2,.205],[0,.185],[.16,.19],[.36,.25],[.54,.282],[.72,.262],[.86,.185],[.93,.07]],t);
  ft(sweep(t=>{const q=so(t);return V(.012*Math.sin(t*5),.078+.03*Math.exp(-(((q[0]-.08)/.16)**2)),q[0])},()=>V(0,1,0),t=>[Math.max(.02,so(t)[1]),.042,3.4],34,18),{c:K.sole,m:'leather'}); // 鞋底有足弓
  ft(xf(sell(.198,.066,.18,3.2,5,24,12),{t:[0,.06,-.175]}),{c:K.foot,m:'leather'});                                   // 鞋跟
  ft(sweep(t=>{const a=lerp(-1.7,1.7,t),q=interp(FS,.42);return V((q[1]+.03)*Math.sin(a),.095+q[2]/2+(q[2]/2+.034)*Math.cos(a),q[0]+.03-.07*Math.cos(a))},t=>V(Math.sin(lerp(-1.65,1.65,t)),Math.cos(lerp(-1.65,1.65,t)),0),()=>[.06,.024,4],28,10),{c:K.bootD,ol:.8});
  put(sweep(t=>V(cx+.318*Math.sin(t*PI*2),1.19,-.013+.333*Math.cos(t*PI*2)),t=>V(Math.sin(t*PI*2),0,Math.cos(t*PI*2)),()=>[.05,.018,4],44,8,true),{c:K.bootD,m:'boot',w:S,ol:.7});
  put(xf(frame(.07,.08,.022),{t:[cx-.05,1.19,.335],r:[0,-.15,0]}),{c:'#e0c79c',m:'metal',w:S,ol:.7});
  const FT=GX.foot;
  if(FT==='plate'||FT==='dragon'){const mc=K.bootP||'#c6ccda',mt=K.bootT||'#e8b445';put(grid(16,14,(v,u)=>{const inn=v>.5,t=inn?(1-v)*2:v*2,a=lerp(-1.05,1.05,u),y=lerp(1.5,.55,t),r=lerp(.385,.30,t)+(inn?0:.045);return V(cx+r*Math.sin(a),y+.12*Math.cos(a*1.4)*(1-t),-.03+r*1.06*Math.cos(a))},{wrapU:false,wrapV:true}),{c:mc,m:'metal',w:S});put(xf(sell(.1,.12,.05),{t:[cx,1.42,.40]}),{c:mt,m:'metal',w:S,ol:.7});
    ft(xf(sell(.27,.17,.25,2.4,2.2,18,10),{t:[0,.24,.64]}),{c:mc,m:'metal'});if(FT==='dragon')for(const[x,y,z,l]of[[-.05,1.5,.3,.42],[.24,1.42,.1,.36]])put(cone([cx+x,y,z],[x*1.5,1,.5],l,.08,5,.8),{c:tipC(mc,'#ffe0a0',.4),m:'metal',w:S,ol:.7})}
  if(FT==='fur')for(let i=0;i<10;i++){const a=i/10*PI*2;put(xf(sell(.14,.13,.14,2,2,10,7),{t:[cx+.29*Math.sin(a),1.28+.03*(i%2),-.01+.31*Math.cos(a)]}),{c:'#ffffff',m:'fur',w:S,ol:.7})}
  if(FT==='wing')for(let i=0;i<3;i++)put(cone([cx+.24,.78-.1*i,-.1],[.55,.95-.4*i,-.9],.72-.13*i,.14,5,.35),{c:tipC('#ffffff','#bfe6ff',.4),m:'soft',w:S,ol:.7});
}
mode='body';add(xf(sell(.5,.3,.38),{t:[0,2.72,0]}),{c:K.pants,m:'linen',w:'hips',ol:.4,ao:()=>.5});

//@@OUTFIT
RC=RCM[GR.v]||null;if(C.wep==='sword'||C.wep==='dagger')for(const LS of C.wep==='dagger'?[0,1]:[0]){
/* ===== 長劍：以握把為原點、劍身朝 -Y ===== */
mode=LS?'lsword':'sword';
{
  const face=V(-.55,.15,.82),bx=GA.clone().negate(),bz=face.addScaledVector(bx,-face.dot(bx)).normalize(),mx=new THREE.Matrix4().makeBasis(bx.clone().cross(bz),bx,bz).setPosition(HAND),DG=C.wep==='dagger',sw=(g,o)=>{g.p.forEach(q=>q.applyMatrix4(mx));add(LS?mir(g):g,{w:LS?'haL':'sword',...o})};
  sw(loft([[.34,0,0,.05,.05],[.3,0,0,.062,.062],[-.2,0,0,.062,.062],[-.24,0,0,.05,.05]],14,10),{c:K.leaD,m:'leather'});
  sw(xf(sell(.095,.1,.09),{t:[0,.4,0]}),{c:K.gold,m:'metal'});
  sw(sweep(t=>{const k=(t-.5)*2;return V(.43*k,-.3-.1*(1-k*k)+.02+.1*Math.abs(k)**3,0)},()=>V(0,0,1),t=>{const k=Math.abs(t-.5)*2;return[lerp(.1,.075,k)+.035*ss(.7,1,k),.075-.02*k,2.6]},36,12),{c:K.gold,m:'metal'});
  sw(xf(sell(.135,.19,.1,2,2,20,14),{t:[0,-.4,0]}),{c:K.gold,m:'metal'});
  for(const z of [1,-1])sw(xf(sell(.082,.125,.05,2,2,18,12),{t:[0,-.4,.085*z]}),{c:K.gem,m:'gem',ol:.7});
  // 劍身：菱形稜線＋刃面
  const T=GR.w||2,w=[0,.15,.185,.25,.235][T],L0=-.45,L1=DG?[0,-.95,-1.15,-1.25,-1.3][T]:[0,-1.55,-2.25,-2.4,-2.4][T],TP=DG?[0,-1.25,-1.55,-1.7,-1.8][T]:[0,-1.9,-2.62,-2.85,-2.9][T],d=.05,p=[],ix=[];
  const sec=(y,k)=>{const o=p.length;[[-w*k,0],[-w*.42*k,d*k],[0,d*.55*k],[w*.42*k,d*k],[w*k,0],[w*.42*k,-d*k],[0,-d*.55*k],[-w*.42*k,-d*k]].forEach(a=>p.push(V(a[0],y,a[1])));return o};
  const S=[sec(L0,1.06),sec(DG?-.75:-1.4,1),sec(L1,.96)],tip=p.push(V(0,TP,0))-1;
  for(let r=0;r<2;r++)for(let c=0;c<8;c++){const a=S[r]+c,b=S[r]+(c+1)%8,e=S[r+1]+c,f=S[r+1]+(c+1)%8;ix.push(a,e,b,b,e,f)}
  for(let c=0;c<8;c++)ix.push(S[2]+c,tip,S[2]+(c+1)%8);
  const BU=p.map(q=>[q.x/w,(q.y-L0)/(TP-L0)]);
  sw(fix({p,i:ix}),{c:K.blade,m:'blade',flat:true,uv:(q,k,g)=>BU[k]});if(!DG)swordDeco(sw,T,w);else if(T>2)for(let i=0;i<3;i++)sw(xf(bx2(.05,.16,.02),{t:[0,-.65-i*.26,.058],r:[0,0,.785]}),{c:T===3?'#8dffa0':'#ffb35a',m:'glow',flat:true,ol:0});
}

}
//@@WEAPON
RC=null;/* ===== 臉部貼圖：睜眼、眨眼、吶喊、皺眉 ===== */
function faceTex(kind){if(C.sty)return faceTexS(kind,C,K,ST);
  const S=1024,F0=C.face||{},ir=F0.iris||['#16357c','#2a62b8','#5b9be4','#a8d8fb','#152b63','#0e2152'],SQ=F0.sq||.74,cv=document.createElement('canvas');cv.width=cv.height=S*(C.res||1);const g=cv.getContext('2d');g.scale(C.res||1,C.res||1);const X=x=>(x+1)*512,Yc=y=>(6.3-y)*512,U=512;
  g.fillStyle=K.skin;g.fillRect(0,0,S,S);g.lineCap='round';g.lineJoin='round';
  const P=(pts,close)=>{g.beginPath();g.moveTo(X(pts[0][0]),Yc(pts[0][1]));for(let i=1;i<pts.length;i++){const q=pts[i];q.length===2?g.lineTo(X(q[0]),Yc(q[1])):g.bezierCurveTo(X(q[0]),Yc(q[1]),X(q[2]),Yc(q[3]),X(q[4]),Yc(q[5]))}if(close)g.closePath()};
  for(const s of [-1,1]){ // 腮紅
    const r=g.createRadialGradient(X(.55*s),Yc(4.77),4,X(.55*s),Yc(4.77),92);r.addColorStop(0,'rgba(244,130,120,'+(F0.blush||.16)+')');r.addColorStop(1,'rgba(244,140,115,0)');g.fillStyle=r;g.fillRect(X(.55*s)-100,Yc(4.77)-100,200,200)}
  for(const s of [-1,1]){const cx=.375,q=a=>a.map((v,i)=>i%2?v:v*s),EY=(x,y)=>5.03+(y-5.03)*SQ+(x-.375)*(F0.slant??.10),bz=(pts,c)=>P(pts.map(a=>a.map((v,i)=>i%2?(kind==='hurt'?v:EY(a[i-1],v)):v*s)),c),brow=(pts,c)=>P(pts.map(q),c);
    const lash='#3a221c';
    if(kind==='blink'||kind==='hurt'){
      g.strokeStyle=lash;g.lineWidth=kind==='hurt'?20:18;
      if(kind==='blink'){bz([[.19,4.98],[.27,4.88,.47,4.88,.57,5.0]]);g.stroke();g.lineWidth=9;bz([[.55,4.99],[.61,4.97]]);g.stroke()}
      else{bz([[.56,5.14],[.24,5.0],[.54,4.88]]);g.stroke()}
    }else{
      const sh=kind==='shout'?.03:0;
      g.save();bz([[.185,5.06],[.19,5.24,.3,5.33-sh,.4,5.325-sh],[.52,5.32,.585,5.2,.575,5.05],[.565,4.87,.48,4.775,.375,4.775],[.265,4.775,.19,4.9,.185,5.06]],true);
      g.fillStyle='#fffdf8';g.fill();g.clip();
      // 虹膜
      const ix=X(.362*s),iy=Yc(5.045),rx=.128*U,ry=.182*U;const gr=g.createLinearGradient(0,iy-ry,0,iy+ry);gr.addColorStop(0,ir[0]);gr.addColorStop(.42,ir[1]);gr.addColorStop(.75,ir[2]);gr.addColorStop(1,ir[3]);
      g.fillStyle=gr;g.beginPath();g.ellipse(ix,iy,rx,ry,0,0,7);g.fill();g.lineWidth=9;g.strokeStyle=ir[4];g.stroke();
      g.fillStyle=ir[5];g.beginPath();g.ellipse(ix,iy-4,rx*.42,ry*.46,0,0,7);g.fill();
      g.fillStyle='rgba(255,255,255,.42)';g.beginPath();g.ellipse(ix,iy+ry*.64,rx*.6,ry*.2,0,0,7);g.fill();
      g.fillStyle='rgba(60,40,70,.28)';g.fillRect(ix-140,Yc(5.29),280,.1*U); // 上眼瞼陰影
      g.restore();
      g.fillStyle='#fff';g.beginPath();g.ellipse(X(.362*s-.048),Yc(5.125),20,25,.2,0,7);g.fill();g.beginPath();g.ellipse(X(.362*s+.055),Yc(4.955),9,11,0,0,7);g.fill();
      // 睫毛
      g.fillStyle=lash;bz([[.165,5.08],[.175,5.27,.3,5.375-sh,.41,5.37-sh],[.53,5.365,.62,5.25,.665,5.17],[.625,5.18,.6,5.18,.585,5.17],[.565,5.27,.5,5.31-sh,.4,5.308-sh],[.3,5.305-sh,.215,5.22,.2,5.07],[.19,5.05,.17,5.05,.165,5.08]],true);g.fill();
      g.strokeStyle=lash;g.lineWidth=8;bz([[.57,5.0],[.555,4.87,.5,4.785,.42,4.768]]);g.stroke();g.lineWidth=5;g.strokeStyle='rgba(90,50,40,.7)';bz([[.4,4.766],[.34,4.764,.3,4.775,.275,4.795]]);g.stroke();
      g.strokeStyle='rgba(170,100,75,.65)';g.lineWidth=5;bz([[.24,5.37],[.33,5.435-sh,.47,5.43-sh,.55,5.355]]);g.stroke();
    }
    // 眉毛
    g.fillStyle=F0.brow||'#a8692c';const bk=F0.soft?{open:[5.44,5.45],smile:[5.45,5.44],blink:[5.43,5.42],shout:[5.40,5.48],hurt:[5.5,5.38]}[kind]:{open:[5.325,5.475],smile:[5.35,5.47],blink:[5.325,5.46],shout:[5.27,5.49],hurt:[5.5,5.38]}[kind];
    brow([[.135,bk[0]-.025],[.28,bk[0]+.055,.44,bk[1]+.0,.64,bk[1]-.045],[.46,bk[1]+.065,.28,bk[0]+.135,.125,bk[0]+.045]],true);g.fill()}
  if(F0.girl&&kind!=='blink'&&kind!=='hurt')for(const s of[-1,1]){g.strokeStyle='#3a221c';g.lineWidth=11;P([[.6*s,5.2],[.66*s,5.23,.7*s,5.27,.715*s,5.32]]);g.stroke();g.lineWidth=9;P([[.6*s,5.13],[.66*s,5.14,.7*s,5.16,.73*s,5.2]]);g.stroke()}
  if(F0.old){g.strokeStyle='rgba(150,90,65,.45)';g.lineWidth=6;for(const s of[-1,1]){P([[.6*s,4.95],[.66*s,4.93,.7*s,4.9,.72*s,4.87]]);g.stroke();P([[.24*s,4.7],[.28*s,4.62,.3*s,4.56,.29*s,4.5]]);g.stroke()}P([[-.25,5.66],[-.1,5.69,.1,5.69,.25,5.66]]);g.stroke()}
  // 鼻子
  g.strokeStyle='rgba(196,116,86,.75)';g.lineWidth=7;P([[-.02,4.845],[.004,4.832,.022,4.838,.03,4.853]]);g.stroke();g.lineWidth=5;g.strokeStyle='rgba(196,116,86,.45)';P([[.035,5.0],[.05,4.95,.05,4.91,.04,4.885]]);g.stroke();
  // 嘴
  g.strokeStyle='#5e2c22';g.lineWidth=9;
  if(kind==='hurt'){P([[-.12,4.6],[-.06,4.68,-.02,4.58,.03,4.64],[.07,4.68,.1,4.6,.13,4.61]]);g.stroke()}
  else if(kind==='open'||kind==='blink'){P([[-.125,4.632],[-.06,4.6,.05,4.598,.15,4.652]]);g.stroke();g.lineWidth=6;P([[.15,4.668],[.162,4.652,.166,4.645,.166,4.632]]);g.stroke();g.strokeStyle='rgba(150,80,60,.5)';P([[-.04,4.535],[-.01,4.527,.02,4.527,.045,4.535]]);g.stroke()}
  else{const w=kind==='shout'?.2:.155,b=kind==='shout'?4.46:4.54,t=kind==='shout'?4.73:4.715;const lip=()=>
    P([[-w,t],[-w*.4,t-.018,w*.4,t-.018,w,t],[w*.95,b+.05,w*.5,b,0,b],[-w*.5,b,-w*.95,b+.05,-w,t]],true);lip();g.fillStyle='#8e3230';g.fill();g.save();g.clip();
    g.fillStyle='#f08f86';g.beginPath();g.ellipse(X(0),Yc(b),.14*U,.085*U,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(X(-.17),Yc(t+.02),.34*U,.06*U);g.restore();lip();g.strokeStyle='#5e2c22';g.lineWidth=9;g.stroke();
    g.lineWidth=7;P([[-w-.025,t+.012],[-w+.01,t-.004]]);g.stroke();P([[w+.025,t+.012],[w-.01,t-.004]]);g.stroke()}
  const t=new THREE.CanvasTexture(cv);t.anisotropy=8;return t}
const FACES={},FACE=k=>FACES[k]||(FACES[k]=faceTex(k));

