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
const SEATY=2.32*Y0/3.101;
const cyc=(p,a)=>S(p)*a;
const ANIM={
 idle:{f:t=>{const b=S(t*2.1);return{chest:[.02+b*.018,0,0],head:[-.02-b*.012,S(t*.7)*.06,0],uaL:[b*.02,0,.07+b*.018],uaR:[b*.02,0,-.07-b*.018],laL:[-.24,0,0],laR:[-.3,0,0],haR:[.32,0,0],hips:[0,-.06,.02],thL:[-.13,.12,.085],shL:[.12,0,0],ftL:[.01,0,-.1],thR:[.03,-.05,-.06],shR:[.03,0,0],ftR:[-.06,0,.04],ahoge:[0,0,b*.05]}}},
 walk:{f:t=>{const p=t*6.4,s=S(p),k=a=>Math.max(0,S(a));return{hips:[.03,-s*.08,Co(p)*.025],chest:[.03,s*.14,0],head:[-.03,-s*.06,0],thL:[-s*.52-.05,0,0],thR:[s*.52-.05,0,0],shL:[.12+.75*k(p-2.6+PI)*.0+.8*Math.max(0,Co(p))*.85,0,0],shR:[.12+.8*Math.max(0,-Co(p))*.85,0,0],ftL:[-.1+.3*Math.max(0,-s)*.8,0,0],ftR:[-.1+.3*Math.max(0,s)*.8,0,0],uaL:[s*.55,0,.1],uaR:[-s*.38,0,-.1],laL:[-.35-.15*s,0,0],laR:[-.35,0,0],haR:[.12*s,0,0],ahoge:[0,0,S(p*2)*.08],pouch:[S(p*2)*.06,0,0],bob:Math.abs(Co(p))*.035}}},
 run:{f:t=>{const p=t*10.5,s=S(p),c=Co(p);return{hips:[.16,-s*.14,0],chest:[.16,s*.26,0],head:[-.24,-s*.1,0],thL:[-s*.95-.25,0,0],thR:[s*.95-.25,0,0],shL:[.35+1.25*Math.max(0,c),0,0],shR:[.35+1.25*Math.max(0,-c),0,0],ftL:[.25*Math.max(0,-s),0,0],ftR:[.25*Math.max(0,s),0,0],uaL:[s*1.0+.1,0,.16],uaR:[-s*.5+.55,0,-.35],laL:[-1.35,0,0],laR:[-.3,0,0],haR:[.75,0,0],ahoge:[-.25,0,S(p*2)*.12],pouch:[S(p*2)*.16,0,0],bob:.05+Math.abs(c)*.16}}},
 attack:{f:t=>kf(ATK,t),len:1.0,face:t=>t>.12&&t<.75?'shout':'open'},
 hurt:{f:t=>kf(HIT,t),len:.75,face:t=>t<.6?'hurt':'open'},
 win:{f:t=>{const b=Math.abs(S(t*4.2)),u=ss(0,.35,t);return{chest:[-.06*u,.12*u,0],head:[-.08*u,-.05,.06*S(t*4.2)*u],uaR:[-2.95*u,0,lerp(-.06,-.32,u)],laR:[-.12,0,0],haR:[.85*u,0,0],uaL:[.12*u,0,lerp(.07,.5,u)],laL:[-1.5*u,0,-1.1*u],thL:[-.12*(1-b),0,.05],thR:[-.12*(1-b),0,-.05],shL:[.24*(1-b),0,0],shR:[.24*(1-b),0,0],ftL:[-.12*(1-b),0,0],ftR:[-.12*(1-b),0,0],ahoge:[0,0,S(t*8.4)*.14],bob:b*.22*u}},face:()=>'smile'}
};
const AD=V(0,0,0),A1=V(0,0,0),cur={};for(const n in B)cur[n]=[0,0,0];let bob=0,seat=0;
function pose(P,k){for(const n in B){const q=P[n]||base[n]||[0,0,0],c=cur[n];for(let j=0;j<3;j++)c[j]=lerp(c[j],q[j],k);if(n!=='root')B[n].rotation.set(c[0],c[1],c[2])}bob=lerp(bob,P.bob||0,k);
  for(const s of ['L','R']){const k=s==='L'?1:-1,u=B['ua'+s],p=B['pd'+s];AD.set(.32*k,-.947,0);A1.copy(AD).applyQuaternion(u.quaternion); // 肩甲跟著上臂：位移＋前後擺＋舉手時外翻
    const up=ss(-.55,.85,A1.y),fw=Math.atan2(A1.z,Math.max(.35,-A1.y));p.position.copy(u.position).addScaledVector(A1.sub(AD),.15);p.rotation.set(clamp(-fw*.62,-.75,.75)*(1-up*.6),0,k*(clamp((u.rotation.z*k-.06)*.6,-.3,.5)*(1-up)-up*.95))}
  B.root.position.y=0;hero.updateMatrixWorld(true);let lo=9;const v=V(0,0,0);for(const s of ['L','R'])for(const z of [-.33,.78]){v.set(0,-.42,z);B['ft'+s].localToWorld(v);lo=Math.min(lo,hero.worldToLocal(v).y)}seat=lerp(seat,P.seat||0,k);B.root.position.y=lerp(-lo+bob,-SEATY,seat)}

