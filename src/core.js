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
let RC=null;const RCM={ice:{'#8dffa0':'#a8ecff','#7dff9a':'#a8ecff','#5fe07a':'#6fd8ff','#5f9c3c':'#7fc4ee','#b7dc6a':'#f2fcff','#6b8f3f':'#9fc8e6','#76603a':'#9db8d4','#a08a5a':'#c4d8ea','#7d6a3c':'#9db8d4'},star:{'#ffb35a':'#e6b8ff','#8f2c26':'#3b2f7a','#ffcf6a':'#ffe9a0','#c4452f':'#6a4fd0','#ffd9a0':'#fff2c0','#a8352a':'#3b2f7a','#ffcf5a':'#ffd873','#ff6a34':'#b06aff','#ff9a4a':'#c79aff','#8f3a2c':'#3f3580','#5a2f2c':'#3a2f6a','#e2a73e':'#ffd873'}};
const C3=h=>new THREE.Color(RC&&RC[h]||h);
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
uniform float tm,sway;float vS;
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
vS=IM[3].x*.7+IM[3].z*.4;
vL=normalize(vec3(-.42,.62,.66))*Q;vM=normal;
vec3 transformed=position;
#ifdef USE_SKINNING
#include <skinning_vertex>
#endif
if(sway>0.){transformed.x+=sin(tm*1.3+vS)*.022*max(0.,position.y-.8);transformed.z+=cos(tm*1.1+vS)*.014*max(0.,position.y-.8);}
vN=normalize(normalMatrix*objectNormal);vec4 mv=modelViewMatrix*IM*vec4(transformed,1.);
#ifdef OUT
mv.xyz+=vN*ow*dat.y;mv.z-=.012;
#endif
vP=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const FS=`precision highp float;varying vec3 vC,vB,vN,vP;varying vec4 vD;varying vec2 vU;varying vec3 vL,vM;uniform sampler2D face,nz;uniform float flash,tm,det;uniform vec3 fogC,tint;uniform vec2 fogR;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 t=texture2D(nz,(i.xy+vec2(37.,239.)*i.z+f.xy+.5)/256.).rg;return mix(t.x,t.y,f.z);}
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
vec4 cel(vec2 p){vec2 i=floor(p),f=fract(p),br=vec2(0.);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec4 k=texture2D(nz,(i+g+.5)/256.);vec2 r=g+k.ba*.86-f;float d=dot(r,r);if(d<a){b=a;a=d;br=r;id=k.r;}else if(d<b)b=d;}return vec4(-br,sqrt(b)-sqrt(a),id);}
float lh(vec3 p,float mm){
 if(mm==10.){float az=atan(abs(p.x)-.46,p.z+.05),an=exp(-pow((p.y-.62)/.17,2.)),fx=exp(-pow((p.z-.36)/.15,2.))*smoothstep(.62,.45,p.y)*smoothstep(.14,.24,p.y),sh=smoothstep(.75,.85,p.y)*smoothstep(1.1,1.,p.y);
  return rd(ns(vec3(az*1.1,p.y*8.5+.7*sin(az*1.3),2.)))*an*1.25+rd(ns(vec3(p.x*2.2,p.y*2.,p.z*12.)))*fx*1.2+rd(ns(vec3(az*1.6,p.y*2.6,6.)))*sh*.45;}
 if(mm==9.){return rd(ns(p*vec3(4.5,7.,4.5)+ns(p*3.)*1.1))*.5+rd(ns(p*vec3(13.,15.,13.)))*.13;}
 return rd(ns(p*vec3(3.,5.,3.)))*.16;}
void main(){
#ifdef OUT
if(vD.y<.01)discard;if(vD.x>15.5&&vD.x<16.5)discard;
#ifdef STY
vec3 oc=vC*vC*vec3(.62,.44,.46);
#if STY==4
oc=mix(vC*vC*vec3(.45,.36,.40),vec3(.10,.08,.11),.55);
#endif
#if STY==3
oc=mix(vC*vC*vec3(.60,.42,.42),vec3(.16,.09,.10),.35);
#endif
#else
vec3 oc=mix(vC*vec3(.36,.25,.25),vec3(.22,.12,.09),.45);
#endif
gl_FragColor=vec4(mix(oc+flash*.3,fogC,smoothstep(fogR.x,fogR.y,vP.z)),1.);
#else
vec3 c=vC,N=normalize(vN),E=normalize(vP),L=normalize(vec3(-.42,.62,.66));float m=floor(vD.x+.5);
float g1=ns(vB*3.1)*.6+ns(vB*7.3)*.4,g2=ns(vB*26.);
if(vD.w>.01){vec4 t=texture2D(face,vU);float a=smoothstep(.1,.6,vD.w);c=mix(c,t.rgb,a);}

#ifdef STY
if((STY==4||(m!=1.&&m!=4.))&&m!=6.&&m<11.5){
 float ao=mix(.62,1.,vD.z),nl=(dot(N,L)*.5+.5)*ao,ne=max(dot(N,E),0.),fr=1.-ne;vec3 H=normalize(L+E);float nh=max(dot(N,H),0.);
 bool sk=m==3.,hr=m==2.,le=m==5.||m==9.||m==10.;vec3 o;float wm=smoothstep(.0,.35,c.r-c.b);
 vec3 t1=sk?vec3(1.,.80,.74):hr?mix(vec3(.80,.77,.92),vec3(.95,.76,.56),wm):mix(vec3(.76,.76,.90),vec3(.86,.74,.76),wm),t2=sk?vec3(.90,.64,.62):hr?mix(vec3(.62,.58,.80),vec3(.80,.56,.42),wm):mix(vec3(.55,.55,.76),vec3(.66,.52,.60),wm);
 // 材質只留淡淡一層：棉布的織紋、皮革的深淺
 if(!sk&&!hr){float fb=ns(vB*vec3(9.,3.,9.))*.6+ns(vB*24.)*.4;c*=1.+(fb-.5)*(STY==4?.045:le?.16:.09);}
 if(sk){nl=nl+.10+.10*vD.w;}
#if STY==1
 o=c*mix(t2,mix(t1,vec3(1.),smoothstep(.47,.60,nl)),smoothstep(.22,.40,nl));o=mix(o,c*1.07+.03,smoothstep(.78,.98,nl)*.6);
#elif STY==4
 vec3 k1=sk?vec3(.93,.75,.70):hr?vec3(.72,.70,.80):mix(vec3(.66,.67,.80),vec3(.74,.67,.72),wm);float ed=smoothstep(.485,.525,nl+(hr?(ns(vec3(vU.x*2.,vU.y,2.))-.5)*.06:0.));o=c*mix(k1,vec3(1.),ed);o*=mix(.90,1.,smoothstep(.12,.34,nl));if(m==1.||m==4.){float sv=reflect(-E,N).y*.6+N.x*-.35;o=c*mix(vec3(.50,.55,.74),vec3(.98,1.,1.05),smoothstep(-.02,.04,sv));o=mix(o,c*vec3(.72,.77,.92),(1.-smoothstep(.02,.05,abs(sv-.20)))*.7);o=mix(o,vec3(1.),smoothstep(.40,.44,sv)*.9);o*=mix(.75,1.,smoothstep(.2,.7,vD.z));}
#elif STY==2
 o=c*mix(t2,mix(t1,vec3(1.),smoothstep(.515,.545,nl)),smoothstep(.315,.345,nl));
#else
 float g=smoothstep(.12,.88,nl);o=c*mix(t2,vec3(1.04,1.03,1.01),g);o+=c*vec3(.22,.05,.02)*exp(-pow((nl-.46)/.13,2.))*(sk?.55:.16);
#endif
 if(hr){ // 頭髮：每束各自的柔和漸層光澤，順著髮束的弧度走，不再是一圈白帶
  float id=floor(vU.x*.1+.5),cs=vU.x-id*10.,r1=fract(sin(id*12.99)*43758.5),mid=1.-cs*cs;
  float st=ns(vec3(cs*3.2,vU.y*1.1,id*3.7)),fine=ns(vec3(cs*9.,vU.y*1.6,id*5.1));
  o*=1.-.09*smoothstep(.45,.85,st)-.035*smoothstep(.5,.9,fine);
  o*=mix(.93,1.05,smoothstep(4.4,6.5,vB.y));
  float gl=exp(-pow((N.y-.40-(r1-.5)*.16)/.21,2.))*smoothstep(-.05,.65,N.z)*mix(.25,1.,mid)*mix(.45,1.,fine)*smoothstep(.02,.2,vU.y)*smoothstep(.98,.6,vU.y);
  vec3 hc=mix(c*1.32+.035,vec3(1.,.97,.92),.16);o=mix(o,hc,gl*(.42+.26*r1)*smoothstep(.15,.55,nl)*ao);
  o=mix(o,o*vec3(1.05,.98,.95),smoothstep(5.2,4.4,vB.y)*.5);
 }
 if(le){float w=pow(nh,m==10.?26.:18.);
#if STY==3
  o+=vec3(1.,.93,.84)*w*.42;
#else
  o+=vec3(1.,.90,.78)*smoothstep(.35,.55,w)*(STY==4?.06:.17);
#endif
 }
#if STY==3
 if(sk)o+=vec3(1.,.94,.90)*pow(nh,24.)*.10*(1.-vD.w*.7);if(m==0.||m==7.||m==8.||m==11.)o+=c*pow(fr,2.6)*.38;
 o+=vec3(.55,.70,1.)*pow(fr,3.2)*smoothstep(-.1,.7,N.y*.6+N.x*.7)*.42*ao;o+=vec3(1.,.72,.50)*pow(fr,4.)*smoothstep(.0,.8,-N.x)*.22;
#elif STY==4
 o=mix(o,c*1.05+.05,smoothstep(.74,.80,fr)*smoothstep(.1,.5,N.x+N.y*.6)*.35);
#elif STY==2
 o=mix(o,c*vec3(1.12,1.12,1.16)+.10,smoothstep(.70,.76,fr)*smoothstep(.05,.45,N.x+N.y*.5)*.75);
#else
 o=mix(o,c*1.10+.07,smoothstep(.66,.82,fr)*smoothstep(.0,.5,N.x+N.y*.5)*.5);
#endif
 float lm=dot(o,vec3(.3,.59,.11));o=mix(vec3(lm),o,STY==4?.90:1.10);if(STY==4)o*=vec3(1.02,1.,.965);
 o=mix(o*tint,vec3(1.,.35,.3),flash*.5);gl_FragColor=vec4(mix(o,fogC,smoothstep(fogR.x,fogR.y,vP.z)),1.);return;}
#endif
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
vec3 NB=normalize(vM),AN=abs(NB);bool SX=AN.x>AN.z,SY=AN.y>.72;vec2 UV=SY?vB.xz:SX?vB.zy:vB.xy,CQ=vec2(0.);
if(lea)CQ=UV*(m==9.?74.:m==10.?60.:56.)+1.6*vec2(ns(vB*7.),ns(vB*7.+7.));else if(m==1.)CQ=UV*5.2+.6*vec2(ns(vB*3.),ns(vB*3.+5.));else if(m==13.)CQ=UV*1.5+.5*ns(vB*1.3);else if(m==15.)CQ=UV*2.6+vec2(ns(vB*1.1),ns(vB*1.1+4.))*1.2;
vec4 CE=vec4(0.);if(lea||m==1.||m==13.||m==15.)CE=cel(CQ);
if(lea){float e=.014,h0=lh(vB,m);vec3 G=vec3(lh(vB+vec3(e,0,0),m)-h0,lh(vB+vec3(0,e,0),m)-h0,lh(vB+vec3(0,0,e),m)-h0)/e;vec3 nb=normalize(vM);G-=nb*dot(G,nb);
 d+=clamp(-dot(G,vL)*.055,-.22,.2)-(g1-.5)*.05;cv=1.-smoothstep(.0,.16,h0);
 vec3 an=abs(nb);float fq=m==9.?74.:m==10.?60.:56.;bool sx=an.x>an.z,sy=an.y>.72;vec2 uv=(sy?vB.xz:sx?vB.zy:vB.xy)*fq,l2=sy?vL.xz:sx?vL.zy:vL.xy;uv=CQ;
 ce=CE;ga=1.-smoothstep(.25,.8,max(fwidth(uv.x),fwidth(uv.y)));d+=dot(ce.xy,l2)*.055*ga;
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
 vec4 dn=CE;float dm=dot(dn.xy,l2)*smoothstep(0.,.35,dn.z)*det;       // 鎚痕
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
 if(m==13.){vec4 k=CE;float sp=ns(vB*24.),cr=1.-smoothstep(0.,.035,abs(ns(vB*1.5)-.5));dd+=(g1-.5)*.12;o=mix(cs,mix(cm,c,smoothstep(.51,.56,dd)),smoothstep(.34,.39,dd));
  o*=1.+(k.w-.5)*.12;o*=1.-.18*cr;o*=1.+(sp-.5)*.15;o=mix(o,o*1.14+.02,smoothstep(.72,.8,ns(vB*9.+3.))*.5);}
 if(m==14.){float gr=ns(vec3(vU.x*7.,vU.y*1.1,3.)),fi=ns(vec3(vU.x*26.,vU.y*2.2,5.)),ln=1.-smoothstep(0.,.06,abs(gr-.5));dd+=(gr-.5)*.10;o=mix(cs,mix(cm,c,smoothstep(.51,.56,dd)),smoothstep(.34,.39,dd));
  o*=1.-.26*ln;o*=1.+(fi-.5)*.18;}
 if(m==15.){vec4 k=CE;float cl2=ns(vB*.9);dd+=(k.w-.5)*.20+(cl2-.5)*.22;float hi=smoothstep(.70,.76,dd);
  o=mix(c*vec3(.44,.56,.62),mix(c*(c.b>.72?vec3(.74,.82,.92):vec3(.70,.82,.74)),c,smoothstep(.50,.56,dd)),smoothstep(.34,.40,dd));o=mix(o,c.b>.72?vec3(1.):c*vec3(1.16,1.12,.92)+vec3(.05,.05,0.),hi);o*=1.-.09*(1.-smoothstep(.02,.12,k.z));}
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

const mkUni=o=>({face:{value:null},nz:{value:NZ},flash:{value:0},tm:TM,sway:{value:0},det:{value:1},ow:{value:.026},fogC:FOGC,fogR:FOGR,tint:{value:new THREE.Color(1,1,1)},...o});
const NZ=(()=>{const n=256,R=new Uint8Array(n*n),d=new Uint8Array(n*n*4);let s=9;const r=()=>(s=s*16807%2147483647)&255;for(let i=0;i<n*n;i++)R[i]=r();for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y*n+x)*4;d[o]=R[y*n+x];d[o+1]=R[((y+239)&255)*n+((x+37)&255)];d[o+2]=r();d[o+3]=r()}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
const TM={value:0},FOGC={value:new THREE.Color('#9fd3f2')},FOGR={value:new THREE.Vector2(1e4,2e4)};
const mkMat=(uni,out,skin)=>new THREE.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(uni).filter(e=>e[0]!=='sty')),vertexShader:VS,fragmentShader:FS,skinning:!!skin,extensions:{derivatives:true},side:out?THREE.BackSide:THREE.FrontSide,defines:{...(out?{OUT:1}:{}),...(uni.sty?{STY:uni.sty}:{})}});
function toGeo(skin=true){const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);
  const nv=O.pos.length/3,free=function(){this.array=new this.array.constructor(0)},A=(n,a,k,z)=>{const t=new THREE.BufferAttribute(a,k,!!z);t.onUpload(free);g.setAttribute(n,t)},v4=(src,T,m)=>{const a=new T(nv*4);for(let i=0;i<nv;i++)for(let j=0;j<3;j++)a[i*4+j]=Math.round(clamp(src[i*3+j],m===127?-1:0,1)*m);return a};
  A('position',new Float32Array(O.pos),3);g.computeBoundingSphere();g.computeBoundingBox();A('bp',new Float32Array(O.bp),3);A('normal',v4(O.nor,Int8Array,127),4,1);A('onor',v4(O.on,Int8Array,127),4,1);A('color',v4(O.col,Uint8Array,255),4,1);A('dat',new Float32Array(O.dat),4);A('uv',new Float32Array(O.uv),2);
  if(skin){A('skinIndex',new Uint8Array(O.si),4);A('skinWeight',Uint16Array.from(O.sw,x=>Math.round(x*65535)),4,1)}{const t=new THREE.BufferAttribute(nv<65536?new Uint16Array(O.idx):new Uint32Array(O.idx),1);t.onUpload(free);g.setIndex(t)}g.tris=O.idx.length/3;return g}
function rig(BD,g,uni,mats){const B={},list=BD.map(([n,p,x,y,z])=>{const b=new THREE.Bone();b.name=n;b.position.set(x,y,z);if(p){const q=BD.find(e=>e[0]===p);b.position.sub(V(q[2],q[3],q[4]));B[p].add(b)}B[n]=b;b.home=b.position.clone();return b});
  const hero=new THREE.Group();hero.add(B[BD[0][0]]);hero.updateMatrixWorld(true);const skel=new THREE.Skeleton(list);mats=mats||[mkMat(uni,false,true),mkMat(uni,true,true)];
  const ms=mats.map(m=>{const q=new THREE.SkinnedMesh(g,m);q.frustumCulled=false;hero.add(q);q.bind(skel,new THREE.Matrix4());return q});return{B,hero,ms}}
let wid=0;const wuv=(len=1,k=1)=>{const id=(++wid)*3.7;return(q,i,g)=>[id+Math.cos((i%(g.cols||8))/(g.cols||8)*PI*2)*.5*k,Math.floor(i/(g.cols||8))/Math.max(1,(g.rows||2)-1)*len*k]};
/* 小錐體：毛束、刺、葉尖 */
function cone(b,d,l,w,n=4,fl=.6,bend=0){b=V(...b);d=V(...d).normalize();const s=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0),x=s.cross(d).normalize(),y=d.clone().cross(x),p=[],i=[];
  for(const[t,k]of[[0,1],[.45,.78]])for(let c=0;c<n;c++){const a=c/n*PI*2;p.push(b.clone().addScaledVector(d,l*t).addScaledVector(x,Math.cos(a)*w*k).addScaledVector(y,Math.sin(a)*w*fl*k+bend*t*t))}
  p.push(b.clone().addScaledVector(d,l).addScaledVector(y,bend));for(let c=0;c<n;c++){const e=(c+1)%n;i.push(c,n+c,e,e,n+c,n+e,n+c,n*2,n+e)}return fix({p,i,rows:3,cols:n,tip:n*2,n})}
const tipC=(a,b,m)=>{a=C3(a);b=C3(b);return(q,s,k,g)=>k===g.tip?b:k>=g.n?a.clone().lerp(b,m??.35):a};

/* ===== 眼型：w 寬 h 高 t 眼尾上揚 lid 上眼皮下壓 i 虹膜大小 p 瞳孔 b 眉毛 ===== */
const EYES={round:{w:1,h:1,t:0,lid:0,i:1},sharp:{w:1.06,h:.80,t:.17,lid:.05,i:.92,b:[-.10,.02]},gentle:{w:1.04,h:.95,t:-.15,lid:.02,i:1.02,b:[.06,-.05]},cat:{w:1.10,h:.98,t:.20,lid:.0,i:1.04,p:'slit',b:[-.03,.05]},cool:{w:1.05,h:.90,t:.03,lid:.115,i:.96,b:[-.05,-.03]},star:{w:1.10,h:1.10,t:0,lid:-.01,i:1.08,p:'star',b:[.06,.07]},smile:{w:1.04,h:1,t:0,lid:0,i:1,arc:1,b:[.05,.05]},slim:{w:.84,h:1.0,t:.04,lid:0,i:.90,b:[.0,.0]}};
/* ===== 三種風格：頭身、眼睛 ===== */
const STY={1:{h:.98,hx:.975,leg:1.05,tor:.96,arm:.02,lt:1.0,sw:.97,bx:.97,jaw:.02,at:1.04,eye:1.12,ey:1.06,ow:1.05,lid:.0},
 2:{h:.755,hx:.725,leg:1.84,tor:1.17,arm:.34,lt:.88,sw:1.05,bx:.92,jaw:.11,at:.95,eye:1.02,ey:.84,ow:.72,lid:.05},
 3:{h:.80,hx:.775,leg:1.62,tor:1.12,arm:.25,lt:.90,sw:.98,bx:.93,jaw:.06,at:.95,eye:1.04,ey:.95,ow:.6,lid:.02},
 4:{h:.80,hx:.765,leg:1.90,tor:1.20,arm:.38,lt:.84,sw:1.04,bx:.92,jaw:.09,at:.88,eye:1.13,ey:.84,ow:.62,lid:.05,cool:1}};
function faceTexS(kind,C,K,ST){const S=1024,F=C.face||{},ir=F.iris||['#16357c','#2a62b8','#5b9be4','#a8d8fb','#152b63','#0e2152'],cv=document.createElement('canvas');cv.width=cv.height=S*(C.res||1);const g=cv.getContext('2d');g.scale(C.res||1,C.res||1);const U=512,X=x=>(x+1)*U,Yc=y=>(6.3-y)*U;
  g.fillStyle=K.skin;g.fillRect(0,0,S,S);g.lineCap=g.lineJoin='round';const mix=(a,b,k)=>'#'+C3(a).lerp(C3(b),k).getHexString(),girl=!!F.girl,shut=kind==='blink'||kind==='hurt';
  for(const s of[-1,1]){const r=g.createRadialGradient(0,0,4,0,0,84);r.addColorStop(0,`rgba(250,120,110,${(F.blush||.16)*(ST.cool?.45:1.25)})`);r.addColorStop(1,'rgba(250,130,110,0)');g.save();g.translate(X(.56*s),Yc(4.72));g.scale(1.15,.72);g.fillStyle=r;g.fillRect(-100,-100,200,200);g.restore()}
  const ET=EYES[F.eye]||EYES.round,lash=mix(K.hairK||'#5a3018','#2a1512',.62),SQ=(F.eye?.92:Math.pow(F.sq||.8,.6))*ST.ey*ET.h,EX=ST.eye*ET.w;
  for(const s of[-1,1]){g.save();g.translate(X((ST.cool?.375:.385)*s),Yc(ST.cool?4.97:5.0));g.scale(s*EX*(ST.cool?1.06:1),SQ*EX);if(ET.t)g.rotate(-ET.t);else if(!girl)g.rotate(-(F.slant??.1)*(ST.cool?1.3:ST.lid>.04?.9:.45));
    const u=(a,c)=>{g.beginPath();g.moveTo(a[0]*U,-a[1]*U);for(let i=2;i<a.length;i+=6)g.bezierCurveTo(a[i]*U,-a[i+1]*U,a[i+2]*U,-a[i+3]*U,a[i+4]*U,-a[i+5]*U);if(c)g.closePath()};
    if(ET.arc&&!shut&&kind!=='shout'){g.strokeStyle=lash;g.lineWidth=19;u([-.19,-.10,-.12,.12,.12,.12,.21,-.09]);g.stroke();if(girl){g.lineWidth=9;u([.19,-.02,.23,.0,.26,.02,.28,.055]);g.stroke()}}
    else if(shut){g.strokeStyle=lash;g.lineWidth=17;if(kind==='blink'){u([-.19,-.03,-.10,-.13,.10,-.13,.20,-.02]);g.stroke();g.lineWidth=9;u([.17,-.05,.2,-.055,.22,-.06,.245,-.04]);g.stroke();if(girl){u([.13,-.08,.16,-.11,.18,-.12,.21,-.125]);g.stroke()}}else{g.beginPath();g.moveTo(.17*U,-.10*U);g.lineTo(-.14*U,.02*U);g.lineTo(.16*U,.13*U);g.stroke()}}
    else{const sh=(kind==='shout'?.02:0)+(girl?.3:1)*ST.lid+ET.lid,W=[-.185,.02,-.185,.21,-.07,.30-sh,.03,.295-sh,.15,.29,.212,.17,.20,.0,.185,-.17,.10,-.255,-.005,-.255,-.115,-.255,-.18,-.13,-.185,.02];
      g.save();u(W,true);g.fillStyle='#fffefb';g.fill();g.clip();
      // 虹膜：上深下亮、放射紋路、底部反光
      const ix=-.012*U,iy=-.02*U,rx=.150*U*ET.i,ry=.226*U*ET.i;let q=g.createLinearGradient(0,iy-ry,0,iy+ry);q.addColorStop(0,ir[5]);q.addColorStop(.3,ir[0]);q.addColorStop(.58,ir[1]);q.addColorStop(.82,ir[2]);q.addColorStop(1,ir[3]);const el=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7)};
      el(ix,iy,rx,ry);g.fillStyle=q;g.fill();g.save();g.clip();g.lineWidth=3;for(let i=0;i<26;i++){const a=i/26*6.283;g.strokeStyle=i%2?'rgba(255,255,255,.16)':'rgba(10,10,40,.14)';g.beginPath();g.moveTo(ix+Math.cos(a)*rx*.45,iy+Math.sin(a)*ry*.45);g.lineTo(ix+Math.cos(a)*rx*.95,iy+Math.sin(a)*ry*.95);g.stroke()}
      q=g.createRadialGradient(ix,iy+ry*.72,3,ix,iy+ry*.72,rx*.95);q.addColorStop(0,'rgba(255,255,255,.72)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(ix-rx,iy,rx*2,ry);g.restore();
      el(ix,iy,rx,ry);g.lineWidth=8;g.strokeStyle=ir[4];g.stroke();if(ET.p==='slit'){el(ix,iy,rx*.17,ry*.66);g.fillStyle=ir[5];g.fill()}else if(ET.p==='star'){g.fillStyle=ir[5];el(ix,iy-ry*.02,rx*.50,ry*.50);g.fill();g.fillStyle=ir[3];g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?.15:.36;g[i?'lineTo':'moveTo'](ix+Math.cos(a)*rx*q*1.15,iy+Math.sin(a)*rx*q*1.15)}g.closePath();g.fill()}else{el(ix,iy-ry*.02,rx*.40,ry*.42);g.fillStyle=ir[5];g.fill()}
      q=g.createLinearGradient(0,-.31*U,0,-.10*U);q.addColorStop(0,'rgba(50,30,70,.55)');q.addColorStop(1,'rgba(50,30,70,0)');g.fillStyle=q;g.fillRect(-.3*U,-.33*U,.6*U,.24*U);g.restore();
      g.save();g.scale(s,1);g.fillStyle='#fff';el(ix*s-.058*U,iy-ry*.42,23,30,.25);g.fill();el(ix*s+.062*U,iy+ry*.40,10,13);g.fill();el(ix*s+.045*U,iy-ry*.52,6,7);g.fill();g.restore();
      // 上睫毛由粗到細、尾端上揚；下睫毛只在外側
      q=g.createLinearGradient(-.2*U,0,.27*U,0);q.addColorStop(0,mix(lash,K.hair,.12));q.addColorStop(1,lash);g.fillStyle=q;const e=girl?.10:.03;u([-.215,.035,-.205,.24,-.08,.355-sh,.035,.345-sh,.155,.335,.225,.25,.285,.165+e,.24,.185,.235,.17,.213,.145,.175,.235,.10,.282-sh,.028,.282-sh,-.075,.282-sh,-.155,.195,-.172,.03,-.185,.01,-.205,.01,-.215,.035],true);g.fill();
      if(girl){g.strokeStyle=lash;g.lineWidth=10;u([.215,.13,.25,.13,.275,.14,.30,.17]);g.stroke();g.lineWidth=8;u([.205,.07,.235,.06,.26,.065,.28,.085]);g.stroke()}
      g.strokeStyle=lash;g.lineWidth=6;u([.198,-.04,.18,-.17,.12,-.245,.03,-.262]);g.stroke();
      g.strokeStyle='rgba(176,96,76,.60)';g.lineWidth=5;u([-.13,.355,-.05,.42-sh,.10,.415-sh,.19,.335]);g.stroke()}
    g.restore();
    g.save();g.translate(X(.39*s),Yc(ST.cool?5.32:5.46+.03*(ST.eye-1)*10));g.scale(s,1);const b0=ET.b||[0,0],b={open:[0,0],smile:[.02,.03],blink:[-.01,0],shout:girl?[.03,.04]:[-.05,.03],hurt:[.04,-.06]}[kind],T=girl?.6:1;g.fillStyle=F.brow||mix(K.hairD||'#a8692c',K.hairK||'#a8692c',.5);if(ET.b){b[0]+=b0[0];b[1]+=b0[1]}else if(girl)b[0]+=.03;else b[0]-=.05;
    u([-.225,b[0]-.02,-.09,b[0]+.075,.10,b[1]+.095,.255,b[1]+.01,.11,b[1]+.095+.05*T,-.10,b[0]+.10+.05*T,-.235,b[0]+.035*T,-.24,b[0]+.01,-.235,b[0]-.01,-.225,b[0]-.02],true);g.fill();g.restore()}
  const L=(a,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(X(a[0]),Yc(a[1]));g.bezierCurveTo(X(a[2]),Yc(a[3]),X(a[4]),Yc(a[5]),X(a[6]),Yc(a[7]));g.stroke()};
  if(F.old){for(const s of[-1,1]){L([.6*s,4.9,.65*s,4.88,.69*s,4.85,.71*s,4.82],6,'rgba(150,90,65,.45)');L([.24*s,4.7,.28*s,4.62,.3*s,4.56,.29*s,4.5],6,'rgba(150,90,65,.45)')}}
  L([-.012,4.775,.0,4.765,.012,4.765,.022,4.778],7,'rgba(200,110,84,.85)');
  const mc='#7a3428';
  if(kind==='hurt')L([-.10,4.57,-.04,4.64,.05,4.52,.11,4.58],9,mc);
  else if(kind==='open'||kind==='blink'){L([-.10,4.585,-.05,4.555,.05,4.555,.105,4.592],8,mc);L([-.035,4.50,-.01,4.494,.01,4.494,.035,4.50],5,'rgba(190,110,90,.45)')}
  else{const w=kind==='shout'?.155:.13,t=kind==='shout'?4.655:4.62,b=kind==='shout'?4.43:4.47,lip=()=>{g.beginPath();g.moveTo(X(-w),Yc(t));g.quadraticCurveTo(X(0),Yc(t-.03),X(w),Yc(t));g.bezierCurveTo(X(w*.95),Yc(b+.03),X(w*.5),Yc(b),X(0),Yc(b));g.bezierCurveTo(X(-w*.5),Yc(b),X(-w*.95),Yc(b+.03),X(-w),Yc(t));g.closePath()};lip();g.fillStyle='#a03a3a';g.fill();g.save();g.clip();g.fillStyle='#f4958c';g.beginPath();g.ellipse(X(0),Yc(b),.11*U,.075*U,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(X(-.15),Yc(t+.02),.30*U,.05*U);g.restore();lip();g.strokeStyle=mc;g.lineWidth=8;g.stroke()}
  const t=new THREE.CanvasTexture(cv);t.anisotropy=8;return t}
