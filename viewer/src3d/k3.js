let LOD=1,O,BI,MAP,mode='id',BS=1;
const newO=()=>O={bp:[],pos:[],nor:[],on:[],col:[],dat:[],uv:[],si:[],sw:[],idx:[]};
const PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const spow=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);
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

const M={cloth:0,metal:1,hair:2,skin:3,blade:4,leather:5,gem:6,linen:7,trim:8,glove:9,boot:10,soft:11,fur:12,stone:13,wood:14,leaf:15,glow:16,roof:17,plaster:18,water:19};
const C3=h=>new THREE.Color(h);
function add(g,{c,m:mt='cloth',w,ol=1,ao,flat=false,face=false,uv}){
  const cf=typeof c==='function'?c:(k=>()=>k)(C3(c)),wf=typeof w==='function'?w:()=>[[w,1]];
  const g0=g;g={p:g0.p.map(MAP[mode]),i:g0.i};const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(g.p.flatMap(q=>[q.x,q.y,q.z]),3));bg.setIndex(g.i);bg.computeVertexNormals();
  const sn=bg.attributes.normal,push=(k,n)=>{const m=g.p[k],q=g0.p[k],s=V(sn.getX(k),sn.getY(k),sn.getZ(k));n=n||s;O.pos.push(m.x,m.y,m.z);O.bp.push(q.x*BS,q.y*BS,q.z*BS);O.nor.push(n.x,n.y,n.z);O.on.push(s.x,s.y,s.z);const cc=cf(q,s,k,g0);O.col.push(cc.r,cc.g,cc.b);
    O.dat.push(M[mt],ol,ao?ao(q,s):1,face?ss(.05,.35,q.z)*(s.z>-.1?1:0):0);if(uv)O.uv.push(...uv(q,k,g0));else O.uv.push((q.x+1)/2,(q.y-4.3)/2);
    const W=wf(q).filter(a=>a[1]>.001).slice(0,4),t=W.reduce((a,b)=>a+b[1],0);for(let j=0;j<4;j++){O.si.push(W[j]&&BI?BI[W[j][0]]||0:0);O.sw.push(W[j]?W[j][1]/t:0)}};
  const b0=O.pos.length/3;
  if(flat){for(let k=0;k<g.i.length;k+=3){const [a,b,d]=[g.i[k],g.i[k+1],g.i[k+2]],n=g.p[b].clone().sub(g.p[a]).cross(g.p[d].clone().sub(g.p[a])).normalize();[a,b,d].forEach((q,j)=>{push(q,n);O.idx.push(b0+k+j)})}}
  else{g.p.forEach((_,k)=>push(k));g.i.forEach(k=>O.idx.push(b0+k))}}

const VS=`attribute vec3 color,onor,bp;attribute vec4 dat;varying vec3 vC,vB,vN,vP;varying vec4 vD;varying vec2 vU;varying vec3 vL,vM;
#include <common>
#include <skinning_pars_vertex>
uniform float ow;
#ifdef SWAY
uniform float tm;float vS;
#endif
void main(){vC=color;vB=bp;vD=dat;vU=uv;
#ifdef USE_INSTANCING
mat4 IM=instanceMatrix;
#else
mat4 IM=mat4(1.);
#endif
#ifdef USE_SKINNING
#include <skinbase_vertex>
#endif
#ifdef OUT
vec3 objectNormal=onor;
#else
vec3 objectNormal=normal;
#endif
#ifdef USE_SKINNING
#include <skinnormal_vertex>
mat3 Q=normalMatrix*mat3(skinMatrix);
#else
mat3 Q=normalMatrix*mat3(IM);objectNormal=mat3(IM)*objectNormal;
#endif
#ifdef SWAY
vS=IM[3].x*.7+IM[3].z*.4;
#endif
vL=normalize(vec3(-.42,.62,.66))*Q;vM=normal;
vec3 transformed=position;
#ifdef USE_SKINNING
#include <skinning_vertex>
#endif
#ifdef SWAY
transformed.x+=sin(tm*1.3+vS)*.022*max(0.,position.y-.8);transformed.z+=cos(tm*1.1+vS)*.014*max(0.,position.y-.8);
#endif
vN=normalize(normalMatrix*objectNormal);vec4 mv=modelViewMatrix*IM*vec4(transformed,1.);
#ifdef OUT
mv.xyz+=vN*ow*dat.y;mv.z-=.012;
#endif
vP=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const FS=`precision highp float;varying vec3 vC,vB,vN,vP;varying vec4 vD;varying vec2 vU;varying vec3 vL,vM;uniform sampler2D face;uniform float flash,tm,det;uniform vec3 fogC,tint;uniform vec2 fogR;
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
if(vD.y<.01)discard;if(vD.x>15.5&&vD.x<16.5)discard;gl_FragColor=vec4(mix(mix(vC*vec3(.36,.25,.25),vec3(.22,.12,.09),.45)+flash*.3,fogC,smoothstep(fogR.x,fogR.y,vP.z)),1.);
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
float wm=smoothstep(.06,.4,c.r-c.b),lu=dot(c,vec3(.33));if(m==2.){s1=mix(vec3(.86,.83,.93),vec3(.93,.80,.62),wm);s2=mix(vec3(.68,.64,.82),vec3(.80,.60,.42),wm);}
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
 o*=1.+((hs-.5)*.20+(hf-.5)*.15)*det;o*=1.-gr*.17*det;o=mix(o,mix(o*1.03,o*vec3(1.05,1.0,.88)+vec3(.05,.035,0.)*lu*1.4,wm),smoothstep(.62,.8,hs)*a*.5);}
if(m==2.){float az=atan(vB.x,vB.z+.05);float z=.10*abs(fract(az*3.4)-.5)+.05*sin(az*9.);float y=vB.y-5.98-z+.18*(1.-cos(az))*.35;
 float w=mix(.085,.02+.12*hs*hs+.07*hf,det);float k=(1.-smoothstep(w,w+.03,abs(y)))*smoothstep(.35,.6,dot(N,E))*a;o=mix(o,mix(vec3(1.),vec3(1.,.95,.76),wm)*mix(.55,1.,smoothstep(.2,.6,lu)),k*mix(.4,.72,smoothstep(.2,.6,lu)));}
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
if(m>10.5){vec3 nb=normalize(vM),an=abs(nb);bool sx=an.x>an.z,sy=an.y>.72;vec2 uv=sy?vB.xz:sx?vB.zy:vB.xy;
 vec3 cs=c*vec3(.58,.54,.68),cm=c*vec3(.80,.77,.85);float dd=d;
 if(m==12.){float f=ns(vec3(vB.x*13.,vB.y*4.+vB.z*3.,vB.z*13.));dd+=(f-.5)*.16*(.4+.6*det);o=mix(cs,mix(cm,c,smoothstep(.52,.58,dd)),smoothstep(.33,.38,dd));o*=1.+(f-.5)*.12;}
 if(m==13.){vec4 k=cel(uv*1.5+.5*ns(vB*1.3));float sp=ns(vB*24.),cr=1.-smoothstep(0.,.035,abs(ns(vB*1.5)-.5));dd+=(g1-.5)*.12;o=mix(cs,mix(cm,c,smoothstep(.51,.56,dd)),smoothstep(.34,.39,dd));
  o*=1.+(k.w-.5)*.12;o*=1.-.18*cr;o*=1.+(sp-.5)*.15;o=mix(o,o*1.14+.02,smoothstep(.72,.8,ns(vB*9.+3.))*.5);}
 if(m==14.){float gr=ns(vec3(vU.x*7.,vU.y*1.1,3.)),fi=ns(vec3(vU.x*26.,vU.y*2.2,5.)),ln=1.-smoothstep(0.,.06,abs(gr-.5));dd+=(gr-.5)*.10;o=mix(cs,mix(cm,c,smoothstep(.51,.56,dd)),smoothstep(.34,.39,dd));
  o*=1.-.26*ln;o*=1.+(fi-.5)*.18;}
 if(m==15.){vec2 q=uv*2.6+vec2(ns(vB*1.1),ns(vB*1.1+4.))*1.2;vec4 k=cel(q);float cl2=ns(vB*.9);dd+=(k.w-.5)*.20+(cl2-.5)*.22;float hi=smoothstep(.70,.76,dd);
  o=mix(c*vec3(.44,.56,.62),mix(c*vec3(.70,.82,.74),c,smoothstep(.50,.56,dd)),smoothstep(.34,.40,dd));o=mix(o,c*vec3(1.16,1.12,.92)+vec3(.05,.05,0.),hi);o*=1.-.09*(1.-smoothstep(.02,.12,k.z));}
 if(m==16.){o=c*(1.02+.10*sin(tm*2.6));o=mix(o,vec3(1.),smoothstep(.55,.95,dot(N,E))*.45);}
 if(m==17.){float rw=floor(vU.y),fx=fract(vU.x+.5*mod(rw,2.))-.5,fy=fract(vU.y);float id=h(vec3(floor(vU.x+.5*mod(rw,2.)),rw,2.));float ed=fy-(.18+1.5*fx*fx);
  o=mix(cs,mix(cm,c,smoothstep(.50,.56,d)),smoothstep(.34,.39,d))*(.90+.22*id);o*=1.-.38*(1.-smoothstep(0.,.10,abs(ed)))-.16*(1.-smoothstep(.0,.35,abs(fy-.98)))*step(0.,ed);o*=ed<0.?.86:1.;o*=1.+(ns(vB*17.)-.5)*.12;}
 if(m==18.){float pt=smoothstep(.62,.72,ns(vB*.8+1.));o=mix(cs,mix(cm,c,smoothstep(.49,.55,d)),smoothstep(.33,.38,d));o*=1.+(ns(vB*vec3(5.,9.,5.))-.5)*.09;o*=1.-pt*.06;o*=mix(.86,1.,smoothstep(0.,1.6,vB.y));}
 if(m==19.){float r=length(vU);float w1=sin(r*9.-tm*3.2+ns(vec3(vU*2.,tm*.5))*4.),w2=ns(vec3(vU*3.+vec2(tm*.25,-tm*.2),tm*.4));o=mix(c*.90,c*1.06,smoothstep(.2,.8,w2));o=mix(o,vec3(.93,.99,1.),smoothstep(.66,.98,w1*.45+w2*.62)*.55);}
 o*=mix(.55,1.,smoothstep(0.,.8,vD.z));}
if(cloth){o*=mix(1.,(1.+wv)*th,det);o*=1.-.38*sm;float fz=pow(1.-max(dot(N,E),0.),2.2);o=mix(o,mix(o,vec3(dot(o,vec3(.33)))*1.12+.06,.55),fz*.55);}
float rim=cloth||lea?0.:smoothstep(.70,.78,1.-dot(N,E))*smoothstep(-.1,.4,-N.x*-1.);o+=rim*.10*b;
o=mix(o*tint,vec3(1.,.35,.3),flash*.5);gl_FragColor=vec4(mix(o,fogC,smoothstep(fogR.x,fogR.y,vP.z)),1.);
#endif
}`;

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

function makeHuman(C){newO();
/* ===== 骨架（名稱、父骨、綁定位置） ===== */
const BD=[['root',null,0,0,0],['hips','root',0,2.7,0],['chest','hips',0,3.2,0],['head','chest',0,4.3,-.05],['ahoge','head',.02,6.42,-.12]];
for(const [s,k] of [['L',1],['R',-1]])BD.push(['pd'+s,'chest',.7*k,3.95,0],['ua'+s,'chest',.7*k,3.95,0],['la'+s,'ua'+s,.93*k,3.27,0],['ha'+s,'la'+s,1.08*k,2.84,.02],['th'+s,'hips',.4*k,2.45,0],['sh'+s,'th'+s,.46*k,1.58,.02],['ft'+s,'sh'+s,.47*k,.42,-.05]);
BD.push(['sword','haR',-1.17,2.5,.1],['pouch','hips',.68,2.9,.36]);
if(C.wep==='bow')BD.push(['str','sword',0,0,0]);
BI={};BD.forEach((b,i)=>BI[b[0]]=i);

/* ===== 身材比例：把 Q 版座標轉成修長版（頭縮小、腿拉長、肩加寬） ===== */
const Y=y=>y<.9?y:y<2.45?.9+(y-.9)*1.42:3.101+(y-2.45)*1.07;
const SH0=V(.7,3.95,0),AD0=V(.23,-.68,0).normalize(),SH1=V(.73,Y(3.95),0),HAND=V(-1.17,2.5,.1);
const fat=C.fat||1;MAP={body:q=>V(fat*q.x*(1+.07*ss(3.35,3.9,q.y)-.04*ss(3.5,3.2,q.y)),Y(q.y),q.z*fat),
 head:q=>V(q.x*.835,Y(4.32)+.1+(q.y-4.32)*.85,q.z*.85-.0),
 leg:q=>{const k=Math.sign(q.x)||1,c=.46*k,b=ss(2.7,2.2,q.y);return V(lerp(q.x,.4*k+(q.x-c)*.88,b),Y(q.y),q.z*lerp(1,.9,b))},
 arm:q=>{const k=q.x<0?-1:1,p=V(q.x*k,q.y,q.z).sub(SH0),d=p.dot(AD0);p.addScaledVector(AD0,Math.max(0,d)*.17).add(SH1);p.x*=k;return p}};
{const h=MAP.arm(HAND).sub(HAND);MAP.sword=q=>q.clone().sub(HAND).multiplyScalar(1.08).add(HAND).add(h);MAP.lhand=q=>V(q.x-h.x*Math.sign(q.x),q.y+h.y,q.z+h.z)}
mode='head';
/* 握劍座標：a 劍身方向、u 朝手腕、o 手背外側 */
const GA=V(-.34,-.52,.78).normalize(),GU=V(.32,.947,0);GU.addScaledVector(GA,-GU.dot(GA)).normalize();const GO=GA.clone().cross(GU);if(GO.x>0)GO.negate();
const gp=(a,o,u)=>HAND.clone().addScaledVector(GA,a).addScaledVector(GO,o).addScaledVector(GU,u);
/* ===== 色票（取自設定圖） ===== */
const K={skin:'#fde0c4',hair:'#f7c65a',hairD:'#e3a13c',blue:'#5478bb',blueD:'#4a6cab',trim:'#d9d6d8',steel:'#d3d3da',lea:'#97643f',leaD:'#7a4c30',boot:'#94603b',bootD:'#6f4429',sole:'#6b4530',pants:'#f3e6d0',gold:'#f0b83c',gem:'#2f6fd0',blade:'#e6e6ec',sock:'#7f8597',pouch:'#b0713f',hairK:'#c98328',cap:'#cf8a2e',glove:'#7d4c2e',gloveM:'glove',foot:'#4a2d1b',belt:'#97643f',collar:'#5478bb',...C.K};
const is={};is[C.id]=1;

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
/* ===== 頭髮：每一束都是貼著頭皮掃出來的曲面 ===== */
const HR=[1.0,1.12,1.08];
const hp=(az,th,r)=>V(HC.x+HR[0]*r*Math.sin(th)*Math.sin(az),HC.y+HR[1]*r*Math.cos(th),HC.z+HR[2]*r*Math.sin(th)*Math.cos(az));
const D=PI/180;
let hid=0;const huv=()=>{const id=++hid;return(q,k,g)=>[id*10+Math.cos((k%g.cols)/g.cols*PI*2),Math.min(1,Math.floor(k/g.cols)/(g.rows-1))]};
function lock(a0,t0,a1,t1,r1,w,{r0=1.03,bul=.1,th=.13,cur=0,tone=0,lift=0,fl=0}={}){
  if(C.hs){a0*=-1;a1*=-1;cur*=-1}if(C.hair==='archer'){r1=1+(r1-1)*.72;bul*=.6}a0*=D;t0*=D;a1*=D;t1*=D;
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
  if(C.hair==='knight'){
  // 頭頂：從髮旋放射
  for(let i=0;i<8;i++){const a=i*45+14;lock(a,2,a+16,54+[0,14,5,18,2,12,8,16][i],1.17,[.33,.27,.36,.3,.34,.26,.35,.3][i],{r0:1.045,bul:.1,th:.11,cur:14})}
  }
  if(C.hair==='knight'){
  tuft([[.08,6.48,-.12],[.22,6.72,-.1],[.16,6.97,-.08],[-.18,7.1,-.06],[-.56,7.07,-.04]],.17,'ahoge');
  tuft([[.16,6.5,-.16],[.38,6.68,-.15],[.62,6.71,-.13],[.84,6.6,-.12]],.1,'ahoge');
  tuft([[-.6,6.2,-.05],[-.9,6.34,-.02],[-1.18,6.34,.0],[-1.42,6.5,.02]],.23,'head');
  tuft([[.66,6.1,-.3],[.98,6.22,-.34],[1.24,6.16,-.36],[1.44,6.28,-.38]],.2,'head');
  }
  extraHair(tuft);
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
if(C.collar!==0){ // 立領
  const R=t=>{const q=[lerp(4.02,4.42,t),0,lerp(-.03,-.06,t),lerp(.44,.62,t),lerp(.33,.5,t),2.1];q.f=a=>.07*t*Math.cos(a+PI)+.05*t*Math.exp(-(((Math.min(a,PI*2-a)-.42)/.3)**2));return q},gap=t=>lerp(.16,.52,t);
  add(shell(R,gap,.05,8,48),{c:K.collar,w:'chest',ao:(q,n)=>n.x*q.x+n.z*q.z<0?.5:1});
  const [P,N]=edgePath(R,gap,-.02);add(sweep(P,N,()=>[.042,.05,3],110,10),{c:K.trim,m:'trim',w:'chest',ol:.8});
}
const SK=t=>{const q=[lerp(3.14,2.3,t),0,0,lerp(.6,.83,t**.85),lerp(.43,.64,t**.85),2.15];q.f=a=>-.07*t*Math.exp(-(((Math.min(a,PI*2-a)-.42)/.35)**2));return q};
const legMix=(q,k)=>{const s=ss(-.18,.18,q.x);return[['hips',1-k],['thL',k*s],['thR',k*(1-s)]]};
const skW=q=>legMix(q,.42*ss(2.85,2.3,q.y)*(q.z>0?2.15:1.4));
if(is.sword||is.archer){ // 下襬
  const gap=t=>.03+.36*t**1.2;
  add(shell(SK,gap,.05,12,64),{c:K.blue,w:skW,ao:(q,n)=>n.x*q.x+n.z*q.z<0?.35:1-.2*ss(2.85,3.0,q.y)});
  const [P,N]=edgePath(SK,gap,0);add(sweep(P,N,()=>[.05,.035,3],140,10),{c:K.trim,m:'trim',w:skW,ol:.8});
}
// 前襟、十字扣
add(sweep(t=>surf(0,lerp(3.95,3.2,t),.012),()=>V(0,0,1),()=>[.035,.02,3],14,8),{c:K.trim,m:'trim',w:bodyW,ol:.6});
if(is.sword){const z=surf(0,3.8).z+.05;const bx=(w,h,x,y,d=.045)=>add(xf(sell(w,h,d,3,3),{t:[x,y,z]}),{c:K.trim,m:'metal',w:'chest',ol:.8});bx(.17,.045,0,3.82);bx(.05,.16,0,3.82);for(const [x,y] of [[-.17,3.82],[.17,3.82],[0,3.97],[0,3.67]])bx(.058,.058,x,y,.052)}
// 斜背帶
if(is.sword||is.archer){const P=t=>{const a=t*PI*2,y=3.63+.37*Math.sin(a);return surf(a,y,.028)};add(sweep(P,t=>outN(t*PI*2),()=>[.078,.026,3.5],72,10,true),{c:K.lea,m:'leather',w:bodyW,ol:.85})}
// 腰帶
const beltP=(y,o)=>t=>{const a=t*PI*2;return ringPt([y,0,0,.6+o,.43+o,2.2],a)};
add(sweep(beltP(3.12,.03),t=>outN(t*PI*2),()=>[.135,.04,4],72,12,true),{c:K.belt,m:'leather',w:'hips'});
for(const a of [.62,-.62,1.5,-1.5,PI]){const p=ringPt([3.12,0,0,.67,.5,2.2],a);add(xf(sell(.05,.165,.035,3,4),{t:[p.x,p.y,p.z],r:[0,Math.atan2(Math.sin(a)*.8,Math.cos(a)*1.2),0]}),{c:K.leaD,m:'leather',w:'hips',ol:.7})}
const frame=(w,h,r,n=5)=>sweep(t=>{const a=t*PI*2;return V(w*spow(Math.cos(a),2/n),h*spow(Math.sin(a),2/n),0)},()=>V(0,0,1),()=>[r,r*.8,3],48,8,true);
add(xf(frame(.17,.15,.04),{t:[0,3.12,.52]}),{c:K.trim,m:'metal',w:'hips'});
add(xf(sell(.1,.025,.025),{t:[-.06,3.12,.55]}),{c:K.trim,m:'metal',w:'hips',ol:.7});
// 斜掛小腰帶與腰包
if(is.sword||is.archer||is.shop){const P=t=>{const a=t*PI*2,y=2.9-.13*Math.sin(a),k=(3.14-y)/.84,q=SK(k);q[3]+=.035;q[4]+=.035;const p=ringPt(q,a);p.y=y;return p};add(sweep(P,t=>outN(t*PI*2),()=>[.065,.026,3.5],72,10,true),{c:K.leaD,m:'leather',w:'hips',ol:.8});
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
  if(is.sword||is.archer){
  put(armLoft([[.84,.17,.17],[.83,.235,.24],[.88,.25,.255],[1.04,.225,.23],[1.14,.205,.21],[1.16,.14,.14]],28,16),{c:K.lea,m:'glove',w:F});
  put(armLoft([[1.1,.15,.15],[1.11,.215,.22],[1.145,.23,.235],[1.18,.215,.22],[1.19,.13,.13]],28,12),{c:is.archer?K.leaD:K.trim,m:is.archer?'leather':'trim',w:F,ol:.8})}
  // 手：手掌＋四指＋拇指，每根手指有指節
  const GL=K.glove,GM=K.gloveM,gut=f=>(q,n,k,g)=>C3(GL).multiplyScalar(1.05).lerp(GM==='skin'?C3('#d99a78'):C3(GL).multiplyScalar(.45),.92*ss(.62,.97,Math.abs(f((k%g.cols)/g.cols*PI*2)))),hc=armAt(1.36),fin=(pts,r,o)=>{const P=poly(pts);return[sweep(P,o||(()=>V(1,0,.01)),t=>{const j=1+.10*Math.exp(-(((t-.36)/.07)**2))+.08*Math.exp(-(((t-.68)/.07)**2)),e=t>.86?Math.sqrt(Math.max(.02,1-((t-.86)/.14)**2)):1,k=r*(1.06-.2*t)*j*e;return[k,k*.95,2.1]},24,12)]};
  if(s==='L'||!C.wep){const sg2=sg; // 左手：自然微彎的張開手掌
    mode='lhand';const at=(g,o={})=>add((q=>sg2>0?q:mir(q))(xf(g,{t:[hc.x,hc.y,hc.z+.02],r:[-.1,-.42,Math.atan2(armDir.x,-armDir.y)*.45],s:[1.06,1.06,1.06]})),{c:GL,m:GM,w:H,...o});
    at(loft([[.24,0,0,.12,.13],[.12,0,0,.115,.14],[0,0,.0,.105,.185,2.6],[-.12,-.005,.0,.095,.2,2.8],[-.19,-.01,0,.075,.19,2.8],[-.22,-.01,0,.03,.15,2.6]],26,18));
    [[.172,.92,.0],[.058,1.05,.0],[-.058,.99,.0],[-.165,.8,.0]].forEach(([z,l],i)=>{const c=.05+.045*i;fin([[.012,-.12,z*.92],[.022,-.2,z*1.04],[.012-c*.25,-.2-.135*l,z*1.1],[-.03-c*.75,-.2-.25*l,z*1.08],[-.085-c*1.1,-.2-.325*l,z*1.0]],.0565-(i===3?.007:0)).forEach(g=>at(g,{ol:.8,c:gut(Math.cos)}))});
    fin([[-.02,.1,.1],[-.04,.0,.2],[-.055,-.11,.245],[-.075,-.215,.245]],.06).forEach(g=>at(g,{ol:.7}));
    if(GM!=='skin')at(xf(sell(.028,.1,.15,3,3),{t:[.095,-.03,0]}),{c:K.lea,ol:.6}); // 手背皮片
  }else{ // 右手：手背→指節→四指由外往下往內扣，拇指從另一側壓住
    mode='sword';const at=(g,o={})=>add(g,{c:GL,m:GM,w:H,...o}),W=armAt(1.17);W.x*=-1;const wl=W.clone().sub(HAND),wa=wl.dot(GA),wo=wl.dot(GO),wu=wl.dot(GU);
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
  if(is.sword){
  // 肩甲：圓頂＋下層甲片＋鑲邊
  const pw='pd'+s,pt=(g,o)=>put(xf(g,{t:[.84,3.86,0],r:[0,0,-.36]}),{m:'metal',w:pw,...o});
  const dome=(rx,ry,rz,y1,th=.035)=>grid(22,30,(v,u)=>{const inn=v>.5,t=inn?(1-v)*2:v*2,e=inn?th:0,a=u*PI*2,f=.02+t*(PI/2+y1);return V((rx-e)*Math.sin(f)*Math.sin(a),(ry-e)*Math.cos(f),(rz-e)*Math.sin(f)*Math.cos(a))},{capA:true});
  pt(xf(dome(.41,.36,.45,.12),{t:[.05,-.13,0]}),{c:'#c6c6cf'});
  pt(dome(.39,.36,.43,.02),{c:K.steel});
  const rim=(rx,rz,y,r)=>sweep(t=>V(rx*Math.sin(t*PI*2),y,rz*Math.cos(t*PI*2)),t=>V(Math.sin(t*PI*2),0,Math.cos(t*PI*2)),()=>[r,r*.8,3],44,8,true);
  pt(rim(.395,.435,-.005,.035),{c:'#e4e3e8',ol:.8});pt(xf(rim(.41,.45,-.175,.032),{t:[.05,0,0]}),{c:'#e4e3e8',ol:.8});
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
}
mode='body';add(xf(sell(.5,.3,.38),{t:[0,2.72,0]}),{c:K.pants,m:'linen',w:'hips',ol:.4,ao:()=>.5});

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

headgear();outfit();
if(C.wep==='sword'){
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

}
weapon();
/* ===== 臉部貼圖：睜眼、眨眼、吶喊、皺眉 ===== */
function faceTex(kind){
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

/* ===== 組成 ===== */
const uni=mkUni({face:{value:FACE('open')},ow:{value:C.ow||.026},det:{value:C.det??1}});
const geoH=toGeo();
BD.forEach(b=>{const n=b[0],k=/^(head|ahoge)/.test(n)?'head':/^(pd|ua|la|ha)/.test(n)?'arm':/^(th|sh|ft)/.test(n)?'leg':n==='sword'||n==='str'?'sword':'body';if(n!=='root'){const p=MAP[k](V(b[2],b[3],b[4]));b[2]=p.x;b[3]=p.y;b[4]=p.z}});
const {B,hero,ms}=rig(BD,geoH,uni);hero.scale.setScalar(C.scale||1);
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
  B.root.position.y=0;hero.updateMatrixWorld(true);let lo=9;const v=V(0,0,0);for(const s of ['L','R'])for(const z of [-.33,.78]){v.set(0,-.42,z);B['ft'+s].localToWorld(v);lo=Math.min(lo,hero.worldToLocal(v).y)}B.root.position.y=-lo+bob;limb(P,k)}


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
/* ===== 角色介面（展示頁與遊戲共用） ===== */
let anim='idle',at=0,blink=2,hurtT=0,hist=[];const b0=V(0,0,0),b1=V(0,0,0),TX=V(1,0,0),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),TN=12,trail=C.wep==='sword'?mkTrail(TN):null;
const SPIN={chest:[.12,.2,0],hips:[.08,.1,0],head:[-.05,0,0],uaR:[-.35,0,-1.35],laR:[-.1,0,0],haR:[.55,0,0],uaL:[-.2,0,1.1],laL:[-.3,0,0],thL:[-.45,0,.12],shL:[.6,0,0],thR:[.1,0,-.12],shR:[.35,0,0]};
return{hero,B,uni,trail,xray(){const m=mkMat(uni,false,true);m.fragmentShader='void main(){if(mod(floor(gl_FragCoord.x*.5)+floor(gl_FragCoord.y*.5),2.)<1.)discard;gl_FragColor=vec4(.30,.48,.86,1.);}';m.depthFunc=THREE.GreaterDepth;m.depthWrite=false;const q=new THREE.SkinnedMesh(geoH,m);q.frustumCulled=false;q.bind(ms[0].skeleton,new THREE.Matrix4());ms.forEach(e=>e.renderOrder=5);q.renderOrder=4;hero.add(q)},tris:geoH.tris,human:true,h:7.4,get anim(){return anim},get at(){return at},set at(v){at=v},ends:{attack:1,hurt:.75},
  hit(){hurtT=.3},swing(){anim='attack';at=C.wep==='bow'?.12:.2;hist=[]},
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
    if(trail){if((anim==='attack'&&at>.27&&at<.52)||anim==='spin'){b0.copy(GA).multiplyScalar(2.75);b1.copy(GA).multiplyScalar(1.05);B.sword.localToWorld(b0);B.sword.localToWorld(b1);hist.unshift([b0.clone(),b1.clone()]);if(hist.length>TN)hist.pop()}else if(hist.length)hist.pop();trail.draw(hist)}}};
}

function mkTrail(TN){const tp=new Float32Array(TN*6),ta=new Float32Array(TN*2),tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('a',new THREE.BufferAttribute(ta,1));{const ix=[];for(let i=0;i<TN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);tg.setIndex(ix)}
  const m=new THREE.Mesh(tg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;void main(){gl_FragColor=vec4(mix(vec3(.75,.92,1.),vec3(1.),smoothstep(.2,.7,v)),smoothstep(0.,.8,v)*.9);}'}));m.frustumCulled=false;m.visible=false;
  m.draw=hist=>{m.visible=hist.length>1;if(!m.visible)return;for(let i=0;i<TN;i++){const q=hist[Math.min(i,hist.length-1)];q[0].toArray(tp,i*6);q[1].toArray(tp,i*6+3);const a=Math.max(0,1-i/(hist.length-1));ta[i*2]=a;ta[i*2+1]=a*.12}tg.attributes.position.needsUpdate=tg.attributes.a.needsUpdate=true};return m}
/* ===== 角色設定 ===== */
const PEOPLE={
 sword:{id:'sword',hair:'knight',wep:'sword'},
 mage:{id:'mage',hair:'mage',wep:'staff',collar:0,size:.95,K:{hair:'#ece8f6',hairD:'#c9bfe2',hairK:'#9a8cc6',cap:'#a99bcf',blue:'#6a4c9c',blueD:'#4b3474',hat:'#66489a',hatD:'#4b3474',trim:'#d9b45c',gold:'#e2b552',pants:'#efe2dc',glove:'#fde0c4',gloveM:'skin',boot:'#7d5238',bootD:'#5a3826',bootC:'#8d6244',sock:'#f3ece8',belt:'#8a5a36'},
  face:{iris:['#43207c','#7440b8','#a277e0','#dcc2fb','#35195f','#2a1250'],sq:.92,slant:.02,girl:1,soft:1,brow:'#a497c4',blush:.34},
  sleeve(put,L,el,{A,F,K}){put(L([[-.06,.1,.12],[.0,.19,.2],[.2,.225,.235],[.45,.235,.245],[.7,.25,.26],[.9,.3,.32],[1.14,.4,.44],[1.17,.39,.43],[1.12,.3,.33],[.9,.16,.17]],26,30),{c:K.blue,w:el,ao:q=>1});put(L([[1.12,.4,.44],[1.15,.42,.46],[1.19,.415,.455],[1.2,.36,.4]],26,8),{c:K.gold,m:'trim',w:F,ol:.7});put(L([[.8,.13,.14],[1.05,.12,.125],[1.24,.108,.115]],16,8),{c:K.skin,m:'skin',w:F,ao:()=>.8})}},
 archer:{id:'archer',hair:'archer',hs:1,wep:'bow',size:.98,K:{hair:'#7d5133',hairD:'#5f3a24',hairK:'#3d2416',cap:'#4c2e1c',blue:'#6f8f45',blueD:'#55733a',hat:'#7b9a4c',hatD:'#5c7a3a',trim:'#c79a52',gold:'#dca94a',collar:'#64833f',lea:'#85532f',leaD:'#5f3a22',belt:'#85532f',boot:'#80502f',bootD:'#5c3823',bootC:'#8d5b36',glove:'#6b412a',pouch:'#94602f'},
  face:{iris:['#1f4a22','#3f7d38','#7db45c','#cdeaa0','#1c3d1d','#142d14'],sq:.84,slant:.06,brow:'#5b3822',blush:.22}},
 heal:{id:'heal',hair:'healer',collar:0,size:.93,K:{hair:'#f7a8bb',hairD:'#e8829d',hairK:'#c25f7c',cap:'#d87893',blue:'#fbf6f0',blueD:'#e6dcd8',trim:'#ffffff',gold:'#e8bb62',belt:'#e8a0b0',leaD:'#d98aa0',pants:'#fbf3ee',glove:'#fde0c4',gloveM:'skin',boot:'#f3e6e0',bootD:'#e8a0b0',bootC:'#f7ddd8',sole:'#c79a88',foot:'#b98a78',sock:'#ffffff'},
  face:{iris:['#8a2f55','#c4567d','#ee93ac','#ffd6de','#6f2545','#541a34'],sq:.92,slant:.0,girl:1,soft:1,brow:'#d9839b',blush:.4},
  sleeve(put,L,el,{A,F,K}){put(L([[-.06,.1,.12],[.0,.19,.2],[.2,.235,.245],[.45,.22,.23],[.7,.19,.2],[1.0,.2,.21],[1.14,.23,.24],[1.18,.15,.16]],24,24),{c:K.blue,w:el});put(L([[1.08,.2,.21],[1.1,.25,.26],[1.2,.25,.26],[1.22,.14,.15]],24,8),{c:'#e8a0b0',m:'trim',w:F,ol:.7})}},
 shop:{id:'shop',hair:'old',size:1.0,fat:1.14,K:{hair:'#b9b4b0',hairD:'#8f8a88',hairK:'#6a6464',cap:'#7a7470',skin:'#f3c9a0',blue:'#8a5f3a',blueD:'#6b4729',collar:'#efe3c8',hat:'#c4523d',hatD:'#9c3c2c',trim:'#e6d3a8',pants:'#6d7a6a',glove:'#f3c9a0',gloveM:'skin',boot:'#6f4a30',bootD:'#4f3422',bootC:'#80563a',gold:'#e0ac48'},
  face:{iris:['#3a2416','#5f3c22','#8a5c36','#c99a68','#2d1a10','#20120a'],sq:.62,slant:.02,old:1,brow:'#9a9490',blush:.25},
  sleeve(put,L,el,{A,F,K}){put(L([[-.06,.1,.12],[.0,.2,.21],[.2,.245,.26],[.45,.265,.28],[.68,.265,.28],[.78,.25,.26],[.8,.17,.18]],24,22),{c:'#efe3c8',w:el});put(L([[.72,.2,.21],[.74,.28,.29],[.82,.28,.29],[.84,.18,.19]],24,8),{c:'#d9c9a4',w:q=>el(q),ol:.7});put(L([[.62,.15,.16],[.86,.16,.165],[1.05,.13,.135],[1.2,.115,.12]]),{c:K.skin,m:'skin',w:el})}}
};
const human=(id,o={})=>{const c={...PEOPLE[id],...o};c.scale=(o.scale||1)*(c.size||1);LOD=o.LOD||1;const a=makeHuman(c);a.id=id;return a};

/* ===== 怪物與場景共用小工具 ===== */
let RS=7;const R1=()=>(RS=RS*16807%2147483647)/2147483647,RR=(a,b)=>a+(b-a)*R1();
const n3=(x,y,z)=>{const h=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)},i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k);let r=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)r+=h(i+a,j+b,k+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r};
const ICO={};function ico(d){if(ICO[d])return ICO[d];const g=new THREE.IcosahedronGeometry(1,d),a=g.attributes.position,m={},p=[],i=[];for(let k=0;k<a.count;k++){const key=[a.getX(k),a.getY(k),a.getZ(k)].map(v=>v.toFixed(3)).join();if(!(key in m)){m[key]=p.length;p.push([a.getX(k),a.getY(k),a.getZ(k)])}i.push(m[key])}return ICO[d]={p,i}}
const ball=(d,fn)=>{const g=ico(d);return fix({p:g.p.map(q=>fn(V(...q))),i:g.i.slice(),rows:2,cols:8})};
const boulder=(rx,ry,rz,d=1,cut=9)=>{const pl=[];for(let i=0;i<cut;i++)pl.push([V(RR(-1,1),RR(-1,1),RR(-1,1)).normalize(),RR(.68,.9)]);return ball(d,q=>{q.multiplyScalar(RR(.94,1.05));for(const[n,e]of pl){const k=q.dot(n);if(k>e)q.addScaledVector(n,e-k)}return V(q.x*rx,q.y*ry,q.z*rz)})};
const revolve=(pr,cols,rows,mod)=>grid(rows,cols,(v,u)=>{const q=interp(pr,v),a=u*PI*2,k=mod?mod(a,v):1;return V(q[0]*k*Math.sin(a),q[1],q[0]*k*Math.cos(a))});
const ramp=(a,b,f)=>{a=C3(a);b=C3(b);return(q,n,k,g)=>a.clone().lerp(b,clamp(f(q,n,k,g),0,1))};
const eyeB=(x,y,z,rx,ry,w,{c='#2c1a16',ny=0,yaw=0,hl=1,m='soft'}={})=>{const r=[ny,yaw,0];add(xf(sell(rx,ry,.09,2,2,14,10),{t:[x,y,z],r}),{c,m,w,ol:.4});if(hl){const f=V(Math.sin(yaw),-ny,Math.cos(yaw)).multiplyScalar(.075);add(xf(sell(rx*.36,ry*.28,.03,2,2,8,6),{t:[x+f.x-rx*.3,y+ry*.42,z+f.z],r}),{c:'#ffffff',m:'glow',w,ol:0});add(xf(sell(rx*.18,ry*.13,.03,2,2,8,6),{t:[x+f.x+rx*.32,y-ry*.4,z+f.z],r}),{c:'#ffffff',m:'glow',w,ol:0})}};
const blob3=(c,r,{sq=.8,col='#7fae45',hi='#b9d65f',w,leaf=14,d=2,nz=.24,lw=.16,m='leaf'}={})=>{const s=RR(0,50);add(xf(ball(d,q=>{const k=1+nz*(n3(q.x*1.9+s,q.y*1.9,q.z*1.9)-.5)*2+.07*Math.sin(q.x*7+s)*Math.sin(q.z*7);return V(q.x*r*k,q.y*r*sq*k,q.z*r*k)}),{t:c}),{c:ramp(col,hi,(q,n)=>.15+.75*n.y),m,w,ao:(q,n)=>1-.45*ss(.1,-.8,n.y)});
  for(let i=0;i<leaf;i++){const a=RR(0,6.28),e=RR(-.35,.95),h=Math.sqrt(1-e*e),n=V(h*Math.cos(a),e,h*Math.sin(a)),b=[c[0]+n.x*r*.94,c[1]+n.y*r*sq*.94,c[2]+n.z*r*.94];add(cone(b,[n.x+RR(-.7,.7),n.y*.6+RR(-.5,.5),n.z+RR(-.7,.7)],r*RR(.28,.42),r*lw,3,.4),{c:ramp(col,hi,()=>.2+.6*Math.max(0,e)),m,w,ol:.8})}};

/* ===== 怪物模型：d=詳細度(骰子細分)；單位同角色（遊戲內 ×0.375） ===== */
const MOB={
shroom:{BD:[['root',null,0,0,0],['body','root',0,.3,0],['cap','body',0,2.3,0],['aL','body',.95,1.35,.1],['aR','body',-.95,1.35,.1],['fL','root',.48,.3,.05],['fR','root',-.48,.3,.05]],build(){
  add(loft([[.2,0,0,.45,.45],[.28,0,0,.85,.82],[.75,0,.02,1.13,1.08],[1.35,0,0,1.05,1.0],[2.0,0,0,.86,.82],[2.55,0,0,.7,.68]],34,22),{c:ramp('#fdf3dc','#e8d2ae',q=>ss(.9,.2,q.y)*.8),m:'soft',w:q=>[['body',1-ss(1.9,2.4,q.y)],['cap',ss(1.9,2.4,q.y)]],ao:q=>1-.55*ss(1.95,2.4,q.y)});
  const pr=[[.001,4.05],[.75,3.93],[1.4,3.55],[1.85,2.95],[2.1,2.42],[2.12,2.18],[1.98,2.08],[1.6,2.2],[1.1,2.36],[.6,2.46],[.001,2.5]];
  add(revolve(pr,64,34,(a,v)=>1+.02*Math.sin(a*3+1)),{c:(q,n,k,g)=>{const t=Math.floor(k/g.cols)/(g.rows-1);if(t<.54)return C3('#e2473a').lerp(C3('#c2322f'),ss(.3,.54,t)*.6);const a=Math.atan2(q.x,q.z);return C3('#f2dcb4').lerp(C3('#c79c72'),.5+.5*Math.sin(a*32))},m:'soft',w:'cap',ao:(q,n)=>n.y<-.2?.62:1});
  for(const[a,t,r]of[[.25,.27,.42],[1.25,.33,.36],[-.75,.36,.33],[2.2,.24,.4],[3.2,.35,.44],[-1.9,.3,.42],[-2.7,.42,.26],[.75,.45,.22],[1.85,.45,.24],[-.2,.455,.2],[-1.3,.46,.2],[.0,.06,.36]]){const q=interp(pr,t),q2=interp(pr,t+.02),n=V(-(q2[1]-q[1]),q2[0]-q[0],0).normalize(),N=V(n.x*Math.sin(a),n.y,n.x*Math.cos(a)),b=V(q[0]*Math.sin(a),q[1],q[0]*Math.cos(a)),g=sell(r,.07,r,2,2,18,8),Q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),N);g.p.forEach(p=>p.applyQuaternion(Q).add(b));add(g,{c:'#fff6e4',m:'soft',w:'cap',ol:.35})}
  for(const s of[1,-1]){add(xf(sell(.27,.42,.27,2,2,16,12),{t:[1.08*s,1.12,.2],r:[-.15,0,.42*s]}),{c:'#fdf0d6',m:'soft',w:s>0?'aL':'aR'});add(xf(sell(.42,.26,.5,2.3,2.4,18,12),{t:[.48*s,.22,.16]}),{c:'#a8744a',m:'leather',w:s>0?'fL':'fR'});
    eyeB(.4*s,1.62,.93,.135,.24,'body',{ny:-.1,yaw:.36*s});add(xf(sell(.2,.12,.04,2,2,12,8),{t:[.72*s,1.3,.83],r:[0,.72*s,0]}),{c:'#f6b19a',m:'soft',w:'body',ol:0})}
  add(sweep(poly([[-.12,1.36,1.015],[0,1.3,1.03],[.12,1.36,1.015]]),()=>V(0,0,1),()=>[.028,.03,2],8,6),{c:'#5a2c22',m:'soft',w:'body',ol:0});
 },pose(B,s){const mv=s.move,h=Math.abs(Math.sin(s.p)),sq=mv?1+.16*(h-.45):1+.035*Math.sin(s.t*2.6);B.root.position.y=mv*h*.75;B.body.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));B.cap.rotation.set(mv*(.10-.2*h)+.02*Math.sin(s.t*2.6)-.5*s.wind+.55*s.hit,0,.05*Math.sin(s.t*1.7));B.body.rotation.set(-.3*s.wind+.6*s.hit-.35*s.hurt,0,0);B.root.position.z=1.0*s.hit-.3*s.wind;for(const k of[1,-1])B[k>0?'aL':'aR'].rotation.set(0,0,k*(.15+.8*mv*h+.9*s.hit+.5*s.hurt));B.fL.rotation.x=mv*Math.sin(s.p*2)*.5;B.fR.rotation.x=-B.fL.rotation.x}},

hog:{BD:[['root',null,0,0,0],['body','root',0,1.7,0],['aL','body',.95,1.5,1.0],['aR','body',-.95,1.5,1.0],['fL','root',.6,.3,.2],['fR','root',-.6,.3,.2]],build(){
  add(xf(ball(LOD<1?2:3,q=>V(q.x*1.5,q.y*1.52-(q.y<0?.06:0),q.z*1.42)),{t:[0,1.72,0]}),{c:(q)=>{const e=Math.hypot(q.x*.9,(q.y-1.55)*.8);return q.z>.2&&e<1.25+q.z*.1?C3('#f8e6c6').lerp(C3('#e9cda2'),ss(.75,1.2,e)):C3('#6b4a34')},m:'fur',w:'body'});
  const N=LOD<1?150:230;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996,n=V(r*Math.cos(a),y,r*Math.sin(a));const fr=n.z>.42-.3*Math.max(0,n.y-.5)&&!(n.y>.78);if(fr||n.y<-.72)continue;const l=RR(.62,.9)*(n.z>.15?.75:1);add(cone([n.x*1.38,1.72+n.y*1.4,n.z*1.3],[n.x+RR(-.12,.12),n.y*.85+.12+RR(-.1,.1),n.z-.45+RR(-.1,.1)],l,.2,4,.75),{c:tipC(i%3?'#6e4a33':'#835a3d','#e2bd8c',.45),m:'fur',w:'body',ol:.75})}
  add(xf(cone([0,0,0],[0,-.06,1],.62,.42,10,.85),{t:[0,1.78,1.12]}),{c:'#f3d9b0',m:'soft',w:'body',ol:.5});add(xf(sell(.17,.13,.13,2,2,14,10),{t:[0,1.76,1.72]}),{c:'#ea8f86',m:'soft',w:'body',ol:.7});
  for(const s of[1,-1]){eyeB(.52*s,2.12,1.2,.13,.19,'body',{yaw:.42*s,ny:-.2});add(xf(sell(.27,.06,.06,2,2,12,6),{t:[.5*s,2.4,1.2],r:[-.3,.4*s,.42*s]}),{c:'#4a2f20',m:'soft',w:'body',ol:.3});
    add(xf(sell(.36,.36,.14,2,2,18,12),{t:[1.0*s,2.78,.78],r:[-.3,.45*s,0]}),{c:'#8a5f41',m:'fur',w:'body'});add(xf(sell(.22,.22,.1,2,2,14,10),{t:[1.03*s,2.77,.89],r:[-.3,.45*s,0]}),{c:'#f2b3a2',m:'soft',w:'body',ol:0});
    add(xf(sell(.22,.36,.22,2,2,14,10),{t:[1.0*s,1.32,1.1],r:[-.5,0,.2*s]}),{c:'#efd2a6',m:'fur',w:s>0?'aL':'aR'});add(xf(sell(.36,.2,.52,2.3,2.4,16,10),{t:[.62*s,.2,.42]}),{c:'#c58f66',m:'soft',w:s>0?'fL':'fR'});add(xf(sell(.16,.1,.04,2,2,10,6),{t:[.86*s,1.8,1.13],r:[0,.65*s,0]}),{c:'#f4ab90',m:'soft',w:'body',ol:0})}
 },pose(B,s){const mv=s.move,w=Math.sin(s.p);B.root.position.y=mv*Math.abs(w)*.18+.5*Math.sin(PI*s.hit)+.2*s.wind;B.body.rotation.set(s.atk>0?s.roll*PI*2-.2*s.wind:-.25*s.hurt+.06*mv,0,mv*w*.12);const q=1+.025*Math.sin(s.t*2.4);B.body.scale.set(1,q,1);B.root.position.z=1.1*s.hit;B.fL.rotation.x=mv*w*.8;B.fR.rotation.x=-mv*w*.8;B.fL.position.z=B.fL.home.z+mv*w*.3;B.fR.position.z=B.fR.home.z-mv*w*.3;B.aL.rotation.x=-.2-mv*w*.6-.8*s.wind;B.aR.rotation.x=-.2+mv*w*.6-.8*s.wind}},

rock:{BD:[['root',null,0,0,0],['body','root',0,1.2,0],['aL','body',1.7,3.4,.1],['aR','body',-1.7,3.4,.1],['fL','root',.95,.9,.05],['fR','root',-.95,.9,.05]],build(){const mossy=c=>(q,n)=>n.y>.5&&n3(q.x*.8+3,q.y*.6,q.z*.8)>.50?C3('#87a94a').lerp(C3('#a4c257'),n.y*.8):C3(c),gr=['#8d8f98','#9b9ca4','#7f8089','#a5a4a8'],D=LOD<1?1:2;let i=0;
  const b=(x,y,z,r,w='body',k=1)=>add(xf(boulder(r,r*RR(.82,.98)*k,r*RR(.9,1.05),r>.95?D:1),{t:[x,y,z],r:[0,RR(0,6),RR(-.3,.3)]}),{c:mossy(gr[i++%4]),m:'stone',w,flat:true,ao:q=>.62+.38*ss(0,2.2,q.y)});
  b(0,2.5,-.15,1.95);b(0,4.0,-.2,1.5);b(0,1.75,.95,1.15);b(.95,1.8,.75,.95);b(-1,1.75,.7,.98);b(0,3.95,.75,.95,'body',.72);b(.85,3.95,.55,.78);b(-.85,3.9,.55,.8);b(1.35,3.3,-.2,.95);b(-1.35,3.2,-.2,.98);b(.6,5.0,-.1,.8);b(-.55,4.95,-.2,.85);b(0,3.0,-1.35,1.2);b(.9,2.3,-1.1,1);b(-.95,2.4,-1.05,1.0);b(1.3,4.55,-.35,.42);b(0,2.35,1.3,.62);b(.62,2.5,1.2,.5);b(-.62,2.45,1.2,.52);
  add(xf(sell(1.12,.42,.4,3,3,20,12),{t:[0,3.12,1.05]}),{c:'#3a3540',m:'soft',w:'body',ol:0});for(const s of[1,-1])add(xf(sell(.17,.29,.12,2,2,14,10),{t:[.46*s,3.12,1.47],r:[0,.15*s,0]}),{c:'#ffe85a',m:'glow',w:'body',ol:0});
  for(const s of[1,-1]){const w=s>0?'aL':'aR',f=s>0?'fL':'fR';b(2.0*s,3.15,.1,.62,w);b(2.45*s,1.75,.35,1.08,w);b(2.0*s,1.35,.95,.55,w);b(2.75*s,1.3,.95,.55,w);b(2.85*s,2.35,-.15,.6,w);b(.95*s,.5,.1,.85,f,.7);b(.95*s,.35,.6,.5,f,.7)}
  
  for(let k=0;k<4;k++)add(cone([-.45+k*.12,5.75,-.1],[-.5+k*.35,1,.2],.5,.1,3,.4,.1),{c:'#9cc552',m:'leaf',w:'body',ol:.6});
 },pose(B,s){const mv=s.move,w=Math.sin(s.p*.7);B.root.position.y=0;B.body.rotation.set(.05*mv-.22*s.wind+.4*s.hit-.2*s.hurt,mv*w*.14,mv*w*.09);B.body.position.y=B.body.home.y+mv*Math.abs(w)*.18+.05*Math.sin(s.t*1.8);for(const k of[1,-1]){const a=B[k>0?'aL':'aR'],f=B[k>0?'fL':'fR'];a.rotation.set(k*mv*w*.5-2.5*s.wind-.7*s.hit,0,k*(.06+.03*Math.sin(s.t*1.8)+.3*s.wind));f.rotation.x=-k*mv*w*.45;f.position.y=f.home.y+mv*Math.max(0,k*Math.cos(s.p*.7))*.35}}},

wolf:{BD:[['root',null,0,0,0],['body','root',0,2.0,0],['head','body',0,2.75,.95],['jaw','head',0,2.62,1.5],['tail','body',0,2.35,-1.45],['tail2','tail',0,3.0,-2.1],['l0','body',.5,1.7,.75],['l1','body',-.5,1.7,.75],['l2','body',.5,1.75,-1.05],['l3','body',-.5,1.75,-1.05],['k0','l0',.5,.85,.8],['k1','l1',-.5,.85,.8],['k2','l2',.5,.9,-1.2],['k3','l3',-.5,.9,-1.2]],build(){const G='#80808f',GD='#62616f',Wt='#f3eff0';
  add(sweep(poly([[0,2.05,-1.6],[0,2.15,-1.1],[0,2.05,-.4],[0,2.1,.4],[0,2.35,1.05]]),()=>V(0,1,0),t=>{const r=interp([[.35],[.72],[.72],[.84],[.72]],t)[0];return[r*.92,r,2.1]},26,24),{c:ramp(G,Wt,(q,n)=>ss(-.35,-.75,n.y)),m:'fur',w:'body'});
  // 頭
  add(xf(ball(LOD<1?2:3,q=>V(q.x*1.12*(q.y<0?1-.12*q.y*q.y:1),q.y*.95,q.z*.95)),{t:[0,3.2,1.3]}),{c:q=>{const m=Math.hypot(q.x*.95,(q.y-2.75)*1.05);return q.z>1.4&&m<.72+(Math.abs(q.x)>.35?.1:0)?C3(Wt):q.y>3.55&&q.z>1.7&&Math.abs(q.x)<.16?C3(GD):C3(G)},m:'fur',w:'head'});
  add(xf(sell(.44,.3,.58,2.2,2.2,22,16),{t:[0,2.93,2.2]}),{c:q=>q.y>3.08&&Math.abs(q.x)<.22?C3('#a9a7b3'):C3(Wt),m:'fur',w:'head'});add(xf(sell(.19,.14,.13,2,2,14,10),{t:[0,3.1,2.74]}),{c:'#2d2630',m:'soft',w:'head',ol:.6});
  add(xf(sell(.35,.13,.46,2.2,2.2,18,10),{t:[0,2.6,2.08]}),{c:Wt,m:'fur',w:'jaw'});add(xf(sell(.27,.07,.38,2.2,2.2,14,8),{t:[0,2.68,2.1]}),{c:'#c4504f',m:'soft',w:'jaw',ol:0});
  for(const s of[1,-1]){add(cone([.27*s,2.76,2.5],[0,-1,.1],.26,.075,5,1),{c:'#ffffff',m:'soft',w:'head',ol:.4});add(cone([.24*s,2.66,2.42],[0,1,.05],.17,.05,5,1),{c:'#ffffff',m:'soft',w:'jaw',ol:.3});
    add(xf(sell(.25,.16,.07,2,1.7,14,10),{t:[.47*s,3.34,2.13],r:[-.15,.4*s,.42*s]}),{c:'#e23a35',m:'soft',w:'head',ol:.3});add(xf(sell(.085,.13,.05,2,2,10,8),{t:[.45*s,3.33,2.2],r:[-.15,.4*s,0]}),{c:'#3a0f14',m:'soft',w:'head',ol:0});add(xf(sell(.042,.042,.03,2,2,8,6),{t:[.4*s,3.41,2.25]}),{c:'#ffffff',m:'glow',w:'head',ol:0});
    add(xf(sell(.36,.085,.1,2,2,14,8),{t:[.46*s,3.55,2.08],r:[-.2,.4*s,.45*s]}),{c:'#3f3d49',m:'fur',w:'head',ol:.3});add(xf(sell(.17,.075,.07,2,2,10,8),{t:[.5*s,3.74,1.98],r:[-.4,.4*s,.4*s]}),{c:Wt,m:'fur',w:'head',ol:0});
    add(cone([.68*s,3.8,1.1],[.34*s,1,-.06],1.15,.42,7,.5),{c:tipC(G,GD,.2),m:'fur',w:'head'});add(cone([.7*s,3.85,1.25],[.33*s,1,-.03],.82,.25,6,.4),{c:'#eab2ad',m:'soft',w:'head',ol:0});
    for(let i=0;i<9;i++){const t=i/8,y=lerp(3.6,2.45,t);add(cone([(1.0-.25*t*t)*s,y,1.3+.15*t],[s,-.35-.5*t,-.35+.2*t],.62,.25,4,.6),{c:i>5?tipC(Wt,'#ffffff',.3):tipC(i%2?G:'#92919f',GD,.35),m:'fur',w:'head',ol:.7})}
    for(const[k,z,x]of[[s>0?0:1,.78,.48],[s>0?2:3,-1.08,.48]]){const bk=z<0,g=loft([[2.05,x,z,.32,bk?.52:.4],[1.6,x,z+(bk?.08:0),.33,bk?.46:.36],[1.15,x,z-(bk?.06:0),.24,.27],[.8,x,z-(bk?.18:0),.2,.22],[.4,x,z-(bk?.12:0),.21,.22],[.24,x,z,.24,.26]],18,14);add(s>0?g:mir(g),{c:ramp(Wt,G,q=>ss(.9,1.5,q.y)),m:'fur',w:q=>{const h=ss(1.05,.7,q.y),b=ss(1.55,1.95,q.y);return[['l'+k,(1-h)*(1-b)],['k'+k,h],['body',b]]}});
      add(xf(sell(.29,.2,.36,2.4,2.4,16,10),{t:[x*s,.2,z+.13]}),{c:Wt,m:'fur',w:'k'+k});for(const j of[-.1,.1])add(xf(sell(.018,.1,.05,2,2,6,6),{t:[x*s+j,.2,z+.47]}),{c:'#8d8794',m:'soft',w:'k'+k,ol:0})}}
  // 鬃毛、胸毛
  for(let r=0;r<3;r++)for(let i=0;i<13;i++){const a=(i/13+r*.04)*PI*2,ch=Math.cos(a)<-.35;add(cone([Math.sin(a)*.8,2.45+Math.cos(a)*.78-r*.05,.85-r*.42],[Math.sin(a)*.8,Math.cos(a)*.55-(ch?.7:.1),-.75+(ch?.9:0)],.8-r*.08,.3,4,.55),{c:ch?tipC(Wt,'#ffffff',.3):tipC(i%2?G:'#92919f',GD,.35),m:'fur',w:'body',ol:.75})}
  for(let i=0;i<5;i++)add(cone([(i-2)*.2,4.05,1.35-Math.abs(i-2)*.1],[(i-2)*.25,1,-.35],.55,.17,4,.6),{c:tipC(G,GD,.4),m:'fur',w:'head',ol:.7});
  for(let i=0;i<8;i++)add(cone([0,2.85-.02*i,.1-i*.2],[RR(-.3,.3),.55,-1],.45,.2,4,.6),{c:tipC(GD,G,.3),m:'fur',w:'body',ol:.6});
  const T=poly([[0,2.35,-1.45],[0,2.6,-1.95],[0,3.1,-2.25],[0,3.75,-2.2],[0,4.2,-1.95]]),tw=q=>{const k=ss(2.7,3.2,q.y);return[['tail',1-k],['tail2',k]]};add(sweep(T,()=>V(1,0,0),t=>{const r=interp([[.18],[.42],[.56],[.5],[.05]],t)[0];return[r,r,2]},20,14),{c:ramp(G,Wt,q=>ss(3.1,3.5,q.y)),m:'fur',w:tw});
  for(let i=0;i<26;i++){const t=RR(.15,.95),p=T(t),a=RR(0,6.28),r=.38*Math.sin(Math.min(1,t*1.1+.1)*PI)**.5;add(cone([p.x+Math.cos(a)*r,p.y,p.z+Math.sin(a)*r*.8],[Math.cos(a)*.6,.35+t,Math.sin(a)*.6-(1-t)*.8],.55,.2,4,.6),{c:t>.5?tipC(Wt,'#ffffff',.3):tipC(G,GD,.3),m:'fur',w:tw,ol:.7})}
 },pose(B,s){const mv=s.move,c=Math.sin(s.p),r=mv;B.root.position.y=mv*Math.abs(c)*.22+.9*Math.sin(PI*s.hit)*(s.hit<1?1:0);B.root.position.z=1.5*s.hit-.35*s.wind;B.body.rotation.set(.16*s.wind-.28*Math.sin(PI*s.hit)-.12*s.hurt+mv*c*.05,0,0);B.body.position.y=B.body.home.y-.22*s.wind+.03*Math.sin(s.t*3);
  B.head.rotation.set(.12-.1*mv+.06*Math.sin(s.t*1.6)-.25*s.wind+.15*s.hit-.3*s.hurt,.12*Math.sin(s.t*.8)*(1-mv),.35*s.hurt);B.jaw.rotation.x=.12+.06*Math.sin(s.t*3)+.75*s.wind+.35*Math.sin(PI*s.hit);
  const L=[0,PI,PI*.9,-.1];for(let i=0;i<4;i++){const a=s.p+L[i];B['l'+i].rotation.x=r*Math.sin(a)*.75+(i<2?-.9*Math.sin(PI*s.hit)+.25*s.wind:.7*Math.sin(PI*s.hit)-.25*s.wind);B['k'+i].rotation.x=r*Math.max(0,Math.cos(a))*.9+.15*s.wind}
  B.tail.rotation.set(-.15+.25*mv,.35*Math.sin(s.t*3.2),0);B.tail2.rotation.set(.1*Math.sin(s.t*3.2),.4*Math.sin(s.t*3.2-.7),0)}},

boss:{BS:.62,BD:[['root',null,0,0,0],['hips','root',0,4.0,0],['body','hips',0,4.8,0],['jaw','body',0,7.1,1.6],['top','body',0,9.8,0],['uL','body',2.7,8.6,.2],['uR','body',-2.7,8.6,.2],['fL','uL',4.0,6.0,.3],['fR','uR',-4.0,6.0,.3],['lL','hips',1.25,3.9,0],['lR','hips',-1.25,3.9,0]],build(){const BK='#9a7048',BD2='#6d4b30',HI='#b98a58';const bark=(g,cx,cz,k=.1,f=5)=>{g.p.forEach(q=>{const x=q.x-cx(q.y),z=q.z-cz(q.y),a=Math.atan2(x,z)+q.y*.16,e=1+k*(Math.abs(Math.sin(a*f*.5))*1.6-.9)+.05*Math.sin(q.y*2.3+a*2);q.x=cx(q.y)+x*e;q.z=cz(q.y)+z*e});return g},bc=ramp(BK,BD2,(q,n)=>.5*n3(q.x*1.3,q.y*.5,q.z*1.3)+.25*ss(.2,-.8,n.y)),O0=()=>0;
  add(bark(loft([[3.4,0,0,1.0,.9],[3.8,0,0,1.65,1.4],[4.8,0,0,1.75,1.5],[6.2,0,.1,2.15,1.75],[7.6,0,.1,2.65,1.95],[8.8,0,0,2.75,1.85],[9.8,0,-.1,2.1,1.6],[10.6,0,-.1,1.6,1.4],[10.9,0,-.1,.6,.6]],50,40),O0,O0,.09,11),{c:bc,m:'wood',uv:wuv(7,2.2),w:q=>{const h=ss(4.9,4.0,q.y);return[['body',1-h],['hips',h]]}});
  // 臉：眉骨、鼻、發光的眼與鋸齒大口
  const tw=(pts,r0,r1,w,o={})=>add(sweep(poly(pts),()=>V(0,.3,1),t=>{const r=lerp(r0,r1,t)*(1+.14*Math.sin(t*19+pts[0][0]*3));return[r,r*.9,2]},o.rows||18,o.cols||10),{c:o.c||bc,m:'wood',uv:wuv(3),w,ol:o.ol||1});
  for(const s of[1,-1]){add(xf(sell(.62,.36,.3,2,1.8,16,10),{t:[.95*s,8.05,1.72],r:[0,.3*s,.38*s]}),{c:'#2c1c14',m:'soft',w:'body',ol:0});add(xf(sell(.52,.25,.17,2,1.7,14,10),{t:[.93*s,8.0,1.95],r:[0,.3*s,.4*s]}),{c:'#b8ff6a',m:'glow',w:'body',ol:0});
    tw([[.12*s,7.75,2.05],[.7*s,8.2,2.2],[1.5*s,8.75,2.0],[2.3*s,9.6,1.5],[2.7*s,10.6,1.1]],.36,.1,'body');tw([[.55*s,7.55,2.05],[1.2*s,7.3,2.05],[1.75*s,7.75,1.7]],.26,.16,'body');tw([[1.6*s,9.3,1.5],[2.6*s,9.7,1.6],[3.3*s,10.5,1.4]],.22,.05,'body');tw([[1.9*s,9.6,-.8],[2.9*s,10.4,-1.1],[3.6*s,11.2,-.9]],.34,.1,'body')}
  tw([[0,8.4,1.95],[0,7.8,2.3],[0,7.35,2.25]],.24,.34,'body');
  add(xf(sell(1.25,.62,.35,2.4,2,26,14),{t:[0,6.55,1.72],r:[.1,0,0]}),{c:'#2a1711',m:'soft',w:'body',ol:0});add(xf(sell(.8,.28,.2,2,2,18,10),{t:[0,6.45,1.95]}),{c:'#7dbb3f',m:'glow',w:'body',ol:0});
  for(let i=0;i<6;i++){const x=(i-2.5)*.4;add(cone([x,7.1-.1*Math.abs(x),2.05],[0,-1,.05],i%2?.5:.68,.2,5,.8),{c:'#e8cfa0',m:'wood',w:'body',ol:.6})}
  add(xf(sweep(poly([[-1.3,6.6,0],[-.8,6.02,.25],[0,5.8,.35],[.8,6.02,.25],[1.3,6.6,0]]),()=>V(0,.2,1),()=>[.34,.3,2.2],20,12),{t:[0,0,1.62]}),{c:bc,m:'wood',uv:wuv(3),w:'jaw'});for(let i=0;i<5;i++){const x=(i-2)*.42;add(cone([x,6.12+.12*Math.abs(x),2.02],[0,1,0],i%2?.55:.42,.18,5,.8),{c:'#e8cfa0',m:'wood',w:'jaw',ol:.6})}
  for(const s of[1,-1]){const u=s>0?'uL':'uR',f=s>0?'fL':'fR',l=s>0?'lL':'lR';
    tw([[1.9*s,8.9,.1],[2.8*s,8.7,.2],[3.6*s,7.4,.25],[4.0*s,6.0,.3]],1.05,.78,u,{rows:24,cols:16});tw([[2.2*s,9.2,-.2],[3.4*s,8.3,-.2],[4.3*s,6.4,.1]],.5,.3,u);tw([[4.0*s,6.2,.3],[4.35*s,5.0,.45],[4.3*s,3.9,.7],[4.2*s,3.1,.8]],.72,1.05,f,{rows:24,cols:16});tw([[4.5*s,6.4,0],[4.9*s,5.0,.1],[4.85*s,3.6,.5]],.3,.42,f);
    for(const[x,z,l2]of[[-.55,1.2,.95],[-.05,1.45,1.05],[.5,1.25,1],[.85,.55,.85]])tw([[(4.2+x*.7)*s,3.0,.7+z*.3],[(4.2+x)*s,2.35,.75+z*.5],[(4.15+x*.9)*s,2.35-l2*.75,.7+z*.42]],.34,.16,f,{rows:12});tw([[3.7*s,3.3,.9],[3.3*s,2.7,1.3],[3.35*s,2.1,1.45]],.34,.16,f,{rows:12});
    tw([[1.1*s,4.3,0],[1.35*s,3.0,.05],[1.45*s,1.6,0],[1.55*s,.5,.1]],1.0,1.15,l,{rows:22,cols:18});for(const a of[-.9,-.2,.5,1.2,2.2,3.4]){const x=Math.sin(a),z=Math.cos(a);tw([[(1.5+x*.5)*s,1.0,z*.5],[(1.55+x*1.05)*s,.42,z*1.05+.05],[(1.55+x*1.75)*s,.08,z*1.75+.05]],.46,.1,l,{rows:12})}
    const g1='#6d9a3c',g2='#a3c552';blob3([3.0*s,9.35,.1],1.25,{sq:.55,col:g1,hi:g2,w:u,leaf:16});blob3([4.45*s,5.9,.35],.95,{sq:.55,col:g1,hi:g2,w:f,leaf:14});blob3([1.5*s,2.9,.75],.55,{sq:.6,col:g1,hi:g2,w:l,leaf:6})}
  const t1='#5f9238',t2='#a3c552';for(const[x,y,z,r]of[[0,12.4,0,2.9],[2.4,11.7,.6,2.05],[-2.4,11.8,.5,2.1],[0,11.5,1.5,1.7],[1.4,13.3,-.6,1.9],[-1.5,13.4,-.3,1.9],[0,11.8,-1.7,2.0],[3.3,11.0,-.5,1.4],[-3.4,11.0,-.4,1.4],[0,14.0,.1,1.6]])blob3([x,y,z],r,{sq:.74,col:t1,hi:t2,w:'top',leaf:26,d:LOD<1?2:3,lw:.12});
 },pose(B,s){const mv=s.move,w=Math.sin(s.p*.45),br=Math.sin(s.t*1.3),sl=s.slam;B.root.position.y=0;B.hips.position.y=B.hips.home.y-.12*Math.abs(w)*mv-.35*s.hit*(sl?1:0);B.hips.rotation.z=mv*w*.05;B.body.rotation.set(.03*br-.22*s.wind+.36*s.hit-.12*s.hurt,(sl?0:.45*s.wind-.55*s.hit),mv*w*.05);B.top.rotation.set(.03*br-.08*s.wind+.08*s.hit,0,.03*Math.sin(s.t*.9));B.jaw.rotation.x=.04*br+.35*s.wind+.25*s.hit;
  for(const k of[1,-1]){const u=B[k>0?'uL':'uR'],f=B[k>0?'fL':'fR'],l=B[k>0?'lL':'lR'],on=sl||k<0?1:.15;u.rotation.set(-k*mv*w*.35-2.5*s.wind*on-.95*s.hit*on,0,k*(.05+.03*br+.25*s.wind*on));f.rotation.set(-.12-.5*s.wind*on-.1*s.hit,0,0);l.rotation.x=k*mv*w*.4}}}
};
const MGEO={};
function mob(id,o={}){const M0=MOB[id],lod=o.LOD||1,key=id+lod;if(!MGEO[key]){LOD=lod;newO();MAP={id:q=>q.clone()};mode='id';BS=M0.BS||1;RS=77;BI={};M0.BD.forEach((b,i)=>BI[b[0]]=i);M0.build();MGEO[key]=toGeo();BS=1}
  const g=MGEO[key],uni=mkUni({ow:{value:o.ow||.026},det:{value:o.det??1}}),{B,hero}=rig(M0.BD,g,uni);hero.scale.setScalar(o.scale||1);
  const s={t:R1()*9,p:0,move:0,wind:0,hit:0,hurt:0,roll:0,atk:0,slam:0};let T0=0,hT=0,anim='idle';const TX=V(1,0,0),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),A=id==='boss'?1.35:.85;
  const act={id,hero,B,uni,tris:g.tris,h:{shroom:4.05,hog:3.8,rock:6,wolf:5,boss:15.5}[id],ends:{attack:1,hurt:.5},get anim(){return anim},get at(){return T0},
    swing(slam){s.atk=1;s.slam=slam?1:0;T0=slam?0:.0},hit(){hT=.3},
    raw(n,t){s.t=t;s.p=t*9;s.move=n==='run'||n==='walk'?1:0;s.wind=s.hit=s.roll=0;s.atk=0;if(n==='attack'){const k=t;s.atk=1;s.wind=ss(0,.35,k)*(1-ss(.35,.5,k));s.hit=ss(.38,.52,k)*(1-ss(.65,1,k));s.roll=ss(.3,.95,k)}s.hurt=n==='hurt'?1:0;M0.pose(B,s)},
    update(dt,want='idle',rate=1,tilt=0){
      if(hero.parent){q0.copy(hero.parent.quaternion);hero.quaternion.copy(q0).invert().multiply(q1.setFromAxisAngle(TX,-tilt)).multiply(q0)}
      if(want==='attack'&&!s.atk&&anim!=='attack')act.swing();if(want==='hurt'&&anim!=='hurt')hT=.45;anim=want;
      s.t+=dt;const mv=want==='run'||want==='walk'?1:0;s.move=lerp(s.move,mv,1-Math.exp(-dt*9));s.p+=dt*(want==='walk'?6:9.5)*rate*(s.move>.02?1:0);hT-=dt;s.hurt=lerp(s.hurt,hT>0?1:0,1-Math.exp(-dt*22));uni.flash.value=Math.max(0,hT)*2.2;
      if(s.atk){T0+=dt/(s.slam?1.45:A*.62);const k=T0;s.wind=ss(0,s.slam?.55:.28,k)*(1-ss(s.slam?.7:.3,s.slam?.78:.42,k));s.hit=ss(s.slam?.7:.3,s.slam?.78:.44,k)*(1-ss(.8,1.1,k));s.roll=ss(.25,.95,k);if(k>1.1){s.atk=s.wind=s.hit=s.roll=s.slam=0}}
      if(want==='win'){s.move=.0;s.p+=dt*9;M0.pose(B,s);B.root.position.y+=Math.abs(Math.sin(s.t*5))*(id==='boss'?.4:.7)}else M0.pose(B,s)}};
  act.update(0);return act}

/* ===== 街景（單位＝遊戲座標） ===== */
const WU=mkUni({ow:{value:.028},det:{value:.75}}),WM=[mkMat(WU,false,false),mkMat(WU,true,false)],WS=[mkMat(WU,false,false,true),mkMat(WU,true,false,true)];
function model(fn,seed=5){newO();BI=null;BS=2.67;LOD=.6;MAP={id:q=>q.clone()};mode='id';RS=seed*7919+1;for(let i=0;i<5;i++)R1();fn();const g=toGeo(false);BS=1;g.computeBoundingSphere();return g}
const P3=(g,o)=>add(g,{w:'root',...o});
const bx=(w,h,d,t=[0,0,0],r=[0,0,0],tp=1)=>{const p=[],i=[];for(const y of[-1,1])for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]])p.push(V(x*w/2*(y>0?tp:1),y*h/2,z*d/2*(y>0?tp:1)));i.push(0,1,2,0,2,3,4,6,5,4,7,6);for(let c=0;c<4;c++){const e=(c+1)%4;i.push(c,c+4,e,e,c+4,e+4)}return xf(fix({p,i,rows:2,cols:4}),{t,r})};
const beam=(a,b,w,h,o={})=>{const A=V(...a),Bb=V(...b),d=Bb.clone().sub(A),L=d.length(),g=bx(w,L,h),Q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());g.p.forEach(q=>q.applyQuaternion(Q).add(A.clone().add(Bb).multiplyScalar(.5)));P3(g,{c:o.c||'#7a5233',m:'wood',flat:true,uv:(q,k)=>[(k&1)*w*3+(k&2)*h+a[0]*3.1,k>3?L*1.4:0],...o})};
const boulderW=(x,y,z,r,sq,c,d=1,mk=.5)=>P3(xf(boulder(r,r*sq,r*RR(.85,1.1),d),{t:[x,y,z],r:[0,RR(0,6),RR(-.2,.2)]}),{c:(q,n)=>n.y>mk&&n3(q.x*2,q.y,q.z*2)>.48?C3('#86a94c'):C3(c),m:'stone',flat:true,ao:q=>.65+.35*ss(0,.6,q.y)});
const TREE=(col,hi,sd)=>()=>{const tk=ramp('#94683f','#6a472c',(q,n)=>.6*ss(1.6,.2,q.y)*.6+.3*(n.x>0?1:0));
  P3(loft([[0,0,0,.34,.34],[.15,0,0,.25,.25],[.7,.03,0,.185,.185],[1.3,.0,.03,.17,.17],[2.0,0,0,.15,.15]],14,12),{c:tk,m:'wood',uv:wuv(2.6)});for(let i=0;i<5;i++){const a=i*1.257+.3,x=Math.sin(a),z=Math.cos(a);P3(cone([x*.16,.2,z*.16],[x,-.28,z],.42,.12,5,1),{c:tk,m:'wood',ol:.8})}
  for(const[x,z]of[[.5,.1],[-.45,.2]])P3(sweep(poly([[0,1.1,0],[x*.6,1.5,z],[x*1.3,1.95,z*1.4]]),()=>V(0,0,1),t=>[lerp(.09,.05,t),lerp(.09,.05,t),2],8,8),{c:tk,m:'wood',uv:wuv(1.5)});
  const L=[[0,2.75,0,1.12],[.85,2.3,.25,.78],[-.85,2.35,.2,.8],[.1,2.2,.85,.76],[-.1,2.35,-.8,.8],[.45,3.3,-.15,.72],[-.42,3.35,.1,.68]];L.forEach(([x,y,z,r])=>blob3([x+RR(-.1,.1),y+RR(-.08,.08),z+RR(-.1,.1)],r,{sq:.82,col,hi,leaf:9,d:2,lw:.13}));if(sd)for(let i=0;i<9;i++){const a=RR(0,6.28),e=RR(.0,.8);P3(xf(sell(.09,.09,.09,2,2,8,6),{t:[Math.cos(a)*1.45*Math.sqrt(1-e*e),2.6+e*1.0,Math.sin(a)*1.4*Math.sqrt(1-e*e)]}),{c:'#e0463c',m:'soft',ol:.6})}};
const PINE=(a,b,sd)=>()=>{P3(loft([[0,0,0,.3,.3],[.2,0,0,.2,.2],[1.4,0,0,.15,.15]],12,8),{c:'#6e4a30',m:'wood',uv:wuv(2)});
  const T=[[.75,1.45,1.35],[1.5,1.2,1.2],[2.2,.95,1.1],[2.85,.66,1.1]];T.forEach(([y,r,h],j)=>{const n=11-j,ph=RR(0,6);P3(grid(9,n*2/LOD,(v,u)=>{const i2=Math.round(u*n*2),t=v<.62?v/.62:1-(v-.62)/.38*.55,zz=i2%2?1:.80,a=u*PI*2+ph,rr=r*t*(t>.7?lerp(1,zz,(t-.7)/.3):1)*(v>.62?.96:1);return V(rr*Math.sin(a),y+h*(1-t**.82)-(t>.8?(zz===1?.13:0)*(t-.8)/.2:0)-(v>.62?.03:0),rr*Math.cos(a))},{}),{c:ramp(a,b,(q,n)=>.15+.85*n.y-.3*ss(.4,1,Math.hypot(q.x,q.z)/r)*0),m:'leaf',ao:(q,n)=>(n.y<-.1?.45:1)*(1-.35*ss(r*.55,r*.2,Math.hypot(q.x,q.z))*(j<3?1:0))});
    for(let i=0;i<n;i++){const an=(i*2+1)/(n*2)*PI*2+ph;P3(cone([Math.sin(an)*r*.72,y+.3*h*.8,Math.cos(an)*r*.72],[Math.sin(an),-.75,Math.cos(an)],r*.42,r*.2,3,.4),{c:ramp(a,b,()=>.7),m:'leaf',ol:.8})}})};
const ROCKS=v=>()=>{const c=['#9b9890','#a9a59a','#8d8c88'];boulderW(0,.35,0,.85,.75,c[v],2);boulderW(.7,.22,.35,.45,.75,c[(v+1)%3]);boulderW(-.65,.18,.3,.36,.8,c[(v+2)%3]);if(v)boulderW(.1,.8,-.25,.5,.9,c[(v+1)%3]);for(let i=0;i<5;i++)P3(cone([RR(-.9,.9),0,RR(.5,.9)],[RR(-.4,.4),1,RR(0,.4)],RR(.2,.35),.045,3,.4,.06),{c:'#7fb04a',m:'soft',ol:.5})};
const TUFT=(a,b)=>()=>{for(let i=0;i<7;i++){const an=i*.9;P3(cone([Math.cos(an)*.07,0,Math.sin(an)*.07],[Math.cos(an)*.55,1,Math.sin(an)*.55],RR(.22,.4),.035,3,.35,.05),{c:tipC(a,b,.4),m:'soft',ol:0})}};
const FLOWER=(c,cc)=>()=>{for(const[x,z,h]of[[0,0,.34],[.16,.1,.24],[-.13,.13,.27]]){P3(cone([x,0,z],[.05,1,.05],h+.03,.018,3,1),{c:'#5f9a3f',m:'soft',ol:0});for(let j=0;j<5;j++){const a=j*1.257;P3(cone([x+Math.cos(a)*.015,h,z+Math.sin(a)*.015],[Math.cos(a),.18,Math.sin(a)],.105,.042,4,.25),{c,m:'soft',ol:0})}P3(xf(ball(0,q=>q.multiplyScalar(.032)),{t:[x,h+.015,z]}),{c:cc,m:'soft',ol:0})}P3(cone([.05,0,-.03],[.7,.5,.2],.2,.05,3,.3),{c:'#6fae48',m:'soft',ol:0});P3(cone([-.05,0,0],[-.7,.5,.1],.2,.05,3,.3),{c:'#6fae48',m:'soft',ol:0})};
/* 房子：石基、灰泥牆、木骨架、瓦片屋頂 */
const HOUSE=(wall,roof,trim,sd)=>()=>{const wd='#7d5434',W=5,Dp=4;
  P3(bx(W+.3,.42,Dp+.3,[0,.21,0]),{c:'#a29c90',m:'stone',flat:true});for(let i=0;i<26;i++){const t=i/26*2*(W+Dp),s=t<W?[t-W/2,Dp/2]:t<W+Dp?[W/2,Dp/2-(t-W)]:t<2*W+Dp?[W/2-(t-W-Dp),-Dp/2]:[-W/2,-Dp/2+(t-2*W-Dp)];P3(xf(boulder(RR(.2,.32),RR(.16,.24),RR(.18,.26),1,5),{t:[s[0]*1.035,RR(.12,.34),s[1]*1.045]}),{c:['#b5aea0','#9a958b','#a9a294'][i%3],m:'stone',flat:true,ol:.8})}
  P3(bx(W,1.6,Dp,[0,1.1,0]),{c:wall,m:'plaster',flat:true});P3(bx(W+.34,1.5,Dp+.34,[0,2.55,0]),{c:wall,m:'plaster',flat:true});
  const X=W/2,Z=Dp/2,X2=X+.17,Z2=Z+.17,b=(a,c,w=.2,h=.2)=>beam(a,c,w,h,{c:wd});
  for(const s of[1,-1])for(const u of[1,-1]){b([X*s,.35,Z*u],[X*s,1.9,Z*u]);b([X2*s,1.8,Z2*u],[X2*s,3.3,Z2*u])}
  for(const u of[1,-1]){b([-X2-.1,1.86,Z2*u],[X2+.1,1.86,Z2*u],.2,.24);b([-X2,3.24,Z2*u],[X2,3.24,Z2*u]);for(const x of[-.85,.85])b([x,1.9,Z2*u],[x,3.2,Z2*u],.15,.12);b([-X2+.1,1.95,Z2*u],[-X2+.62,3.15,Z2*u],.13,.1);b([X2-.1,1.95,Z2*u],[X2-.62,3.15,Z2*u],.13,.1);for(let x=-2;x<=2;x++)P3(bx(.16,.16,.3,[x*1.12,1.73,(Z+.14)*u]),{c:'#6a4529',m:'wood',flat:true,ol:.7})}
  for(const s of[1,-1]){b([X2*s,1.86,-Z2-.1],[X2*s,1.86,Z2+.1],.2,.24);b([X2*s,3.24,-Z2],[X2*s,3.24,Z2]);b([X2*s,1.9,0],[X2*s,3.2,0],.15,.15);b([X2*s,2.0,.15],[X2*s,3.1,1.6],.12,.13);b([X2*s,2.0,-.15],[X2*s,3.1,-1.6],.12,.13);
    P3(fix({p:[V(X2*s,3.2,Z2),V(X2*s,3.2,-Z2),V(X2*s,5.0,0),V((X2-.3)*s,3.2,Z2),V((X2-.3)*s,3.2,-Z2),V((X2-.3)*s,5.0,0)],i:[0,1,2,3,5,4,0,2,3,2,5,3,1,4,2,2,4,5,0,3,1,1,3,4],rows:2,cols:3}),{c:wall,m:'plaster',flat:true,ol:0});b([X2*s,3.3,0],[X2*s,4.9,0],.16,.14);b([X2*s,3.9,-1.25],[X2*s,3.9,1.25],.14,.14);
    P3(xf(sell(.3,.3,.06,2,2,16,8),{t:[(X2+.04)*s,3.55,.75],r:[0,PI/2,0]}),{c:'#ffe49a',m:'glow',ol:0})}
  // 屋頂
  const RL=W+1.35,ry=(z)=>{const t=Math.abs(z)/2.95;return 5.32-2.35*t+.22*t*t+.0},RF=8;
  P3(grid(34/LOD*.6,18,(v,u)=>{const inn=v>.5,t=(inn?(1-v)*2:v*2)*2-1,z=t*2.95,x=(u-.5)*RL,sag=-.16*Math.cos((u-.5)*PI)+.09;return V(x*(1+.03*(1-Math.abs(t))),ry(z)+sag*(1-Math.abs(t)*.6)-(inn?.2:0),z)},{wrapU:false,wrapV:true}),{c:q=>C3(roof),m:'roof',uv:q=>[q.x*1.9+40,(1-Math.abs(q.z)/2.95)*RF+20]});
  P3(sweep(t=>V((t-.5)*(RL+.12)*1.03,5.38-.16*Math.cos((t-.5)*PI)+.09,0),()=>V(0,1,0),()=>[.17,.13,2.4],16,10),{c:C3(roof).multiplyScalar(.82),m:'soft'});
  for(const s of[1,-1])for(const u of[1,-1])beam([RL/2*1.0*s,5.3,0],[RL/2*s*.985,2.95,2.9*u],.12,.26,{c:'#6a4529'});
  // 煙囪、門、窗
  P3(bx(.72,1.7,.72,[1.45,5.2,-.95],[0,0,0],.94),{c:'#a59b8f',m:'stone',flat:true});P3(bx(.9,.2,.9,[1.45,6.05,-.95]),{c:'#8a8278',m:'stone',flat:true});P3(bx(.4,.12,.4,[1.45,6.18,-.95]),{c:'#3b3230',m:'soft',flat:true,ol:0});
  const F=Z+.03;P3(xf(grid(8,18,(v,u)=>{const a=lerp(0,PI,u);return V(.62*Math.cos(a)*v,(.62*Math.sin(a)*v),.06)},{wrapU:false}),{t:[0,1.35,F]}),{c:'#8f5f38',m:'wood',ol:0});P3(bx(1.24,1.2,.1,[0,.82,F]),{c:'#8f5f38',m:'wood',flat:true,ol:0,uv:(q)=>[q.x*2.2,q.y*1.5]});for(const x of[-.32,0,.32])P3(bx(.03,1.6,.03,[x,.98,F+.07]),{c:'#5b3a22',m:'soft',flat:true,ol:0});
  P3(sweep(t=>{const a=lerp(-.35,PI+.35,t);return a<0?V(.72,1.35+a*2.9,F+.05):a>PI?V(-.72,1.35-(a-PI)*2.9,F+.05):V(.72*Math.cos(a),1.35+.72*Math.sin(a),F+.05)},()=>V(0,0,1),()=>[.1,.09,4],34,8),{c:'#b3aa9b',m:'stone'});P3(xf(sell(.06,.06,.06,2,2,8,6),{t:[.42,.95,F+.12]}),{c:'#e8b64a',m:'metal',ol:.6});P3(bx(1.7,.18,.6,[0,.09,F+.35]),{c:'#b3aa9b',m:'stone',flat:true});
  const win=(x,y,z,ry0,box=1,w=.72,h=.8)=>{const T=(g)=>xf(xf(g,{r:[0,ry0,0]}),{t:[x,y,z]}),q=(g,o)=>P3(T(g),{flat:true,...o});q(bx(w,h,.08),{c:'#bfe4f2',m:'soft',ol:0});q(bx(w*.42,h*.42,.02,[-w*.23,h*.22,.05]),{c:'#eefaff',m:'soft',ol:0});q(bx(.05,h,.05,[0,0,.05]),{c:'#f4ead6',m:'soft',ol:0});q(bx(w,.05,.05,[0,0,.05]),{c:'#f4ead6',m:'soft',ol:0});for(const s of[1,-1]){q(bx(.09,h+.16,.14,[s*(w/2+.03),0,.03]),{c:wd,m:'wood',ol:.7});q(bx(w+.16,.09,.14,[0,s*(h/2+.03),.03]),{c:wd,m:'wood',ol:.7});q(bx(.32,h+.08,.06,[s*(w/2+.24),0,.05],[0,-s*.25,0]),{c:trim,m:'wood',ol:.7,uv:q=>[q.x*4,q.y*2]})}
    if(box){q(bx(w+.3,.2,.26,[0,-h/2-.17,.18]),{c:'#8f5f38',m:'wood',ol:.8});for(let i=0;i<7;i++){const e=(i-3)/3*w*.55;P3(T(xf(sell(.1,.1,.1,2,2,8,6),{t:[e,-h/2+RR(-.02,.05),.2+RR(-.05,.07)]})),{c:i%2?'#6ea548':['#ef6f86','#ffd45e','#f29ac0','#ffffff'][(i/2+sd|0)%4],m:'soft',ol:.55})}}};
  win(-1.62,1.2,F,0,1,.66,.62);win(1.62,1.2,F,0,1,.66,.62);win(0,2.58,Z2+.02,0,1,.85,.72);win(-1.65,2.6,Z2+.02,0,0,.5,.6);win(1.65,2.6,Z2+.02,0,0,.5,.6);win(X+.02,1.2,.7,PI/2,0,.6,.6);win(-X-.02,1.2,.7,-PI/2,0,.6,.6)};
const FOUNT=()=>{const st='#cfc8ba';
  P3(revolve([[2.62,0],[2.66,.12],[2.5,.2],[2.42,.5],[2.62,.62],[2.62,.78],[2.3,.8],[2.18,.72],[2.12,.4],[.01,.38]],56,44),{c:st,m:'stone',ao:(q,n)=>Math.hypot(q.x,q.z)<2.2?.6:1});for(let i=0;i<14;i++){const a=i/14*PI*2;P3(xf(bx(.12,.34,.1),{t:[2.47*Math.sin(a),.36,2.47*Math.cos(a)],r:[0,a,0]}),{c:'#b8b0a1',m:'stone',flat:true,ol:.6})}
  const wat=(r,y)=>P3(grid(6,40,(v,u)=>V(Math.max(.01,v)*r*Math.sin(u*PI*2),y+.03*(1-v),Math.max(.01,v)*r*Math.cos(u*PI*2)),{capA:true}),{c:'#79cdf0',m:'water',ol:0,uv:q=>[q.x*1.4,q.z*1.4],ao:()=>1});
  // 平面水需朝上
  wat(2.2,.6);P3(revolve([[.62,.38],[.6,.6],[.34,.8],[.26,1.2],[.32,1.5],[.62,1.62],[1.12,1.86],[1.16,1.98],[1.02,1.99],[.6,1.8],[.01,1.78]],36,40),{c:st,m:'stone'});wat(1.0,1.92);
  P3(revolve([[.22,1.8],[.16,2.1],[.2,2.35],[.42,2.5],[.55,2.66],[.46,2.68],[.01,2.6]],26,24),{c:st,m:'stone'});wat(.44,2.66);P3(xf(cone([0,2.62,0],[0,1,0],.62,.17,5,1),{}),{c:'#8fe0ff',m:'gem',flat:true});
  const arc=(r0,y0,r1,y1,n,w)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2,s=Math.sin(a),c=Math.cos(a);P3(sweep(t=>V(s*lerp(r0,r1,t),y0+(y1-y0)*t*t+.12*Math.sin(t*PI),c*lerp(r0,r1,t)),()=>V(s,.6,c),t=>[w*(1-.35*t),.025,2.2],12,6),{c:'#a9e4fa',m:'water',ol:0,uv:(q,k,g)=>[a*4+k%g.cols*.2,Math.floor(k/g.cols)/g.rows*4-2]})}};arc(.52,2.66,.8,1.94,6,.09);arc(1.12,1.95,1.55,.62,10,.13)};
const GATE=()=>{const wd='#83583a',D2='#62412a';for(const s of[1,-1]){const x=3.5*s;P3(bx(1.05,.7,1.05,[x,.35,0],[0,0,0],.9),{c:'#a8a195',m:'stone',flat:true});for(let i=0;i<7;i++)P3(xf(boulder(.24,.2,.22,1,5),{t:[x+RR(-.5,.5),RR(.1,.6),.48]}),{c:i%2?'#b7b0a2':'#98938a',m:'stone',flat:true,ol:.8});beam([x,.6,0],[x,4.0,0],.46,.46,{c:wd});beam([x,2.5,0],[x-1.0*s,3.55,0],.18,.2,{c:D2});beam([x+.1*s,2.9,0],[x+.95*s,2.9,0],.14,.16,{c:D2});
    P3(bx(.34,.44,.34,[x+.85*s,2.45,0]),{c:'#ffe28a',m:'glow',flat:true,ol:0});for(const u of[1,-1])for(const v of[1,-1])P3(bx(.05,.5,.05,[x+.85*s+.17*u,2.45,.17*v]),{c:'#4a3a34',m:'metal',flat:true,ol:.6});P3(xf(cone([0,0,0],[0,1,0],.26,.34,4,1),{t:[x+.85*s,2.68,0],r:[0,PI/4,0]}),{c:'#5a4038',m:'soft',flat:true});
    P3(sweep(t=>V(x+.31*s*0+(.0),3.55-1.5*t,.3+.05*Math.sin(t*5)),()=>V(0,0,1),t=>[.3*(t>.82?1-(t-.82)*2.6:1),.02,5],14,8),{c:q=>Math.abs(q.y-2.95)<.14?C3('#ffe08a'):C3('#4d74b8'),m:'soft'})}
  P3(sweep(t=>V((t-.5)*8.6,3.72+.34*Math.sin(t*PI),0),()=>V(0,1,0),()=>[.2,.2,5],24,10),{c:wd,m:'wood',uv:wuv(9)});
  P3(grid(34,20,(v,u)=>{const inn=v>.5,t=(inn?(1-v)*2:v*2)*2-1,x=(u-.5)*9.2,e=.34*Math.sin(u*PI)+.22*Math.abs(u*2-1)**3;return V(x,4.85+e-.62*Math.abs(t)**.9-(inn?.13:0),t*1.0)},{wrapU:false,wrapV:true}),{c:'#c4573f',m:'roof',uv:q=>[q.x*1.9+40,(1-Math.abs(q.z))*3+20]});P3(sweep(t=>V((t-.5)*9.3,4.9+.34*Math.sin(t*PI)+.22*Math.abs(t*2-1)**3,0),()=>V(0,1,0),()=>[.13,.11,2.4],22,8),{c:'#9c3f30',m:'soft'});
  for(const x of[-1.3,1.3])beam([x,3.95,.12],[x,3.35,.3],.05,.05,{c:'#4a3a34'});P3(bx(3.7,1.0,.16,[0,3.05,.32]),{c:'#e9d3a6',m:'wood',flat:true,uv:q=>[q.y*3,q.x*1.2]});for(const u of[1,-1]){P3(bx(3.9,.13,.24,[0,3.05+.5*u,.32]),{c:wd,m:'wood',flat:true});P3(bx(.13,1.1,.24,[1.88*u,3.05,.32]),{c:wd,m:'wood',flat:true})}};
const FENCE=()=>{const wd='#a57a4c';P3(loft([[0,0,0,.13,.13,3],[.95,0,0,.125,.125,3],[1.05,0,0,.08,.08,3],[1.09,0,0,.02,.02,3]],10,8),{c:wd,m:'wood',uv:wuv(1.6)});for(const y of[.38,.78])P3(sweep(t=>V(t*2,y+.03*Math.sin(t*PI*2+y*9),.09),()=>V(0,1,0),()=>[.05,.085,4],8,8),{c:'#b98d5b',m:'wood',uv:wuv(2.4)})};
const LAMP=()=>{P3(revolve([[.3,0],[.3,.12],[.16,.24],[.075,.4],[.065,2.5],[.1,2.6],[.01,2.62]],14,20),{c:'#4f5668',m:'soft'});P3(bx(.32,.42,.32,[0,2.86,0],[0,0,0],1.18),{c:'#ffe48f',m:'glow',flat:true,ol:0});for(const u of[1,-1])for(const v of[1,-1])P3(bx(.045,.46,.045,[.18*u,2.86,.18*v]),{c:'#3f4454',m:'metal',flat:true,ol:.6});P3(xf(cone([0,0,0],[0,1,0],.34,.36,4,1),{t:[0,3.06,0],r:[0,PI/4,0]}),{c:'#4f5668',m:'soft',flat:true})};
const BARREL=()=>{P3(loft([[0,0,0,.3,.3],[.02,0,0,.33,.33],[.45,0,0,.41,.41],[.88,0,0,.33,.33],[.9,0,0,.28,.28],[.84,0,0,.26,.26]],20,14),{c:'#a8743f',m:'wood',uv:(q)=>[Math.atan2(q.x,q.z)*2.4,q.y*2]});for(const y of[.16,.72])P3(sweep(t=>V(.385*Math.sin(t*PI*2),y,.385*Math.cos(t*PI*2)),t=>V(Math.sin(t*PI*2),0,Math.cos(t*PI*2)),()=>[.045,.02,4],26,6,true),{c:'#5d6070',m:'metal',ol:.6})};
const CRATE=()=>{P3(bx(.8,.8,.8,[0,.4,0]),{c:'#c08d55',m:'wood',flat:true,uv:q=>[q.y*4+q.x,q.x+q.z]});for(const u of[1,-1])for(const v of[1,-1]){beam([.4*u,0,.4*v],[.4*u,.82,.4*v],.1,.1,{c:'#8f6238'});beam([-.42,.05+.35*(u+1),.41*v],[.42,.05+.35*(u+1),.41*v],.1,.06,{c:'#8f6238'})}beam([-.36,.1,.41],[.36,.7,.41],.09,.05,{c:'#8f6238'})};
const STALL=()=>{for(const x of[-1.6,1.6])for(const z of[-.8,.8])beam([x,0,z],[x,z>0?2.4:2.9,z],.13,.13,{c:'#83583a'});P3(bx(3.5,.9,.8,[0,.45,.55]),{c:'#b07f4d',m:'wood',flat:true,uv:q=>[q.x*3,q.y*2]});P3(bx(3.75,.1,1.0,[0,.94,.55]),{c:'#d0a06a',m:'wood',flat:true,uv:q=>[q.z*4,q.x*1.2]});
  const n=9;for(let i=0;i<n;i++)P3(grid(8,5,(v,u)=>{const inn=v>.5,t=inn?(1-v)*2:v*2,x=lerp(-2.0,2.0,(i+u)/n),z=lerp(-1.05,1.45,t);return V(x,3.05-.75*t-.12*Math.sin(t*PI)-(t>.93?.16*Math.sin(u*PI):0)-(inn?.05:0),z)},{wrapU:false,wrapV:true}),{c:i%2?'#fff3dc':'#d6533f',m:'soft',ol:.8});
  const pot=(x,z,c,s=1)=>{P3(xf(loft([[0,0,0,.08,.08],[.02,0,0,.12,.12],[.17,0,0,.125,.125],[.25,0,0,.05,.05],[.33,0,0,.05,.05]],12,12),{t:[x,.99,z],s:[s,s,s]}),{c,m:'gem',ol:.7});P3(xf(sell(.05,.04,.05,2,2,8,6),{t:[x,.99+.35*s,z]}),{c:'#c49a63',m:'wood',ol:.5})};pot(-1.4,.7,'#e0485a');pot(-1.1,.55,'#e0485a',1.2);pot(-.8,.75,'#4b83e0');pot(-.5,.55,'#4b83e0',1.2);pot(-.2,.72,'#62b85a');
  for(let i=0;i<9;i++)P3(xf(sell(.1,.1,.1,2,2,8,7),{t:[.35+(i%3)*.2,1.05+(i>5?.14:0),.45+Math.floor(i/3%2)*.2]}),{c:i%2?'#e2503f':'#f0a23c',m:'soft',ol:.6});P3(bx(.55,.4,.12,[1.25,1.2,.55],[-.3,0,0]),{c:'#d9dce4',m:'metal',flat:true})};
const PILLAR=v=>()=>{const h=[3.7,3.0,3.9,2.2][v];P3(bx(1.7,.35,1.5,[0,.17,0],[0,.05,0],.95),{c:'#8f8c84',m:'stone',flat:true});const g=boulder(.62,h/2,.52,2,12);g.p.forEach(q=>{q.x=clamp(q.x*1.35,-.62,.62);q.z=clamp(q.z*1.35,-.5,.5);q.y+=h/2+.2});P3(g,{c:(q,n)=>n.y>.45&&n3(q.x*3,q.y,q.z*3)>.35?C3('#7fa24c'):C3('#9c998f'),m:'stone',flat:true});
  for(let i=0;i<3;i++){const y=1.0+i*.55;if(y<h-.5)P3(xf(i%2?frame2(.14,.17):bx(.08,.36,.05),{t:[0,y,.53],r:[0,0,i?0:.0]}),{c:'#8dffa0',m:'glow',flat:i%2===0,ol:0})}for(let i=0;i<4;i++)blob3([RR(-.6,.6),RR(.25,.35),RR(.4,.7)],.2,{sq:.5,col:'#5f9040',hi:'#9cc255',leaf:3,d:1})};
const frame2=(w,h)=>sweep(t=>V(w*Math.cos(t*PI*2),h*Math.sin(t*PI*2),0),()=>V(0,0,1),()=>[.03,.03,3],18,6,true);
const CRYSTAL=()=>{P3(revolve([[1.6,0],[1.6,.2],[1.3,.24],[1.25,.42],[.9,.46],[.01,.46]],18,14),{c:'#8f8c84',m:'stone'});for(const[x,z,h,r,t]of[[0,0,1.9,.36,0],[.42,.2,1.1,.22,.3],[-.4,.24,1.2,.23,-.3],[.1,-.42,1.0,.2,.1],[-.15,.5,.7,.16,-.1]]){const g=grid(5,6/LOD,(v,u)=>{const a=u*PI*2,q=[[.7,0],[1,.25],[.95,.68],[.02,1]],i=Math.min(3,Math.round(v*4));const e=q[Math.min(3,i)];return V(r*e[0]*Math.cos(a),e[1]*h,r*e[0]*Math.sin(a))},{capA:true});P3(xf(g,{t:[x,.4,z],r:[0,0,-t]}),{c:'#7df09a',m:'gem',flat:true})}};
/* 招牌字 */
function signTex(txt){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.font='900 92px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=10;g.strokeStyle='rgba(255,240,205,.9)';g.strokeText(txt,256,68);g.fillStyle='#5a3420';g.fillText(txt,256,68);return new THREE.CanvasTexture(c)}
/* ===== 地面：開場先畫成一張大圖，之後只貼圖，省效能 ===== */
const GN=`float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+7.)*.3+n(p*4.3+3.)*.2;}
vec3 vo(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));float k=h(i+g);vec2 r=g+vec2(k,h(i+g+9.7))*.72+.14-f;float d=dot(r,r);if(d<a){b=a;a=d;id=k;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),id,sqrt(a));}`;
const GFS=`precision highp float;varying vec2 w;${GN}
float px(float z){return z>38.?0.:sin(z*.08)*5.;}
vec3 dab(vec3 c,vec2 p,float s){vec2 q=p*vec2(1.1,2.3);vec3 k=vo(q*1.3+fb(p)*1.5);c*=1.+(k.y-.5)*s;return c;}
void main(){vec2 p=w;float f=fb(p*.35),f2=fb(p*1.6),z=p.y+(fb(p*.22)-.5)*9.;
 vec3 g=mix(vec3(.47,.70,.31),vec3(.60,.80,.38),smoothstep(.35,.65,f));g=mix(g,vec3(.40,.63,.29),smoothstep(.55,.75,fb(p*.7+9.))*.7);g=dab(g,p,.16);
 vec3 hl=mix(vec3(.62,.67,.38),vec3(.74,.73,.47),smoothstep(.4,.62,f));hl=mix(hl,vec3(.72,.62,.44),smoothstep(.56,.68,fb(p*.5+3.)));hl=dab(hl,p,.15);
 vec3 fo=mix(vec3(.22,.42,.27),vec3(.32,.52,.30),smoothstep(.38,.62,f));fo=mix(fo,vec3(.36,.38,.22),smoothstep(.6,.75,f2)*.6);fo=dab(fo,p,.2);
 vec3 c=mix(fo,hl,smoothstep(-24.,-17.,z));c=mix(c,g,smoothstep(5.5,13.,z));
 float gs=smoothstep(.66,.74,n(p*vec2(7.,2.6)))*smoothstep(.4,.6,n(p*1.7));c*=1.+gs*.12;
 // 小路
 float dd=abs(p.x-px(p.y))+(fb(p*1.1)-.5)*1.5,on=smoothstep(-48.5,-46.5,p.y)*smoothstep(41.,39.5,p.y);
 float e=smoothstep(2.15,1.85,dd)*on;vec3 pc=mix(vec3(.83,.69,.46),vec3(.91,.79,.57),smoothstep(.35,.65,fb(p*.9)));pc=mix(pc,pc*vec3(.80,.78,.82),smoothstep(-20.,-28.,p.y));pc=dab(pc,p,.08);
 vec3 pb=vo(p*2.6);float peb=step(.80,pb.y)*smoothstep(.36,.30,pb.z);pc=mix(pc,mix(vec3(.68,.62,.55),vec3(.80,.76,.70),h(floor(p*2.6))),peb);pc*=1.-.2*step(.80,pb.y)*smoothstep(.42,.36,pb.z)*smoothstep(.28,.34,pb.z);
 c=mix(c*(1.-.22*smoothstep(2.6,2.0,dd)*on),pc,e);c*=1.-.20*smoothstep(.12,0.,abs(dd-2.02))*on;
 // 村莊石板
 vec2 q=abs(p-vec2(0.,52.))-vec2(21.2,13.2);float dt=max(q.x,q.y)+(fb(p*1.4)-.5)*1.5,t=smoothstep(.25,-.05,dt);float gt=smoothstep(3.4,3.0,abs(p.x))*smoothstep(36.8,37.6,p.y)*step(p.y,41.);t=max(t,gt);
 if(t>0.){vec3 v=vo(p*1.15+.12*n(p*3.));vec3 s=mix(vec3(.80,.74,.63),vec3(.91,.86,.76),v.y);s=mix(s,vec3(.76,.74,.72),step(.82,fract(v.y*7.3)));
  float r=length(p-vec2(0.,48.)),an=atan(p.x,p.y-48.);float rr=floor(r/.95),cnt=floor(rr*6.6);float ta=(an/6.28318+.5)*cnt+rr*.5;vec2 b=vec2(fract(ta),fract(r/.95));float ej=min(min(b.x,1.-b.x)*6.28318*r/cnt,min(b.y,1.-b.y)*.95);float ring=smoothstep(6.75,6.6,r);
  float id=h(vec2(floor(ta),rr));vec3 s2=mix(vec3(.84,.72,.58),vec3(.95,.86,.70),id);float ed=mix(v.x*.75,ej,ring);s=mix(s,s2,ring);s*=1.+(fb(p*5.)-.5)*.16;
  s*=1.-.10*smoothstep(.16,.06,ed);vec3 gr=mix(vec3(.62,.56,.46),vec3(.52,.62,.36),smoothstep(.5,.66,fb(p*.8+5.)));s=mix(gr,s,smoothstep(.025,.065,ed));s=mix(s,s*vec3(.88,.84,.84),smoothstep(.16,.1,abs(r-6.68)));
  c=mix(c,s,t);c*=1.-.2*smoothstep(.22,0.,abs(dt-.12))*(1.-gt);}
 // 祭壇
 float ra=length(p-vec2(0.,-58.));float al=smoothstep(12.6,12.3,ra+(fb(p*1.2)-.5)*1.3);
 if(al>0.){float an=atan(p.x,p.y+58.),rr=floor(ra/1.55),cnt=max(6.,floor(rr*5.)),ta=(an/6.28318+.5)*cnt+rr*.37;vec2 b=vec2(fract(ta),fract(ra/1.55));float ej=min(min(b.x,1.-b.x)*6.28318*max(ra,.8)/cnt,min(b.y,1.-b.y)*1.55);
  vec3 s=mix(vec3(.50,.49,.46),vec3(.62,.60,.55),h(vec2(floor(ta),rr)));s*=1.+(fb(p*4.)-.5)*.3;s=mix(vec3(.28,.36,.24),s,smoothstep(.04,.11,ej+(n(p*6.)-.5)*.05));s=mix(s,vec3(.40,.52,.28),smoothstep(.56,.66,fb(p*.9+2.))*.8);
  float gl=smoothstep(.13,.07,abs(ra-9.))+smoothstep(.11,.06,abs(ra-5.5));float sp=abs(fract(an/6.28318*8.+.5)-.5)*6.28318*ra/8.;gl+=smoothstep(.10,.05,sp)*step(5.5,ra)*step(ra,9.);s=mix(s,vec3(.55,1.,.62),clamp(gl,0.,1.)*.9);s+=vec3(.05,.22,.08)*(smoothstep(.9,0.,abs(ra-9.))+smoothstep(.8,0.,abs(ra-5.5)));c=mix(c,s,al);}
 gl_FragColor=vec4(c,1.);}`;
function buildWorld(scene,ren,X){const{pathX,srand,colliders}=X;
  // 地面圖
  const bake=(x0,z0,x1,z1,w,h)=>{const rt=new THREE.WebGLRenderTarget(w,h,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false}),s=new THREE.Scene(),c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    s.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:`varying vec2 w;void main(){w=vec2(mix(${x0.toFixed(1)},${x1.toFixed(1)},uv.x),mix(${z1.toFixed(1)},${z0.toFixed(1)},uv.y));gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:GFS})));ren.setRenderTarget(rt);ren.render(s,c);ren.setRenderTarget(null);rt.texture.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());return rt.texture};
  const gmat=t=>new THREE.ShaderMaterial({uniforms:{t:{value:t},fogC:FOGC,fogR:FOGR},vertexShader:'varying vec2 u;varying vec3 q;varying float d;void main(){u=uv;q=(modelMatrix*vec4(position,1.)).xyz;vec4 m=viewMatrix*vec4(q,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader:`precision highp float;varying vec2 u;varying vec3 q;varying float d;uniform sampler2D t;uniform vec3 fogC;uniform vec2 fogR;${GN}void main(){vec3 c=texture2D(t,u).rgb;float k=n(q.xz*vec2(16.,7.)),j=n(q.xz*vec2(31.,27.));c*=1.+((k-.5)*.10+(j-.5)*.07)*smoothstep(40.,16.,d);gl_FragColor=vec4(mix(c,fogC,smoothstep(fogR.x,fogR.y,d)),1.);}`});
  const pl=(x0,z0,x1,z1,w,h,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),gmat(bake(x0,z0,x1,z1,w,h)));m.rotation.x=-PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);scene.add(m)};
  pl(-60,-85,60,85,2048,2900,0);pl(-24,35,24,69,2048,1450,.012);pl(-14,-72,14,-44,1024,1024,.012);
  const far=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshBasicMaterial({color:'#4f8347'}));far.rotation.x=-PI/2;far.position.y=-.2;scene.add(far);
  // 實例化：依 20 格分區，看不到的整區不畫
  const chunks=[],inst=(g,mats,list,cell=13)=>{const C={};list.forEach(e=>{const k=Math.floor(e[0]/cell)+','+Math.floor(e[1]/cell);(C[k]||(C[k]=[])).push(e)});const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=V(0,1,0);
    for(const k in C){const L=C[k],cx=L.reduce((a,e)=>a+e[0],0)/L.length,cz=L.reduce((a,e)=>a+e[1],0)/L.length,G=new THREE.BufferGeometry();for(const n in g.attributes)G.setAttribute(n,g.attributes[n]);G.setIndex(g.index);let R=0;L.forEach(e=>R=Math.max(R,Math.hypot(e[0]-cx,e[1]-cz)+g.boundingSphere.radius*e[3]+Math.abs(g.boundingSphere.center.y)*e[3]));G.boundingSphere=new THREE.Sphere(V(0,1,0),R+1);
      mats.forEach(mt=>{const I=new THREE.InstancedMesh(G,mt,L.length);L.forEach((e,i)=>{m.compose(V(e[0]-cx,e[4]||0,e[1]-cz),q.setFromAxisAngle(up,e[2]),V(e[3],e[3]*(e[5]||1),e[3]));I.setMatrixAt(i,m)});I.position.set(cx,0,cz);I.frustumCulled=false;scene.add(I);chunks.push([I,new THREE.Sphere(V(cx,1,cz),R+.5)])})}};
  const stat=(g,x,z,r=0,s=1)=>WM.forEach(mt=>{const m=new THREE.Mesh(g,mt);m.position.set(x,0,z);m.rotation.y=r;m.scale.setScalar(s);scene.add(m);m.frustumCulled=false;chunks.push([m,new THREE.Sphere(V(x,g.boundingSphere.center.y,z),g.boundingSphere.radius+.5)])});
  // 影子
  const sh=[],shadow=(x,z,rx,rz=rx,r=0)=>sh.push([x,z,rx,rz,r]);
  const T={round:[[],[],[],[]],pine:[[],[]],rock:[[],[],[]]},tuft=[[],[]],fl=[[],[],[],[]];
  const tree=(x,z,kind,s,col=true)=>{const L=T[kind],u=srand();L[kind==='pine'?(u<.6?0:1):(u<.42?0:u<.8?1:u<.92?2:3)].push([x,z,srand()*6.28,s*(kind==='pine'?1.12:1),0,.92+srand()*.2]);shadow(x+.15,z+.1,1.7*s);if(col)colliders.push({x,z,r:.6*s})};
  const rock=(x,z,s)=>{T.rock[Math.floor(srand()*3)].push([x,z,srand()*6.28,s]);shadow(x,z,1.35*s);colliders.push({x,z,r:.9*s})};
  X.layout(tree,rock);
  const RG=[model(TREE('#5b8f3c','#a2c955',0),3),model(TREE('#4a8440','#86b950',0),9),model(TREE('#66953c','#b3cd58',1),5),model(TREE('#d9809c','#ffc9d6',0),7)],PG=[model(PINE('#2f6340','#6f9f58'),2),model(PINE('#3b6d3c','#8bae5a'),6)];
  T.round.forEach((l,i)=>l.length&&inst(RG[i],WS,l));T.pine.forEach((l,i)=>l.length&&inst(PG[i],WS,l));T.rock.forEach((l,i)=>l.length&&inst(model(ROCKS(i),i+2),WM,l));
  // 草叢與花
  const clear=(x,z)=>Math.abs(x-pathX(z))>2.6&&!(Math.abs(x)<22.3&&z>36.8)&&Math.hypot(x,z+58)>13;
  for(let i=0;i<1500;i++){const x=srand()*92-46,z=srand()*140-72;if(!clear(x,z))continue;tuft[z<-20?1:0].push([x,z,srand()*6.28,.8+srand()*.9])}for(let i=0;i<230;i++){const x=srand()*84-42,z=srand()*52+12;if(clear(x,z)){const k=i%4;for(let j=0;j<1+srand()*2.5;j++)fl[k].push([x+srand()*1.2-.6,z+srand()*1.2-.6,srand()*6.28,.85+srand()*.5])}}
  inst(model(TUFT('#5f9c3c','#b4d868'),4),[WS[0]],tuft[0],24);inst(model(TUFT('#2f6438','#6c9d52'),4),[WS[0]],tuft[1],24);[['#ffffff','#f6c445'],['#ffd23f','#d98a2b'],['#ff8fb1','#fff0c0'],['#a98cf5','#ffe27a']].forEach((c,i)=>inst(model(FLOWER(...c),i+1),[WS[0]],fl[i],24));
  // 村莊
  const house=(x,z,r,...c)=>{stat(model(HOUSE(...c),3),x,z,r);shadow(x,z,...(Math.abs(Math.sin(r))>.5?[3.6,4.3]:[4.3,3.6]));colliders.push({x,z,r:2.9})};
  house(-15,46,PI/2,'#f7ecd6','#cf5f47','#5f8f78',0);house(15,46,-PI/2,'#f2e4cb','#5580c4','#c9834a',1);house(-15,58,PI/2,'#efe3cd','#5f9e68','#b5634a',2);house(15,58,-PI/2,'#f7ecd6','#dc9440','#5a7fae',3);house(0,63,PI*0,'#f8efdf','#8a62c0','#c98aa8',1);
  stat(model(FOUNT),0,48);shadow(0,48,3.5);colliders.push({x:0,z:48,r:2.7});
  stat(model(GATE),0,38);[-3.5,3.5].forEach(x=>shadow(x,38,.95));
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.1,.78),new THREE.MeshBasicMaterial({map:signTex('星屑鎮'),transparent:true}));sign.position.set(0,3.05,38.41);scene.add(sign);const sg2=sign.clone();sg2.position.z=38.22;sg2.rotation.y=PI;scene.add(sg2);
  const fen=[],side=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0),n=Math.round(len/2),r=-Math.atan2(z1-z0,x1-x0),k=len/n/2;for(let i=0;i<n;i++)fen.push([x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,r,k,0,1/k]);for(let i=0;i<=len;i++)colliders.push({x:x0+(x1-x0)*i/len,z:z0+(z1-z0)*i/len,r:.55})};
  side(-22,38,-3.9,38);side(3.9,38,22,38);side(-22,38,-22,66);side(22,38,22,66);side(-22,66,22,66);inst(model(FENCE),WM,fen);
  const lamps=[[-7.4,44.2],[7.4,44.2],[-7.4,56],[7.4,56]];inst(model(LAMP),WM,lamps.map(p=>[p[0],p[1],0,1]));lamps.forEach(p=>{shadow(p[0],p[1],.55);colliders.push({x:p[0],z:p[1],r:.3})});
  stat(model(STALL),6.6,50.3);shadow(6.6,50.4,2.5,1.5);[-1.2,0,1.2].forEach(x=>colliders.push({x:6.6+x,z:50.4,r:.9}));
  const br=[[9.2,50.4,0,1],[9.9,51.0,1,.92],[-11.4,43.0,0,1],[11.2,61.2,2,1],[-11.2,60.8,0,.95]],cr=[[9.5,49.4,.3,1],[-11.3,44.1,.2,1],[-11.6,61.9,.5,.9],[11.4,42.6,.1,1]];inst(model(BARREL),WM,br);inst(model(CRATE),WM,cr);[...br,...cr].forEach(e=>{shadow(e[0],e[1],.72);colliders.push({x:e[0],z:e[1],r:.5})});
  // 祭壇
  const pg=[[],[],[],[]];for(let i=0;i<9;i++){const a=i/9*PI*2+PI/2+PI/9;if(Math.abs(Math.sin(a))>.97&&Math.sin(a)>0)continue;const x=Math.cos(a)*11.5,z=-58+Math.sin(a)*11.5;pg[i%4].push([x,z,Math.atan2(-x,-58-z),1]);shadow(x,z,1.35);colliders.push({x,z,r:.9})}pg.forEach((l,i)=>l.length&&inst(model(PILLAR(i),i+3),WM,l));
  stat(model(CRYSTAL),0,-66);shadow(0,-66,2.1);
  // 影子一次畫完
  const sg=new THREE.PlaneGeometry(2,2);sg.rotateX(-PI/2);const sm=new THREE.InstancedMesh(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float d=length(v);gl_FragColor=vec4(.10,.16,.20,.40*smoothstep(1.,.35,d));}'}),sh.length),mm=new THREE.Matrix4();sh.forEach((e,i)=>{mm.makeScale(e[2],1,e[3]);mm.setPosition(e[0],.03,e[1]);sm.setMatrixAt(i,mm)});sm.frustumCulled=false;sm.renderOrder=-1;scene.add(sm);
  const fr=new THREE.Frustum(),pm=new THREE.Matrix4();const ts=new THREE.Sphere();return{seen(p,h,r){ts.center.set(p.x,p.y+h,p.z);ts.radius=r;return fr.intersectsSphere(ts)},cull(cam,far=70){cam.updateMatrixWorld();fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix,pm.copy(cam.matrixWorld).invert()));for(const[m,s]of chunks)m.visible=s.center.distanceTo(cam.position)<far+s.radius&&fr.intersectsSphere(s)}}
}
/* 掉落的小布袋 */
let BAG=null;const bag=col=>{BAG=BAG||model(()=>{P3(loft([[0,0,0,.1,.1],[.02,0,0,.17,.17],[.15,0,0,.21,.2],[.28,0,0,.12,.12],[.32,0,0,.07,.07],[.4,0,0,.12,.12],[.41,0,0,.05,.05]],16,16),{c:'#ffffff',m:'soft'});P3(sweep(t=>V(.08*Math.sin(t*PI*2),.32,.08*Math.cos(t*PI*2)),t=>V(Math.sin(t*PI*2),0,Math.cos(t*PI*2)),()=>[.02,.03,3],12,6,true),{c:'#ffd76a',m:'soft',ol:.6})},2);const u=mkUni({ow:{value:.022}});u.tint.value.set(col);const g=new THREE.Group();g.add(new THREE.Mesh(BAG,mkMat(u,false,false)),new THREE.Mesh(BAG,WM[1]));g.scale.setScalar(1.35);return g};
