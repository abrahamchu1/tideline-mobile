import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from pathlib import Path
from base64 import b64encode
rand=np.random.default_rng(7013)
N=512
def noise(q):
 v=gaussian_filter(rand.normal(size=(N,N)),q,mode='wrap')
 return v/v.std()
y,x=np.indices((N,N))/N
def fracture(count,s):
 a,b=[(v+.017*noise(23)+.003*noise(4)+.0009*noise(.9))%1 for v in (x,y)]
 d=cKDTree(rand.random((count,2)),boxsize=1).query(np.stack([a,b],axis=2),k=2)[0]
 return np.exp(-(d[:,:,1]-d[:,:,0])/s)
n=noise(29)*.46+noise(9)*.34+noise(3)*.24+noise(.85)*.2+noise(0)*.16
seams=fracture(26,.005)*np.clip(.78+noise(34)*.47,0,1)+fracture(99,.0025)*.52
veins=fracture(9,.006)*np.clip(.57+.44*noise(23),0,1)
grain=.47+.22*n+.095*noise(.45)+veins*.5
pack=np.stack([grain,seams,.5+.23*noise(17)+.05*noise(3),.49+.17*n-.37*seams+.15*veins],axis=2)
Path('mineral.dat').write_text(b64encode((255*np.clip(pack,0,1)).astype('uint8').tobytes()).decode())
