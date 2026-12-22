{
/* ===== 小工具 ===== */
const LOD=window.K3_LOD||1;
const PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const spow=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);
const $=id=>document.getElementById(id);

/* ===== 骨架（名稱、父骨、綁定位置） ===== */
const BD=[['root',null,0,0,0],['hips','root',0,2.7,0],['chest','hips',0,3.2,0],['head','chest',0,4.3,-.05],['ahoge','head',.02,6.42,-.12]];
for(const [s,k] of [['L',1],['R',-1]])BD.push(['pd'+s,'chest',.7*k,3.95,0],['ua'+s,'chest',.7*k,3.95,0],['la'+s,'ua'+s,.93*k,3.27,0],['ha'+s,'la'+s,1.08*k,2.84,.02],['th'+s,'hips',.4*k,2.45,0],['sh'+s,'th'+s,.46*k,1.58,.02],['ft'+s,'sh'+s,.47*k,.42,-.05]);
BD.push(['sword','haR',-1.17,2.5,.1],['pouch','hips',.68,2.9,.36]);
const BI={};BD.forEach((b,i)=>BI[b[0]]=i);

/* ===== 幾何產生器：全部輸出 {p:[Vector3],i:[index]} ===== */
const cat=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
function interp(R,k){const n=R.length-1,f=clamp(k,0,1)*n,i=Math.min(n-1,Math.floor(f)),t=f-i,q=j=>R[clamp(j,0,n)];return q(i).map((_,c)=>cat(q(i-1)[c],q(i)[c],q(i+1)[c],q(i+2)[c],t))}
function grid(rows,cols,fn,{wrapU=true,wrapV=false,capA=false,capB=false}={}){
  rows=Math.max(5,Math.round(rows*LOD));cols=Math.max(wrapU?8:6,Math.round(cols*LOD));
  const p=[],ix=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)p.push(fn(r/(wrapV?rows:rows-1),c/(wrapU?cols:cols-1)));
  const R=wrapV?rows:rows-1,C=wrapU?cols:cols-1;
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){const a=r*cols+c,b=r*cols+(c+1)%cols,d=((r+1)%rows)*cols+c,e=((r+1)%rows)*cols+(c+1)%cols;ix.push(a,d,b,b,d,e)}
  const cap=(r,f)=>{const m=V(0,0,0);for(let c=0;c<cols;c++)m.add(p[r*cols+c]);m.multiplyScalar(1/cols);const k=p.length;p.push(m);for(let c=0;c<cols;c++){const a=r*cols+c,b=r*cols+(c+1)%cols;f?ix.push(k,a,b):ix.push(k,b,a)}};
  if(capA)cap(0,true);if(capB)cap(rows-1,false);return fix({p,i:ix,rows,cols})}
function fix(g){let v=0;const c=V(0,0,0);g.p.forEach(q=>c.add(q));c.multiplyScalar(1/g.p.length);const a=V(),b=V(),d=V();
  for(let k=0;k<g.i.length;k+=3){a.copy(g.p[g.i[k]]).sub(c);b.copy(g.p[g.i[k+1]]).sub(c);d.copy(g.p[g.i[k+2]]).sub(c);v+=a.dot(b.cross(d))}
  if(v<0)for(let k=0;k<g.i.length;k+=3){const t=g.i[k];g.i[k]=g.i[k+1];g.i[k+1]=t}return g}
// 環：[y,cx,cz,rx,rz,n]
const ringPt=(q,a)=>V(q[1]+q[3]*spow(Math.sin(a),2/q[5]),q[0],q[2]+q[4]*spow(Math.cos(a),2/q[5]));
const loft=(R,seg=28,rows=22)=>{R=R.map(r=>r.length<6?[...r,2]:r);return grid(rows,seg,(v,u)=>ringPt(interp(R,v),u*PI*2),{capA:true,capB:true})};
const sell=(rx,ry,rz,n=2,m=2,a=20,b=14)=>grid(b,a,(v,u)=>{const t=(v-.5)*PI*.9999,f=u*PI*2,c=spow(Math.cos(t),2/m);return V(rx*c*spow(Math.sin(f),2/n),ry*spow(Math.sin(t),2/m),rz*c*spow(Math.cos(f),2/n))});
// 沿路徑掃出：P(t) 位置、N(t) 法線、S(t)->[半寬,半厚,指數]
function sweep(P,N,S,rows=24,seg=12,closed=false){const e=.002;return grid(rows,seg,(t,u)=>{const p=P(t),T=P(closed?(t+e)%1:Math.min(1,t+e)).clone().sub(P(closed?(t-e+1)%1:Math.max(0,t-e))).normalize(),n=N(t).clone();n.addScaledVector(T,-n.dot(T)).normalize();const b=T.cross(n),[w,h,k=2.6]=S(t),a=u*PI*2;return p.clone().addScaledVector(b,w*spow(Math.cos(a),2/k)).addScaledVector(n,h*spow(Math.sin(a),2/k))},{wrapV:closed,capA:!closed,capB:!closed})}
const poly=pts=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));return t=>c.getPoint(clamp(t,0,1))};
const xf=(g,{t=[0,0,0],r=[0,0,0],s=[1,1,1]})=>{const m=new THREE.Matrix4().compose(V(...t),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s));g.p.forEach(q=>q.applyMatrix4(m));return s[0]*s[1]*s[2]<0?fix(g):g};
const mir=g=>fix({...g,p:g.p.map(q=>V(-q.x,q.y,q.z)),i:g.i.slice()});

/* ===== 身材比例：把 Q 版座標轉成修長版（頭縮小、腿拉長、肩加寬） ===== */
const Y=y=>y<.9?y:y<2.45?.9+(y-.9)*1.42:3.101+(y-2.45)*1.07;
const SH0=V(.7,3.95,0),AD0=V(.23,-.68,0).normalize(),SH1=V(.73,Y(3.95),0),HAND=V(-1.17,2.5,.1);
const MAP={body:q=>V(q.x*(1+.07*ss(3.35,3.9,q.y)-.04*ss(3.5,3.2,q.y)),Y(q.y),q.z),
 head:q=>V(q.x*.835,Y(4.32)+.1+(q.y-4.32)*.85,q.z*.85-.0),
 leg:q=>{const k=Math.sign(q.x)||1,c=.46*k,b=ss(2.7,2.2,q.y);return V(lerp(q.x,.4*k+(q.x-c)*.88,b),Y(q.y),q.z*lerp(1,.9,b))},
 arm:q=>{const k=q.x<0?-1:1,p=V(q.x*k,q.y,q.z).sub(SH0),d=p.dot(AD0);p.addScaledVector(AD0,Math.max(0,d)*.17).add(SH1);p.x*=k;return p}};
{const h=MAP.arm(HAND).sub(HAND);MAP.sword=q=>q.clone().sub(HAND).multiplyScalar(1.08).add(HAND).add(h);MAP.lhand=q=>V(q.x-h.x,q.y+h.y,q.z+h.z)}
let mode='head';
/* 握劍座標：a 劍身方向、u 朝手腕、o 手背外側 */
const GA=V(-.34,-.52,.78).normalize(),GU=V(.32,.947,0);GU.addScaledVector(GA,-GU.dot(GA)).normalize();const GO=GA.clone().cross(GU);if(GO.x>0)GO.negate();
const gp=(a,o,u)=>HAND.clone().addScaledVector(GA,a).addScaledVector(GO,o).addScaledVector(GU,u);
/* ===== 收集所有零件，合併成一個帶骨架的網格 ===== */
const O={bp:[],pos:[],nor:[],on:[],col:[],dat:[],uv:[],si:[],sw:[],idx:[]};
const M={cloth:0,metal:1,hair:2,skin:3,blade:4,leather:5,gem:6,linen:7,trim:8,glove:9,boot:10};
const C3=h=>new THREE.Color(h);
function add(g,{c,m:mt='cloth',w,ol=1,ao,flat=false,face=false,uv}){
  const cf=typeof c==='function'?c:(k=>()=>k)(C3(c)),wf=typeof w==='function'?w:()=>[[w,1]];
  const g0=g;g={p:g0.p.map(MAP[mode]),i:g0.i};const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(g.p.flatMap(q=>[q.x,q.y,q.z]),3));bg.setIndex(g.i);bg.computeVertexNormals();
  const sn=bg.attributes.normal,push=(k,n)=>{const m=g.p[k],q=g0.p[k],s=V(sn.getX(k),sn.getY(k),sn.getZ(k));n=n||s;O.pos.push(m.x,m.y,m.z);O.bp.push(q.x,q.y,q.z);O.nor.push(n.x,n.y,n.z);O.on.push(s.x,s.y,s.z);const cc=cf(q,s,k,g0);O.col.push(cc.r,cc.g,cc.b);
    O.dat.push(M[mt],ol,ao?ao(q,s):1,face?ss(.05,.35,q.z)*(s.z>-.1?1:0):0);if(uv)O.uv.push(...uv(q,k,g0));else O.uv.push((q.x+1)/2,(q.y-4.3)/2);
    const W=wf(q).filter(a=>a[1]>.001).slice(0,4),t=W.reduce((a,b)=>a+b[1],0);for(let j=0;j<4;j++){O.si.push(W[j]?BI[W[j][0]]:0);O.sw.push(W[j]?W[j][1]/t:0)}};
  const b0=O.pos.length/3;
  if(flat){for(let k=0;k<g.i.length;k+=3){const [a,b,d]=[g.i[k],g.i[k+1],g.i[k+2]],n=g.p[b].clone().sub(g.p[a]).cross(g.p[d].clone().sub(g.p[a])).normalize();[a,b,d].forEach((q,j)=>{push(q,n);O.idx.push(b0+k+j)})}}
  else{g.p.forEach((_,k)=>push(k));g.i.forEach(k=>O.idx.push(b0+k))}}

/* ===== 色票（取自設定圖） ===== */
const K={skin:'#fde0c4',hair:'#f7c65a',hairD:'#e3a13c',blue:'#5478bb',blueD:'#4a6cab',trim:'#d9d6d8',steel:'#d3d3da',lea:'#97643f',leaD:'#7a4c30',boot:'#94603b',bootD:'#6f4429',sole:'#6b4530',pants:'#f3e6d0',gold:'#f0b83c',gem:'#2f6fd0',blade:'#e6e6ec',sock:'#7f8597',pouch:'#b0713f'};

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
  a0*=D;t0*=D;a1*=D;t1*=D;
  const P=t=>{const az=lerp(a0,a1,t**1.15)+cur*D*Math.sin(t*PI),el=lerp(t0,t1,t),r=r0+bul*Math.sin(Math.min(1,t*1.15)*PI*.8)+(r1-r0-bul*.35)*t**2.3;const q=hp(az,el,r);const o=Math.max(0,(t-.3)/.7)**1.7;q.y+=lift*o;q.x+=Math.sin(a1)*fl*o;q.z+=Math.cos(a1)*fl*o;return q};
  const N=t=>{const q=P(t).sub(HC);q.y*=.9;return q.normalize()};
  const g=sweep(P,N,t=>{const k=t<.45?lerp(.5,1,ss(0,.45,t)):Math.pow(Math.max(0,1-((t-.45)/.55)**1.6),.85);return[Math.max(.004,w*k),Math.max(.004,th*(.4+.6*k)*(t>.88?(1-t)/.12*.9+.1:1)),1.7]},22,14);
  const A=C3(K.hair),B=C3(K.hairD),Dk=C3('#c98328');
  add(g,{uv:huv(),c:(q,n,k,g)=>{const t=Math.min(1,Math.floor(k/g.cols)/(g.rows-1)),e=Math.abs(Math.cos((k%g.cols)/g.cols*PI*2));return A.clone().lerp(B,clamp(tone+.42*ss(.5,1,t)+.3*ss(.2,0,t),0,1)).lerp(Dk,.55*ss(.72,1,e)*(k<g.cols*g.rows?1:0))},m:'hair',w:'head',ol:.8})}
{
  const cap=grid(26,48,(v,u)=>{const az=u*PI*2,f=Math.cos(az);const m=lerp(116,58,ss(.05,.75,f))*D;return hp(az,.001+v*m,1.03-.03*v)},{capA:true,capB:true});
  add(cap,{c:'#cf8a2e',m:'hair',w:'head',ol:0});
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
  // 頭頂：從髮旋放射
  for(let i=0;i<8;i++){const a=i*45+14;lock(a,2,a+16,54+[0,14,5,18,2,12,8,16][i],1.17,[.33,.27,.36,.3,.34,.26,.35,.3][i],{r0:1.045,bul:.1,th:.11,cur:14})}
  // 翹起的髮尾
  const tuft=(pts,w,b)=>{const P=poly(pts),e=V(...pts[0]);const g=sweep(P,()=>V(.15,.35,1),t=>{const k=t<.3?lerp(.7,1,t/.3):Math.pow(Math.max(0,1-((t-.3)/.7)**1.6),.9);return[Math.max(.004,w*k),Math.max(.004,w*.55*k),1.9]},22,12);
    add(g,{uv:huv(),c:q=>C3(K.hair).lerp(C3(K.hairD),.45*ss(.1,.9,q.distanceTo(e))),m:'hair',w:b,ol:.85})};
  tuft([[.08,6.48,-.12],[.22,6.72,-.1],[.16,6.97,-.08],[-.18,7.1,-.06],[-.56,7.07,-.04]],.17,'ahoge');
  tuft([[.16,6.5,-.16],[.38,6.68,-.15],[.62,6.71,-.13],[.84,6.6,-.12]],.1,'ahoge');
  tuft([[-.6,6.2,-.05],[-.9,6.34,-.02],[-1.18,6.34,.0],[-1.42,6.5,.02]],.23,'head');
  tuft([[.66,6.1,-.3],[.98,6.22,-.34],[1.24,6.16,-.36],[1.44,6.28,-.38]],.2,'head');
}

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
{ // 立領
  const R=t=>{const q=[lerp(4.02,4.42,t),0,lerp(-.03,-.06,t),lerp(.44,.62,t),lerp(.33,.5,t),2.1];q.f=a=>.07*t*Math.cos(a+PI)+.05*t*Math.exp(-(((Math.min(a,PI*2-a)-.42)/.3)**2));return q},gap=t=>lerp(.16,.52,t);
  add(shell(R,gap,.05,8,48),{c:K.blue,w:'chest',ao:(q,n)=>n.x*q.x+n.z*q.z<0?.5:1});
  const [P,N]=edgePath(R,gap,-.02);add(sweep(P,N,()=>[.042,.05,3],110,10),{c:K.trim,m:'trim',w:'chest',ol:.8});
}
const SK=t=>{const q=[lerp(3.14,2.3,t),0,0,lerp(.6,.83,t**.85),lerp(.43,.64,t**.85),2.15];q.f=a=>-.07*t*Math.exp(-(((Math.min(a,PI*2-a)-.42)/.35)**2));return q};
const legMix=(q,k)=>{const s=ss(-.18,.18,q.x);return[['hips',1-k],['thL',k*s],['thR',k*(1-s)]]};
const skW=q=>legMix(q,.42*ss(2.85,2.3,q.y)*(q.z>0?2.15:1.4));
{ // 下襬
  const gap=t=>.03+.36*t**1.2;
  add(shell(SK,gap,.05,12,64),{c:K.blue,w:skW,ao:(q,n)=>n.x*q.x+n.z*q.z<0?.35:1-.2*ss(2.85,3.0,q.y)});
  const [P,N]=edgePath(SK,gap,0);add(sweep(P,N,()=>[.05,.035,3],140,10),{c:K.trim,m:'trim',w:skW,ol:.8});
}
// 前襟、十字扣
add(sweep(t=>surf(0,lerp(3.95,3.2,t),.012),()=>V(0,0,1),()=>[.035,.02,3],14,8),{c:K.trim,m:'trim',w:bodyW,ol:.6});
{const z=surf(0,3.8).z+.05;const bx=(w,h,x,y,d=.045)=>add(xf(sell(w,h,d,3,3),{t:[x,y,z]}),{c:K.trim,m:'metal',w:'chest',ol:.8});bx(.17,.045,0,3.82);bx(.05,.16,0,3.82);for(const [x,y] of [[-.17,3.82],[.17,3.82],[0,3.97],[0,3.67]])bx(.058,.058,x,y,.052)}
// 斜背帶
{const P=t=>{const a=t*PI*2,y=3.63+.37*Math.sin(a);return surf(a,y,.028)};add(sweep(P,t=>outN(t*PI*2),()=>[.078,.026,3.5],72,10,true),{c:K.lea,m:'leather',w:bodyW,ol:.85})}
// 腰帶
const beltP=(y,o)=>t=>{const a=t*PI*2;return ringPt([y,0,0,.6+o,.43+o,2.2],a)};
add(sweep(beltP(3.12,.03),t=>outN(t*PI*2),()=>[.135,.04,4],72,12,true),{c:K.lea,m:'leather',w:'hips'});
for(const a of [.62,-.62,1.5,-1.5,PI]){const p=ringPt([3.12,0,0,.67,.5,2.2],a);add(xf(sell(.05,.165,.035,3,4),{t:[p.x,p.y,p.z],r:[0,Math.atan2(Math.sin(a)*.8,Math.cos(a)*1.2),0]}),{c:K.leaD,m:'leather',w:'hips',ol:.7})}
const frame=(w,h,r,n=5)=>sweep(t=>{const a=t*PI*2;return V(w*spow(Math.cos(a),2/n),h*spow(Math.sin(a),2/n),0)},()=>V(0,0,1),()=>[r,r*.8,3],48,8,true);
add(xf(frame(.17,.15,.04),{t:[0,3.12,.52]}),{c:K.trim,m:'metal',w:'hips'});
add(xf(sell(.1,.025,.025),{t:[-.06,3.12,.55]}),{c:K.trim,m:'metal',w:'hips',ol:.7});
// 斜掛小腰帶與腰包
{const P=t=>{const a=t*PI*2,y=2.9-.13*Math.sin(a),k=(3.14-y)/.84,q=SK(k);q[3]+=.035;q[4]+=.035;const p=ringPt(q,a);p.y=y;return p};add(sweep(P,t=>outN(t*PI*2),()=>[.065,.026,3.5],72,10,true),{c:K.leaD,m:'leather',w:'hips',ol:.8});
  const at=(g,o)=>add(xf(xf(g,{r:[.06,.72,-.06]}),{t:[.68,2.55,.5]}),{w:'pouch',m:'leather',...o});
  at(sell(.225,.27,.13,4,4,28,18),{c:K.pouch});at(xf(sell(.24,.17,.15,4,4,28,16),{t:[0,.12,.012]}),{c:'#9c6036'});at(xf(sell(.045,.09,.03,3,3),{t:[0,-.05,.155]}),{c:K.trim,m:'metal',ol:.7})}

/* ===== 手臂 ===== */
mode='arm';
const armDir=V(.23,-.68,0).normalize(),SH=V(.7,3.95,0);
const armAt=(d,o=0)=>SH.clone().addScaledVector(armDir,d);
const armLoft=(R,seg=24,rows=16)=>{const g=loft(R.map(r=>[-r[0],0,r[3]||0,r[1],r[2],2.1]),seg,rows);return xf(g,{t:[SH.x,SH.y,SH.z],r:[0,0,Math.atan2(armDir.x,-armDir.y)]})};
for(const [s,sg] of [['L',1],['R',-1]]){
  mode='arm';const put=(g,o)=>add(sg>0?g:mir(g),o),A='ua'+s,F='la'+s,H='ha'+s,el=q=>{const t=ss(3.45,3.1,q.y);return[[A,1-t],[F,t]]};
  put(armLoft([[-.06,.1,.12],[.0,.2,.21],[.2,.235,.25],[.45,.27,.28],[.56,.285,.29],[.58,.2,.2]]),{c:K.blue,w:q=>{const k=ss(.5,.85,Math.abs(q.x)),c=1-ss(.42,.6,Math.abs(q.x));return[[A,k],['chest',c],['pd'+s,Math.max(0,1-k-c)]]},ao:q=>1-.4*ss(3.6,3.75,q.y)});
  put(armLoft([[.53,.285,.29],[.56,.3,.305],[.6,.297,.302],[.62,.22,.22]],24,10),{c:K.blueD,w:A,ol:.7});
  put(armLoft([[.42,.155,.16],[.58,.16,.165],[.72,.15,.16],[.86,.155,.16],[1.05,.125,.13],[1.2,.11,.115]]),{c:K.skin,m:'skin',w:el,ao:q=>1-.5*ss(3.28,3.42,q.y)});
  // 護腕
  put(armLoft([[.84,.17,.17],[.83,.235,.24],[.88,.25,.255],[1.04,.225,.23],[1.14,.205,.21],[1.16,.14,.14]],28,16),{c:K.lea,m:'glove',w:F});
  put(armLoft([[1.1,.15,.15],[1.11,.215,.22],[1.145,.23,.235],[1.18,.215,.22],[1.19,.13,.13]],28,12),{c:K.trim,m:'trim',w:F,ol:.8});
  // 手：手掌＋四指＋拇指，每根手指有指節
  const GL='#7d4c2e',gut=f=>(q,n,k,g)=>C3('#855233').lerp(C3('#3d2214'),.92*ss(.62,.97,Math.abs(f((k%g.cols)/g.cols*PI*2)))),hc=armAt(1.36),fin=(pts,r,o)=>{const P=poly(pts);return[sweep(P,o||(()=>V(1,0,.01)),t=>{const j=1+.10*Math.exp(-(((t-.36)/.07)**2))+.08*Math.exp(-(((t-.68)/.07)**2)),e=t>.86?Math.sqrt(Math.max(.02,1-((t-.86)/.14)**2)):1,k=r*(1.06-.2*t)*j*e;return[k,k*.95,2.1]},24,12)]};
  if(s==='L'){ // 左手：自然微彎的張開手掌
    mode='lhand';const at=(g,o={})=>add(xf(g,{t:[hc.x,hc.y,hc.z+.02],r:[-.1,-.42,Math.atan2(armDir.x,-armDir.y)*.45],s:[1.06,1.06,1.06]}),{c:GL,m:'glove',w:H,...o});
    at(loft([[.24,0,0,.12,.13],[.12,0,0,.115,.14],[0,0,.0,.105,.185,2.6],[-.12,-.005,.0,.095,.2,2.8],[-.19,-.01,0,.075,.19,2.8],[-.22,-.01,0,.03,.15,2.6]],26,18));
    [[.172,.92,.0],[.058,1.05,.0],[-.058,.99,.0],[-.165,.8,.0]].forEach(([z,l],i)=>{const c=.05+.045*i;fin([[.012,-.12,z*.92],[.022,-.2,z*1.04],[.012-c*.25,-.2-.135*l,z*1.1],[-.03-c*.75,-.2-.25*l,z*1.08],[-.085-c*1.1,-.2-.325*l,z*1.0]],.0565-(i===3?.007:0)).forEach(g=>at(g,{ol:.8,c:gut(Math.cos)}))});
    fin([[-.02,.1,.1],[-.04,.0,.2],[-.055,-.11,.245],[-.075,-.215,.245]],.06).forEach(g=>at(g,{ol:.7}));
    at(xf(sell(.028,.1,.15,3,3),{t:[.095,-.03,0]}),{c:K.lea,ol:.6}); // 手背皮片
  }else{ // 右手：手背→指節→四指由外往下往內扣，拇指從另一側壓住
    mode='sword';const at=(g,o={})=>add(g,{c:GL,m:'glove',w:H,...o}),W=armAt(1.17);W.x*=-1;const wl=W.clone().sub(HAND),wa=wl.dot(GA),wo=wl.dot(GO),wu=wl.dot(GU);
    const slab=(pts,ws,th,n)=>{const P=poly(pts.map(p=>gp(...p).toArray()));return sweep(P,()=>n,t=>{const k=interp(ws,t);return[k[0],k[1],2.6]},20,18)};
    at(slab([[wa,wo,wu],[wa*.55+.0,.055,.27],[.02,.13,.14],[.02,.165,.03]],[[.13,.12],[.155,.115],[.205,.085],[.205,.06]],0,GO));           // 手背
    at(slab([[wa,wo,wu],[wa*.5,-.02,.24],[.0,-.085,.13],[-.02,-.115,.02]],[[.125,.12],[.15,.11],[.17,.075],[.15,.045]],0,GO));              // 掌心側
    [[.168,.0],[.06,.012],[-.05,.004],[-.152,-.016]].forEach(([av,e],i)=>{const r=.0545-(i===3?.006:0),k=1+e*4;
      const P=poly([[av*.98,.135,.085],[av,.178*k,.005],[av,.155*k,-.105],[av,.03,-.172*k],[av,-.09,-.145*k],[av,-.135,-.05],[av,-.112,.03]].map(p=>gp(...p).toArray()));
      at(sweep(P,()=>GA,t=>{const j=1+.13*Math.exp(-(((t-.17)/.06)**2))+.12*Math.exp(-(((t-.5)/.06)**2))+.06*Math.exp(-(((t-.78)/.05)**2)),c=t>.9?Math.sqrt(Math.max(.03,1-((t-.9)/.1)**2)):1,q=r*(1.05-.15*t)*j*c;return[q,q*.98,2.1]},34,12),{ol:.8,c:gut(Math.sin)})});
    const T=poly([[.03,-.06,.25],[.14,-.13,.17],[.165,-.185,.06],[.10,-.2,-.04],[.045,-.185,-.1]].map(p=>gp(...p).toArray()));
    at(sweep(T,()=>GA,t=>{const j=1+.1*Math.exp(-(((t-.55)/.08)**2)),c=t>.88?Math.sqrt(Math.max(.03,1-((t-.88)/.12)**2)):1,q=lerp(.085,.056,ss(0,.55,t))*j*c;return[q,q*.95,2.1]},24,12),{ol:.8});
  }
  mode='arm';
  // 肩甲：圓頂＋下層甲片＋鑲邊
  const pw='pd'+s,pt=(g,o)=>put(xf(g,{t:[.84,3.86,0],r:[0,0,-.36]}),{m:'metal',w:pw,...o});
  const dome=(rx,ry,rz,y1,th=.035)=>grid(22,30,(v,u)=>{const inn=v>.5,t=inn?(1-v)*2:v*2,e=inn?th:0,a=u*PI*2,f=.02+t*(PI/2+y1);return V((rx-e)*Math.sin(f)*Math.sin(a),(ry-e)*Math.cos(f),(rz-e)*Math.sin(f)*Math.cos(a))},{capA:true});
  pt(xf(dome(.41,.36,.45,.12),{t:[.05,-.13,0]}),{c:'#c6c6cf'});
  pt(dome(.39,.36,.43,.02),{c:K.steel});
  const rim=(rx,rz,y,r)=>sweep(t=>V(rx*Math.sin(t*PI*2),y,rz*Math.cos(t*PI*2)),t=>V(Math.sin(t*PI*2),0,Math.cos(t*PI*2)),()=>[r,r*.8,3],44,8,true);
  pt(rim(.395,.435,-.005,.035),{c:'#e4e3e8',ol:.8});pt(xf(rim(.41,.45,-.175,.032),{t:[.05,0,0]}),{c:'#e4e3e8',ol:.8});
  pt(xf(sell(.035,.035,.035),{t:[-.18,.05,.38]}),{c:'#efeef2',ol:.6});pt(xf(sell(.035,.035,.035),{t:[.22,.05,.37]}),{c:'#efeef2',ol:.6});

  /* ===== 腿 ===== */
  mode='leg';
  const T='th'+s,S='sh'+s,Fo='ft'+s,kn=q=>{const t=ss(1.82,1.36,q.y);return[[T,1-t],[S,t]]};
  const fold=g=>{g.p.forEach(q=>{const a=Math.atan2(q.x-.46,q.z),e=.95*Math.exp(-(((q.y-1.5)/.13)**2))+.45*Math.exp(-(((q.y-1.78)/.12)**2))*Math.max(0,-Math.cos(a))+.35*Math.exp(-(((q.y-2.35)/.14)**2))*Math.max(0,Math.cos(a)),k=1+.055*e*Math.sin(q.y*47+1.7*Math.sin(a+.6)+a);q.x=.46+(q.x-.46)*k;q.z*=k});return g};
  put(fold(loft([[2.86,.3,0,.12,.2],[2.75,.32,0,.3,.36],[2.45,.395,0,.375,.42],[2.12,.43,.01,.385,.42],[1.84,.448,.025,.345,.37],[1.64,.455,.035,.32,.35],[1.5,.46,.01,.335,.355],[1.4,.465,0,.325,.34],[1.34,.465,0,.27,.28],[1.31,.465,0,.18,.2]],56,110)),{c:K.pants,m:'linen',w:q=>{const h=ss(2.35,2.8,q.y);return[...kn(q).map(a=>[a[0],a[1]*(1-h)]),['hips',h]]},ao:q=>1-.5*ss(2.05,2.35,q.y)-.2*ss(.22,.05,Math.abs(q.x))});
  put(loft([[1.4,.465,0,.24,.25],[1.3,.465,0,.24,.25],[1.2,.465,0,.22,.23]],22,8),{c:K.sock,w:S,ao:()=>.6});
  // 靴子
  const cx=.468;
  put(loft([[1.33,cx,-.01,.22,.23],[1.345,cx,-.01,.285,.30],[1.3,cx,-.01,.31,.325],[1.17,cx,-.015,.305,.32],[1.07,cx,-.02,.30,.315],[1.04,cx,-.02,.285,.30],[1.05,cx,-.02,.21,.22]],32,24),{c:K.lea,m:'boot',w:S});
  const an=q=>{const t=ss(.75,.4,q.y);return[[S,1-t],[Fo,t]]};
  put(loft([[1.12,cx,-.02,.245,.265],[.98,cx,-.035,.25,.285],[.84,cx,-.04,.232,.27],[.7,cx,-.045,.2,.225],[.56,cx,-.045,.186,.215],[.44,cx,-.05,.192,.235],[.32,cx,-.055,.2,.265],[.2,cx,-.06,.198,.265]],28,24),{c:K.boot,m:'boot',w:an,ao:q=>1-.45*ss(.85,1.02,q.y)});
  const ft=(g,o)=>put(xf(g,{t:[cx,0,-.04],r:[0,.24,0]}),{m:'boot',w:Fo,...o});
  const FS=[[-.32,.06,.2],[-.30,.14,.3],[-.2,.19,.4],[-.02,.208,.5],[.14,.216,.49],[.32,.24,.385],[.5,.262,.31],[.68,.245,.255],[.82,.17,.2],[.89,.07,.13],[.905,.03,.08]];
  const fq=t=>interp(FS,t);
  ft(sweep(t=>{const q=fq(t);return V(0,.09+q[2]/2,q[0])},()=>V(0,1,0),t=>{const q=fq(t);return[Math.max(.02,q[1]),q[2]/2,2.35]},34,26),{c:K.boot});
  const so=t=>interp([[-.35,.08],[-.32,.17],[-.2,.205],[0,.185],[.16,.19],[.36,.25],[.54,.282],[.72,.262],[.86,.185],[.93,.07]],t);
  ft(sweep(t=>{const q=so(t);return V(.012*Math.sin(t*5),.078+.03*Math.exp(-(((q[0]-.08)/.16)**2)),q[0])},()=>V(0,1,0),t=>[Math.max(.02,so(t)[1]),.042,3.4],34,18),{c:K.sole,m:'leather'}); // 鞋底有足弓
  ft(xf(sell(.198,.066,.18,3.2,5,24,12),{t:[0,.06,-.175]}),{c:'#4a2d1b',m:'leather'});                                   // 鞋跟
  ft(sweep(t=>{const a=lerp(-1.7,1.7,t),q=interp(FS,.42);return V((q[1]+.03)*Math.sin(a),.095+q[2]/2+(q[2]/2+.034)*Math.cos(a),q[0]+.03-.07*Math.cos(a))},t=>V(Math.sin(lerp(-1.65,1.65,t)),Math.cos(lerp(-1.65,1.65,t)),0),()=>[.06,.024,4],28,10),{c:K.bootD,ol:.8});
  put(sweep(t=>V(cx+.318*Math.sin(t*PI*2),1.19,-.013+.333*Math.cos(t*PI*2)),t=>V(Math.sin(t*PI*2),0,Math.cos(t*PI*2)),()=>[.05,.018,4],44,8,true),{c:K.bootD,m:'boot',w:S,ol:.7});
  put(xf(frame(.07,.08,.022),{t:[cx-.05,1.19,.335],r:[0,-.15,0]}),{c:'#e0c79c',m:'metal',w:S,ol:.7});
}
mode='body';add(xf(sell(.5,.3,.38),{t:[0,2.72,0]}),{c:K.pants,m:'linen',w:'hips',ol:.4,ao:()=>.5});

/* ===== 長劍：以握把為原點、劍身朝 -Y ===== */
mode='sword';
{
  const face=V(-.55,.15,.82),bx=GA.clone().negate(),bz=face.addScaledVector(bx,-face.dot(bx)).normalize(),mx=new THREE.Matrix4().makeBasis(bx.clone().cross(bz),bx,bz).setPosition(HAND),sw=(g,o)=>{g.p.forEach(q=>q.applyMatrix4(mx));add(g,{w:'sword',...o})};
  sw(loft([[.34,0,0,.05,.05],[.3,0,0,.062,.062],[-.2,0,0,.062,.062],[-.24,0,0,.05,.05]],14,10),{c:K.leaD,m:'leather'});
  sw(xf(sell(.095,.1,.09),{t:[0,.4,0]}),{c:K.gold,m:'metal'});
  sw(sweep(t=>{const k=(t-.5)*2;return V(.43*k,-.3-.1*(1-k*k)+.02+.1*Math.abs(k)**3,0)},()=>V(0,0,1),t=>{const k=Math.abs(t-.5)*2;return[lerp(.1,.075,k)+.035*ss(.7,1,k),.075-.02*k,2.6]},36,12),{c:K.gold,m:'metal'});
  sw(xf(sell(.135,.19,.1,2,2,20,14),{t:[0,-.4,0]}),{c:K.gold,m:'metal'});
  for(const z of [1,-1])sw(xf(sell(.082,.125,.05,2,2,18,12),{t:[0,-.4,.085*z]}),{c:K.gem,m:'gem',ol:.7});
  // 劍身：菱形稜線＋刃面
  const w=.185,L0=-.45,L1=-2.25,TP=-2.62,d=.05,p=[],ix=[];
  const sec=(y,k)=>{const o=p.length;[[-w*k,0],[-w*.42*k,d*k],[0,d*.55*k],[w*.42*k,d*k],[w*k,0],[w*.42*k,-d*k],[0,-d*.55*k],[-w*.42*k,-d*k]].forEach(a=>p.push(V(a[0],y,a[1])));return o};
  const S=[sec(L0,1.06),sec(-1.4,1),sec(L1,.96)],tip=p.push(V(0,TP,0))-1;
  for(let r=0;r<2;r++)for(let c=0;c<8;c++){const a=S[r]+c,b=S[r]+(c+1)%8,e=S[r+1]+c,f=S[r+1]+(c+1)%8;ix.push(a,e,b,b,e,f)}
  for(let c=0;c<8;c++)ix.push(S[2]+c,tip,S[2]+(c+1)%8);
  const BU=p.map(q=>[q.x/w,(q.y-L0)/(TP-L0)]);
  sw(fix({p,i:ix}),{c:K.blade,m:'blade',flat:true,uv:(q,k,g)=>BU[k]});
}

/* ===== 臉部貼圖：睜眼、眨眼、吶喊、皺眉 ===== */
function faceTex(kind){
  const S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');const X=x=>(x+1)*512,Yc=y=>(6.3-y)*512,U=512;
  g.fillStyle='#fde0c4';g.fillRect(0,0,S,S);g.lineCap='round';g.lineJoin='round';
  const P=(pts,close)=>{g.beginPath();g.moveTo(X(pts[0][0]),Yc(pts[0][1]));for(let i=1;i<pts.length;i++){const q=pts[i];q.length===2?g.lineTo(X(q[0]),Yc(q[1])):g.bezierCurveTo(X(q[0]),Yc(q[1]),X(q[2]),Yc(q[3]),X(q[4]),Yc(q[5]))}if(close)g.closePath()};
  for(const s of [-1,1]){ // 腮紅
    const r=g.createRadialGradient(X(.55*s),Yc(4.77),4,X(.55*s),Yc(4.77),92);r.addColorStop(0,'rgba(244,140,115,.16)');r.addColorStop(1,'rgba(244,140,115,0)');g.fillStyle=r;g.fillRect(X(.55*s)-100,Yc(4.77)-100,200,200)}
  for(const s of [-1,1]){const cx=.375,q=a=>a.map((v,i)=>i%2?v:v*s),EY=(x,y)=>5.03+(y-5.03)*.74+(x-.375)*.10,bz=(pts,c)=>P(pts.map(a=>a.map((v,i)=>i%2?(kind==='hurt'?v:EY(a[i-1],v)):v*s)),c),brow=(pts,c)=>P(pts.map(q),c);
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
      const ix=X(.362*s),iy=Yc(5.045),rx=.128*U,ry=.182*U;const gr=g.createLinearGradient(0,iy-ry,0,iy+ry);gr.addColorStop(0,'#16357c');gr.addColorStop(.42,'#2a62b8');gr.addColorStop(.75,'#5b9be4');gr.addColorStop(1,'#a8d8fb');
      g.fillStyle=gr;g.beginPath();g.ellipse(ix,iy,rx,ry,0,0,7);g.fill();g.lineWidth=9;g.strokeStyle='#152b63';g.stroke();
      g.fillStyle='#0e2152';g.beginPath();g.ellipse(ix,iy-4,rx*.42,ry*.46,0,0,7);g.fill();
      g.fillStyle='rgba(170,222,255,.75)';g.beginPath();g.ellipse(ix,iy+ry*.64,rx*.6,ry*.2,0,0,7);g.fill();
      g.fillStyle='rgba(60,40,70,.28)';g.fillRect(ix-140,Yc(5.29),280,.1*U); // 上眼瞼陰影
      g.restore();
      g.fillStyle='#fff';g.beginPath();g.ellipse(X(.362*s-.048),Yc(5.125),20,25,.2,0,7);g.fill();g.beginPath();g.ellipse(X(.362*s+.055),Yc(4.955),9,11,0,0,7);g.fill();
      // 睫毛
      g.fillStyle=lash;bz([[.165,5.08],[.175,5.27,.3,5.375-sh,.41,5.37-sh],[.53,5.365,.62,5.25,.665,5.17],[.625,5.18,.6,5.18,.585,5.17],[.565,5.27,.5,5.31-sh,.4,5.308-sh],[.3,5.305-sh,.215,5.22,.2,5.07],[.19,5.05,.17,5.05,.165,5.08]],true);g.fill();
      g.strokeStyle=lash;g.lineWidth=8;bz([[.57,5.0],[.555,4.87,.5,4.785,.42,4.768]]);g.stroke();g.lineWidth=5;g.strokeStyle='rgba(90,50,40,.7)';bz([[.4,4.766],[.34,4.764,.3,4.775,.275,4.795]]);g.stroke();
      g.strokeStyle='rgba(170,100,75,.65)';g.lineWidth=5;bz([[.24,5.37],[.33,5.435-sh,.47,5.43-sh,.55,5.355]]);g.stroke();
    }
    // 眉毛
    g.fillStyle='#a8692c';const bk={open:[5.325,5.475],smile:[5.35,5.47],blink:[5.325,5.46],shout:[5.27,5.49],hurt:[5.5,5.38]}[kind];
    brow([[.135,bk[0]-.025],[.28,bk[0]+.055,.44,bk[1]+.0,.64,bk[1]-.045],[.46,bk[1]+.065,.28,bk[0]+.135,.125,bk[0]+.045]],true);g.fill()}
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
const FACE={};for(const k of ['open','smile','blink','shout','hurt'])FACE[k]=faceTex(k);

/* ===== 著色器：兩階陰影＋水彩顆粒＋依材質高光 ===== */
const uni={face:{value:FACE.open},flash:{value:0},tm:{value:0},det:{value:1},ow:{value:.026}};
const VS=`attribute vec3 color,onor,bp;attribute vec4 dat;varying vec3 vC,vB,vN,vP;varying vec4 vD;varying vec2 vU;varying vec3 vL,vM;
#include <common>
#include <skinning_pars_vertex>
uniform float ow;
void main(){vC=color;vB=bp;vD=dat;vU=uv;
#include <skinbase_vertex>
#ifdef OUT
vec3 objectNormal=onor;
#else
vec3 objectNormal=normal;
#endif
#include <skinnormal_vertex>
mat3 Q=normalMatrix*mat3(skinMatrix);vL=normalize(vec3(-.42,.62,.66))*Q;vM=normal;
vec3 transformed=position;
#include <skinning_vertex>
vN=normalize(normalMatrix*objectNormal);vec4 mv=modelViewMatrix*vec4(transformed,1.);
#ifdef OUT
mv.xyz+=vN*ow*dat.y;mv.z-=.012;
#endif
vP=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const FS=`precision highp float;varying vec3 vC,vB,vN,vP;varying vec4 vD;varying vec2 vU;varying vec3 vL,vM;uniform sampler2D face;uniform float flash,tm,det;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
// 布料高度場：mm=0 棉布上衣、7 麻棉長褲
float rd(float v){v=1.-abs(v*2.-1.);return v*v;}
float cl(vec3 p,float mm){float az=atan(p.x,p.z);
 if(mm==7.){vec3 q=vec3(abs(p.x),p.y,p.z);float kn=exp(-pow((p.y-1.72)/.22,2.))+.8*exp(-pow((p.y-2.38)/.2,2.));
  return rd(ns(q*vec3(4.2,.8,4.2)+ns(q*2.)*.8))*.55*(1.-.5*kn)+rd(ns(vec3(q.x*1.6+q.y*1.2,q.y*7.+q.z*2.2,q.z*1.4)))*kn*.75;}
 float sk=smoothstep(3.12,2.95,p.y),bl=exp(-pow((p.y-3.36)/.17,2.)),ar=smoothstep(.5,.68,abs(p.x))*smoothstep(3.1,3.3,p.y);
 float a=rd(ns(vec3(az*2.5,p.y*.45,3.)+ns(p*1.4)*.4));
 float b=rd(ns(vec3(az*4.6,p.y*1.3,7.)));
 float c=rd(ns(vec3(abs(p.x)*2.2+p.y*2.4,p.y*3.8-abs(p.x)*2.2,p.z*1.2)));
 return a*sk*.95+b*bl*.8+c*(.38+.55*ar)*(1.-sk);}
// 皮革：不規則細胞顆粒（xy=離顆粒中心的方向，z=顆粒間溝槽，w=每顆的隨機值）
vec4 cel(vec2 p){vec2 i=floor(p),f=fract(p),br=vec2(0.);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec3 k=vec3(i+g,1.7);vec2 r=g+vec2(h(k),h(k+4.3))*.86-f;float d=dot(r,r);if(d<a){b=a;a=d;br=r;id=h(k+9.1);}else if(d<b)b=d;}return vec4(-br,sqrt(b)-sqrt(a),id);}
float lh(vec3 p,float mm){
 if(mm==10.){float az=atan(abs(p.x)-.46,p.z+.05),an=exp(-pow((p.y-.62)/.17,2.)),fx=exp(-pow((p.z-.36)/.15,2.))*smoothstep(.62,.45,p.y)*smoothstep(.14,.24,p.y),sh=smoothstep(.75,.85,p.y)*smoothstep(1.1,1.,p.y);
  return rd(ns(vec3(az*1.1,p.y*8.5+.7*sin(az*1.3),2.)))*an*1.25+rd(ns(vec3(p.x*2.2,p.y*2.,p.z*12.)))*fx*1.2+rd(ns(vec3(az*1.6,p.y*2.6,6.)))*sh*.45;}
 if(mm==9.){return rd(ns(p*vec3(4.5,7.,4.5)+ns(p*3.)*1.1))*.5+rd(ns(p*vec3(13.,15.,13.)))*.13;}
 return rd(ns(p*vec3(3.,5.,3.)))*.16;}
void main(){
#ifdef OUT
if(vD.y<.01)discard;gl_FragColor=vec4(mix(vC*vec3(.36,.25,.25),vec3(.22,.12,.09),.45)+flash*.3,1.);
#else
vec3 c=vC,N=normalize(vN),E=normalize(vP),L=normalize(vec3(-.42,.62,.66));float m=floor(vD.x+.5);
float g1=ns(vB*3.1)*.6+ns(vB*7.3)*.4,g2=ns(vB*26.);
if(vD.w>.01){vec4 t=texture2D(face,vU);float a=smoothstep(.1,.6,vD.w);c=mix(c,t.rgb,a);}
bool cloth=m==0.||m==7.||m==8.;float th=1.,wv=0.,sm=0.;
float d=dot(N,L)*.5+.5;d=d*mix(.42,1.,vD.z)+(g1-.5)*(cloth?.05:.13);
if(cloth){
 if(m!=8.){float e=.022,h0=cl(vB,m);vec3 G=vec3(cl(vB+vec3(e,0,0),m)-h0,cl(vB+vec3(0,e,0),m)-h0,cl(vB+vec3(0,0,e),m)-h0)/e;vec3 nb=normalize(vM);G-=nb*dot(G,nb);
  d+=clamp(-dot(G,vL)*.10,-.24,.2)-.05*(1.-smoothstep(0.,.3,h0));}
 vec3 an=abs(normalize(vM));vec2 uv=an.x>an.z?vB.zy:vB.xy;if(an.y>.75)uv=vB.xz;if(m==8.)uv=mat2(.707,.707,-.707,.707)*uv;
 // 平織：經線、緯線一上一下，加上粗細不勻的棉線
 float f=m==7.?66.:78.;vec2 w=uv*f+.35*(vec2(ns(vec3(uv*9.,1.)),ns(vec3(uv*9.,5.)))-.5),c2=floor(w),r=fract(w)-.5;
 float up=mod(c2.x+c2.y,2.);float a1=cos(r.x*3.1416),a2=cos(r.y*3.1416);float hh=mix(a1*(.72+.28*a2),a2*(.72+.28*a1),up);
 float yv=h(vec3(c2.x,3.,1.)),yh=h(vec3(c2.y,8.,2.));
 float aa=1.-smoothstep(.28,.75,max(fwidth(w.x),fwidth(w.y)));
 wv=(hh-.62)*.25*aa+(mix(yv,yh,up)-.5)*.10*aa;
 // 遠看也看得到的棉花雜點與紗線條紋
 float s1a=ns(vec3(uv.x*78.,uv.y*7.,2.)),s2a=ns(vec3(uv.x*7.,uv.y*78.,4.));th=1.+((s1a+s2a)*.5-.5)*(m==7.?.10:.15)+(ns(vB*46.)-.5)*.07+(ns(vB*vec3(9.,5.,9.))-.5)*.07;
 // 側邊車縫線
 if(m!=8.){float z=vB.z-(m==7.?.02:-.02),on=smoothstep(.55,.75,an.x)*(m==7.?step(.3,abs(vB.x)):1.);sm=on*(1.-smoothstep(.006,.013,abs(z)));
  float st=on*(1.-smoothstep(.004,.009,abs(abs(z)-.034)))*step(.38,fract(vB.y*17.));sm=max(sm,st*.55);}
}
vec3 s1=vec3(.80,.755,.82),s2=vec3(.60,.545,.665);
if(m==3.){s1=vec3(.965,.80,.745);s2=vec3(.86,.655,.61);d=d+.13+.10*vD.w-(g1-.5)*.13;}
if(m==2.){s1=vec3(.93,.80,.62);s2=vec3(.80,.60,.42);}
if(m==5.||m==9.||m==10.){s1=vec3(.80,.73,.72);s2=vec3(.60,.50,.52);}
bool lea=m==5.||m==9.||m==10.;vec4 ce=vec4(0.);float cv=0.,ga=0.,wear=0.;
if(lea){float e=.014,h0=lh(vB,m);vec3 G=vec3(lh(vB+vec3(e,0,0),m)-h0,lh(vB+vec3(0,e,0),m)-h0,lh(vB+vec3(0,0,e),m)-h0)/e;vec3 nb=normalize(vM);G-=nb*dot(G,nb);
 d+=clamp(-dot(G,vL)*.055,-.22,.2)-(g1-.5)*.05;cv=1.-smoothstep(.0,.16,h0);
 vec3 an=abs(nb);float fq=m==9.?74.:m==10.?60.:56.;bool sx=an.x>an.z,sy=an.y>.72;vec2 uv=(sy?vB.xz:sx?vB.zy:vB.xy)*fq,l2=sy?vL.xz:sx?vL.zy:vL.xy;uv+=1.6*vec2(ns(vB*7.),ns(vB*7.+7.));
 ce=cel(uv);ga=1.-smoothstep(.25,.8,max(fwidth(uv.x),fwidth(uv.y)));d+=dot(ce.xy,l2)*.055*ga;
 // 磨損：鞋頭、鞋跟、指節與隨機擦痕
 float sc=smoothstep(.56,.74,ns(vB*vec3(3.1,4.,3.1)+3.));wear=sc*.45;
 if(m==10.)wear+=(smoothstep(.62,.86,vB.z)*.65+smoothstep(-.18,-.34,vB.z)*.4)*smoothstep(.6,.3,vB.y);
 wear*=(.45+.75*ns(vB*22.))*det;}
float a=lea?smoothstep(.50,.585,d):cloth?smoothstep(.49,.60,d+wv*.10):smoothstep(.545,.575,d),b=lea?smoothstep(.30,.39,d):cloth?smoothstep(.29,.41,d+wv*.10):smoothstep(.33,.37,d);
if(cloth){s1=vec3(.80,.77,.83);s2=vec3(.62,.575,.68);if(m==7.){s1=vec3(.86,.80,.78);s2=vec3(.69,.61,.62);}}
vec3 o=c*mix(s2,mix(s1,vec3(1.),a),b);
if(!cloth)o*=1.-.07*(1.-smoothstep(0.,.03,abs(d-.555)));                       // 水彩邊緣沉澱
o*=1.+(g1-.5)*.09+(g2-.5)*.045;
float hs=.5,hf=.5;if(m==2.){float id=floor((vU.x+5.)/10.),u=vU.x-id*10.;if(id<.5){u=atan(vB.x,vB.z)*4.;}
 hs=ns(vec3(u*4.2,vU.y*1.5,id*3.7));hf=ns(vec3(u*15.,vU.y*2.2+u,id*5.3));float gr=smoothstep(.60,.78,ns(vec3(u*8.5+2.,vU.y*1.1,id*2.9)));
 o*=1.+((hs-.5)*.20+(hf-.5)*.15)*det;o*=1.-gr*.17*det;o=mix(o,o*vec3(1.05,1.0,.88)+vec3(.05,.035,0.),smoothstep(.62,.8,hs)*a*.5);}
if(m==2.){float az=atan(vB.x,vB.z+.05);float z=.10*abs(fract(az*3.4)-.5)+.05*sin(az*9.);float y=vB.y-5.98-z+.18*(1.-cos(az))*.35;
 float w=mix(.085,.02+.12*hs*hs+.07*hf,det);float k=(1.-smoothstep(w,w+.03,abs(y)))*smoothstep(.35,.6,dot(N,E))*a;o=mix(o,vec3(1.,.95,.76),k*.72);}
if(m==1.){vec3 nb=normalize(vM),an=abs(nb);bool sx=an.x>an.z,sy=an.y>.72;vec2 uv=sy?vB.xz:sx?vB.zy:vB.xy,l2=sy?vL.xz:sx?vL.zy:vL.xy;
 vec4 dn=cel(uv*5.2+.6*vec2(ns(vB*3.),ns(vB*3.+5.)));float dm=dot(dn.xy,l2)*smoothstep(0.,.35,dn.z)*det;       // 鎚痕
 bool gold=c.r-c.b>.25;vec3 R=reflect(-E,N);float r=R.y*.62-R.x*.38+dm*.34+(g1-.5)*.16;
 float sky=smoothstep(-.02,.10,r),hz=1.-smoothstep(.0,.13,abs(r+.09)),hi=smoothstep(.50,.62,r),gd=smoothstep(-.18,-.75,r);
 vec3 lo=gold?vec3(.62,.44,.30):vec3(.56,.57,.68),up=gold?vec3(1.08,1.02,.92):vec3(1.02,1.03,1.07);
 o=c*mix(lo,up,sky);o*=1.-hz*.34;o+=c*gd*(gold?vec3(.20,.13,.03):vec3(.16,.17,.12));
 o=mix(o,gold?vec3(1.,.96,.74):vec3(1.),hi*.80);
 float sp=pow(max(dot(N,normalize(L+E))+dm*.05,0.),90.);o+=smoothstep(.25,.7,sp)*.55;
 vec2 su=mat2(.82,.57,-.57,.82)*uv,sv=mat2(.34,-.94,.94,.34)*uv;float pa=smoothstep(.45,.65,ns(vB*2.7+9.));   // 刮痕
 float s1m=smoothstep(.83,.90,ns(vec3(su.x*120.,su.y*5.,3.)))*pa,s2m=smoothstep(.86,.92,ns(vec3(sv.x*130.,sv.y*6.,8.)));
 o=mix(o,gold?vec3(1.,.93,.66):vec3(.97,.98,1.),(s1m+s2m)*det*.5*(.35+.65*sky));o*=1.-.14*smoothstep(.55,.8,ns(vB*8.+2.))*(1.-hi);
 o*=mix(.62,1.,smoothstep(.2,.75,vD.z));o*=1.-.22*smoothstep(.55,.95,1.-dot(N,E));}
if(m==4.){float ax=abs(vU.x),al=vU.y;vec3 R=reflect(-E,N);float r=R.y*.6-R.x*.45+(al-.5)*.55+(ns(vec3(al*3.,vU.x*1.5,4.))-.5)*.5;
 float br=ns(vec3(vU.x*60.,al*5.,2.));o=c*mix(vec3(.60,.63,.76),vec3(1.0,1.01,1.05),smoothstep(-.12,.22,r));o=mix(o,vec3(1.),smoothstep(.42,.56,r)*.75);o*=1.+(br-.5)*.16*det;
 if(ax<.42)o*=vec3(.80,.83,.93);o*=1.-.38*(1.-smoothstep(.0,.05,abs(ax-.42)));o*=1.-.25*(1.-smoothstep(.0,.05,ax));                             // 血槽
 float ed=smoothstep(.80,.88,ax+.06*step(.86,ns(vec3(al*70.,sign(vU.x)*3.,1.))));o=mix(o,vec3(.98,.99,1.),ed*.8);                               // 開鋒刃口
 float gl=1.-smoothstep(0.,.05,abs(al+vU.x*.05-fract(tm*.16)*5.+.4));o+=gl*.42;o*=mix(.72,1.,smoothstep(0.,.07,al));}
if(m==6.){float s=pow(max(dot(N,normalize(L+E)),0.),40.);o=mix(o,mix(c,vec3(1.),.9),smoothstep(.45,.55,s)*.95);}
if(lea){float gv=(1.-smoothstep(.02,.20,ce.z))*ga;
 o*=1.-.15*gv;o*=1.+(ce.w-.5)*.10*ga;o*=1.-.20*cv*(m==5.?.3:1.);o*=1.+(ns(vB*31.)-.5)*.10;o*=mix(vec3(1.),vec3(.80,.74,.70),(1.-smoothstep(.25,.7,g1))*.5); // 染色深淺
 o=mix(o,c*1.32+vec3(.07,.05,.03),clamp(wear,0.,1.)*.42*(1.-gv*.6));
 // 油蠟光澤：一層寬而柔，一層細碎、被顆粒打斷
 float nh=max(dot(N,normalize(L+E)),0.),pb=ga>.01?mix(1.,smoothstep(.02,.35,ce.z)*(.7+.6*ce.w),ga)*(1.-.75*cv):1.;float gl=m==9.?.55:m==10.?1.:.7;
 o+=vec3(1.,.87,.70)*(pow(nh,6.)*.13+smoothstep(.10,.9,pow(nh,26.))*.34*pb*(.55+.9*ns(vB*vec3(14.,9.,14.))))*gl*(1.-.45*clamp(wear,0.,1.));
 o*=1.-.16*smoothstep(.45,.95,1.-dot(N,E));
 // 縫線
 float st=0.,ln=0.;
 if(m==10.){float az=atan(abs(vB.x)-.468,vB.z+.02);vec2 yy=vec2(abs(vB.y-1.305),abs(vB.y-1.072));float q=min(yy.x,yy.y);st=(1.-smoothstep(.005,.011,q))*step(.35,fract(az*9.));
  float bk=abs(abs(vB.x)-.468);if(vB.z<0.&&vB.y<1.0&&vB.y>.2){ln=1.-smoothstep(.006,.014,bk);st=max(st,(1.-smoothstep(.004,.010,abs(bk-.034)))*step(.38,fract(vB.y*15.)));}}
 if(m==9.){vec2 q=vec2(abs(vB.x)-.7,vB.y-3.95);float al=dot(q,vec2(.3204,-.9473)),pr=dot(q,vec2(.9473,.3204));if(al<1.1&&vB.z<.32){float az=atan(pr,vB.z);st=(1.-smoothstep(.004,.010,min(abs(al-.885),abs(al-1.075))))*step(.38,fract(az*7.));}}
 o*=1.-.45*ln;o=mix(o,vec3(.86,.74,.55)*(.55+.45*a),st*.85);}
if(m==6.){o+=vec3(.12,.25,.3)*smoothstep(.1,-.6,N.y);}
if(cloth){o*=mix(1.,(1.+wv)*th,det);o*=1.-.38*sm;float fz=pow(1.-max(dot(N,E),0.),2.2);o=mix(o,mix(o,vec3(dot(o,vec3(.33)))*1.12+.06,.55),fz*.55);}
float rim=cloth||lea?0.:smoothstep(.70,.78,1.-dot(N,E))*smoothstep(-.1,.4,-N.x*-1.);o+=rim*.10*b;
o=mix(o,vec3(1.,.35,.3),flash*.5);gl_FragColor=vec4(o,1.);
#endif
}`;
const mk=out=>new THREE.ShaderMaterial({uniforms:uni,vertexShader:VS,fragmentShader:FS,skinning:true,extensions:{derivatives:true},side:out?THREE.BackSide:THREE.FrontSide,defines:out?{OUT:1}:{}});
const geo=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);
geo.setAttribute('position',F(O.pos,3));geo.setAttribute('bp',F(O.bp,3));geo.setAttribute('normal',F(O.nor,3));geo.setAttribute('onor',F(O.on,3));geo.setAttribute('color',F(O.col,3));geo.setAttribute('dat',F(O.dat,4));geo.setAttribute('uv',F(O.uv,2));
geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(O.si,4));geo.setAttribute('skinWeight',F(O.sw,4));geo.setIndex(new THREE.Uint32BufferAttribute(O.idx,1));
BD.forEach(b=>{const n=b[0],k=/^(head|ahoge)/.test(n)?'head':/^(pd|ua|la|ha)/.test(n)?'arm':/^(th|sh|ft)/.test(n)?'leg':n==='sword'?'sword':'body';if(n!=='root'){const p=MAP[k](V(b[2],b[3],b[4]));b[2]=p.x;b[3]=p.y;b[4]=p.z}});
const B={},list=BD.map(([n,p,x,y,z])=>{const b=new THREE.Bone();b.name=n;b.position.set(x,y,z);if(p){const q=BD[BI[p]];b.position.sub(V(q[2],q[3],q[4]));B[p].add(b)}B[n]=b;return b});
const hero=new THREE.Group();hero.add(B.root);hero.updateMatrixWorld(true);
const skel=new THREE.Skeleton(list),mesh=new THREE.SkinnedMesh(geo,mk(false)),line=new THREE.SkinnedMesh(geo,mk(true));
for(const q of [mesh,line]){q.frustumCulled=false;hero.add(q);q.bind(skel,new THREE.Matrix4())}
const TRI=O.idx.length/3;
