s=open('body.js').read()
def cut(a,b=None,i0=0):
    i=s.index(a,i0);return s[i:(s.index(b,i) if b else len(s))]
def rep(t,a,b,n=1):
    assert t.count(a)==n,(t.count(a),a[:80]);return t.replace(a,b)
# ---------- core
tools=cut("const PI=Math.PI,V=","const $=id=>")
geo=cut("/* ===== 幾何產生器","/* ===== 身材比例")
addf=cut("const M={cloth:0","/* ===== 色票")
shader=cut("const VS=`","const mk=out=>")
core="let LOD=1,O,BI,MAP,mode='id',BS=1;\nconst newO=()=>O={bp:[],pos:[],nor:[],on:[],col:[],dat:[],uv:[],si:[],sw:[],idx:[]};\n"+tools+geo+addf+shader
core=rep(core,"glove:9,boot:10}","glove:9,boot:10,soft:11,fur:12,stone:13,wood:14,leaf:15,glow:16,roof:17,plaster:18,water:19}")
core=rep(core,"O.bp.push(q.x,q.y,q.z)","O.bp.push(q.x*BS,q.y*BS,q.z*BS)")
core=rep(core,"W[j]?BI[W[j][0]]:0","W[j]&&BI?BI[W[j][0]]||0:0")
# VS：支援實例化與霧
core=rep(core,"#include <skinbase_vertex>","""#ifdef USE_INSTANCING
mat4 IM=instanceMatrix;
#else
mat4 IM=mat4(1.);
#endif
#ifdef USE_SKINNING
#include <skinbase_vertex>
#endif""")
core=rep(core,"#include <skinnormal_vertex>\nmat3 Q=normalMatrix*mat3(skinMatrix);","""#ifdef USE_SKINNING
#include <skinnormal_vertex>
mat3 Q=normalMatrix*mat3(skinMatrix);
#else
mat3 Q=normalMatrix*mat3(IM);objectNormal=mat3(IM)*objectNormal;
#endif
#ifdef SWAY
vS=IM[3].x*.7+IM[3].z*.4;
#endif
""")
core=rep(core,"#include <skinning_vertex>","""#ifdef USE_SKINNING
#include <skinning_vertex>
#endif
#ifdef SWAY
transformed.x+=sin(tm*1.3+vS)*.022*max(0.,position.y-.8);transformed.z+=cos(tm*1.1+vS)*.014*max(0.,position.y-.8);
#endif""")
core=rep(core,"modelViewMatrix*vec4(transformed,1.)","modelViewMatrix*IM*vec4(transformed,1.)")
core=rep(core,"uniform float ow;\nvoid","uniform float ow;\n#ifdef SWAY\nuniform float tm;float vS;\n#endif\nvoid")
core=rep(core,"uniform float flash,tm,det;","uniform float flash,tm,det;uniform vec3 fogC,tint;uniform vec2 fogR;")
core=rep(core,"+flash*.3,1.);\n","+flash*.3,1.);\n")
core=rep(core,"gl_FragColor=vec4(mix(vC*vec3(.36,.25,.25),vec3(.22,.12,.09),.45)+flash*.3,1.);","if(vD.x>15.5&&vD.x<16.5)discard;gl_FragColor=vec4(mix(mix(vC*vec3(.36,.25,.25),vec3(.22,.12,.09),.45)+flash*.3,fogC,smoothstep(fogR.x,fogR.y,vP.z)),1.);")
core=rep(core,"o=mix(o,vec3(1.,.35,.3),flash*.5);gl_FragColor=vec4(o,1.);","o=mix(o*tint,vec3(1.,.35,.3),flash*.5);gl_FragColor=vec4(mix(o,fogC,smoothstep(fogR.x,fogR.y,vP.z)),1.);")
# 頭髮陰影依髮色
core=rep(core,"if(m==2.){s1=vec3(.93,.80,.62);s2=vec3(.80,.60,.42);}","float wm=smoothstep(.06,.4,c.r-c.b),lu=dot(c,vec3(.33));if(m==2.){s1=mix(vec3(.86,.83,.93),vec3(.93,.80,.62),wm);s2=mix(vec3(.68,.64,.82),vec3(.80,.60,.42),wm);}")
core=rep(core,"o=mix(o,o*vec3(1.05,1.0,.88)+vec3(.05,.035,0.),","o=mix(o,mix(o*1.03,o*vec3(1.05,1.0,.88)+vec3(.05,.035,0.)*lu*1.4,wm),")
core=rep(core,"o=mix(o,vec3(1.,.95,.76),k*.72);","o=mix(o,mix(vec3(1.),vec3(1.,.95,.76),wm)*mix(.55,1.,smoothstep(.2,.6,lu)),k*mix(.4,.72,smoothstep(.2,.6,lu)));")
# 新材質
core=rep(core,"if(m==6.){o+=vec3(.12,.25,.3)*smoothstep(.1,-.6,N.y);}","""if(m==6.){o+=vec3(.12,.25,.3)*smoothstep(.1,-.6,N.y);}
if(m>10.5){vec3 nb=normalize(vM),an=abs(nb);bool sx=an.x>an.z,sy=an.y>.72;vec2 uv=sy?vB.xz:sx?vB.zy:vB.xy;
 vec3 cs=c*vec3(.58,.54,.68),cm=c*vec3(.80,.77,.85);float dd=d;
 if(m==12.){float f=ns(vec3(vB.x*13.,vB.y*4.+vB.z*3.,vB.z*13.));dd+=(f-.5)*.16*(.4+.6*det);o=mix(cs,mix(cm,c,smoothstep(.52,.58,dd)),smoothstep(.33,.38,dd));o*=1.+(f-.5)*.12;}
 if(m==13.){vec4 k=cel(uv*1.5+.5*ns(vB*1.3));float sp=ns(vB*24.),cr=1.-smoothstep(0.,.035,abs(ns(vB*1.5)-.5));dd+=(g1-.5)*.12;o=mix(cs,mix(cm,c,smoothstep(.51,.56,dd)),smoothstep(.34,.39,dd));
  o*=1.+(k.w-.5)*.12;o*=1.-.18*cr;o*=1.+(sp-.5)*.15;o=mix(o,o*1.14+.02,smoothstep(.72,.8,ns(vB*9.+3.))*.5);}
 if(m==14.){float gr=ns(vec3(vU.x*7.,vU.y*1.1,3.)),fi=ns(vec3(vU.x*26.,vU.y*2.2,5.)),ln=1.-smoothstep(0.,.06,abs(gr-.5));dd+=(gr-.5)*.10;o=mix(cs,mix(cm,c,smoothstep(.51,.56,dd)),smoothstep(.34,.39,dd));
  o*=1.-.26*ln;o*=1.+(fi-.5)*.18;}
 if(m==15.){vec2 q=uv*2.6+vec2(ns(vB*1.1),ns(vB*1.1+4.))*1.2;vec4 k=cel(q);float cl2=ns(vB*.9);dd+=(k.w-.5)*.20+(cl2-.5)*.22;float hi=smoothstep(.70,.76,dd);
  o=mix(c*vec3(.44,.56,.62),mix(c*(c.b>.72?vec3(.74,.82,.92):vec3(.70,.82,.74)),c,smoothstep(.50,.56,dd)),smoothstep(.34,.40,dd));o=mix(o,c.b>.72?vec3(1.):c*vec3(1.16,1.12,.92)+vec3(.05,.05,0.),hi);o*=1.-.09*(1.-smoothstep(.02,.12,k.z));}
 if(m==16.){o=c*(1.02+.10*sin(tm*2.6));o=mix(o,vec3(1.),smoothstep(.55,.95,dot(N,E))*.45);}
 if(m==17.){float rw=floor(vU.y),fx=fract(vU.x+.5*mod(rw,2.))-.5,fy=fract(vU.y);float id=h(vec3(floor(vU.x+.5*mod(rw,2.)),rw,2.));float ed=fy-(.18+1.5*fx*fx);
  o=mix(cs,mix(cm,c,smoothstep(.50,.56,d)),smoothstep(.34,.39,d))*(.90+.22*id);o*=1.-.38*(1.-smoothstep(0.,.10,abs(ed)))-.16*(1.-smoothstep(.0,.35,abs(fy-.98)))*step(0.,ed);o*=ed<0.?.86:1.;o*=1.+(ns(vB*17.)-.5)*.12;}
 if(m==18.){float pt=smoothstep(.62,.72,ns(vB*.8+1.));o=mix(cs,mix(cm,c,smoothstep(.49,.55,d)),smoothstep(.33,.38,d));o*=1.+(ns(vB*vec3(5.,9.,5.))-.5)*.09;o*=1.-pt*.06;o*=mix(.86,1.,smoothstep(0.,1.6,vB.y));}
 if(m==19.){float r=length(vU);float w1=sin(r*9.-tm*3.2+ns(vec3(vU*2.,tm*.5))*4.),w2=ns(vec3(vU*3.+vec2(tm*.25,-tm*.2),tm*.4));o=mix(c*.90,c*1.06,smoothstep(.2,.8,w2));o=mix(o,vec3(.93,.99,1.),smoothstep(.66,.98,w1*.45+w2*.62)*.55);}
 o*=mix(.55,1.,smoothstep(0.,.8,vD.z));}""")
core+='''
const mkUni=o=>({face:{value:null},flash:{value:0},tm:TM,det:{value:1},ow:{value:.026},fogC:FOGC,fogR:FOGR,tint:{value:new THREE.Color(1,1,1)},...o});
const TM={value:0},FOGC={value:new THREE.Color('#9fd3f2')},FOGR={value:new THREE.Vector2(1e4,2e4)};
const mkMat=(uni,out,skin,sway)=>new THREE.ShaderMaterial({uniforms:uni,vertexShader:VS,fragmentShader:FS,skinning:!!skin,extensions:{derivatives:true},side:out?THREE.BackSide:THREE.FrontSide,defines:{...(out?{OUT:1}:{}),...(sway?{SWAY:1}:{})}});
function toGeo(skin=true){const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);
  g.setAttribute('position',F(O.pos,3));g.setAttribute('bp',F(O.bp,3));g.setAttribute('normal',F(O.nor,3));g.setAttribute('onor',F(O.on,3));g.setAttribute('color',F(O.col,3));g.setAttribute('dat',F(O.dat,4));g.setAttribute('uv',F(O.uv,2));
  if(skin){g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(O.si,4));g.setAttribute('skinWeight',F(O.sw,4))}g.setIndex(new THREE.Uint32BufferAttribute(O.idx,1));g.tris=O.idx.length/3;return g}
function rig(BD,g,uni,mats){const B={},list=BD.map(([n,p,x,y,z])=>{const b=new THREE.Bone();b.name=n;b.position.set(x,y,z);if(p){const q=BD.find(e=>e[0]===p);b.position.sub(V(q[2],q[3],q[4]));B[p].add(b)}B[n]=b;b.home=b.position.clone();return b});
  const hero=new THREE.Group();hero.add(B[BD[0][0]]);hero.updateMatrixWorld(true);const skel=new THREE.Skeleton(list);mats=mats||[mkMat(uni,false,true),mkMat(uni,true,true)];
  const ms=mats.map(m=>{const q=new THREE.SkinnedMesh(g,m);q.frustumCulled=false;hero.add(q);q.bind(skel,new THREE.Matrix4());return q});return{B,hero,ms}}
let wid=0;const wuv=(len=1,k=1)=>{const id=(++wid)*3.7;return(q,i,g)=>[id+Math.cos((i%(g.cols||8))/(g.cols||8)*PI*2)*.5*k,Math.floor(i/(g.cols||8))/Math.max(1,(g.rows||2)-1)*len*k]};
/* 小錐體：毛束、刺、葉尖 */
function cone(b,d,l,w,n=4,fl=.6,bend=0){b=V(...b);d=V(...d).normalize();const s=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0),x=s.cross(d).normalize(),y=d.clone().cross(x),p=[],i=[];
  for(const[t,k]of[[0,1],[.45,.78]])for(let c=0;c<n;c++){const a=c/n*PI*2;p.push(b.clone().addScaledVector(d,l*t).addScaledVector(x,Math.cos(a)*w*k).addScaledVector(y,Math.sin(a)*w*fl*k+bend*t*t))}
  p.push(b.clone().addScaledVector(d,l).addScaledVector(y,bend));for(let c=0;c<n;c++){const e=(c+1)%n;i.push(c,n+c,e,e,n+c,n+e,n+c,n*2,n+e)}return fix({p,i,rows:3,cols:n,tip:n*2,n})}
const tipC=(a,b,m)=>{a=C3(a);b=C3(b);return(q,s,k,g)=>k===g.tip?b:k>=g.n?a.clone().lerp(b,m??.35):a};
'''
core=rep(core,"#ifdef SWAY\nuniform float tm;float vS;\n#endif","uniform float tm,sway;float vS;")
core=rep(core,"#ifdef SWAY\nvS=IM[3].x*.7+IM[3].z*.4;\n#endif","vS=IM[3].x*.7+IM[3].z*.4;")
core=rep(core,"#ifdef SWAY\ntransformed.x+=","if(sway>0.){transformed.x+=")
core=rep(core,"transformed.z+=cos(tm*1.1+vS)*.014*max(0.,position.y-.8);\n#endif","transformed.z+=cos(tm*1.1+vS)*.014*max(0.,position.y-.8);}")
core=rep(core,"tm:TM,det:{value:1},","tm:TM,sway:{value:0},det:{value:1},")
core=rep(core,"const mkMat=(uni,out,skin,sway)=>","const mkMat=(uni,out,skin)=>")
core=rep(core,"defines:{...(out?{OUT:1}:{}),...(sway?{SWAY:1}:{})}","defines:out?{OUT:1}:{}")
core=rep(core,"if(lea){float e=.014,","""vec3 NB=normalize(vM),AN=abs(NB);bool SX=AN.x>AN.z,SY=AN.y>.72;vec2 UV=SY?vB.xz:SX?vB.zy:vB.xy,CQ=vec2(0.);
if(lea)CQ=UV*(m==9.?74.:m==10.?60.:56.)+1.6*vec2(ns(vB*7.),ns(vB*7.+7.));else if(m==1.)CQ=UV*5.2+.6*vec2(ns(vB*3.),ns(vB*3.+5.));else if(m==13.)CQ=UV*1.5+.5*ns(vB*1.3);else if(m==15.)CQ=UV*2.6+vec2(ns(vB*1.1),ns(vB*1.1+4.))*1.2;
vec4 CE=vec4(0.);if(lea||m==1.||m==13.||m==15.)CE=cel(CQ);
if(lea){float e=.014,""")
core=rep(core,"*fq,l2=","*fq,l2=").replace("uv+=1.6*vec2(ns(vB*7.),ns(vB*7.+7.));","uv=CQ;")
core=rep(core," ce=cel(uv);"," ce=CE;")
core=rep(core,"vec4 dn=cel(uv*5.2+.6*vec2(ns(vB*3.),ns(vB*3.+5.)));","vec4 dn=CE;")
core=rep(core,"vec4 k=cel(uv*1.5+.5*ns(vB*1.3));","vec4 k=CE;")
core=rep(core,"vec2 q=uv*2.6+vec2(ns(vB*1.1),ns(vB*1.1+4.))*1.2;vec4 k=cel(q);","vec4 k=CE;")
# 效能：雜訊改用查表、頂點資料壓縮、上傳後釋放記憶體
core=rep(core,"uniform sampler2D face;","uniform sampler2D face,nz;")
i=core.index("float ns(vec3 x){");j=core.index("\n",i)
core=core[:i]+"float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 t=texture2D(nz,(i.xy+vec2(37.,239.)*i.z+f.xy+.5)/256.).rg;return mix(t.x,t.y,f.z);}"+core[j:]
core=rep(core,"vec3 k=vec3(i+g,1.7);vec2 r=g+vec2(h(k),h(k+4.3))*.86-f;","vec4 k=texture2D(nz,(i+g+.5)/256.);vec2 r=g+k.ba*.86-f;")
core=rep(core,"id=h(k+9.1);","id=k.r;")
core=rep(core,"({face:{value:null},","({face:{value:null},nz:{value:NZ},")
core=rep(core,"const TM={value:0}","const NZ=(()=>{const n=256,R=new Uint8Array(n*n),d=new Uint8Array(n*n*4);let s=9;const r=()=>(s=s*16807%2147483647)&255;for(let i=0;i<n*n;i++)R[i]=r();for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y*n+x)*4;d[o]=R[y*n+x];d[o+1]=R[((y+239)&255)*n+((x+37)&255)];d[o+2]=r();d[o+3]=r()}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();\nconst TM={value:0}")
i=core.index("  g.setAttribute('position',F(O.pos,3));");j=core.index("g.tris=O.idx.length/3;return g}")
core=core[:i]+"""  const nv=O.pos.length/3,free=function(){this.array=new this.array.constructor(0)},A=(n,a,k,z)=>{const t=new THREE.BufferAttribute(a,k,!!z);t.onUpload(free);g.setAttribute(n,t)},v4=(src,T,m)=>{const a=new T(nv*4);for(let i=0;i<nv;i++)for(let j=0;j<3;j++)a[i*4+j]=Math.round(clamp(src[i*3+j],m===127?-1:0,1)*m);return a};
  A('position',new Float32Array(O.pos),3);g.computeBoundingSphere();g.computeBoundingBox();A('bp',new Float32Array(O.bp),3);A('normal',v4(O.nor,Int8Array,127),4,1);A('onor',v4(O.on,Int8Array,127),4,1);A('color',v4(O.col,Uint8Array,255),4,1);A('dat',new Float32Array(O.dat),4);A('uv',new Float32Array(O.uv),2);
  if(skin){A('skinIndex',new Uint8Array(O.si),4);A('skinWeight',Uint16Array.from(O.sw,x=>Math.round(x*65535)),4,1)}{const t=new THREE.BufferAttribute(nv<65536?new Uint16Array(O.idx):new Uint32Array(O.idx),1);t.onUpload(free);g.setIndex(t)}"""+core[j:]
open('core.js','w').write(core)
# ---------- human
h=s
h=h[h.index("/* ===== 骨架"):h.index("/* ===== 幾何產生器")]+h[h.index("/* ===== 身材比例"):h.index("/* ===== 收集所有零件")]+h[h.index("/* ===== 色票"):h.index("/* ===== 著色器")]
h=rep(h,"const BI={};BD.forEach","if(C.wep==='bow')BD.push(['str','sword',0,0,0]);\nBI={};BD.forEach")
h=rep(h,"const MAP={body:q=>V(q.x*(1+","const fat=C.fat||1;MAP={body:q=>V(fat*q.x*(1+")
h=rep(h,"Y(q.y),q.z),\n head","Y(q.y),q.z*fat),\n head")
h=rep(h,"MAP.lhand=q=>V(q.x-h.x,q.y+h.y,q.z+h.z)}\nlet mode='head';","MAP.lhand=q=>V(q.x-h.x*Math.sign(q.x),q.y+h.y,q.z+h.z)}\nmode='head';")
h=rep(h,"pouch:'#b0713f'};","pouch:'#b0713f',hairK:'#c98328',cap:'#cf8a2e',glove:'#7d4c2e',gloveM:'glove',foot:'#4a2d1b',belt:'#97643f',collar:'#5478bb',...C.K};\nconst is={};is[C.id]=1;const GR=C.gear||{},HATTED=GR.head==='cap'||(!GR.head&&(is.mage||is.archer)),PADS=is.sword||GR.pads;")
h=rep(h,"const A=C3(K.hair),B=C3(K.hairD),Dk=C3('#c98328');","const A=C3(K.hair),B=C3(K.hairD),Dk=C3(K.hairK);")
h=rep(h,"  a0*=D;t0*=D;a1*=D;t1*=D;","  if(C.hs){a0*=-1;a1*=-1;cur*=-1}if(HATTED&&!is.mage){r1=1+(r1-1)*.72;bul*=.6}a0*=D;t0*=D;a1*=D;t1*=D;")
h=rep(h,"add(cap,{c:'#cf8a2e'","add(cap,{c:K.cap")
# 髮型切段
a=h.index("  // 後腦：下、中、上三層");b=h.index("  // 瀏海：右側分線");c=h.index("  // 頭頂：從髮旋放射");d=h.index("  // 翹起的髮尾");e=h.index("  tuft([[.08,6.48");f=h.index("}\n",h.index("tuft([[.66,6.1"))
short=h[a:b];fr=h[b:c];top=h[c:d];tuftd=h[d:e];tufts=h[e:f]
h=h[:a]+tuftd+"  if(C.hair==='old'){for(let i=0;i<9;i++){const k=i-4;lock(180+k*20,58,180+k*24,118-(i%2)*8,1.1,.26,{tone:(i%2)*.3,bul:.05,th:.1,fl:.1})}for(const s of[1,-1]){lock(s*74,58,s*78,116,1.05,.17,{tone:.2,bul:.04,th:.08});lock(s*96,56,s*100,114,1.1,.2,{bul:.05,th:.1,fl:.08})}}\n  if(C.hair==='knight'||C.hair==='archer'){\n"+short+"  }\n  if(C.hair==='knight'||C.hair==='archer'){\n"+fr+"  }\n  if((C.hair==='knight'||C.hair==='archer')&&!HATTED){\n"+top+"  }\n  if(C.hair==='knight'&&!HATTED){\n"+tufts+"  }\n  extraHair(tuft);\n"+h[f:]
h=rep(h,"/* ===== 軀幹 ===== */\n","//@@HEADGEAR\n/* ===== 軀幹 ===== */\n")
h=rep(h,"{ // 立領","if(C.collar!==0){ // 立領");h=rep(h,"{ // 下襬\n","if(is.sword||is.archer){ // 下襬\n")
h=rep(h,"add(shell(R,gap,.05,8,48),{c:K.blue","add(shell(R,gap,.05,8,48),{c:K.collar")
h=rep(h,"{const z=surf(0,3.8).z+.05;","if(is.sword){const z=surf(0,3.8).z+.05;")
h=rep(h,"// 斜背帶\n{","// 斜背帶\nif(is.sword||is.archer){")
h=rep(h,"{c:K.lea,m:'leather',w:'hips'});\nfor","{c:K.belt,m:'leather',w:'hips'});\nfor")
h=rep(h,"// 斜掛小腰帶與腰包\n{","// 斜掛小腰帶與腰包\nif(is.sword||is.archer||is.shop){")
h=rep(h,"  put(armLoft([[-.06,.1,.12],[.0,","  if(!C.sleeve){put(armLoft([[-.06,.1,.12],[.0,")
h=rep(h,"24,10),{c:K.blueD,w:A,ol:.7});","24,10),{c:K.blueD,w:A,ol:.7})}else C.sleeve(put,armLoft,el,{A,F,H,s,K});")
h=rep(h,"  // 護腕\n","  // 護腕\n  if(is.sword||is.archer){\n")
h=rep(h,"28,12),{c:K.trim,m:'trim',w:F,ol:.8});\n","28,12),{c:is.archer?K.leaD:K.trim,m:is.archer?'leather':'trim',w:F,ol:.8})}\n")
h=rep(h,"const GL='#7d4c2e',gut=f=>(q,n,k,g)=>C3('#855233').lerp(C3('#3d2214')","const GL=K.glove,GM=K.gloveM,gut=f=>(q,n,k,g)=>C3(GL).multiplyScalar(1.05).lerp(GM==='skin'?C3('#d99a78'):C3(GL).multiplyScalar(.45)")
h=rep(h,"if(s==='L'){","if(s==='L'||!C.wep){const sg2=sg;")
h=rep(h,"const at=(g,o={})=>add(xf(g,{t:[hc.x","const at=(g,o={})=>add((q=>sg2>0?q:mir(q))(xf(g,{t:[hc.x");h=rep(h,"s:[1.06,1.06,1.06]}),{c:GL,m:'glove'","s:[1.06,1.06,1.06]})),{c:GL,m:GM")
h=rep(h,"at(xf(sell(.028,.1,.15,3,3),{t:[.095,-.03,0]}),{c:K.lea,ol:.6});","if(GM!=='skin')at(xf(sell(.028,.1,.15,3,3),{t:[.095,-.03,0]}),{c:K.lea,ol:.6});")
h=rep(h,"add(g,{c:GL,m:'glove',w:H,...o}),W=","add(g,{c:GL,m:GM,w:H,...o}),W=")
i=h.index("  // 肩甲：圓頂");j=h.index("  /* ===== 腿 ===== */")
pad=h[i:j]
pad=rep(pad,"c:'#c6c6cf'","c:K.pad2||'#c6c6cf'").replace("c:'#e4e3e8'","c:K.padR||'#e4e3e8'");pad=rep(pad,"m:'metal',w:pw","m:GR.padM||'metal',w:pw");pad=rep(pad,"{c:K.steel}","{c:K.pad||K.steel}")
h=h[:i]+"  if(PADS){\n"+pad+"  }\n"+h[j:]
h=rep(h,"{c:'#4a2d1b',m:'leather'}","{c:K.foot,m:'leather'}")
h=rep(h,"{c:K.lea,m:'boot',w:S});\n  const an","{c:K.bootC||K.lea,m:'boot',w:S});\n  const an")
i=h.index("/* ===== 長劍");j=h.index("/* ===== 臉部貼圖")
sw=h[i:j];sw=rep(sw,"const w=.185,L0=-.45,L1=-2.25,TP=-2.62","const T=GR.w||2,w=[0,.15,.185,.25,.235][T],L0=-.45,L1=[0,-1.55,-2.25,-2.4,-2.4][T],TP=[0,-1.9,-2.62,-2.85,-2.9][T]");sw=rep(sw,"uv:(q,k,g)=>BU[k]});","uv:(q,k,g)=>BU[k]});swordDeco(sw,T,w);")
h=h[:i]+"//@@OUTFIT\nif(C.wep==='sword'){\n"+sw+"}\n//@@WEAPON\n"+h[j:]
# 臉
h=rep(h,"const S=1024,cv","const S=1024,F0=C.face||{},ir=F0.iris||['#16357c','#2a62b8','#5b9be4','#a8d8fb','#152b63','#0e2152'],SQ=F0.sq||.74,cv")
h=rep(h,"cv.width=cv.height=S;const g=cv.getContext('2d');","cv.width=cv.height=S*(C.res||1);const g=cv.getContext('2d');g.scale(C.res||1,C.res||1);")
h=rep(h,"g.fillStyle='#fde0c4';g.fillRect(0,0,S,S)","g.fillStyle=K.skin;g.fillRect(0,0,S,S)")
h=rep(h,"5.03+(y-5.03)*.74+(x-.375)*.10","5.03+(y-5.03)*SQ+(x-.375)*(F0.slant??.10)")
for n,k in enumerate(["'#16357c'","'#2a62b8'","'#5b9be4'","'#a8d8fb'"]): h=rep(h,"addColorStop(%s,%s)"%(['0','.42','.75','1'][n],k),"addColorStop(%s,ir[%d])"%(['0','.42','.75','1'][n],n))
h=rep(h,"g.strokeStyle='#152b63'","g.strokeStyle=ir[4]");h=rep(h,"g.fillStyle='#0e2152'","g.fillStyle=ir[5]");h=rep(h,"rgba(170,222,255,.75)'","rgba(255,255,255,.42)'")
h=rep(h,"g.fillStyle='#a8692c';const bk={open:[5.325,5.475]","g.fillStyle=F0.brow||'#a8692c';const bk=F0.soft?{open:[5.44,5.45],smile:[5.45,5.44],blink:[5.43,5.42],shout:[5.40,5.48],hurt:[5.5,5.38]}[kind]:{open:[5.325,5.475]")
h=rep(h,"rgba(244,140,115,.16)","rgba(244,130,120,'+(F0.blush||.16)+')")
h=rep(h,"  // 鼻子\n","  if(F0.girl&&kind!=='blink'&&kind!=='hurt')for(const s of[-1,1]){g.strokeStyle='#3a221c';g.lineWidth=11;P([[.6*s,5.2],[.66*s,5.23,.7*s,5.27,.715*s,5.32]]);g.stroke();g.lineWidth=9;P([[.6*s,5.13],[.66*s,5.14,.7*s,5.16,.73*s,5.2]]);g.stroke()}\n  if(F0.old){g.strokeStyle='rgba(150,90,65,.45)';g.lineWidth=6;for(const s of[-1,1]){P([[.6*s,4.95],[.66*s,4.93,.7*s,4.9,.72*s,4.87]]);g.stroke();P([[.24*s,4.7],[.28*s,4.62,.3*s,4.56,.29*s,4.5]]);g.stroke()}P([[-.25,5.66],[-.1,5.69,.1,5.69,.25,5.66]]);g.stroke()}\n  // 鼻子\n")
h=rep(h,"const FACE={};for(const k of ['open','smile','blink','shout','hurt'])FACE[k]=faceTex(k);","const FACES={},FACE=k=>FACES[k]||(FACES[k]=faceTex(k));")
# 新職業：盜賊、祭司、格鬥家
h=rep(h,"PADS=is.sword||GR.pads;","PADS=is.sword||GR.pads;is.robe=is.mage||is.priest;is.tun=is.sword||is.archer||is.thief||is.monk;is.brace=is.sword||is.archer||is.thief;is.strap=is.sword||is.archer||is.thief;is.pch=is.strap||is.shop;const DUAL=C.wep==='dagger'||C.wep==='fist';MAP.lsword=q=>{const p=MAP.sword(V(-q.x,q.y,q.z));p.x*=-1;return p};")
h=rep(h,"if(is.sword||is.archer){ // 下襬","if(is.tun){ // 下襬")
h=rep(h,"// 斜背帶\nif(is.sword||is.archer){","// 斜背帶\nif(is.strap){")
h=rep(h,"if(is.sword||is.archer||is.shop){","if(is.pch){")
h=rep(h,"  if(is.sword||is.archer){\n  put(armLoft([[.84","  if(is.brace){\n  put(armLoft([[.84")
h=rep(h,"c:is.archer?K.leaD:K.trim,m:is.archer?'leather':'trim',w:F","c:is.sword?K.trim:K.leaD,m:is.sword?'trim':'leather',w:F")
h=rep(h,"if(s==='L'||!C.wep){","if((s==='L'&&!DUAL)||!C.wep){")
h=rep(h,"mode='sword';const at=(g,o={})=>add(g,{c:GL,m:GM,w:H,...o}),W=","const LS=s==='L';mode=LS?'lsword':'sword';const at=(g,o={})=>add(LS?mir(g):g,{c:GL,m:GM,w:H,...o}),W=")
h=rep(h,"if(C.wep==='sword'){\n/* ===== 長劍","if(C.wep==='sword'||C.wep==='dagger')for(const LS of C.wep==='dagger'?[0,1]:[0]){\n/* ===== 長劍")
h=rep(h,"mode='sword';\n{","mode=LS?'lsword':'sword';\n{")
h=rep(h,"sw=(g,o)=>{g.p.forEach(q=>q.applyMatrix4(mx));add(g,{w:'sword',...o})}","DG=C.wep==='dagger',sw=(g,o)=>{g.p.forEach(q=>q.applyMatrix4(mx));add(LS?mir(g):g,{w:LS?'haL':'sword',...o})}")
h=rep(h,"L1=[0,-1.55,-2.25,-2.4,-2.4][T],TP=[0,-1.9,-2.62,-2.85,-2.9][T]","L1=DG?[0,-.95,-1.15,-1.25,-1.3][T]:[0,-1.55,-2.25,-2.4,-2.4][T],TP=DG?[0,-1.25,-1.55,-1.7,-1.8][T]:[0,-1.9,-2.62,-2.85,-2.9][T]")
h=rep(h,"sec(-1.4,1)","sec(DG?-.75:-1.4,1)")
h=rep(h,"swordDeco(sw,T,w);","if(!DG)swordDeco(sw,T,w);else if(T>2)for(let i=0;i<3;i++)sw(xf(bx2(.05,.16,.02),{t:[0,-.65-i*.26,.058],r:[0,0,.785]}),{c:T===3?'#8dffa0':'#ffb35a',m:'glow',flat:true,ol:0});")
open('human_base.js','w').write(h)
# st_pose.js 直接維護，不再由 stage.js 產生
