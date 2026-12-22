  /* ===== 遊戲用包裝：makeKnight() ===== */
  uni.ow.value=.013;uni.det.value=.3;hero.scale.setScalar(.375);
  ANIM.dead={f:()=>({chest:[-.05,.15,0],head:[.1,.5,.1],uaL:[-.1,0,.9],uaR:[-.05,0,-1.15],laL:[-.3,0,0],laR:[-.2,0,0],haR:[.4,0,0],thL:[-.12,0,.2],shL:[.35,0,0],thR:[-.05,0,-.14],shR:[.1,0,0]}),face:()=>'blink'};
  const TX=new THREE.Vector3(1,0,0),q0=new THREE.Quaternion(),q1=new THREE.Quaternion();
  const TN=12,tp=new Float32Array(TN*6),ta=new Float32Array(TN*2),tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('a',new THREE.BufferAttribute(ta,1));{const ix=[];for(let i=0;i<TN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);tg.setIndex(ix)}
  const trail=new THREE.Mesh(tg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;void main(){gl_FragColor=vec4(mix(vec3(.75,.92,1.),vec3(1.),smoothstep(.2,.7,v)),smoothstep(0.,.8,v)*.9);}'}));trail.frustumCulled=false;trail.visible=false;
  let hist=[],anim='idle',at=0,blink=2,hurtT=0;const b0=V(0,0,0),b1=V(0,0,0),grow=GA.clone();
  const SPIN={chest:[.12,.2,0],hips:[.08,.1,0],head:[-.05,0,0],uaR:[-.35,0,-1.35],laR:[-.1,0,0],haR:[.55,0,0],uaL:[-.2,0,1.1],laL:[-.3,0,0],thL:[-.45,0,.12],shL:[.6,0,0],thR:[.1,0,-.12],shR:[.35,0,0]};
  return{hero,trail,tris:TRI,get anim(){return anim},
    hit(){hurtT=.3},swing(){anim='attack';at=.2;hist=[]},
    update(dt,want,rate=1,tilt=0){
      q0.copy(hero.parent.quaternion);hero.quaternion.copy(q0).invert().multiply(q1.setFromAxisAngle(TX,want==='dead'?0:-tilt)).multiply(q0);if(want==='dead'){hero.quaternion.identity();if(anim!=='dead'){anim='dead';at=0;hist=[]}}uni.tm.value+=dt;
      if(want==='spin')anim='spin';else if(anim==='attack'){if(at>(want==='run'?.62:.98)){anim=want;at=0}}else if(anim!==want){anim=want;at=0}
      at+=dt*(anim==='attack'?1.9:anim==='run'?rate:1);hurtT-=dt;
      const N=ANIM[anim],P=anim==='spin'?{...SPIN}:N.f(at);
      if(hurtT>0&&(anim==='idle'))Object.assign(P,HIT[1][1]);
      if(tilt&&want!=='dead'){const h=(P.head||[0,0,0]).slice();h[0]-=.2;P.head=h}
      pose(P,1-Math.exp(-dt*(anim==='attack'||hurtT>0?40:16)));
      blink-=dt;if(blink<-.13)blink=1.6+Math.random()*3;let f=anim==='spin'?'shout':N.face?N.face(at):'open';if(hurtT>0)f='hurt';if(f==='open'&&blink<0)f='blink';uni.face.value=FACE[f];uni.flash.value=Math.max(0,hurtT)*2.4;
      if((anim==='attack'&&at>.27&&at<.52)||anim==='spin'){b0.copy(GA).multiplyScalar(2.75);b1.copy(GA).multiplyScalar(1.05);B.sword.localToWorld(b0);B.sword.localToWorld(b1);hist.unshift([b0.clone(),b1.clone()]);if(hist.length>TN)hist.pop()}else if(hist.length)hist.pop();
      trail.visible=hist.length>1;if(trail.visible){for(let i=0;i<TN;i++){const q=hist[Math.min(i,hist.length-1)];q[0].toArray(tp,i*6);q[1].toArray(tp,i*6+3);const a=Math.max(0,1-i/(hist.length-1));ta[i*2]=a;ta[i*2+1]=a*.12}tg.attributes.position.needsUpdate=tg.attributes.a.needsUpdate=true}}};
