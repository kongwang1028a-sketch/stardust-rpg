# 組合：k3.js（3D 模型庫）＋audio.js＋net.js＋game_src.html → game.html；圖鑑 → gallery_out.html
import subprocess,re,sys
subprocess.check_call([sys.executable,'split.py']);subprocess.check_call([sys.executable,'sty.py']);subprocess.check_call([sys.executable,'join.py'])
k=open('k3.js').read();s=open('game_src.html').read()
for a,b in(('/*K3*/','const K3=(()=>{\n'+k+'\n') ,('/*AUDIO*/',open('audio.js').read()),('/*NET*/',open('net.js').read()),('/*TOWN*/',open('town.js').read()),('/*JOBS*/',open('jobs.js').read()),('/*MAKER*/',open('maker.js').read())):
    assert s.count(a)==1,a;s=s.replace(a,b)
s=s.replace('return{human,mob,buildWorld,bag,TM,FOGR,FOGC}})();','return{human,geared,mob,buildWorld,bag,TM,FOGR,FOGC,shaderSamples,HAIRS,EYEL,HCOL,ECOL,lkS,lkP,lkOk,lkE}})();')
open('game.html','w').write(s)
a='let last=performance.now(),hudT=0';assert s.count(a)==1
print('game',len(s))
