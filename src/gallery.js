/* ===== 舞台 ===== */
const S=Math.sin,Co=Math.cos,$=id=>document.getElementById(id),wrap=$('stage'),ren=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});ren.setPixelRatio(Math.min(devicePixelRatio||1,2));wrap.appendChild(ren.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.5,120);
const flatM=c=>new THREE.MeshBasicMaterial({color:c});
{const top=new THREE.Mesh(new THREE.CylinderGeometry(3.1,3.1,.16,72),[flatM('#5f9a3f'),flatM('#8fc65a'),flatM('#5f9a3f')]);top.position.y=-.08;scene.add(top);
 const mid=new THREE.Mesh(new THREE.CylinderGeometry(3.02,2.55,.55,72),flatM('#a77a52'));mid.position.y=-.43;scene.add(mid);
 const ring=new THREE.Mesh(new THREE.RingGeometry(2.2,2.26,72),new THREE.MeshBasicMaterial({color:'#b5e07c',transparent:true,opacity:.8}));ring.rotation.x=-PI/2;ring.position.y=.004;scene.add(ring);
 let sd=5;const r=()=>(sd=sd*16807%2147483647)/2147483647;const blade=new THREE.ConeGeometry(.035,.2,4),gm=[flatM('#74b046'),flatM('#a9d96c')];
 for(let i=0;i<90;i++){const a=r()*6.28,d=1.5+r()*1.5,m=new THREE.Mesh(blade,gm[i%2]);m.position.set(Co(a)*d,.09,S(a)*d);m.rotation.z=(r()-.5)*.5;m.scale.y=.6+r()*.8;scene.add(m)}
 const pet=new THREE.SphereGeometry(.045,8,6);for(let i=0;i<9;i++){const a=r()*6.28,d=2.35+r()*.55,x=Co(a)*d,z=S(a)*d;for(let j=0;j<5;j++){const m=new THREE.Mesh(pet,flatM('#ffffff'));m.position.set(x+.06*Co(j*1.257),.12,z+.06*S(j*1.257));scene.add(m)}const m=new THREE.Mesh(pet,flatM('#f7c65a'));m.position.set(x,.14,z);scene.add(m)}}
const sc=document.createElement('canvas');sc.width=sc.height=128;{const g=sc.getContext('2d'),r=g.createRadialGradient(64,64,6,64,64,62);r.addColorStop(0,'rgba(30,50,20,.62)');r.addColorStop(.55,'rgba(30,50,20,.38)');r.addColorStop(1,'rgba(30,50,20,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}
const shT=new THREE.CanvasTexture(sc),shadow=(w)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.01;m.scale.set(w,w,1);scene.add(m);return m};
const shB=shadow(3);

/* ===== 角色清單 ===== */
const LIST=[['sword','劍士','職業'],['mage','法師','職業'],['archer','弓箭手','職業'],['thief','盜賊','職業'],['priest','祭司','職業'],['monk','格鬥家','職業'],['sword2','聖騎士','二轉'],['mage2','大魔導士','二轉'],['archer2','神射手','二轉'],['thief2','暗影刺客','二轉'],['priest2','大主教','二轉'],['monk2','武鬥宗師','二轉'],['heal','治療師 莉娜','村民'],['shop','道具商 老馬','村民'],['weap','武器商 凱爾','村民'],['armo','防具商 蘿莎','村民'],['smith','鐵匠 巴隆','村民'],['guild','公會櫃台 艾琳','村民'],['capt','守衛隊長 葛蘭','村民'],['schol','學者 伊文','村民'],['mia','小女孩 米亞','村民'],['sage','轉職導師 奧菲','村民'],['barb','造型師 芙蕾','村民'],['shroom','蘑菇仔','怪物 Lv 1'],['hog','刺刺蝟','怪物 Lv 4'],['rock','小石怪','怪物 Lv 8'],['wolf','灰狼','怪物 Lv 12'],['boss','古樹巨人','首領 Lv 20'],['bunny','雪角兔','怪物 Lv 22'],['wisp','冰霜幽靈','怪物 Lv 26'],['magma','熔岩怪','怪物 Lv 30'],['drake','火蜥蜴','怪物 Lv 35'],['dragon','熔岩巨龍','首領 Lv 45']];
const ACT={},H={shroom:4.05,hog:3.6,rock:5.8,wolf:5,boss:15.5,bunny:4.9,wisp:4.9,magma:3.3,drake:3.6,dragon:17};let A=null,id='',yaw=.42,pit=.1,dist=1,spin=true,vy=0,anim='idle',at=0,pinch=0;
const get=n=>ACT[n]||(ACT[n]=n in H?mob(n,{LOD:n==='boss'||n==='dragon'?.9:1}):/2$/.test(n)?geared(n.slice(0,-1),{weapon:'w4'},{LOD:.9,res:1},1):human(n,{LOD:.9,res:1}));
function who(n){if(A){scene.remove(A.hero);if(A.trail)scene.remove(A.trail)}id=n;A=get(n);scene.add(A.hero);if(A.trail)scene.add(A.trail);const s=n==='boss'?.5:n==='dragon'?.45:1;A.hero.scale.setScalar(s*(PEOPLE[n]?PEOPLE[n].size||1:1));A.uni.ow.value=n==='boss'||n==='dragon'?.02:.026;const e=LIST.find(l=>l[0]===n);$('nm').textContent=e[1];$('tag').textContent=e[2];$('tri').textContent=A.tris.toLocaleString();shB.scale.setScalar({hog:4.6,rock:7,wolf:5.4,boss:6.2,shroom:3.6,bunny:3.6,wisp:3,magma:4.8,drake:6.5,dragon:7}[n]||3);
  document.querySelectorAll('[data-w]').forEach(b=>{const on=b.dataset.w===n;b.setAttribute('aria-pressed',on);if(on)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})});play('idle')}
LIST.forEach(([n,t])=>{const b=document.createElement('button');b.dataset.w=n;b.textContent=t.split(' ').pop();b.onclick=()=>who(n);$('who').appendChild(b)});
function play(n){anim=n;at=0;if(n==='attack')A.swing();if(n==='hurt'&&!A.human)A.hit();document.querySelectorAll('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===n))}
function setSpin(v){spin=v;$('spin').setAttribute('aria-pressed',v)}
if(matchMedia('(prefers-reduced-motion:reduce)').matches)setSpin(false);
const el=ren.domElement,pts=new Map(),zoom=k=>dist=clamp(dist*k,.38,1.5);
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);setSpin(false);pinch=0});
el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const o=pts.get(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;return}const dx=e.clientX-o[0],dy=e.clientY-o[1];yaw-=dx*.0095;vy=-dx*.0095;pit=clamp(pit+dy*.006,-.12,1.25)});
const end=e=>{pts.delete(e.pointerId);pinch=0};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0011))},{passive:false});
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>play(b.dataset.a));$('spin').onclick=()=>setSpin(!spin);$('near').onclick=()=>{dist=dist<.7?1:.45};
addEventListener('keydown',e=>{const i=LIST.findIndex(l=>l[0]===id);if(e.key==='ArrowRight')who(LIST[(i+1)%LIST.length][0]);if(e.key==='ArrowLeft')who(LIST[(i+LIST.length-1)%LIST.length][0])});
function size(){const w=wrap.clientWidth,h=wrap.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}new ResizeObserver(size).observe(wrap);size();
const tgt=V(0,3.3,0);
function step(dt,snap){TM.value+=dt;at+=dt;const e=A.ends[anim];if(e&&at>e)play('idle');A.update(dt,anim,1,0,1);
  if(spin)yaw+=dt*.45;else if(!pts.size){yaw+=vy;vy*=.9}
  const h=(H[id]||7.4*(PEOPLE[id]?.size||1))*(id==='boss'?.5:id==='dragon'?.45:1)*(id==='mage'?1.1:1),wide={rock:1.25,wolf:1.2,shroom:1.15,hog:1.2,boss:1.15,magma:1.5,drake:2,dragon:1.25,wisp:1.1}[id]||1,k=clamp(h*wide/7.4,.62,1.2),nr=clamp((dist-.38)/.55,0,1),R=24*dist*Math.max(1,.92/cam.aspect)*k,ty=lerp(h*(id in H?.62:.76),h*.44,nr);
  tgt.y=lerp(tgt.y,ty,snap?1:.12);cam.position.set(S(yaw)*Co(pit)*R,tgt.y+S(pit)*R,Co(yaw)*Co(pit)*R);cam.lookAt(tgt);cam.setViewOffset(wrap.clientWidth,wrap.clientHeight,0,wrap.clientHeight*(cam.aspect<.8?.07:.05),wrap.clientWidth,wrap.clientHeight)}
window.__k={who,play,step,set:o=>{if('yaw'in o)yaw=o.yaw;if('dist'in o)dist=o.dist;spin=false;vy=0},draw:()=>ren.render(scene,cam),hold:false};
let last=0;function loop(t){requestAnimationFrame(loop);if(window.__k.hold)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;step(dt);ren.render(scene,cam)}
who('sword');step(.016,true);requestAnimationFrame(loop);$('wait').remove();
