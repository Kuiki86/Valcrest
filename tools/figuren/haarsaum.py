# Takes the black fringe off her hair in finished pictures. Only the alpha part of the file is exchanged, the colours stay bit for bit.
# python haarsaum.py <name>[:<last row>[:<brightest tone of the fringe>]] ...
import sys,io,struct,numpy as np
from PIL import Image
from kleide import haarsaum,R
def teile(b):
    p,aus=12,[]
    while p<len(b):n=struct.unpack('<I',b[p+4:p+8])[0];aus.append((b[p:p+4],b[p+8:p+8+n]));p+=8+n+(n&1)
    return aus
for arg in sys.argv[1:]:
    name,bis,ton=(arg.split(':')+['',''])[:3];pfad=f'{R}/img/{name}.webp';alt=open(pfad,'rb').read();im=Image.open(io.BytesIO(alt)).convert('RGBA');neu=np.asarray(haarsaum(im,40 if ton else 16,int(ton or 0))).copy();a=np.asarray(im)[...,3]
    if bis:g=int(int(bis)*im.size[0]/1024);neu[g:,:,3]=a[g:]
    f=io.BytesIO();Image.fromarray(neu,'RGBA').save(f,'WEBP',quality=50,alpha_quality=100,exact=True);t=teile(alt);alph=dict(teile(f.getvalue()))[b'ALPH'];assert b'VP8 ' in dict(t),name
    k=b''.join(n+struct.pack('<I',len(d))+d+b'\0'*(len(d)&1) for n,d in ((n,alph if n==b'ALPH' else d) for n,d in t));open(pfad,'wb').write(b'RIFF'+struct.pack('<I',len(k)+4)+b'WEBP'+k)
    q=np.asarray(Image.open(pfad).convert('RGBA'));assert (q[...,3]==neu[...,3]).all() and (q[...,:3]==np.asarray(im)[...,:3]).all();print(name,int((a!=neu[...,3]).sum()),'Punkte am Rand')
