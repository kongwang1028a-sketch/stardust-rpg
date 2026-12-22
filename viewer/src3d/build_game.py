# 把全部 3D 角色與街景接進遊戲 → game3d.html
import re
s=open('/home/claude/stardust/index.html').read();k3=open('k3.js').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]);s=s.replace(a,b)
def cut(a,b,new,inc=False):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
cut("/* ---------- 角色模型 ---------- */","/* ---------- 狀態 ---------- */","")
i=s.index("{\n  const tex=new THREE.CanvasTexture(groundCanvas)");j=s.index("/* ---------- 狀態 ---------- */")
layout="""/* ---------- 街景與碰撞 ---------- */
const colliders=[];
const free=(x,z,m)=>Math.abs(x-pathX(z))>3.6&&!(Math.abs(x)<25&&z>35)&&!(Math.abs(x)<11.5&&z>13)&&Math.hypot(x,z+58)>14.5&&colliders.every(c=>Math.hypot(c.x-x,c.z-z)>c.r+m);
K3.FOGR.value.set(34,76);
const WORLD=K3.buildWorld(scene,renderer,{pathX,srand,colliders,layout(tree,rockDeco){
  const scatter=(n,z0,z1,fn,m=2.5)=>{let k=0,tries=0;while(k<n&&tries++<n*40){const x=srand()*84-42,z=z0+srand()*(z1-z0);if(free(x,z,m)){fn(x,z);k++}}};
  scatter(26,12,34,(x,z)=>tree(x,z,'round',.8+srand()*.5));
  scatter(26,-18,8,(x,z)=>rockDeco(x,z,.6+srand()*.9),2);
  scatter(7,-18,8,(x,z)=>tree(x,z,'round',.8+srand()*.4));
  scatter(70,-68,-22,(x,z)=>tree(x,z,'pine',.9+srand()*.6),2.2);
  for(let z=-74;z<70;z+=3){tree(-47-srand()*3,z,z<-20?'pine':'round',1+srand()*.5,false);tree(47+srand()*3,z,z<-20?'pine':'round',1+srand()*.5,false)}
  for(let x=-45;x<=45;x+=3){tree(x,-73-srand()*2,'pine',1.2+srand()*.5,false);if(Math.abs(x)>4)tree(x,70+srand()*2,'round',1+srand()*.4,false)}
}});
/* ---------- 3D 角色 ---------- */
const HL=.5,ACT={};
function hero3d(cls){const a=ACT[cls]||(ACT[cls]=K3.human(cls,{LOD:cls in CLASSES?HL:.42,scale:.375,ow:.013,det:.3,res:.5})),g=new THREE.Group();g.rotation.order='YXZ';g.add(a.hero);if(a.trail)scene.add(a.trail);if(cls in CLASSES)a.xray();const b=blob(.75);g.add(b);return{g,p:null,k3:a,b}}

"""
s=s[:i]+layout+s[j:]
R("/* 地面 */","/* ---------- 3D 模型庫 ---------- */\nconst K3=(()=>{\n"+k3+"\nreturn{human,mob,buildWorld,bag,TM,FOGR,FOGC}})();\n/* 小地圖底圖 */")
R("const shadowMat=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false});","const shadowMat=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,4,32,32,31);r.addColorStop(0,'rgba(24,38,48,.55)');r.addColorStop(.6,'rgba(24,38,48,.34)');r.addColorStop(1,'rgba(24,38,48,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})})();")
R("blob:new THREE.CircleGeometry(1,18)","blob:new THREE.PlaneGeometry(2,2)")
# NPC
R("{const h=humanoid(o);h.g.position.set(x,0,z);scene.add(h.g);","{const h=hero3d(kind);h.g.position.set(x,0,z);scene.add(h.g);")
R("const n={kind,name,g:h.g,p:h.p,","const n={kind,name,g:h.g,k3:h.k3,")
R(",0,2.75,0);h.g.add(mark);",",0,3.35,0);h.g.add(mark);")
R("n.mark.position.y=2.75+Math.sin(n.ph*2)*.1;n.p.arms[0].rotation.z=-.1-Math.sin(n.ph)*.08;n.p.arms[1].rotation.z=.1+Math.sin(n.ph)*.08}","n.mark.position.y=3.35+Math.sin(n.ph*2)*.1;n.k3.hero.visible=dist(camera.position,n.g.position)<40;if(n.k3.hero.visible)n.k3.update(dt,'idle',1,.36)}")
# 主角
i=s.index("h=SPRITE_SRC[k]?spriteHero(k):humanoid({");j=s.index("h.g.position.set((i-1)*1.7",i);s=s[:i]+"h=hero3d(k);"+s[j:]
R("(i-1)*1.7,0,i===1?33.4:34)","(i-1)*1.9,0,i===1?33.4:34)")
i=s.index("h=SPRITE_SRC[S.cls]?spriteHero(S.cls):humanoid({");j=s.index("\n",i);s=s[:i]+"h=hero3d(S.cls);"+s[j:]
R("P={g:h.g,p:h.p,spr:h.spr,set:h.set,","P={g:h.g,k3:h.k3,b:h.b,")
i=s.index("  if(P.spr){const anim=!!P.set.frontW0");j=s.index("  P.regT+=dt;",i);s=s[:i]+"  P.swing=0;P.k3.update(dt,P.spin>0?'spin':moving?'run':'idle',D.spd/6.2,.36);\n"+s[j:]
s=s.replace("P.swing=.25;","P.k3.swing();")
i=s.index("h.g.position.y=on?Math.abs");j=s.index("}}",i);s=s[:i]+"h.g.rotation.y=PI+(on?Math.sin(tAng*2)*.25:0);if(h.k3.hero.parent!==h.g)h.g.add(h.k3.hero);h.k3.update(dt,on?'win':'idle')}for(const n of npcs)n.k3.update(dt,'idle')"+s[j+1:]
R("S.hp-=d;fText(pp,String(d),'hurt',2.4);","S.hp-=d;P.k3.hit();fText(pp,String(d),'hurt',2.4);")
i=s.index("if(P.spr){P.spr.material.rotation=PI/2");j=s.index("\n",i);s=s[:i]+"P.g.rotation.set(-PI/2,2.0,0);P.g.position.y=.3;P.b.visible=false;"+s[j:]
R("P.g.rotation.x=0;P.g.position.set(0,0,43);","P.g.rotation.set(0,0,0);P.b.visible=true;P.g.position.set(0,0,43);")
R("if(mode==='game'){updPlayer(dt);","K3.TM.value=now;if(mode==='game'){if(S.hp<=0)P.k3.update(dt,'dead');updPlayer(dt);")
R("updFx(dt);renderer.render(scene,camera)","updFx(dt);WORLD.cull(camera);renderer.render(scene,camera);slowCheck(t)")
R("let last=performance.now(),hudT=0","/* 跑不動時自動降解析度 */\nlet scT=0,scN=0,scR=Math.min(devicePixelRatio||1,1.75);function slowCheck(t){if(!scT||t-scT>4000||document.hidden){scT=t;scN=0;return}scN++;if(t-scT>2500){const fps=scN*1000/(t-scT);scT=t;scN=0;if(fps<34&&scR>.8){scR=Math.max(.8,scR*.8);renderer.setPixelRatio(scR);resize()}}}\nlet last=performance.now(),hudT=0")
# 投射物從杖頭／弓發出
R("m.position.set(p.x,1.2,p.z);scene.add(m);projs","P.k3.B.sword.getWorldPosition(m.position);if(kind!=='arrow')m.position.y+=.75;scene.add(m);projs")
# 怪物
R("B=SPRITE_SRC['m_'+id]?sprMon(id):BUILD[d.build](),g=new THREE.Group();g.add(B.b);","B=K3.mob(id,{LOD:id==='boss'?.7:.6,scale:.375,ow:id==='boss'?.022:.015,det:.4}),g=new THREE.Group();g.add(B.hero);")
R("if(B.spr)m.sd={g,spr:B.spr,set:B.set};","")
R("m.hurtT=.18;","m.hurtT=.18;m.B.hit();")
R("m.lunge=.3;hurtPlayer","m.B.swing();hurtPlayer")
R("function bossSlam(m){","function bossSlam(m){m.B.swing(1);")
i=s.index("    B.b.position.y=B.hop?");j=s.index("function updProj",i);s=s[:i]+"    m.hurtT-=dt;B.hero.visible=Math.hypot(pos.x-camera.position.x,pos.z-camera.position.z)<60&&WORLD.seen(pos,m.d.h*.5,m.d.h*.9+1);if(B.hero.visible)B.update(dt,moving?(m.chasing||m.state==='return'?'run':'walk'):'idle',m.d.boss?.8:1,m.d.boss?.12:.27)}}\n"+s[j:]
R("const m=mesh(geo.drop,ITEMS[id].col);","const m=K3.bag(ITEMS[id].col);")
R("d.m.position.y=.3+Math.sin(d.t*3)*.08","d.m.position.y=.12+Math.abs(Math.sin(d.t*3))*.12")
R("function updCam(dt){const p=P.g.position,o=camOff[zoom],k=camK();","const camB=new THREE.Vector3(),camP=new THREE.Vector3();function updCam(dt){const bt=P.target&&!P.target.dead&&P.target.d.boss&&S.hp>0;tmp.set(0,0,0);if(bt)tmp.copy(P.target.g.position).sub(P.g.position).multiplyScalar(.5).setLength(Math.min(5.5,tmp.length()));camB.lerp(tmp,1-Math.pow(.05,dt));const p=camP.copy(P.g.position).add(camB),o=camOff[bt?'far':zoom],k=camK()*(bt?1.12:1);")
R("d=clamp(2.9/(.364*camera.aspect),9,17)","d=clamp(2.9/(.364*camera.aspect),13,17)")
R("<title>星屑大陸</title>","<title>星屑大陸 3D 測試版</title>")
R("KEY='stardust-rpg-save-v1'","KEY='stardust-rpg-save-v1-3dtest'")
for w in('SPRITE_SRC','spriteHero','humanoid','BUILD[','sprDir','P.spr','P.p.'):
    if w in s:print('LEFT',w,s.count(w),s[s.index(w)-60:s.index(w)+60])
open('game3d.html','w').write(s);print(len(s))
