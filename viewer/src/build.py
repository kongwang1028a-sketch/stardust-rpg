import base64,io
from PIL import Image
im=[Image.open(f'/home/claude/sp/{i}.png') for i in range(4)];W=sum(i.width for i in im)+60;p=Image.new('RGB',(W,max(i.height for i in im)),(255,255,255));x=0
for i in im:p.paste(i,(x,0),i);x+=i.width+20
p.thumbnail((900,900));b=io.BytesIO();p.save(b,'WEBP',quality=85)
s=open('page.html').read().replace('@@REF@@','data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()).replace('@@JS@@',open('body.js').read()+open('stage.js').read())
open('index.html','w').write(s);print(len(s))
