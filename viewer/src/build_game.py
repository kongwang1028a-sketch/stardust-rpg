# 把 3D 劍士接進遊戲 → game3d.html
import re,sys
G=sys.argv[1] if len(sys.argv)>1 else '/home/claude/stardust/index.html'
s=open(G).read();body=open('body.js').read();st=open('stage.js').read();kn=open('knight.js').read()
assert body.lstrip().startswith('{')
body=body.lstrip()[1:].replace('const LOD=window.K3_LOD||1;','const LOD=.55;')
pose=st[:st.index('/* ===== 舞台 ===== */')]
mod='const K3=(()=>{'+body+pose+kn+'})();\n'
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]);s=s.replace(a,b)
R('/* ---------- 狀態 ---------- */\n',"/* ---------- 3D 劍士 ---------- */\n"+mod+"""scene.add(K3.trail);
function hero3d(){const g=new THREE.Group();g.rotation.order='YXZ';g.add(K3.hero);g.add(blob(.62));return{g,p:null,k3:K3}}
/* ---------- 狀態 ---------- */
""")
R("h=SPRITE_SRC[k]?spriteHero(k):","h=k==='sword'?hero3d():SPRITE_SRC[k]?spriteHero(k):")
R("h=SPRITE_SRC[S.cls]?spriteHero(S.cls):","h=S.cls==='sword'?hero3d():SPRITE_SRC[S.cls]?spriteHero(S.cls):")
R("P={g:h.g,p:h.p,","P={g:h.g,k3:h.k3,p:h.p,")
R("h.g.position.y=on?Math.abs(Math.sin(tAng*5))*.35:0;","h.g.position.y=on&&!h.k3?Math.abs(Math.sin(tAng*5))*.35:0;if(h.k3){if(K3.hero.parent!==h.g)h.g.add(K3.hero);K3.update(dt,on?'win':'idle')}")
R("if(h.spr)sprDir(h,h.g.rotation.y);else h.p","if(h.spr)sprDir(h,h.g.rotation.y);else if(h.p)h.p")
R("  else{const sw=moving?Math.sin(P.walk)*.7:0,pp=P.p;","  else if(P.k3){if(P.swing>0)P.swing=0;K3.update(dt,P.spin>0?'spin':moving?'run':'idle',D.spd/6.2,.36)}\n  else{const sw=moving?Math.sin(P.walk)*.7:0,pp=P.p;")
a="if(mode==='game'){updPlayer(dt);"
R(a,a+"if(P.k3&&S.hp<=0)K3.update(dt,'dead');")
s=s.replace("P.swing=.25;","P.swing=.25;if(P.k3)K3.swing();")
R("S.hp-=d;fText(pp,String(d),'hurt',2.4);","S.hp-=d;if(P.k3)K3.hit();fText(pp,String(d),'hurt',2.4);")
R("P.g.rotation.x=-PI/2;P.g.position.y=.3}","P.g.rotation.x=-PI/2;P.g.position.y=.3;if(P.k3){P.g.rotation.y=2.0;P.g.children[1].visible=false}}")
R("P.g.rotation.x=0;P.g.position.set(0,0,43);","P.g.rotation.x=0;if(P.k3){P.g.rotation.y=0;P.g.children[1].visible=true}P.g.position.set(0,0,43);")
R("<title>星屑大陸</title>","<title>星屑大陸 3D 測試版</title>")
m=re.search(r"KEY='([^']+)'",s);assert m;s=s.replace(m[0],"KEY='%s-3dtest'"%m[1])
open('game3d.html','w').write(s);print(len(s))
