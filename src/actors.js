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

/* ===== 裝備外觀 ===== */
const GEARS={sword:{1:{blade:'#cfd2da',gold:'#a8794a',gem:'#8a6a4a'},3:{blade:'#d6ecc0',gold:'#8a6238',gem:'#5fe07a'},4:{blade:'#ffd2bc',gold:'#d8a03a',gem:'#ff5a2e'}}};
const ARMS={armor1:{pads:1,padM:'leather',K:{pad:'#9a6238',pad2:'#85532f',padR:'#e0bd84'},t:{sword:{blue:'#4d7f8c',blueD:'#3d6671',collar:'#4d7f8c'},mage:{blue:'#46639c',blueD:'#324a78',hat:'#46639c',hatD:'#324a78'},archer:{blue:'#8c8a48',blueD:'#6f6d38',collar:'#7d7b40',hat:'#8c8a48',hatD:'#6f6d38'}}},
 armor2:{pads:1,plate:1,K:{pad:'#cfd3df',padR:'#f0c35a',trim:'#f0c35a'},t:{sword:{blue:'#3a56a0',blueD:'#2c4380',collar:'#3a56a0'},mage:{blue:'#8c3f72',blueD:'#692d55',hat:'#8c3f72',hatD:'#692d55'},archer:{blue:'#3f7f70',blueD:'#2f6256',collar:'#3f7f70',hat:'#3f7f70',hatD:'#2f6256'}}},
 armor3:{pads:1,plate:1,K:{pad:'#b8392f',pad2:'#8f2c26',padR:'#ffcf5a',trim:'#ffcf5a',gold:'#ffcf5a',plateGem:'#ff8a3a',blue:'#41303c',blueD:'#2e2129',collar:'#41303c',hat:'#7d2a26',hatD:'#5a1c1a',boot:'#5a3530',bootC:'#6b403a',bootD:'#40241f',glove:'#4a2c28'},t:{}}};
const HEADID={cap:'cap',crown:'crown',bunnyhat:'bunny',hornhat:'horn'};
const tierOf=w=>+(/^w(\d)/.exec(w||'')||[0,2])[1];
function geared(cls,eq,o={}){const A=ARMS[eq.armor]||{},w=tierOf(eq.weapon),K={...PEOPLE[cls].K,...(A.K||{}),...((A.t||{})[cls]||{}),...((GEARS[cls]||{})[w]||{})};if(cls==='mage'&&A.K&&A.K.glove)delete K.glove,K.glove='#fde0c4';if(cls==='sword'&&w>2&&A.K)K.gold=GEARS.sword[w].gold;
  return human(cls,{...o,K,gear:{w,pads:A.pads,padM:A.padM,plate:A.plate,head:HEADID[eq.head]||null}})}
