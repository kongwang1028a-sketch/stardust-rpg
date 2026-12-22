/* ===== 動作：每個骨頭 [x,y,z] 旋轉；up = 離地高度 ===== */
const S=Math.sin,Co=Math.cos;
const base={uaL:[0,0,.06],uaR:[0,0,-.06],laL:[-.22,0,0],laR:[-.28,0,0]};
function kf(K,t){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],k=ss(0,1,clamp((t-a[0])/(b[0]-a[0]),0,1)),o={};for(const n of new Set([...Object.keys(a[1]),...Object.keys(b[1])])){const p=a[1][n],q=b[1][n];if(typeof (p??q)==='number')o[n]=lerp(p||0,q||0,k);else{const P=p||base[n]||[0,0,0],Q=q||base[n]||[0,0,0];o[n]=P.map((v,j)=>lerp(v,Q[j],k))}}return o}
const ATK=[[0,{}],
 [.2,{chest:[-.1,-.6,.0],hips:[0,-.25,0],head:[.05,.6,0],uaR:[-2.75,.0,-.35],laR:[-.75,0,0],haR:[.15,0,0],uaL:[-.7,0,.35],laL:[-.7,0,0],thR:[.35,0,-.08],shR:[.25,0,0],thL:[-.45,0,.08],shL:[.35,0,0]}],
 [.3,{chest:[-.12,-.66,0],hips:[0,-.28,0],head:[.05,.62,0],uaR:[-2.85,0,-.35],laR:[-.8,0,0],haR:[.1,0,0],uaL:[-.75,0,.35],laL:[-.7,0,0],thR:[.38,0,-.08],shR:[.28,0,0],thL:[-.5,0,.08],shL:[.4,0,0]}],
 [.42,{chest:[.3,.55,0],hips:[.05,.25,0],head:[-.2,-.5,0],uaR:[-1.05,.35,.35],laR:[-.15,0,0],haR:[.75,0,0],uaL:[.6,0,.5],laL:[-.4,0,0],thR:[.75,0,-.08],shR:[.35,0,0],thL:[-.85,0,.08],shL:[.75,0,0],ftR:[-.4,0,0]}],
 [.62,{chest:[.36,.66,0],hips:[.05,.3,0],head:[-.24,-.55,0],uaR:[-.62,.4,.5],laR:[-.15,0,0],haR:[.8,0,0],uaL:[.7,0,.55],laL:[-.4,0,0],thR:[.78,0,-.08],shR:[.35,0,0],thL:[-.88,0,.08],shL:[.8,0,0],ftR:[-.4,0,0]}],
 [1.0,{}]];
const HIT=[[0,{}],[.12,{chest:[-.38,.12,0],hips:[-.12,0,0],head:[-.12,0,.08],uaL:[-.55,0,.85],uaR:[-.45,0,-.8],laL:[-.6,0,0],laR:[-.5,0,0],thL:[-.45,0,.05],shL:[.5,0,0],thR:[.12,0,-.05],shR:[.25,0,0]}],[.35,{chest:[-.3,.1,0],hips:[-.1,0,0],head:[.05,0,.05],uaL:[-.45,0,.7],uaR:[-.4,0,-.65],laL:[-.55,0,0],laR:[-.45,0,0],thL:[-.38,0,.05],shL:[.42,0,0],thR:[.1,0,-.05],shR:[.2,0,0]}],[.75,{}]];
const cyc=(p,a)=>S(p)*a;
const ANIM={
 idle:{f:t=>{const b=S(t*2.1);return{chest:[.02+b*.018,0,0],head:[-.02-b*.012,S(t*.7)*.06,0],uaL:[b*.02,0,.07+b*.018],uaR:[b*.02,0,-.07-b*.018],laL:[-.24,0,0],laR:[-.3,0,0],haR:[.32,0,0],hips:[0,-.06,.02],thL:[-.13,.12,.085],shL:[.12,0,0],ftL:[.01,0,-.1],thR:[.03,-.05,-.06],shR:[.03,0,0],ftR:[-.06,0,.04],ahoge:[0,0,b*.05]}}},
 walk:{f:t=>{const p=t*6.4,s=S(p),k=a=>Math.max(0,S(a));return{hips:[.03,-s*.08,Co(p)*.025],chest:[.03,s*.14,0],head:[-.03,-s*.06,0],thL:[-s*.52-.05,0,0],thR:[s*.52-.05,0,0],shL:[.12+.75*k(p-2.6+PI)*.0+.8*Math.max(0,Co(p))*.85,0,0],shR:[.12+.8*Math.max(0,-Co(p))*.85,0,0],ftL:[-.1+.3*Math.max(0,-s)*.8,0,0],ftR:[-.1+.3*Math.max(0,s)*.8,0,0],uaL:[s*.55,0,.1],uaR:[-s*.38,0,-.1],laL:[-.35-.15*s,0,0],laR:[-.35,0,0],haR:[.12*s,0,0],ahoge:[0,0,S(p*2)*.08],pouch:[S(p*2)*.06,0,0],bob:Math.abs(Co(p))*.035}}},
 run:{f:t=>{const p=t*10.5,s=S(p),c=Co(p);return{hips:[.16,-s*.14,0],chest:[.16,s*.26,0],head:[-.24,-s*.1,0],thL:[-s*.95-.25,0,0],thR:[s*.95-.25,0,0],shL:[.35+1.25*Math.max(0,c),0,0],shR:[.35+1.25*Math.max(0,-c),0,0],ftL:[.25*Math.max(0,-s),0,0],ftR:[.25*Math.max(0,s),0,0],uaL:[s*1.0+.1,0,.16],uaR:[-s*.5+.55,0,-.35],laL:[-1.35,0,0],laR:[-.3,0,0],haR:[.75,0,0],ahoge:[-.25,0,S(p*2)*.12],pouch:[S(p*2)*.16,0,0],bob:.05+Math.abs(c)*.16}}},
 attack:{f:t=>kf(ATK,t),len:1.0,face:t=>t>.12&&t<.75?'shout':'open'},
 hurt:{f:t=>kf(HIT,t),len:.75,face:t=>t<.6?'hurt':'open'},
 win:{f:t=>{const b=Math.abs(S(t*4.2)),u=ss(0,.35,t);return{chest:[-.06*u,.12*u,0],head:[-.08*u,-.05,.06*S(t*4.2)*u],uaR:[-2.95*u,0,lerp(-.06,-.32,u)],laR:[-.12,0,0],haR:[.85*u,0,0],uaL:[.12*u,0,lerp(.07,.5,u)],laL:[-1.5*u,0,-1.1*u],thL:[-.12*(1-b),0,.05],thR:[-.12*(1-b),0,-.05],shL:[.24*(1-b),0,0],shR:[.24*(1-b),0,0],ftL:[-.12*(1-b),0,0],ftR:[-.12*(1-b),0,0],ahoge:[0,0,S(t*8.4)*.14],bob:b*.22*u}},face:()=>'smile'}
};
const AD=V(0,0,0),A1=V(0,0,0),cur={};for(const n in B)cur[n]=[0,0,0];let bob=0;
function pose(P,k){for(const n in B){const q=P[n]||base[n]||[0,0,0],c=cur[n];for(let j=0;j<3;j++)c[j]=lerp(c[j],q[j],k);if(n!=='root')B[n].rotation.set(c[0],c[1],c[2])}bob=lerp(bob,P.bob||0,k);
  for(const s of ['L','R']){const k=s==='L'?1:-1,u=B['ua'+s],p=B['pd'+s];AD.set(.32*k,-.947,0);A1.copy(AD).applyQuaternion(u.quaternion); // 肩甲跟著上臂：位移＋前後擺＋舉手時外翻
    const up=ss(-.55,.85,A1.y),fw=Math.atan2(A1.z,Math.max(.35,-A1.y));p.position.copy(u.position).addScaledVector(A1.sub(AD),.15);p.rotation.set(clamp(-fw*.62,-.75,.75)*(1-up*.6),0,k*(clamp((u.rotation.z*k-.06)*.6,-.3,.5)*(1-up)-up*.95))}
  B.root.position.y=0;hero.updateMatrixWorld(true);let lo=9;const v=V(0,0,0);for(const s of ['L','R'])for(const z of [-.33,.78]){v.set(0,-.42,z);B['ft'+s].localToWorld(v);lo=Math.min(lo,hero.worldToLocal(v).y)}B.root.position.y=-lo+bob}

/* ===== 舞台 ===== */
const wrap=$('stage'),ren=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});ren.setPixelRatio(Math.min(devicePixelRatio||1,2));wrap.appendChild(ren.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.5,120);scene.add(hero);
const flatM=c=>new THREE.MeshBasicMaterial({color:c});
{const top=new THREE.Mesh(new THREE.CylinderGeometry(3.1,3.1,.16,72),[flatM('#5f9a3f'),flatM('#8fc65a'),flatM('#5f9a3f')]);top.position.y=-.08;scene.add(top);
 const mid=new THREE.Mesh(new THREE.CylinderGeometry(3.02,2.55,.55,72),flatM('#a77a52'));mid.position.y=-.43;scene.add(mid);
 const ring=new THREE.Mesh(new THREE.RingGeometry(2.2,2.26,72),new THREE.MeshBasicMaterial({color:'#b5e07c',transparent:true,opacity:.8}));ring.rotation.x=-PI/2;ring.position.y=.004;scene.add(ring);
 let sd=5;const r=()=>(sd=sd*16807%2147483647)/2147483647;const blade=new THREE.ConeGeometry(.035,.2,4),gm=[flatM('#74b046'),flatM('#a9d96c')];
 for(let i=0;i<90;i++){const a=r()*6.28,d=1.5+r()*1.5,m=new THREE.Mesh(blade,gm[i%2]);m.position.set(Co(a)*d,.09,S(a)*d);m.rotation.z=(r()-.5)*.5;m.scale.y=.6+r()*.8;scene.add(m)}
 const pet=new THREE.SphereGeometry(.045,8,6);for(let i=0;i<9;i++){const a=r()*6.28,d=2.35+r()*.55,x=Co(a)*d,z=S(a)*d;for(let j=0;j<5;j++){const m=new THREE.Mesh(pet,flatM('#ffffff'));m.position.set(x+.06*Co(j*1.257),.12,z+.06*S(j*1.257));scene.add(m)}const m=new THREE.Mesh(pet,flatM('#f7c65a'));m.position.set(x,.14,z);scene.add(m)}}
const sc=document.createElement('canvas');sc.width=sc.height=128;{const g=sc.getContext('2d'),r=g.createRadialGradient(64,64,6,64,64,62);r.addColorStop(0,'rgba(30,50,20,.62)');r.addColorStop(.55,'rgba(30,50,20,.38)');r.addColorStop(1,'rgba(30,50,20,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}
const shT=new THREE.CanvasTexture(sc),shadow=(w)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.01;m.scale.set(w,w,1);scene.add(m);return m};
const shB=shadow(3),shL=shadow(1.3),shR=shadow(1.3);
/* 劍光 */
const TN=14,tp=new Float32Array(TN*6),ta=new Float32Array(TN*2),tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('a',new THREE.BufferAttribute(ta,1));{const ix=[];for(let i=0;i<TN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);tg.setIndex(ix)}
const trail=new THREE.Mesh(tg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;void main(){gl_FragColor=vec4(mix(vec3(.75,.92,1.),vec3(1.),smoothstep(.2,.7,v)),smoothstep(0.,.8,v)*.92);}'}));trail.frustumCulled=false;scene.add(trail);let hist=[];

/* ===== 操作 ===== */
let yaw=.42,pit=.1,dist=1,spin=true,vy=0,anim='idle',at=0,blink=2,drag=null,pinch=0,outline=true;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;if(still)spin=false;
const el=ren.domElement,pts=new Map();
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];setSpin(false);pinch=0});
el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const o=pts.get(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;return}const dx=e.clientX-o[0],dy=e.clientY-o[1];yaw-=dx*.0095;vy=-dx*.0095;pit=clamp(pit+dy*.006,-.12,1.25)});
const end=e=>{pts.delete(e.pointerId);pinch=0};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
const zoom=k=>dist=clamp(dist*k,.38,1.5);el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0011))},{passive:false});
function play(n){anim=n;at=0;hist=[];document.querySelectorAll('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===n))}
function setSpin(v){spin=v;$('spin').setAttribute('aria-pressed',v)}
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>play(b.dataset.a));
$('spin').onclick=()=>setSpin(!spin);$('near').onclick=()=>{dist=dist<.7?1:.45};
$('ref').onclick=()=>{const v=$('sheet').hidden;$('sheet').hidden=!v;$('ref').setAttribute('aria-pressed',v)};
addEventListener('keydown',e=>{const k='123456'.indexOf(e.key);if(k>=0)play(Object.keys(ANIM)[k]);if(e.key==='ArrowLeft'){setSpin(false);yaw-=PI/8}if(e.key==='ArrowRight'){setSpin(false);yaw+=PI/8}});
function size(){const w=wrap.clientWidth,h=wrap.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}new ResizeObserver(size).observe(wrap);size();
const tgt=V(0,3.3,0),b0=V(0,0,0),b1=V(0,0,0);
function step(dt,snap){
  uni.tm.value+=dt;at+=dt;const A=ANIM[anim];if(A.len&&at>A.len){at=0;play('idle')}
  const N=ANIM[anim];pose(N.f(at),snap?1:1-Math.exp(-dt*(anim==='attack'?38:16)));
  blink-=dt;if(blink<-.13)blink=1.6+Math.random()*3;let fc=N.face?N.face(at):'open';if(fc==='open'&&blink<0)fc='blink';uni.face.value=FACE[fc];uni.flash.value=anim==='hurt'?Math.max(0,1-at*6):0;
  if(spin)yaw+=dt*.45;else if(!pts.size){yaw+=vy;vy*=.9}
  const fit=Math.max(1,.92/cam.aspect),R=24*dist*fit,ty=lerp(5.55,3.5,clamp((dist-.38)/.55,0,1));tgt.y=lerp(tgt.y,ty,snap?1:.12);
  cam.position.set(S(yaw)*Co(pit)*R,tgt.y+S(pit)*R,Co(yaw)*Co(pit)*R);cam.lookAt(tgt);hero.updateMatrixWorld(true);
  B.hips.getWorldPosition(b0);shB.position.x=b0.x;shB.position.z=b0.z;const up=B.root.position.y;shB.material.opacity=clamp(1-bob*2,.3,1)*.7;
  for(const[s,m]of[['ftL',shL],['ftR',shR]]){b0.set(0,-.42,.2);B[s].localToWorld(b0);m.position.x=b0.x;m.position.z=b0.z;m.material.opacity=clamp(1-b0.y*2.2,0,1)}
  // 劍光
  if(anim==='attack'&&at>.27&&at<.5){b0.copy(GA).multiplyScalar(2.75);b1.copy(GA).multiplyScalar(1.05);B.sword.localToWorld(b0);B.sword.localToWorld(b1);hist.unshift([b0.clone(),b1.clone()]);if(hist.length>TN)hist.pop()}else if(hist.length)hist.pop();
  trail.visible=hist.length>1;if(trail.visible){for(let i=0;i<TN;i++){const q=hist[Math.min(i,hist.length-1)];q[0].toArray(tp,i*6);q[1].toArray(tp,i*6+3);const a=Math.max(0,1-i/(hist.length-1));ta[i*2]=a;ta[i*2+1]=a*.12}tg.attributes.position.needsUpdate=tg.attributes.a.needsUpdate=true}
}
$('tri').textContent=TRI.toLocaleString();
window.__k={step,play,set:o=>{if('yaw'in o)yaw=o.yaw;if('pit'in o)pit=o.pit;if('dist'in o)dist=o.dist;if('t'in o)at=o.t;spin=false;vy=0},draw:()=>ren.render(scene,cam),hold:false};
let last=0;function loop(t){requestAnimationFrame(loop);if(window.__k.hold)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;step(dt);ren.render(scene,cam)}
play('idle');step(0,true);requestAnimationFrame(loop);$('wait').remove();
}
