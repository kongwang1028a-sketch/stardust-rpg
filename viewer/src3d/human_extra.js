/* ===== 其他髮型 ===== */
function strand(pts,w,th,{tone=0,wt,k=.45}={}){const P=poly(pts),A=C3(K.hair),B=C3(K.hairD),Dk=C3(K.hairK);
  const g=sweep(P,t=>{const q=P(t);return V(q.x,.15,q.z+.05).normalize()},t=>{const s=t<k?lerp(.75,1,ss(0,k,t)):Math.pow(Math.max(0,1-((t-k)/(1-k))**2.2),.7);return[Math.max(.005,w*s),Math.max(.005,th*(.5+.5*s)*(t>.9?(1-t)/.1*.9+.1:1)),1.8]},26,12);
  add(g,{uv:huv(),c:(q,n,i,g)=>{const t=Math.min(1,Math.floor(i/g.cols)/(g.rows-1)),e=Math.abs(Math.cos((i%g.cols)/g.cols*PI*2));return A.clone().lerp(B,clamp(tone+.35*ss(.55,1,t),0,1)).lerp(Dk,.5*ss(.74,1,e))},m:'hair',w:wt||(q=>{const t=ss(4.7,3.7,q.y);return[['head',1-t*.75],['chest',t*.75]]}),ol:.8})}
function extraHair(tuft){
  if(C.hair==='mage'||C.hair==='healer'){const long=C.hair==='mage';
    // 後面長髮：兩層波浪
    for(let i=0;i<9;i++){const k=i-4,a=PI+k*.36,x=Math.sin(a),z=Math.cos(a),e=long?2.35+.14*Math.abs(k)+(i%2)*.22:3.75+(i%2)*.12,s=k<0?-1:1;
      const f=(y,r,w=0)=>[x*r+Math.cos(a)*w,y,z*r-Math.sin(a)*w-.05];
      strand([f(6.2,.62),f(5.7,1.03),f(5.0,1.13),f(4.3,1.0+.05*Math.abs(k),.05),f(lerp(4.3,e,.5),1.12+.05*Math.abs(k),-.13),f(e+.2,1.2+.06*Math.abs(k),.16),f(e-.05,1.3+.05*Math.abs(k),.2*s)],long?.35:.33,.15,{tone:.1+(i%2)*.18,k:.6})}
    for(let i=0;i<6;i++){const k=i-2.5,a=PI+k*.5,x=Math.sin(a),z=Math.cos(a),e=long?3.1+(i%2)*.4:4.0;
      strand([[x*.3,6.55,z*.3],[x*.98,6.1,z*.98],[x*1.24,5.2,z*1.24],[x*1.18,4.4,z*1.18],[x*1.2,e+.3,z*1.2],[x*1.34,e,z*1.34]],.36,.13,{tone:(i%2)*.12,k:.55})}
    for(const s of[1,-1]){ // 臉側長鬢
      lock(s*66,40,s*74,120,1.1,.16,{tone:.2,bul:.06,th:.09});
      const e=long?2.95:3.9;strand([[s*.55,6.35,.3],[s*1.0,5.7,.32],[s*1.06,5.0,.3],[s*.98,4.4,.34],[s*(long?1.0:.92),lerp(4.4,e,.6),.5],[s*(long?1.12:.8),e,.52]],.2,.11,{tone:.05,k:.55});
      strand([[s*.6,6.3,0],[s*1.12,5.7,.02],[s*1.2,5.0,-.05],[s*1.14,4.4,-.05],[s*1.16,e+.55,.08],[s*1.32,e+.2,.05]],.27,.13,{tone:.18,k:.55});
    }
    // 瀏海：柔順、微微往兩邊分
    for(const[a0,a1,e,r,w,cu]of[[4,-40,98,1.17,.24,-8],[6,-22,92,1.17,.23,-8],[8,-5,90,1.15,.19,-5],[10,9,87,1.15,.14,3],[12,25,92,1.17,.22,8],[14,44,99,1.18,.24,9],[0,-60,108,1.2,.24,-9],[18,62,108,1.2,.24,9]])lock(a0,16,a1,e,r,w,{bul:.1,cur:cu,th:.11});
    for(const s of[1,-1])lock(s*20,8,s*84,86,1.24,.34,{bul:.13,cur:s*-10,th:.14});
    for(let i=0;i<6;i++){const a=i*60+20;lock(a,2,a+10,62,1.14,.36,{r0:1.04,bul:.1,th:.1,cur:8})}
    if(!long){ // 胸前兩條辮子
      for(const s of[1,-1]){const P=poly([[s*.9,4.75,.42],[s*.86,4.2,.56],[s*.72,3.75,.62],[s*.66,3.25,.66]]);for(let i=0;i<7;i++){const t=i/7,p=P(t+.05);add(xf(sell(.135-.008*i,.115,.115,2,2,12,8),{t:[p.x+s*(i%2?.03:-.03),p.y,p.z],r:[0,0,(i%2?.5:-.5)]}),{c:i%2?K.hair:K.hairD,m:'hair',w:'chest',ol:.7})}
        const p=P(.98);add(xf(sell(.1,.05,.1),{t:[p.x,p.y+.04,p.z]}),{c:'#e8788f',w:'chest',ol:.6});add(cone([p.x,p.y,p.z],[0,-1,.1],.24,.1,6,1),{c:K.hair,m:'hair',w:'chest',ol:.7})}}
  }
  if(C.hair==='old'){ // 鬍子
    for(let i=0;i<9;i++){const k=(i-4)/4,a=k*1.15,x=Math.sin(a)*.8,z=Math.cos(a)*.78;const y=4.62+.34*Math.abs(k)**1.5,l=.62-.26*Math.abs(k);
      strand([[x*.98,y+.05,z*.96],[x*1.06,y-.15,z*1.1],[x*.95,y-l*.7,z*1.1],[x*.8,y-l,z*1.02]],.17,.09,{tone:(i%2)*.25,wt:'head',k:.5})}
    for(const s of[1,-1])strand([[s*.03,4.76,.98],[s*.17,4.77,1.0],[s*.33,4.68,.94],[s*.45,4.6,.86]],.075,.06,{wt:'head',k:.4});
  }
}
function headgear(){
  mode='head';
  const hat=({c,front=0,side=0,back=0,rF=1.8,rS=1.75,rB=1.75,y0=6.02,wv=.05,pts,rad,trim,cD})=>{
    const yb=(a,r)=>{const e=Math.max(0,r-1.12)/.7,f=Math.cos(a);return y0+e*(f>0?front*f*f:back*f*f)+e*side*Math.sin(a)**2+wv*e*Math.sin(3*a+1.2)};
    const rm=a=>{const f=Math.cos(a);return Math.hypot(rS*Math.sin(a),(f>0?rF:rB)*f)};
    const pt=(a,t,o=0)=>{const r=lerp(1.1,rm(a),t);return V(r*Math.sin(a),yb(a,r)+o,r*Math.cos(a)-.05)};
    add(grid(22,60,(v,u)=>{const inn=v>.5,t=inn?(1-v)*2:v*2;return pt(u*PI*2,t,inn?-.05:.03)},{wrapV:true}),{c:(q,n)=>n.y<-.1?C3(cD||c).multiplyScalar(.8):C3(c),w:'head',ao:(q,n)=>n.y<-.1?.75:1});
    if(trim)add(sweep(t=>pt(t*PI*2,1),()=>V(0,1,0),()=>[.05,.05,2.4],90,8,true),{c:trim,m:'trim',w:'head',ol:.8});
    const P=poly(pts);add(sweep(P,()=>V(0,.2,1),t=>{const r=interp(rad.map(x=>[x]),t)[0]*(1+.035*Math.sin(t*22))*(t<.02?.96:1);return[r,r*1.02,2.05]},40,40),{c,w:q=>{const t=ss(6.9,7.5,q.y);return[['head',1-t],['ahoge',t]]}});
    return pt};
  const band=(y,r,c,h=.09)=>add(sweep(t=>V((r+.03)*Math.sin(t*PI*2),y+.04*Math.cos(t*PI*2),(r+.05)*Math.cos(t*PI*2)-.05),t=>V(Math.sin(t*PI*2),.2,Math.cos(t*PI*2)),()=>[h,.035,4],56,10,true),{c,m:'leather',w:'head',ol:.8});
  if(is.mage){
    hat({c:K.hat,cD:K.hatD,front:.34,back:-.12,side:-.06,y0:5.94,rF:1.68,rS:1.92,rB:1.9,trim:K.gold,pts:[[0,5.88,-.05],[0,6.42,-.08],[.02,6.95,-.16],[.1,7.4,-.3],[.34,7.72,-.44],[.66,7.74,-.52],[.92,7.5,-.52]],rad:[1.28,1.14,.86,.58,.37,.22,.03]});
    band(6.13,1.25,K.lea,.12);add(xf(frame(.17,.15,.04),{t:[.25,6.19,1.27],r:[-.15,.24,0]}),{c:K.gold,m:'metal',w:'head',ol:.8});
  }
  if(is.archer){
    hat({c:K.hat,cD:K.hatD,front:-.05,back:.42,side:.40,rF:1.95,rS:1.6,rB:1.5,wv:.02,y0:5.92,pts:[[0,5.86,-.05],[0,6.35,-.06],[0,6.82,-.1],[.02,7.16,-.2],[.05,7.36,-.34]],rad:[1.27,1.2,.98,.62,.05]});
    band(6.1,1.25,K.leaD,.1);
    const F=poly([[1.12,6.12,.42],[1.36,6.6,.3],[1.55,7.1,.02],[1.62,7.5,-.4]]),fc=[C3('#d9443a'),C3('#f6e3d3')];
    add(sweep(F,()=>V(.8,-.2,.6),t=>{const k=Math.sin(Math.min(1,t*1.02+.05)*PI)**.6;return[Math.max(.01,.2*k*(1-.08*Math.abs(Math.sin(t*26)))),.022,2.6]},34,10),{c:(q,n,i,g)=>Math.floor(i/g.cols)/g.rows<.34?fc[1]:fc[0],m:'soft',w:'head',ol:.8});
    add(sweep(t=>F(t).add(V(.015,0,.02)),()=>V(.8,-.2,.6),()=>[.022,.035,2],16,6),{c:'#8e2a25',m:'soft',w:'head',ol:0});
    add(xf(sell(.09,.09,.06),{t:[1.13,6.12,.55],r:[0,1,0]}),{c:K.gold,m:'metal',w:'head',ol:.7});
  }
  if(is.heal){
    const arc=(o,y=0)=>t=>{const e=lerp(-100,100,t)*D,r=1.27+o;return V(HC.x+HR[0]*r*Math.sin(e),HC.y+HR[1]*r*Math.cos(e),HC.z+.22+y-.25*Math.abs(Math.sin(e)))},nn=t=>{const e=lerp(-100,100,t)*D;return V(Math.sin(e),Math.cos(e),.1)};
    add(sweep(arc(0),nn,()=>[.17,.045,4],56,12),{c:'#fffaf4',w:'head'});for(const z of[.17,-.17])add(sweep(arc(.02,z),nn,()=>[.04,.045,2.6],56,8),{c:'#ef9db0',m:'trim',w:'head',ol:.6});
    const hx=.86,hy=6.42,hz=.52;for(const s of[1,-1])add(xf(sell(.15,.23,.09),{t:[hx+.09*s,hy+.02*s*-1,hz],r:[-.15,.55,.62*s-.35]}),{c:'#ee6483',m:'soft',w:'head',ol:.8});
  }
  if(is.shop){
    const m=a=>lerp(74,66,ss(-.2,.9,Math.cos(a)))*D;add(grid(22,48,(v,u)=>{const a=u*PI*2;return hp(a,.001+v*m(a),1.2+.02*Math.sin(a*7+v*5)*v)},{capA:true,capB:true}),{c:K.hat,w:'head'});
    add(sweep(t=>hp(t*PI*2,m(t*PI*2)+.02,1.215),t=>hp(t*PI*2,m(t*PI*2),1).sub(HC).normalize(),()=>[.1,.04,3],60,10,true),{c:K.hatD,w:'head',ol:.8});
    add(xf(sell(.16,.14,.12),{t:[.2,5.75,-1.3]}),{c:K.hatD,w:'head'});for(const[x,y]of[[.05,-1],[.7,-.8]])add(cone([.2,5.72,-1.32],[x,y,-.25],.62,.17,6,.35),{c:K.hat,w:'head',ol:.8});
  }
  mode='body';
}
/* ===== 布料：從 a0 方向開口的薄殼，帶波浪 ===== */
function drape({R,gap,wave=0,n=6,c,cIn,trim,w,rows=16,cols=70,th=.05,a0=0,tw=.05,m='cloth',inAO=.4}){
  const pt=(t,a,o)=>{const q=R(t),k=1+wave*t*Math.sin(a*n+.6),e=q.slice();e[3]=e[3]*k+o;e[4]=e[4]*k+o;return ringPt(e,a+a0)};
  add(grid(rows*2,cols,(v,u)=>{const inn=v>.5,t=inn?(1-v)*2:v*2,g=gap(t);return pt(t,g+u*(PI*2-2*g),inn?-th:0)},{wrapU:false,wrapV:true}),{c:(q,s)=>s.x*q.x+s.z*q.z<-.02?C3(cIn||c):C3(c),w,m,ao:(q,s)=>s.x*q.x+s.z*q.z<-.02?inAO:1-.25*ss(R(0)[0]-.18,R(0)[0],q.y)});
  if(trim){const pts=[];for(let i=0;i<=10;i++)pts.push([i/10,gap(i/10)]);const g=gap(1);for(let i=1;i<60;i++)pts.push([1,g+(PI*2-2*g)*i/60]);for(let i=10;i>=0;i--)pts.push([i/10,PI*2-gap(i/10)]);
    const at=t=>{const f=clamp(t,0,1)*(pts.length-1),i=Math.min(pts.length-2,Math.floor(f)),a=pts[i],b=pts[i+1];return[lerp(a[0],b[0],f-i),lerp(a[1],b[1],f-i)]};
    add(sweep(t=>{const e=at(t);return pt(e[0],e[1],-.01)},t=>outN(at(t)[1]+a0),()=>[tw,.035,3],150,8),{c:trim,m:'trim',w,ol:.8})}
}
function outfit(){
  mode='body';const lw=(k,a=2.9,b=1.5)=>q=>legMix(q,k*ss(a,b,q.y));
  const brooch=(y,c,r=.1)=>{const z=surf(0,3.95).z+.13;add(xf(sell(r*1.35,r*1.35,.05,2.6,2.6),{t:[0,y,z]}),{c:K.gold,m:'metal',w:'chest',ol:.8});add(xf(sell(r,r,.07),{t:[0,y,z+.02]}),{c,m:'gem',w:'chest',ol:.6})};
  if(is.mage){
    drape({R:t=>[lerp(3.0,1.72,t),0,0,lerp(.5,.92,t),lerp(.38,.76,t),2.1],gap:()=>.002,wave:.05,n:14,c:'#f7f0ee',cIn:'#d8cfe0',trim:'#e9dde8',tw:.04,w:lw(.6)});
    drape({R:t=>[lerp(3.14,1.28,t),0,-.04*t,lerp(.61,1.2,t**.9),lerp(.44,1.02,t**.9),2.1],gap:t=>.05+.62*t**1.1,wave:.045,n:7,c:K.blue,cIn:K.blueD,trim:K.gold,w:lw(.62)});
    for(const a of[.95,1.75,-.95,-1.75,PI]){const q=[1.62,0,-.03,1.135,.955,2.1],p=ringPt(q,a);add(xf(sell(.1,.17,.03,1.3,1.3,8,6),{t:[p.x,p.y,p.z],r:[-.22,Math.atan2(Math.sin(a)*.8,Math.cos(a)*1.2),0]}),{c:K.gold,m:'trim',w:lw(.62),ol:.5})}
    const cw=q=>{const k=.4*ss(.6,1.0,Math.abs(q.x));return[['chest',1-k],[q.x>0?'uaL':'uaR',k]]};
    drape({R:t=>[lerp(4.2,3.28,t),0,lerp(-.03,-.02,t),lerp(.42,1.1,Math.sin(t*PI*.5)**.85),lerp(.36,.72,t**.8),2.2],gap:t=>.12+.3*t**1.4,wave:.03,n:8,c:K.blue,cIn:K.blueD,trim:K.gold,w:cw});
    brooch(3.98,'#a14fe0',.12);
    add(sweep(t=>surf(0,lerp(3.75,3.2,t),.014),()=>V(0,0,1),()=>[.05,.02,3],14,8),{c:K.gold,m:'trim',w:bodyW,ol:.6});
  }
  if(is.heal){
    drape({R:t=>[lerp(3.14,.72,t),0,0,lerp(.61,1.12,t**.85),lerp(.44,.98,t**.85),2.1],gap:()=>.002,wave:.05,n:9,c:K.blue,cIn:'#d9cfd6',trim:'#e8a0b0',tw:.07,w:lw(.66,2.9,1.2)});
    drape({R:t=>[lerp(3.1,1.25,t),0,.015,lerp(.635,1.06,t**.85),lerp(.47,.96,t**.85),2.1],gap:()=>PI-.62,a0:PI,wave:.02,c:'#f7c9d2',cIn:'#e8a9b6',trim:'#ffffff',tw:.045,w:lw(.66,2.9,1.2)});
    drape({R:t=>[lerp(4.18,3.55,t),0,-.02,lerp(.42,.93,Math.sin(t*PI*.5)**.9),lerp(.36,.6,t**.8),2.2],gap:t=>.1+.35*t,wave:.02,c:'#f7c9d2',cIn:'#e8a9b6',trim:'#ffffff',w:q=>{const k=.35*ss(.6,.95,Math.abs(q.x));return[['chest',1-k],[q.x>0?'uaL':'uaR',k]]}});
    brooch(3.98,'#ff7f9c',.11);
  }
  if(is.shop){
    drape({R:t=>[lerp(3.14,2.2,t),0,0,lerp(.61,.86,t),lerp(.44,.7,t),2.1],gap:t=>.03+.2*t,wave:.02,c:K.blue,cIn:K.blueD,w:lw(.45,2.85,2.2)});
    drape({R:t=>[lerp(3.8,1.75,t),0,.02,interp([[.645],[.66],[.72],[.86],[.9]],t)[0],interp([[.46],[.49],[.56],[.72],[.78]],t)[0],2.1],gap:t=>PI-lerp(.55,.85,ss(.1,.45,t)),a0:PI,c:'#e9dcc0',cIn:'#c9b999',trim:'#b98a52',tw:.035,w:q=>q.y>3.1?bodyW(q):legMix(q,.5*ss(2.85,1.9,q.y))});
    for(const s of[1,-1]){add(sweep(t=>{const a=lerp(.55,2.7,t)*s,y=3.78+.36*Math.sin(t*PI);const p=surf(clamp(Math.abs(a),0,PI)*s,Math.min(4.05,y),.03);return p},t=>V(.3*s,1,.2),()=>[.06,.025,3],24,8),{c:'#b98a52',m:'leather',w:'chest',ol:.7})}
    // 大背包、鋪蓋、瓶子
    const bp=(g,o)=>add(xf(g,{t:[0,3.35,-.86]}),{w:'chest',...o});
    bp(sell(.7,.72,.42,3.2,3.2,30,20),{c:'#a8743f',m:'leather'});bp(xf(sell(.73,.3,.46,3,3,30,14),{t:[0,.52,.0]}),{c:'#8a5a30',m:'leather'});
    for(const s of[-.32,.32]){bp(xf(sell(.06,.42,.03,4,4),{t:[s,.25,-.45]}),{c:K.leaD,m:'leather',ol:.6});bp(xf(frame(.07,.07,.02),{t:[s,-.05,-.47]}),{c:K.gold,m:'metal',ol:.6})}
    bp(xf(sell(.86,.2,.2,3,2,22,14),{t:[0,1.0,0]}),{c:'#6f8f6a'});for(const s of[-.4,.4])bp(xf(sell(.05,.215,.215),{t:[s,1.0,0]}),{c:K.leaD,m:'leather',ol:.5});
    bp(xf(loft([[-.28,0,0,.1,.1],[-.25,0,0,.15,.15],[.05,0,0,.15,.15],[.14,0,0,.06,.06],[.26,0,0,.06,.06]],14,12),{t:[.82,-.2,0]}),{c:'#d9485a',m:'gem',ol:.8});bp(xf(sell(.075,.05,.075),{t:[.82,.08,0]}),{c:'#c49a63',m:'wood',ol:.6});
  }
  if(is.archer){
    // 皮肩片與箭筒
    for(const s of['L','R']){const k=s==='L'?1:-1;mode='arm';const d=grid(16,26,(v,u)=>{const inn=v>.5,t=inn?(1-v)*2:v*2,e=inn?.03:0,a=u*PI*2,f=.02+t*PI*.5;return V((.36-e)*Math.sin(f)*Math.sin(a),(.3-e)*Math.cos(f),(.38-e)*Math.sin(f)*Math.cos(a))},{capA:true});const g=xf(d,{t:[.8,3.84,0],r:[0,0,-.42]});add(k>0?g:mir(g),{c:K.lea,m:'leather',w:'pd'+s});}
    mode='body';
    const Q=(g,o)=>add(xf(g,{t:[.12,3.5,-.68],r:[.08,0,-.62]}),{w:'chest',...o});
    Q(loft([[-.85,0,0,.12,.1],[-.82,0,0,.2,.17],[0,0,0,.225,.19],[.72,0,0,.25,.21],[.74,0,0,.2,.16],[.55,0,0,.18,.14]],24,18),{c:K.lea,m:'leather'});
    for(const y of[-.6,.55])Q(sweep(t=>V((.245+.01*y)*Math.sin(t*PI*2),y,(.21+.01*y)*Math.cos(t*PI*2)),t=>V(Math.sin(t*PI*2),0,Math.cos(t*PI*2)),()=>[.05,.02,3],30,8,true),{c:K.leaD,m:'leather',ol:.6});
    [[-.09,.05,.1],[.08,.06,0],[0,-.05,.14],[-.11,-.05,.04],[.11,-.05,.08]].forEach(([x,z,e])=>{Q(xf(sell(.016,.45,.016,2,3,8,6),{t:[x,.75+e,z]}),{c:'#d8b98a',m:'wood',ol:.4});for(let j=0;j<3;j++){const a=j*2.09;Q(cone([x+.0*Math.cos(a),1.0+e,z],[Math.cos(a)*.35,1,Math.sin(a)*.35],.26,.05,4,.3),{c:'#f3ece0',m:'soft',ol:.5})}});
  }
}
function weapon(){
  mode='sword';const stick=(pts,r,o)=>{const P=poly(pts.map(p=>gp(...p).toArray()));add(sweep(P,()=>GO,t=>{const k=typeof r==='function'?r(t):r;return[k,k,2.1]},o.rows||34,10),{w:'sword',m:'wood',uv:wuv(5),...o})};
  if(C.wep==='staff'){
    const wd='#8f623b';stick([[-3.25,0,0],[-2.4,.03,.02],[-1.4,-.02,-.02],[-.3,0,0],[.6,0,0],[1.4,.04,-.02],[1.95,-.02,.03],[2.2,0,0]],t=>.062+.02*Math.sin(t*31)*.4+.03*ss(.8,1,t),{c:wd,rows:46});
    add(xf(sell(.1,.1,.1),{t:gp(2.05,0,0).toArray()}),{c:K.gold,m:'metal',w:'sword',ol:.7});
    const claw=[[0,1],[2.1,1.08],[4.2,.95]];claw.forEach(([a,l],i)=>{const c=Math.cos(a),s=Math.sin(a);stick([[2.05,0,0],[2.2,.22*c,.22*s],[2.55,.42*c*l,.42*s*l],[2.95,.36*c,.36*s],[3.2,.16*c+.1*s,.16*s-.1*c]],t=>lerp(.085,.02,t**1.4),{c:wd,rows:18})});
    const o=gp(2.62,0,0);add(xf(sell(.29,.29,.29,2,2,26,18),{t:o.toArray()}),{c:'#a862ef',m:'gem',w:'sword'});add(xf(sell(.10,.07,.06),{t:o.clone().add(V(-.1,.14,.2)).toArray()}),{c:'#f3dcff',m:'glow',w:'sword',ol:0});
    for(const a of[-.42,.42])stick([[a-.045,0,0],[a+.045,0,0]],.085,{c:K.leaD,m:'leather',rows:6});
  }
  if(C.wep==='bow'){
    const wd='#a86f3c',S=[[-1.78,0,.36],[-1.68,0,.56],[-1.35,0,.46],[-.8,0,.12],[-.3,0,-.03],[0,0,0],[.3,0,-.03],[.8,0,.12],[1.35,0,.46],[1.68,0,.56],[1.78,0,.36]];
    stick(S,t=>{const k=Math.abs(t-.5)*2;return lerp(.082,.032,k**1.2)},{c:wd,rows:60});stick([[-.2,0,-.01],[.2,0,-.01]],.098,{c:K.leaD,m:'leather',rows:8});
    for(const s of[1,-1])stick([[.75*s,0,.09],[.86*s,0,.155]],.088,{c:K.gold,m:'metal',rows:6});
    const u=.57,e=BD.find(b=>b[0]==='str'),p=gp(0,0,u);e[2]=p.x;e[3]=p.y;e[4]=p.z;
    add(sweep(t=>gp(lerp(-1.67,1.67,t),0,u),()=>GO,()=>[.013,.013,2],28,8),{c:'#efe6d2',m:'soft',ol:.35,w:q=>{const a=Math.abs(q.clone().sub(HAND).dot(GA))/1.67;return[['str',1-a],['sword',a]]}});
    // 箭：黏在弓弦上，拉弓時才出現
    add(sweep(t=>gp(0,.02,u-t*1.95),()=>GO,()=>[.022,.022,2],10,8),{c:'#d8b98a',m:'wood',w:'str',ol:.5});add(cone(gp(0,.02,u-1.9).toArray(),GU.clone().negate().toArray(),.26,.075,4,.4),{c:'#dfe3ea',m:'metal',w:'str',ol:.6});
    for(const s of[0,2.1,4.2]){const d=GA.clone().multiplyScalar(Math.cos(s)).addScaledVector(GO,Math.sin(s)).addScaledVector(GU,-.4);add(cone(gp(0,.02,u-.32).toArray(),d.addScaledVector(GU,1.3).toArray(),.32,.05,4,.25),{c:'#d9443a',m:'soft',w:'str',ol:.5})}
  }
  mode='body';
}
