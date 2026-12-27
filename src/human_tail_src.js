/* ===== 組成 ===== */
const uni=mkUni({face:{value:FACE('open')},ow:{value:C.ow||.026},det:{value:C.det??1}});
const geoH=toGeo();
BD.forEach(b=>{const n=b[0],k=/^(head|ahoge)/.test(n)?'head':/^(pd|ua|la|ha)/.test(n)?'arm':/^(th|sh|ft)/.test(n)?'leg':n==='sword'||n==='str'?'sword':'body';if(n!=='root'){const p=MAP[k](V(b[2],b[3],b[4]));b[2]=p.x;b[3]=p.y;b[4]=p.z}});
const {B,hero,ms}=rig(BD,geoH,uni);hero.scale.setScalar(C.scale||1);
//@@POSE
/* ===== 手臂 IK：手腕去指定位置，武器對準指定方向 ===== */
const IK={R:{w:0,t:V(-1,3.6,.6),p:V(-.7,-.6,-.6)},L:{w:0,t:V(1,3.6,.6),p:V(.7,-.6,-.6)},aw:0,aim:V(0,1,0),draw:0};
const Qa=new THREE.Quaternion(),Qb=new THREE.Quaternion(),Qc=new THREE.Quaternion(),Qd=new THREE.Quaternion(),va=V(0,0,0),vb=V(0,0,0),vc=V(0,0,0),m1=new THREE.Matrix4(),m2=new THREE.Matrix4();
const basis=(m,a,f)=>{const A=a.clone().normalize(),U=f.clone().negate();U.addScaledVector(A,-U.dot(A)).normalize();return m.makeBasis(A,U.clone().cross(A),U)};
function limb(P,k){
  for(const s of['R','L']){const e=IK[s],g=P[s];e.w=lerp(e.w,g?1:0,k);if(g){vb.set(g[0],g[1],g[2]);if(e.w<.06)e.t.copy(vb);else e.t.lerp(vb,k)}
    const po=P['p'+s]||(s==='R'?[-.7,-.6,-.6]:[.7,-.6,-.6]);e.p.lerp(va.set(po[0],po[1],po[2]),k)}
  IK.aw=lerp(IK.aw,P.aim?1:0,k);if(P.aim){va.set(...P.aim).normalize();if(IK.aw<.06)IK.aim.copy(va);else IK.aim.lerp(va,k).normalize()}IK.draw=P.draw?lerp(IK.draw,1,k):lerp(IK.draw,0,Math.min(1,k*2.5));
  if(IK.R.w<.01&&IK.L.w<.01&&IK.aw<.01&&IK.draw<.01)return;
  hero.updateMatrixWorld(true);const inv=m1.copy(hero.matrixWorld).invert().clone();
  const hq=(b,q)=>{q.identity();let c=b;while(c&&c!==hero){q.premultiply(c.quaternion);c=c.parent}return q};
  for(const s of['R','L']){const e=IK[s];if(e.w<.01)continue;const ua=B['ua'+s],la=B['la'+s],ha=B['ha'+s],l1=la.position.length(),l2=ha.position.length();
    const S=va.setFromMatrixPosition(ua.matrixWorld).applyMatrix4(inv).clone(),d=e.t.clone().sub(S);let L=clamp(d.length(),Math.abs(l1-l2)+.02,l1+l2-.015);d.normalize();
    const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=e.p.clone();p.addScaledVector(d,-p.dot(d)).normalize();const E=S.clone().addScaledVector(d,x).addScaledVector(p,h),T=S.clone().addScaledVector(d,L);
    const pq=hq(ua.parent,Qa).clone(),bd=la.position.clone().normalize().applyQuaternion(pq),t=E.sub(S),u=t.clone().normalize();
    const uq=Qb.setFromUnitVectors(bd,u).multiply(pq).clone(),loc=pq.clone().invert().multiply(uq);ua.quaternion.slerp(loc,e.w);
    const uw=pq.multiply(ua.quaternion),fd=ha.position.clone().normalize().applyQuaternion(uw),ft=T.sub(S.add(t)).normalize();const fq=Qc.setFromUnitVectors(fd,ft).multiply(uw).clone();la.quaternion.slerp(uw.clone().invert().multiply(fq),e.w)}
  if(IK.aw>.01&&C.wep){const lq=hq(B.laR,Qa).clone(),f=B.haR.position.clone().normalize().applyQuaternion(lq),bf=va.set(-.32,-.947,0).clone();
    const T=basis(m1,IK.aim,f).clone(),G=basis(m2,GA,bf).clone();const Q=new THREE.Quaternion().setFromRotationMatrix(T).multiply(new THREE.Quaternion().setFromRotationMatrix(G).invert());B.haR.quaternion.slerp(lq.invert().multiply(Q),IK.aw)}
  if(B.str){const k=IK.draw;hero.updateMatrixWorld(true);if(k>.02){va.setFromMatrixPosition(B.haL.matrixWorld);vb.set(0,-.18,.1);va.copy(B.haL.localToWorld(vb));B.sword.worldToLocal(va);B.str.position.copy(B.str.home).lerp(va,k)}else B.str.position.copy(B.str.home);B.str.scale.setScalar(k>.25?1:.001)}
}
/* ===== 各職業動作 ===== */
const add2=(n,o)=>{const f=ANIM[n].f;ANIM[n]={...ANIM[n],f:t=>({...f(t),...(typeof o==='function'?o(t):o)})}};
ANIM.dead={f:()=>({chest:[-.05,.15,0],head:[.1,.5,.1],uaL:[-.1,0,.9],uaR:[-.05,0,-1.15],laL:[-.3,0,0],laR:[-.2,0,0],haR:[.4,0,0],thL:[-.12,0,.2],shL:[.35,0,0],thR:[-.05,0,-.14],shR:[.1,0,0]}),face:()=>'blink'};
const mixT=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],k=ss(0,1,clamp((t-a[0])/(b[0]-a[0]),0,1)),o={};for(const n in a[1])o[n]=a[1][n].map((v,j)=>lerp(v,(b[1][n]||a[1][n])[j],k));return o};
if(C.wep==='staff'){
  add2('idle',t=>({R:[-1.12,3.85+.02*S(t*2.1),.8],aim:[-.1,1,.06],hips:[0,-.04,.015],uaL:[-.12,0,.16],laL:[-.5,0,0]}));
  add2('walk',t=>({R:[-1.1,3.9+.05*S(t*12.8),.8],aim:[-.1,1,.2+.1*S(t*6.4)]}));
  add2('run',t=>({R:[-1.05,4.05+.06*S(t*21),.6],aim:[-.15,.85,-.45],uaL:[S(t*10.5)*.8,0,.3]}));
  ANIM.attack={len:1,face:t=>t>.1&&t<.75?'shout':'open',f:t=>({...kf([[0,{}],[.2,{chest:[-.12,-.35,0],hips:[0,-.15,0],head:[.02,.3,0],thR:[.2,0,-.06],shR:[.2,0,0],thL:[-.2,0,.08],shL:[.2,0,0]}],[.42,{chest:[.14,.35,0],hips:[.04,.15,0],head:[-.12,-.3,0],thR:[.45,0,-.08],shR:[.25,0,0],thL:[-.5,0,.08],shL:[.5,0,0]}],[.7,{chest:[.14,.35,0],hips:[.04,.15,0],head:[-.12,-.3,0],thR:[.45,0,-.08],shR:[.25,0,0],thL:[-.5,0,.08],shL:[.5,0,0]}],[1,{}]],t),
    ...mixT([[0,{R:[-1.12,3.85,.8],aim:[-.1,1,.06],L:[.9,3.9,.5]}],[.2,{R:[-1.2,5.0,.1],aim:[-.2,.95,-.45],L:[.8,4.4,.9]}],[.42,{R:[-1.0,4.35,1.15],aim:[.16,.62,.78],L:[1.0,4.5,.95]}],[.7,{R:[-1.0,4.35,1.15],aim:[.16,.62,.78],L:[1.05,4.55,.9]}],[1,{R:[-1.12,3.85,.8],aim:[-.1,1,.06],L:[.9,3.9,.5]}]],t)})};
  add2('win',t=>({R:[-1.45,5.3+.1*Math.abs(S(t*4.2)),.3],aim:[-.22,1,.05],L:[1.0,5.4,.35]}));ANIM.win.face=()=>'smile';
}
let side=0;
if(C.wep==='dagger'){
  add2('idle',t=>{const b=S(t*2.1);return{chest:[.14+b*.02,-.12,0],hips:[.04,-.1,0],head:[-.12,.12+S(t*.7)*.06,0],uaR:[-.45+b*.03,0,-.3],laR:[-.75,0,0],haR:[.35,0,0],uaL:[-.55+b*.03,0,.3],laL:[-.8,0,0],haL:[.35,0,0],thL:[-.4,.1,.1],shL:[.5,0,0],thR:[.12,-.1,-.12],shR:[.4,0,0]}});
  add2('run',t=>{const p=t*10.5;return{chest:[.42,0,0],head:[-.42,0,0],uaR:[.95+.08*S(p*2),0,-.42],laR:[-.12,0,0],haR:[.4,0,0],uaL:[.95-.08*S(p*2),0,.42],laL:[-.12,0,0],haL:[.4,0,0]}});
  ANIM.attack={len:1,face:t=>t>.12&&t<.7?'shout':'open',f:t=>kf([[0,{}],[.18,{chest:[-.05,.55,0],hips:[0,.25,0],head:[0,-.5,0],uaR:[-1.5,0,-.95],laR:[-.7,0,0],haR:[.3,0,0],uaL:[-.6,0,.5],laL:[-1.0,0,0],thL:[-.5,0,.08],shL:[.5,0,0],thR:[.35,0,-.08],shR:[.25,0,0]}],[.36,{chest:[.3,-.5,0],hips:[.05,-.25,0],head:[-.2,.45,0],uaR:[-1.15,.4,.45],laR:[-.1,0,0],haR:[.6,0,0],uaL:[-1.5,0,.95],laL:[-.7,0,0],haL:[.3,0,0],thL:[-.8,0,.08],shL:[.7,0,0],thR:[.6,0,-.08],shR:[.3,0,0]}],[.56,{chest:[.32,.45,0],hips:[.05,.2,0],head:[-.2,-.4,0],uaL:[-1.15,-.4,-.45],laL:[-.1,0,0],haL:[.6,0,0],uaR:[.3,0,-.5],laR:[-.4,0,0],thL:[-.85,0,.08],shL:[.75,0,0],thR:[.65,0,-.08],shR:[.3,0,0]}],[1,{}]],t)};
}
if(C.wep==='fist'){
  const G={R:[-.42,3.95,1.0],L:[.5,4.15,1.35],pR:[-.8,-.8,-.2],pL:[.8,-.8,-.2]};
  add2('idle',t=>{const b=S(t*3.4);return{chest:[.1+b*.02,-.32,0],hips:[.02,-.24,0],head:[-.08,.32,0],thL:[-.42,.1,.12],shL:[.5,0,0],thR:[.2,-.15,-.14],shR:[.42,0,0],R:[-.42,3.95+b*.04,1.0],L:[.5,4.15+b*.04,1.35],pR:G.pR,pL:G.pL,bob:.03*Math.abs(b)}});
  add2('run',t=>{const p=t*10.5,s=S(p);return{R:[-.75,3.4+.25*s,.55+.55*s],L:[.75,3.4-.25*s,.55-.55*s],pR:[-.9,-.4,-.6],pL:[.9,-.4,-.6]}});
  ANIM.attack={len:1,face:t=>t>.12&&t<.75?'shout':'open',f:t=>{const k=side?1:-1,m=kf([[0,{chest:[.1,-.32,0],hips:[.02,-.24,0],head:[-.08,.32,0],thL:[-.42,0,.1],shL:[.5,0,0],thR:[.2,0,-.12],shR:[.4,0,0]}],[.2,{chest:[.02,.5*k*-1,0],hips:[0,-.25*k,0],head:[-.05,.4*k,0],thL:[-.5,0,.1],shL:[.6,0,0],thR:[.3,0,-.1],shR:[.4,0,0]}],[.36,{chest:[.3,.62*k,0],hips:[.06,.35*k,0],head:[-.25,-.55*k,0],thL:[-.85,0,.1],shL:[.75,0,0],thR:[.75,0,-.08],shR:[.25,0,0]}],[.58,{chest:[.28,.6*k,0],hips:[.06,.33*k,0],head:[-.24,-.52*k,0],thL:[-.85,0,.1],shL:[.75,0,0],thR:[.75,0,-.08],shR:[.25,0,0]}],[1,{chest:[.1,-.32,0],hips:[.02,-.24,0],head:[-.08,.32,0],thL:[-.42,0,.1],shL:[.5,0,0],thR:[.2,0,-.12],shR:[.4,0,0]}]],t),
    h=t<.2?ss(0,.2,t)*-.55:t<.36?lerp(-.55,1.25,ss(.2,.36,t)):t<.58?1.25:1.25*(1-ss(.58,1,t)),on=k<0?'R':'L',x=on==='R'?-1:1;m.R=G.R.slice();m.L=G.L.slice();m.pR=G.pR;m.pL=G.pL;m[on]=[x*lerp(.5,.12,Math.max(0,h)/1.25),4.0+.15*Math.max(0,h),1.1+h];return m}};
  add2('win',t=>({R:[-.85,5.9+.15*Math.abs(S(t*4.2)),.3],L:[.95,3.4,.2],pL:[1,.1,-.6]}));ANIM.win.face=()=>'smile';
}
if(C.wep==='bow'){
  add2('idle',t=>({R:[-1.12,3.72+.02*S(t*2.1),.72],aim:[-.14,1,.12]}));
  add2('walk',t=>({R:[-1.1,3.75,.7+.1*S(t*6.4)],aim:[-.1,1,.3]}));
  add2('run',t=>({R:[-1.1,4.0+.05*S(t*21),.45+.2*S(t*10.5)],aim:[-.1,.75,.65]}));
  const dr={chest:[0,.78,0],hips:[0,.38,0],head:[0,-1.08,0],thR:[-.25,0,-.12],thL:[.28,0,.12],shL:[.15,0,0],shR:[.12,0,0]};
  ANIM.attack={len:1,face:()=>'open',f:t=>({...kf([[0,dr],[.62,dr],[1,{}]],t),draw:t<.3?1:0,pL:[.8,.25,-.9],...mixT([[0,{R:[-.3,4.78,2.0],aim:[0,1,.02],L:[.12,4.86,.42]}],[.28,{R:[-.3,4.78,2.0],aim:[0,1,.02],L:[.16,4.88,.34]}],[.36,{R:[-.3,4.8,2.0],aim:[0,1,.15],L:[.5,4.95,-.1]}],[.66,{R:[-.35,4.72,1.9],aim:[0,1,.2],L:[.6,4.9,-.1]}],[1,{R:[-1.12,3.72,.72],aim:[-.14,1,.12],L:[.95,3.6,.4]}]],t)})};
  add2('win',t=>({R:[-1.35,5.35+.1*Math.abs(S(t*4.2)),.3],aim:[-.2,1,.05]}));
}
if(is.heal){add2('idle',t=>({R:[-.2,3.72+.02*S(t*2.1),.92],L:[.2,3.76+.02*S(t*2.1),.95],head:[-.02,S(t*.7)*.12,S(t*.5)*.04]}));ANIM.idle.face=t=>S(t*.5)>.2?'smile':'open'}
if(is.shop){add2('idle',t=>{const w=ss(.55,.75,S(t*.6));return{L:[1.05,3.5,.25],pL:[1,.1,-.5],R:w>.02?[lerp(-1.05,-1.3,w)+.12*S(t*9)*w,lerp(3.5,5.3,w),lerp(.25,.5,w)]:[-1.05,3.5,.25],pR:[-1,-.1,-.5],head:[-.02,S(t*.7)*.1,w*.08]}});ANIM.idle.face=t=>S(t*.6)>.6?'smile':'open'}
if(C.smith)add2('idle',t=>{const c=(t%3.2)/3.2,u=c<.55?Math.abs(S(c/.55*PI*3)):0;return{uaR:[-.5-1.0*u,0,-.35-.25*u],laR:[-.6-.35*u,0,0],haR:[.45-.2*u,0,0],uaL:[-.45,0,.16],laL:[-.8,0,0],chest:[.14-.1*u,.12*u,0],head:[.1,0,0]}});
if(C.guard)add2('idle',t=>({head:[-.02,S(t*.5)*.28,0]}));
if(C.kid)add2('idle',t=>({chest:[.02,S(t*1.6)*.14,0],head:[-.06,S(t*1.6+.6)*.12,S(t*.8)*.1],bob:Math.max(0,S(t*3.2))*.05}));
/* 坐下休息：腿往前彎、手放膝上 */
ANIM.sit={f:t=>{const b=S(t*1.7);return{seat:1,chest:[.12+b*.02,0,0],hips:[-.06,0,0],head:[.04-b*.015,S(t*.5)*.1,0],thL:[-1.3,.22,.12],thR:[-1.3,-.22,-.12],shL:[2.82,0,0],shR:[2.82,0,0],ftL:[.75,0,0],ftR:[.75,0,0],uaL:[-.42,0,.2],laL:[-.75,0,-.25],uaR:[-.42,0,-.3],laR:[-.55,0,.1],haR:[-.55,0,0],...(C.wep==='fist'?{haR:[0,0,0]}:C.wep==='staff'?{R:[-1.25,2.35,1.05],aim:[-.12,1,.05]}:C.wep==='bow'?{R:[-1.25,2.15,1.0],aim:[-.1,1,.25]}:{})}},face:t=>S(t*.5)>.1?'blink':'smile'};
/* ===== 角色介面（展示頁與遊戲共用） ===== */
let anim='idle',at=0,blink=2,hurtT=0,hist=[];const b0=V(0,0,0),b1=V(0,0,0),TX=V(1,0,0),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),TN=12,trail=C.wep==='sword'||C.wep==='dagger'?mkTrail(TN):null,TL=C.wep==='dagger'?1.65:2.75;
const SPIN={chest:[.12,.2,0],hips:[.08,.1,0],head:[-.05,0,0],uaR:[-.35,0,-1.35],laR:[-.1,0,0],haR:[.55,0,0],uaL:[-.2,0,1.1],laL:[-.3,0,0],thL:[-.45,0,.12],shL:[.6,0,0],thR:[.1,0,-.12],shR:[.35,0,0]};
return{hero,B,uni,trail,faces(up){const L=['smile','shout','hurt','blink'],f=()=>{const n=L.pop();if(n){up(FACE(n));setTimeout(f,40)}};f()},xray(){const m=mkMat(uni,false,true);m.fragmentShader='void main(){if(mod(floor(gl_FragCoord.x*.5)+floor(gl_FragCoord.y*.5),2.)<1.)discard;gl_FragColor=vec4(.30,.48,.86,1.);}';m.depthFunc=THREE.GreaterDepth;m.depthWrite=false;const q=new THREE.SkinnedMesh(geoH,m);q.frustumCulled=false;q.bind(ms[0].skeleton,new THREE.Matrix4());ms.forEach(e=>e.renderOrder=5);q.renderOrder=4;hero.add(q)},tris:geoH.tris,human:true,h:7.4,get anim(){return anim},get at(){return at},set at(v){at=v},ends:{attack:1,hurt:.75},
  hit(){hurtT=.3},swing(){anim='attack';side^=1;at=C.wep==='bow'?.12:C.wep==='fist'?.14:.2;hist=[]},
  tip(v){return B.sword.localToWorld(v.copy(GA).multiplyScalar(2.62*1.08))},
  raw(n,t){anim=n;at=t;for(let i=0;i<60;i++)pose(ANIM[n].f(at),.5);uni.face.value=FACE(ANIM[n].face?ANIM[n].face(at):'open')},
  update(dt,want='idle',rate=1,tilt=0,speed=1.9){
    if(tilt&&hero.parent){q0.copy(hero.parent.quaternion);hero.quaternion.copy(q0).invert().multiply(q1.setFromAxisAngle(TX,-tilt)).multiply(q0)}
    if(want==='dead'){hero.quaternion.identity();if(anim!=='dead'){anim='dead';at=0;hist=[]}}
    else if(want==='spin')anim='spin';else if(anim==='attack'){if(at>(want==='run'?.62:.98)){anim=want;at=0}}else if(anim!==want){anim=want;at=0}
    at+=dt*(anim==='attack'?speed:anim==='run'?rate:1);hurtT-=dt;const N=ANIM[anim],P=anim==='spin'?{...SPIN}:N.f(at);
    if(hurtT>0&&anim==='idle')Object.assign(P,HIT[1][1]);if(tilt&&want!=='dead'){const h=(P.head||[0,0,0]).slice();h[0]-=.2;P.head=h}
    pose(P,dt>.5?1:1-Math.exp(-dt*(anim==='attack'||hurtT>0?40:16)));
    blink-=dt;if(blink<-.13)blink=1.6+Math.random()*3;let f=anim==='spin'?'shout':N.face?N.face(at):'open';if(hurtT>0||anim==='hurt')f='hurt';if(f==='open'&&blink<0)f='blink';uni.face.value=FACE(f);uni.flash.value=anim==='hurt'?Math.max(0,1-at*6):Math.max(0,hurtT)*2.4;
    if(trail){if((anim==='attack'&&at>.27&&at<.52)||anim==='spin'){b0.copy(GA).multiplyScalar(TL);b1.copy(GA).multiplyScalar(TL*.38);B.sword.localToWorld(b0);B.sword.localToWorld(b1);hist.unshift([b0.clone(),b1.clone()]);if(hist.length>TN)hist.pop()}else if(hist.length)hist.pop();trail.draw(hist)}}};
