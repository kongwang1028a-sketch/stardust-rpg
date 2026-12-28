# 在 split.py 產生的檔案上再套用風格
def rep(t,a,b,n=1):
    assert t.count(a)==n,(t.count(a),a[:90]);return t.replace(a,b)
h=open('human_base.js').read()
h=rep(h,"const Y=y=>y<.9?y:y<2.45?.9+(y-.9)*1.42:3.101+(y-2.45)*1.07;","const ST=C.sty?STY[C.sty]:{h:.85,hx:.835,leg:1.42,tor:1.07,arm:.17,lt:.88,sw:1,bx:1,jaw:0,at:1,eye:1};const Y0=.9+1.55*ST.leg,Y=y=>y<.9?y:y<2.45?.9+(y-.9)*ST.leg:Y0+(y-2.45)*ST.tor;")
h=rep(h,"SH1=V(.73,Y(3.95),0)","SH1=V(.73*ST.sw,Y(3.95),0)")
h=rep(h,"V(fat*q.x*(1+.07","V(lerp(C.sty?1.08:1,ST.bx,ss(2.45,3.1,q.y))*(C.sty===4?1-.20*ss(3.95,4.25,q.y):1)*fat*q.x*(1+.07")
h=rep(h,",q.z*fat),",",q.z*fat*lerp(C.sty?1.09:1,lerp(1,ST.bx,.6),ss(2.45,3.1,q.y))),")
h=rep(h,"head:q=>V(q.x*.835,Y(4.32)+.1+(q.y-4.32)*.85,q.z*.85-.0)","head:q=>V(q.x*ST.hx*(1-ST.jaw*ss(5.15,4.35,q.y)),Y(4.32)+(C.sty===4?.06:.1)+(q.y-4.32)*ST.h,q.z*ST.h)")
h=rep(h,"lerp(q.x,.4*k+(q.x-c)*.88,b),Y(q.y),q.z*lerp(1,.9,b)","lerp(q.x,.4*k+(q.x-c)*ST.lt,b),Y(q.y),q.z*lerp(1,ST.lt+.02,b)")
h=rep(h,"p.addScaledVector(AD0,Math.max(0,d)*.17).add(SH1)","p.addScaledVector(AD0,-d);if(C.sty){const e=Math.max(0,d-.45),n=Math.min(Math.max(0,d),.45);p.multiplyScalar(lerp(1,ST.at,ss(.4,.75,d))*(C.sty===4&&d>1.12?lerp(1,.88,ss(1.12,1.3,d)):1)).addScaledVector(AD0,d+n*.17+e*((ST.arm*1.25-.17*.45)/.80)-(C.sty===4?Math.max(0,d-1.3)*.35:0))}else p.addScaledVector(AD0,d+Math.max(0,d)*.17);p.add(SH1)")
h=rep(h,"MAP.lhand=q=>","if(C.sty&&C.wep==='staff'){const m0=MAP.sword,G=V(-.34,-.52,.78).normalize(),kk=Y(2.5)/3.155-1;MAP.sword=q=>{const a=q.clone().sub(HAND).dot(G),p=m0(q);return p.addScaledVector(G,Math.min(0,a)*kk*1.25)}}MAP.lhand=q=>")
h=rep(h,"put(xf(g,{t:[.84,3.86,0],r:[0,0,-.36]})","put(xf(C.sty?xf(g,{s:[.93,.93,.93]}):g,{t:[.84,3.86,0],r:[0,0,-.36]})")
h=rep(h,"  if((C.hair==='knight'||C.hair==='archer')&&!HATTED){",open('hairs.js').read()+"  if((C.hair==='knight'||C.hair==='archer')&&!HATTED){")
h=rep(h,"function faceTex(kind){","function faceTex(kind){if(C.sty)return faceTexS(kind,C,K,ST);")
h=rep(h,"},22,14);\n  const A=C3(K.hair)","},22,14);\n  const A=C3(K.hair)")

h=rep(h,"HATTED=GR.head==='cap'||(","HATTED=GR.head==='cap'||GR.head==='helm'||(")
h=rep(h,"PADS=is.sword||GR.pads;","PADS=(is.sword&&!GR.nopad)||GR.pads,GX=GR.x||{};")
h=rep(h,"if(HATTED&&!is.mage){r1=1+(r1-1)*.72;bul*=.6}","if(GR.head==='helm'){r1=1+(r1-1)*.4;bul*=.35}else if(HATTED&&!is.mage){r1=1+(r1-1)*.72;bul*=.6}")
h=rep(h,"  if(is.brace){\n","  if(is.brace||GX.hand){\n")
h=rep(h,"{c:K.lea,m:'glove',w:F}","{c:K.cuff||K.lea,m:K.cuffM||'glove',w:F}")
h=rep(h,"{c:is.sword?K.trim:K.leaD,m:is.sword?'trim':'leather',w:F,ol:.8}","{c:K.cuffT||(is.sword?K.trim:K.leaD),m:K.cuffT||is.sword?'trim':'leather',w:F,ol:.8}")
# 戒指：左手中指
h=rep(h,"  }else{ // 右手：","    if(GX.ring&&s==='L'){at(sweep(t=>V(.024+.074*Math.cos(t*PI*2),-.225,.062+.074*Math.sin(t*PI*2)),t=>V(Math.cos(t*PI*2),0,Math.sin(t*PI*2)),()=>[.026,.018,2.4],16,6,true),{c:GX.ring.m,m:'metal',ol:.6});at(xf(sell(.05,.05,.05,2,2,10,8),{t:[.115,-.225,.062]}),{c:GX.ring.c,m:'gem',ol:.6})}\n  }else{ // 右手：")
h=rep(h,"  mode='arm';\n  if(PADS){","    if(GX.ring&&LS){at(sweep(t=>gp(.06+.075*Math.cos(t*PI*2),.168+.075*Math.sin(t*PI*2),-.045),t=>GA.clone().multiplyScalar(Math.cos(t*PI*2)).addScaledVector(GO,Math.sin(t*PI*2)),()=>[.026,.018,2.4],16,6,true),{c:GX.ring.m,m:'metal',ol:.6});at(xf(sell(.05,.05,.05,2,2,10,8),{t:gp(.06,.26,-.045).toArray()}),{c:GX.ring.c,m:'gem',ol:.6})}\n  }\n  mode='arm';\n  if(PADS){") if h.count("  }\n  mode='arm';\n  if(PADS){")==0 else h.replace("  }\n  mode='arm';\n  if(PADS){","    if(GX.ring&&LS){at(sweep(t=>gp(.06+.075*Math.cos(t*PI*2),.168+.075*Math.sin(t*PI*2),-.045),t=>GA.clone().multiplyScalar(Math.cos(t*PI*2)).addScaledVector(GO,Math.sin(t*PI*2)),()=>[.026,.018,2.4],16,6,true),{c:GX.ring.m,m:'metal',ol:.6});at(xf(sell(.05,.05,.05,2,2,10,8),{t:gp(.06,.26,-.045).toArray()}),{c:GX.ring.c,m:'gem',ol:.6})}\n  }\n  mode='arm';\n  if(PADS){")
# 鞋子
a="  put(xf(frame(.07,.08,.022),{t:[cx-.05,1.19,.335],r:[0,-.15,0]}),{c:'#e0c79c',m:'metal',w:S,ol:.7});\n"
h=rep(h,a,a+r"""  const FT=GX.foot;
  if(FT==='plate'||FT==='dragon'){const mc=K.bootP||'#c6ccda',mt=K.bootT||'#e8b445';put(grid(16,14,(v,u)=>{const inn=v>.5,t=inn?(1-v)*2:v*2,a=lerp(-1.05,1.05,u),y=lerp(1.5,.55,t),r=lerp(.385,.30,t)+(inn?0:.045);return V(cx+r*Math.sin(a),y+.12*Math.cos(a*1.4)*(1-t),-.03+r*1.06*Math.cos(a))},{wrapU:false,wrapV:true}),{c:mc,m:'metal',w:S});put(xf(sell(.1,.12,.05),{t:[cx,1.42,.40]}),{c:mt,m:'metal',w:S,ol:.7});
    ft(xf(sell(.27,.17,.25,2.4,2.2,18,10),{t:[0,.24,.64]}),{c:mc,m:'metal'});if(FT==='dragon')for(const[x,y,z,l]of[[-.05,1.5,.3,.42],[.24,1.42,.1,.36]])put(cone([cx+x,y,z],[x*1.5,1,.5],l,.08,5,.8),{c:tipC(mc,'#ffe0a0',.4),m:'metal',w:S,ol:.7})}
  if(FT==='fur')for(let i=0;i<10;i++){const a=i/10*PI*2;put(xf(sell(.14,.13,.14,2,2,10,7),{t:[cx+.29*Math.sin(a),1.28+.03*(i%2),-.01+.31*Math.cos(a)]}),{c:'#ffffff',m:'fur',w:S,ol:.7})}
  if(FT==='wing')for(let i=0;i<3;i++)put(cone([cx+.24,.78-.1*i,-.1],[.55,.95-.4*i,-.9],.72-.13*i,.14,5,.35),{c:tipC('#ffffff','#bfe6ff',.4),m:'soft',w:S,ol:.7});
""")
h=rep(h,"if(C.wep==='sword'||C.wep==='dagger')for(const LS","RC=RCM[GR.v]||null;if(C.wep==='sword'||C.wep==='dagger')for(const LS")
h=rep(h,"/* ===== 臉部貼圖：睜眼","RC=null;/* ===== 臉部貼圖：睜眼")
open('human_base.js','w').write(h)
t=open('human_tail_src.js').read()
t=rep(t,"det:{value:C.det??1}});","det:{value:C.det??1}});uni.sty=C.sty||0;")
t=rep(t,"vb.set(g[0],g[1],g[2]);","vb.set(g[0]*lerp(1,ST.sw,.5),(g[1]-5.03)*lerp(1,(1+ST.arm)/1.17,.8)+5.03+Y(3.95)-4.706+(C.sty?.32:0)*0,g[2]*lerp(1,(1+ST.arm)/1.17,.6));") if False else rep(t,"vb.set(g[0],g[1],g[2]);","{const ak=(1+ST.arm)/1.17;vb.set(g[0]*lerp(1,ST.sw,.5),Y(3.95)+(g[1]-4.706)*ak,g[2]*ak)};")
t=rep(t,"return{hero,B,uni,trail,faces(up){","return{hero,B,uni,trail,freeFaces(){for(const k in FACES)FACES[k].dispose()},reface(p){C.face={...C.face,ep:p};for(const k in FACES){FACES[k].dispose();delete FACES[k]}uni.face.value=FACE('open')},faces(up){")
open('human_tail.js','w').write(t)
c=open('core.js').read()
c=rep(c,"const C3=h=>new THREE.Color(h);",'''let RC=null;const RCM={ice:{'#8dffa0':'#a8ecff','#7dff9a':'#a8ecff','#5fe07a':'#6fd8ff','#5f9c3c':'#7fc4ee','#b7dc6a':'#f2fcff','#6b8f3f':'#9fc8e6','#76603a':'#9db8d4','#a08a5a':'#c4d8ea','#7d6a3c':'#9db8d4'},star:{'#ffb35a':'#e6b8ff','#8f2c26':'#3b2f7a','#ffcf6a':'#ffe9a0','#c4452f':'#6a4fd0','#ffd9a0':'#fff2c0','#a8352a':'#3b2f7a','#ffcf5a':'#ffd873','#ff6a34':'#b06aff','#ff9a4a':'#c79aff','#8f3a2c':'#3f3580','#5a2f2c':'#3a2f6a','#e2a73e':'#ffd873'}};
const C3=h=>new THREE.Color(RC&&RC[h]||h);''')
c=rep(c,"const mkMat=(uni,out,skin)=>new THREE.ShaderMaterial({uniforms:uni,","const mkMat=(uni,out,skin)=>new THREE.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(uni).filter(e=>e[0]!=='sty')),")
c=rep(c,"defines:out?{OUT:1}:{}","defines:{...(out?{OUT:1}:{}),...(uni.sty?{STY:uni.sty}:{})}")
c=rep(c,"bool cloth=m==0.||m==7.||m==8.;",r"""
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
bool cloth=m==0.||m==7.||m==8.;""")
c=rep(c,"gl_FragColor=vec4(mix(mix(vC*vec3(.36,.25,.25),vec3(.22,.12,.09),.45)+flash*.3","""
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
gl_FragColor=vec4(mix(oc+flash*.3""")
c+=r'''
/* ===== 眼型：w 寬 h 高 t 眼尾上揚 lid 上眼皮下壓 i 虹膜大小 p 瞳孔 b 眉毛 ===== */
const EYES={round:{w:1,h:1,t:0,lid:0,i:1},sharp:{w:1.06,h:.80,t:.17,lid:.05,i:.92,b:[-.10,.02]},gentle:{w:1.04,h:.95,t:-.15,lid:.02,i:1.02,b:[.06,-.05]},cat:{w:1.10,h:.98,t:.20,lid:.0,i:1.04,p:'slit',b:[-.03,.05]},cool:{w:1.05,h:.90,t:.03,lid:.115,i:.96,b:[-.05,-.03]},star:{w:1.10,h:1.10,t:0,lid:-.01,i:1.08,p:'star',b:[.06,.07]},smile:{w:1.04,h:1,t:0,lid:0,i:1,arc:1,b:[.05,.05]},slim:{w:.84,h:1.0,t:.04,lid:0,i:.90,b:[.0,.0]}};
/* ===== 三種風格：頭身、眼睛 ===== */
const STY={1:{h:.98,hx:.975,leg:1.05,tor:.96,arm:.02,lt:1.0,sw:.97,bx:.97,jaw:.02,at:1.04,eye:1.12,ey:1.06,ow:1.05,lid:.0},
 2:{h:.755,hx:.725,leg:1.84,tor:1.17,arm:.34,lt:.88,sw:1.05,bx:.92,jaw:.11,at:.95,eye:1.02,ey:.84,ow:.72,lid:.05},
 3:{h:.80,hx:.775,leg:1.62,tor:1.12,arm:.25,lt:.90,sw:.98,bx:.93,jaw:.06,at:.95,eye:1.04,ey:.95,ow:.6,lid:.02},
 4:{h:.80,hx:.765,leg:1.90,tor:1.20,arm:.38,lt:.84,sw:1.04,bx:.92,jaw:.09,at:.88,eye:1.13,ey:.84,ow:.62,lid:.05,cool:1}};
function faceTexS(kind,C,K,ST){const S=1024,F=C.face||{},ir=F.iris||['#16357c','#2a62b8','#5b9be4','#a8d8fb','#152b63','#0e2152'],cv=document.createElement('canvas');cv.width=cv.height=S*(C.res||1);const g=cv.getContext('2d');g.scale(C.res||1,C.res||1);const U=512,X=x=>(x+1)*U,Yc=y=>(6.3-y)*U;
  g.fillStyle=K.skin;g.fillRect(0,0,S,S);g.lineCap=g.lineJoin='round';const mix=(a,b,k)=>'#'+C3(a).lerp(C3(b),k).getHexString(),girl=!!F.girl,shut=kind==='blink'||kind==='hurt';
  for(const s of[-1,1]){const r=g.createRadialGradient(0,0,4,0,0,84);r.addColorStop(0,`rgba(250,120,110,${(F.blush||.16)*(ST.cool?.45:1.25)})`);r.addColorStop(1,'rgba(250,130,110,0)');g.save();g.translate(X((.56+((F.ep||[])[1]||0)*.006)*s),Yc(4.72+((F.ep||[])[0]||0)*.008));g.scale(1.15,.72);g.fillStyle=r;g.fillRect(-100,-100,200,200);g.restore()}
  const ET=EYES[F.eye]||EYES.round,lash=mix(K.hairK||'#5a3018','#2a1512',.62),SQ=(F.eye?.92:Math.pow(F.sq||.8,.6))*ST.ey*ET.h,EP=F.ep||[0,0,0],EZ=1+EP[2]*.04,EX=ST.eye*ET.w*EZ,EH=EP[0]<0?Math.min(0,Math.max(EP[0]*.02,.255*SQ*EX-.36)):EP[0]*.02,ED=EP[1]<0?Math.min(0,Math.max(EP[1]*.012,.215*EX-.355)):EP[1]*.012;
  for(const s of[-1,1]){g.save();g.translate(X(((ST.cool?.375:.385)+ED)*s),Yc((ST.cool?4.97:5.0)+EH));g.scale(s*EX*(ST.cool?1.06:1),SQ*EX);if(ET.t)g.rotate(-ET.t);else if(!girl)g.rotate(-(F.slant??.1)*(ST.cool?1.3:ST.lid>.04?.9:.45));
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
    g.save();g.translate(X((.39+ED)*s),Yc((ST.cool?5.32:5.46+.03*(ST.eye-1)*10)+EH+(EZ-1)*.34));g.scale(s*(1+(EZ-1)*.5),1);const b0=ET.b||[0,0],b={open:[0,0],smile:[.02,.03],blink:[-.01,0],shout:girl?[.03,.04]:[-.05,.03],hurt:[.04,-.06]}[kind],T=girl?.6:1;g.fillStyle=F.brow||mix(K.hairD||'#a8692c',K.hairK||'#a8692c',.5);if(ET.b){b[0]+=b0[0];b[1]+=b0[1]}else if(girl)b[0]+=.03;else b[0]-=.05;
    u([-.225,b[0]-.02,-.09,b[0]+.075,.10,b[1]+.095,.255,b[1]+.01,.11,b[1]+.095+.05*T,-.10,b[0]+.10+.05*T,-.235,b[0]+.035*T,-.24,b[0]+.01,-.235,b[0]-.01,-.225,b[0]-.02],true);g.fill();g.restore()}
  const L=(a,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(X(a[0]),Yc(a[1]));g.bezierCurveTo(X(a[2]),Yc(a[3]),X(a[4]),Yc(a[5]),X(a[6]),Yc(a[7]));g.stroke()};
  if(F.old){for(const s of[-1,1]){L([.6*s,4.9,.65*s,4.88,.69*s,4.85,.71*s,4.82],6,'rgba(150,90,65,.45)');L([.24*s,4.7,.28*s,4.62,.3*s,4.56,.29*s,4.5],6,'rgba(150,90,65,.45)')}}
  L([-.012,4.775,.0,4.765,.012,4.765,.022,4.778],7,'rgba(200,110,84,.85)');
  const mc='#7a3428';
  if(kind==='hurt')L([-.10,4.57,-.04,4.64,.05,4.52,.11,4.58],9,mc);
  else if(kind==='open'||kind==='blink'){L([-.10,4.585,-.05,4.555,.05,4.555,.105,4.592],8,mc);L([-.035,4.50,-.01,4.494,.01,4.494,.035,4.50],5,'rgba(190,110,90,.45)')}
  else{const w=kind==='shout'?.155:.13,t=kind==='shout'?4.655:4.62,b=kind==='shout'?4.43:4.47,lip=()=>{g.beginPath();g.moveTo(X(-w),Yc(t));g.quadraticCurveTo(X(0),Yc(t-.03),X(w),Yc(t));g.bezierCurveTo(X(w*.95),Yc(b+.03),X(w*.5),Yc(b),X(0),Yc(b));g.bezierCurveTo(X(-w*.5),Yc(b),X(-w*.95),Yc(b+.03),X(-w),Yc(t));g.closePath()};lip();g.fillStyle='#a03a3a';g.fill();g.save();g.clip();g.fillStyle='#f4958c';g.beginPath();g.ellipse(X(0),Yc(b),.11*U,.075*U,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(X(-.15),Yc(t+.02),.30*U,.05*U);g.restore();lip();g.strokeStyle=mc;g.lineWidth=8;g.stroke()}
  const t=new THREE.CanvasTexture(cv);t.anisotropy=8;return t}
'''
open('core.js','w').write(c)
s=open('st_pose.js').read()
