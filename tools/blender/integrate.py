"""Pack the 8-direction renders into one atlas and wire it into the game as the swordsman."""
import base64, io, json, re, sys
from PIL import Image

SRC = sys.argv[1]           # render folder
HTML = sys.argv[2]
COLS = ['idle0', 'idle1', 'walk0', 'walk1', 'walk2', 'walk3', 'attack0', 'attack1', 'attack2', 'hurt0']
FW, FH = 192, 256
atlas = Image.new('RGBA', (FW * len(COLS), FH * 8), (0, 0, 0, 0))
for r in range(8):
    for c, name in enumerate(COLS):
        im = Image.open(f'{SRC}/{name}_d{r}.png').convert('RGBA').resize((FW, FH), Image.LANCZOS)
        atlas.paste(im, (c * FW, r * FH))
atlas.save(f'{SRC}/atlas.png')
b = io.BytesIO(); atlas.save(b, 'WEBP', quality=86, method=6)
uri = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
print('atlas webp bytes', len(b.getvalue()))

s = open(HTML).read()
# drop the old hand-drawn swordsman sprites (idle + walk), keep mage/archer/monsters
s, n1 = re.subn(r'const SPRITE_SRC=\{sword:\{.*?\}\};\n', 'const SPRITE_SRC={};\n', s, count=1, flags=re.S)
s, n2 = re.subn(r'Object\.assign\(SPRITE_SRC\.sword,\{.*?\}\);\n', '', s, count=1, flags=re.S)
assert n1 == 1 and n2 == 1, (n1, n2)

code = '''/* ---------- 3D 算圖的 8 方向角色（Blender） ---------- */
const SHEET8={sword:{src:%s,fw:%d,fh:%d,cols:%s,w:1.95,h:2.6}};
const S8C={};
function sheet8(key){if(key in S8C)return S8C[key];const S8=SHEET8[key];if(!S8)return S8C[key]=null;const set={S8,ready:false};const img=new Image();
  img.onload=()=>{for(let r=0;r<8;r++)S8.cols.forEach((c,ci)=>{const cv=document.createElement('canvas');cv.width=S8.fw;cv.height=S8.fh;cv.getContext('2d').drawImage(img,ci*S8.fw,r*S8.fh,S8.fw,S8.fh,0,0,S8.fw,S8.fh);set[c+'_d'+r]=new THREE.CanvasTexture(cv)});set.ready=true};
  img.src=S8.src;return S8C[key]=set}
function hero8(cls){const set=sheet8(cls),g=new THREE.Group();const s=new THREE.Sprite(new THREE.SpriteMaterial({alphaTest:.35}));s.center.set(.5,0);s.scale.set(set.S8.w,set.S8.h,1);s.visible=false;g.add(s);g.add(blob(.55));return{g,p:null,spr:s,set8:set}}
function frame8(o,ry,name){const st=o.set8;if(!st.ready)return;const p=o.g.position;const camA=Math.atan2(camera.position.x-p.x,camera.position.z-p.z);let a=ry-camA;a=Math.atan2(Math.sin(a),Math.cos(a));
  const k=((Math.round(a/(PI/4))%%8)+8)%%8,t=st[name+'_d'+k],m=o.spr.material;if(t&&m.map!==t){const first=!m.map;m.map=t;if(first){m.needsUpdate=true;o.spr.visible=true}}}
''' % (json.dumps(uri), FW, FH, json.dumps(COLS))
R = [
    ("const SPR={};\n", code + "const SPR={};\n"),
    ("h=SPRITE_SRC[k]?spriteHero(k):humanoid(", "h=SHEET8[k]?hero8(k):SPRITE_SRC[k]?spriteHero(k):humanoid("),
    ("h=SPRITE_SRC[S.cls]?spriteHero(S.cls):humanoid(", "h=SHEET8[S.cls]?hero8(S.cls):SPRITE_SRC[S.cls]?spriteHero(S.cls):humanoid("),
    ("P={g:h.g,p:h.p,spr:h.spr,set:h.set,", "P={g:h.g,p:h.p,spr:h.spr,set:h.set,set8:h.set8,hurtT:-9,"),
    ("if(h.spr)sprDir(h,h.g.rotation.y);else",
     "if(h.set8)frame8(h,h.g.rotation.y,on?'walk'+(Math.floor(tAng*7)%4):'idle'+(Math.floor(tAng*1.6)%2));else if(h.spr)sprDir(h,h.g.rotation.y);else"),
    ("  if(P.spr){const anim=!!P.set.frontW0,",
     "  if(P.set8){let nm;if(P.swing>0){P.swing-=dt;nm='attack'+Math.min(2,Math.floor((1-Math.max(0,P.swing)/.25)*3))}else if(now-P.hurtT<.25)nm='hurt0';else if(moving)nm='walk'+(Math.floor(P.walk/(PI/2))%4);else nm='idle'+(Math.floor(now*1.6)%2);\n"
     "    frame8(P,P.g.rotation.y,nm);P.spr.material.rotation=0;P.spr.material.color.setHex(now-P.lastHit<.15?0xff9a9a:0xffffff)}\n  else if(P.spr){const anim=!!(P.set&&P.set.frontW0),"),
    ("S.hp-=d;fText(pp,String(d),'hurt',2.4);", "S.hp-=d;P.hurtT=now;fText(pp,String(d),'hurt',2.4);"),
]
for a, b2 in R:
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b2)
open(HTML, 'w').write(s)
print('ok', len(s))
