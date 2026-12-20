import json,numpy as np
from PIL import Image
from pathlib import Path
from scipy.ndimage import label,find_objects
ids=[[0,2,5,19,6,20,12,11,10,24],[1,26,27,57,13,31,30,46,32,52],[3,39,4,9,29,40,45,51,54,55],[23,44,38,47,48,58,36,37,56,53],[33,34,42,43,49,50,41,82,59,62],[76,77,78,79,80,66,84,104],[64,81,70,83,85,86,87,90],[89,103,100,105,101,102,95,94],[72,91,92,93,96,97,98,99]]
ids.append([70,81,79,9])
spec=json.loads(Path('../src33/species.json').read_text('utf8'))
for n,group in enumerate(ids,1):
 if not Path(f'atlases/{n}.png').exists():continue
 im=Image.open(f'atlases/{n}.png')
 a=np.asarray(im)[:,:,3]
 L,N=label(a>100)
 boxes=find_objects(L)
 print(n,im.size)
 for j,id in enumerate(group):
  scores=[]
  for k,(y,x) in enumerate(boxes):
   if x.stop-x.start<75:continue
   if int((x.start+x.stop)/im.width)!=j%2 or int((y.start+y.stop)*len(group)/4/im.height)!=j//2:continue
   scores.append(((L[y,x]==k+1).sum(),x,y))
  assert scores,(n,id)
  _,x,y=max(scores,key=lambda t:t[0])
  h,w=y.stop-y.start,x.stop-x.start
  print(id,spec[str(id)][0],(x.start,y.start,w,h),round(w/im.width,2),len(scores))
  assert w>.28*im.width
  spec[str(id)]=spec[str(id)][:2]+[n+5,x.start,y.start,w,h]
Path('species.json').write_text(json.dumps(spec,ensure_ascii=False,separators=(',',':')),encoding='utf8')

