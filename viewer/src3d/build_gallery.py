h=open('gallery.html').read().replace('@@JS@@','{\n'+open('k3.js').read()+open('gallery.js').read()+'}')
open('gallery_out.html','w').write(h);print(len(h))
