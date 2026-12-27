/* ===== 配件：耳環、後腰蝴蝶結、毛領、水手領結、葉子領 ===== */
function extras(){
  const X=GR.x||{};
  if(X.ear){mode='head';const E=X.ear;for(const s of[1,-1]){const p=[s*1.2,4.86,.2],o=(g,q)=>add(g,{w:'head',ol:.7,...q});
    o(sweep(t=>V(p[0],p[1]+.02+.06*Math.cos(t*PI*2),p[2]+.06*Math.sin(t*PI*2)),()=>V(1,0,0),()=>[.018,.018,2],14,6,true),{c:E.m,m:'metal'});
    if(E.k==='drop')o(xf(sell(.075,.13,.075,2,1.5,12,8),{t:[p[0],p[1]-.2,p[2]]}),{c:E.c,m:'gem'});
    if(E.k==='star')for(let i=0;i<5;i++){const a=i*PI*2/5+PI/2;o(cone([p[0],p[1]-.24,p[2]],[0,Math.sin(a),Math.cos(a)],.17,.075,4,.45),{c:E.c,m:'metal',ol:.5})}
    if(E.k==='moon')o(sweep(t=>{const a=lerp(-2.2,2.2,t);return V(p[0],p[1]-.24-.13*Math.cos(a),p[2]+.13*Math.sin(a))},()=>V(1,0,0),t=>{const k=.02+.05*Math.sin(t*PI);return[k,k*.7,2]},18,7),{c:E.c,m:'metal'});
    if(E.k==='ice'||E.k==='flame'){for(const[z,l]of[[-.07,.2],[0,.32],[.07,.2]])o(cone([p[0],p[1]-.08,p[2]+z],[0,E.k==='ice'?-1:-1,z*1.4],l,.055,5,.8),{c:tipC(E.c,'#ffffff',.35),m:'gem',ol:.5})}
  }}
  mode='body';
  if(X.bow){const c=X.bow,y=2.95,z=surf(PI,2.95).z-.16,W=q=>[['hips',.6],['chest',.4]],o=(g,q)=>add(g,{c,w:W,ol:.85,...q});
    for(const s of[1,-1]){o(xf(sell(.44,.27,.13,2.4,2,18,12),{t:[.42*s,y+.09,z-.04],r:[0,.35*s,.3*s]}));o(xf(sell(.22,.1,.05,2,2,12,8),{t:[.4*s,y+.09,z-.165],r:[0,.35*s,.3*s]}),{c:X.bow2||c,ol:0});
      add(sweep(poly([[.08*s,y-.05,z],[.26*s,y-.55,z-.2],[.42*s,y-1.15,z-.18]]),()=>V(0,.1,1),t=>[lerp(.1,.2,t),.03,3],14,8),{c,w:q=>[['hips',1]],ol:.85})}
    o(xf(sell(.14,.16,.13),{t:[0,y+.05,z-.08]}),{c:X.bow2||c})}
  if(X.fur){const c=X.fur;for(let i=0;i<13;i++){const a=i/13*PI*2;add(xf(sell(.23,.19,.23,2,2,12,8),{t:[.68*Math.sin(a),4.04+.09*Math.cos(a+PI)-.03*(i%2),.56*Math.cos(a)]}),{c,m:'fur',w:'chest',ol:.75})}}
  if(X.sailor){const c=X.sailor,z=surf(0,3.78).z+.12;for(const s of[1,-1]){add(xf(sell(.2,.12,.07,2.2,2,14,8),{t:[.2*s,3.82,z],r:[0,.2*s,.28*s]}),{c,w:'chest',ol:.8});add(sweep(poly([[.04*s,3.76,z],[.12*s,3.5,z+.04],[.18*s,3.22,z+.02]]),()=>V(0,0,1),t=>[lerp(.05,.1,t),.02,3],10,6),{c,w:'chest',ol:.8})}add(xf(sell(.08,.09,.08),{t:[0,3.8,z+.03]}),{c,w:'chest',ol:.7})}
  if(X.leaf){for(let i=0;i<16;i++){const a=i/16*PI*2+.2;add(cone([.5*Math.sin(a),4.12-.05*(i%2),.42*Math.cos(a)],[Math.sin(a),-.42-.3*(i%2),Math.cos(a)],.62,.17,4,.4),{c:tipC(i%2?'#6fae4a':'#4f8f3c','#cdea8a',.4),m:'leaf',w:'chest',ol:.75})}add(xf(sell(.12,.12,.08),{t:[0,3.98,surf(0,3.95).z+.16]}),{c:'#ffe27a',m:'gem',w:'chest',ol:.7})}
}
/* ===== 新帽子與髮飾 ===== */
function newHats(){const H=GR.head,o=(g,q)=>add(g,{w:'head',...q}),arc=(r,z0=.12)=>t=>{const e=lerp(-100,100,t)*D;return V(HC.x+HR[0]*r*Math.sin(e),HC.y+HR[1]*r*Math.cos(e),HC.z+z0-.2*Math.abs(Math.sin(e)))},an=t=>{const e=lerp(-100,100,t)*D;return V(Math.sin(e),Math.cos(e),.1)};
  if(H==='cat'){o(sweep(arc(1.33),an,()=>[.08,.05,3],44,8),{c:'#3b3440',m:'leather'});for(const s of[1,-1]){const b=[.66*s,6.5,.1],d=[.3*s,1,.02];for(const[l,r,c,z]of[[1.0,.42,'#3b3440',0],[.76,.28,'#f6a9ba',.15]])o(cone([b[0],b[1],b[2]+z],d,l,r,10,.6),{c,m:z?'soft':'fur',ol:z?0:.9})}}
  if(H==='flower'){o(sweep(hring(6.0,1.29),hout,()=>[.05,.05,2],60,8,true),{c:'#5f9c3c',m:'leaf',ol:.8});const C5=['#ff8fb0','#ffffff','#ffd35a','#b79cf5','#ff9d6a'];for(let i=0;i<15;i++){const t=i/15,p=hring(6.04,1.36)(t),d=hout(t),k=i%2?.1:.135,c=C5[i%5],u=V(0,1,0),r=u.clone().cross(d).normalize(),v=d.clone().cross(r).normalize();for(let j=0;j<5;j++){const a=j*PI*2/5;const q=p.clone().addScaledVector(r,Math.cos(a)*k).addScaledVector(v,Math.sin(a)*k);o(xf(sell(k*.8,k*.8,k*.55,2,2,8,6),{t:q.toArray()}),{c,m:'soft',ol:.5})}o(xf(sell(k*.55,k*.55,k*.55,2,2,8,6),{t:p.clone().addScaledVector(d,k*.5).toArray()}),{c:c==='#ffd35a'?'#c9762a':'#ffd35a',m:'soft',ol:0})}}
  if(H==='ribbon'){const y=6.78,z=.0,c='#e8475f';for(const s of[1,-1]){o(xf(sell(.52,.36,.16,2.4,2,18,12),{t:[.52*s,y+.2,z],r:[0,.15*s,.36*s]}),{c});o(xf(sell(.24,.13,.05,2,2,12,8),{t:[.5*s,y+.2,z+.15],r:[0,.15*s,.36*s]}),{c:'#b52a45',ol:0})}o(xf(sell(.17,.2,.17),{t:[0,y+.12,z+.03]}),{c:'#ff7d90'});}
  if(H==='helm'){const m=a=>lerp(92,68,ss(.1,.8,Math.cos(a)))*D,s='#c6ccda';o(grid(24,48,(v,u)=>{const a=u*PI*2;return hp(a,.001+v*m(a),1.43)},{capA:true,capB:true}),{c:s,m:'metal'});o(sweep(t=>hp(t*PI*2,m(t*PI*2),1.445),t=>hp(t*PI*2,m(t*PI*2),1).sub(HC).normalize(),()=>[.08,.04,3],60,8,true),{c:'#e8b445',m:'trim',ol:.8});
    o(sweep(t=>{const e=lerp(58,-84,t)*D;return V(0,HC.y+HR[1]*1.46*Math.cos(e),HC.z+HR[2]*1.46*Math.sin(e))},()=>V(1,0,0),()=>[.05,.07,3],26,8),{c:'#e8b445',m:'trim',ol:.8});
    for(let i=0;i<7;i++){const e=lerp(18,-62,i/6)*D,p=[0,HC.y+HR[1]*1.48*Math.cos(e),HC.z+HR[2]*1.48*Math.sin(e)];o(cone(p,[0,Math.cos(e)+.25,Math.sin(e)-.55],.75-.03*i,.19,6,.42),{c:tipC('#c4283a','#ff8a7a',.35),m:'soft',ol:.8,w:'ahoge'})}
    for(const k of[1,-1]){const a=k*88*D,p=hp(a,82*D,1.47);o(xf(sell(.2,.2,.07),{t:p.toArray(),r:[0,k*PI/2,0]}),{c:'#e8b445',m:'metal',ol:.8})}}
  if(H==='goggle'){band2(6.0,1.28,'#5a3f30',.1);for(const s of[1,-1]){const a=s*.33,p=V(1.3*Math.sin(a),6.06,1.34*Math.cos(a)-.05);o(xf(sell(.29,.27,.12,2.4,2,18,10),{t:p.toArray(),r:[-.3,a,0]}),{c:'#b8793a',m:'metal'});o(xf(sell(.21,.19,.1,2.2,2,16,8),{t:p.clone().add(V(.04*s,.02,.07)).toArray(),r:[-.3,a,0]}),{c:'#7fe0f0',m:'gem',ol:.4})}}
  if(H==='halo'){o(sweep(t=>V(.78*Math.sin(t*PI*2),7.35,.78*Math.cos(t*PI*2)-.1),t=>V(Math.sin(t*PI*2),0,Math.cos(t*PI*2)),()=>[.07,.06,2],40,8,true),{c:'#ffe88a',m:'glow',ol:0})}
}
function band2(y,r,c,h){add(sweep(t=>V((r+.03)*Math.sin(t*PI*2),y+.04*Math.cos(t*PI*2),(r+.05)*Math.cos(t*PI*2)-.05),t=>V(Math.sin(t*PI*2),.2,Math.cos(t*PI*2)),()=>[h,.035,4],50,8,true),{c,m:'leather',w:'head',ol:.8})}
