from pathlib import Path
import collections
for file in ['freshwater','sea']:
 p=Path(file+'.txt')
 rows=[]
 for l in p.read_text('utf-8-sig').splitlines():
  if l.startswith('#'):continue
  a=l.split()
  a[0]=dict(鲇巴郎='粗唇鮠',鲴鱼='银鲴',鲤科='光倒刺鲃',鲫属='华鳈',黄颡='瓦氏黄颡鱼',鳤='青梢鲌',餐条='䱗鱼',鮈='银鮈',黄尾='细鳞斜颌鲴',花骨='花䱻',红眼='子陵吻虾虎鱼',鲦='长鳍鱲',青虾='中华沙鳅',黑鲪鱼='褐菖鲉',石鲷='条纹石鲷',条石鲷='斑石鲷',日本花鲈='花鲈',许氏平鲉='黑鲪',鳗鲶='线纹鳗鲶',赤眼鳟='赤眼鳟').get(a[0],a[0])
  if a[0]=='䱗鱼':a[0]='黑鳍鳈'
  if a[0]=='黑鳍鳈':a='黑鳍鳈 13 .18 gudgeon 23 37 22 4155 10 7 5c5641 b5b59f 3d4648 rings'.split()
  if a[0]=='长鳍鱲':a='长鳍鱲 46 .12 dart 21 40 20 4860 12 8 395961 bfbeaa c58954 stripe'.split()
  if a[0]=='粗唇鮠':a='黄鮟 24 1 cat 21 33 25 3143 10 7 35352d b9a669 75654a bands'.split();a[0]='粗唇鮠'
  if a[0]=='黄尾鲴':a[0]='黄尾鲴'
  if a[0]=='兰州鲇':a[0]='兰州鲇'
  if a[0]=='三斑雀鲷':a[0]='三斑宅泥鱼'
  if a[0]=='黄斑篮子鱼':a[0]='黄斑篮子鱼'
  rows.append(' '.join(a))
 p.write_text('\n'.join(rows)+'\n',encoding='utf8')
 print(len(rows),collections.Counter(''.join(l.split()[1] for l in rows)))
