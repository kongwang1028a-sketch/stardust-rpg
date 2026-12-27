h=open('human_base.js').read();x=open('human_extra.js').read();t=open('human_tail.js').read();p=open('st_pose.js').read()
i=h.index("/* ===== 頭 ===== */");sp=x.index("function headgear(){");
hairx=x[:sp];rest=x[sp:]+open('gearx.js').read()
j=h.index("/* ===== 頭髮：每一束")
h=h[:j]+hairx+h[j:]
k=h.index("/* ===== 軀幹 ===== */")
h=h.replace("//@@HEADGEAR\n","").replace("//@@OUTFIT\n",rest+"\nheadgear();mode='head';newHats();outfit();extras();\n").replace("//@@WEAPON\n","weapon();\n")
a="const v=V(0,0,0);for(const s of ['L','R'])for(const z of";assert a in p
i=p.rindex("B.root.position.y=lerp(-lo+bob,-SEATY,seat)}");p=p[:i]+"B.root.position.y=lerp(-lo+bob,-SEATY,seat);limb(P,k)}"+p[i+len("B.root.position.y=lerp(-lo+bob,-SEATY,seat)}"):]
H="function makeHuman(C){newO();\n"+h+t.replace("//@@POSE",p)+"}\n"
parts=[open('core.js').read(),H,open('actors.js').read(),open('looks.js').read()]
import os
for f in('mobs.js','mobs2.js','world.js'):
    if os.path.exists(f):parts.append(open(f).read())
open('k3.js','w').write("\n".join(parts))
