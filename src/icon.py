import math,sys
def star(cx,cy,R,r,rot=-90):
    P=[(cx+(R if i%2==0 else r)*math.cos(math.radians(rot+36*i)),cy+(R if i%2==0 else r)*math.sin(math.radians(rot+36*i))) for i in range(10)]
    f=lambda p:'%.1f %.1f'%p
    out='<path d="M'+'L'.join(map(f,P))+'Z" fill="#ffd34d" stroke="#5a2c08" stroke-width="5" stroke-linejoin="round"/>'
    # 切面：每個尖角一亮一暗
    lit='';drk=''
    for i in range(0,10,2):
        lit+='M%s L%s L%s Z'%(f((cx,cy)),f(P[i-1]),f(P[i])); drk+='M%s L%s L%s Z'%(f((cx,cy)),f(P[i]),f(P[i+1]))
    return out+f'<path d="{lit}" fill="#ffe98a"/><path d="{drk}" fill="#f5a623"/>'
def spark(x,y,s,c): return f'<path d="M{x} {y-s}Q{x} {y} {x+s} {y}Q{x} {y} {x} {y+s}Q{x} {y} {x-s} {y}Q{x} {y} {x} {y-s}Z" fill="{c}"/>'
def svg(rx): return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#1c2f78"/><stop offset="1" stop-color="#4f9be8"/></linearGradient><clipPath id="b"><rect width="64" height="64" rx="{rx}"/></clipPath></defs><g clip-path="url(#b)"><path fill="url(#a)" d="M0 0h64v64H0z"/><path d="M0 52Q16 43 33 50T64 47V64H0Z" fill="#58b548"/></g>{star(32,33,25,12.2)}{spark(53,12,8,"#fff")}{spark(10,16,5,"#bfe0ff")}</svg>'''
open('icon.svg','w').write(svg(14)); open('icon_sq.svg','w').write(svg(0))
