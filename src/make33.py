from pathlib import Path
import json,re
def read(n):return Path('../src31/'+n).read_text('utf-8-sig')
def write(n,s):Path(n).write_text(s,encoding='utf-8-sig' if n.endswith('.ps1') else 'utf8')
def js(a):return json.dumps(a,ensure_ascii=False,separators=(',',':'))
p=read('play.js')
db=json.loads(re.sub(r'([\u4e00-\u9fff]+):',r'"\1":',p.split('const FISH_DB=')[1].split(';')[0]))
src={};raw={};fish={};sites={i:[] for i in [*range(7),*range(8,15)]}
for f in ['freshwater','sea']:
 for l in Path(f+'.txt').read_text('utf-8-sig').splitlines():
  name,where,upper,k,*v=l.split()
  id=len(src)
  if v:
   d,pk,g,span,h,tail,b,s,fin,pattern=v
   src[id]=[name,k,*map(int,[d,pk,g,span[:2],span[2:],h,tail]),'#'+b,'#'+s,'#'+fin,pattern]
  else:src[id]=[name,int(k)]
  assert (f=='freshwater')==where[0].isdigit()
  for letter in where:
   i='01234567abcdefg'.index(letter)
   sites[i].append(name)
  hi=float(upper)
  rarity= ('稀有' if hi>=3 or name in ['中华花鳅','光唇鱼','弹涂鱼'] else '少见' if hi>=.5 or len(where)==1 else '普通')
  if name in ['兰州鲇','鳡鱼','胭脂鱼','蓝鳍鲹','老鼠斑','大黄鱼']:rarity='珍稀'
  if name in db:
   _,rate,rarity,lo,_=db[name]
   lo=min(round(hi*.38,2),lo)
  else:
   lo=max(.01,round(hi*.21,2))
   rate=round((47 if f=='freshwater' else 61)*min(4,1/max(.05,hi)**.32))
  if name not in db:
   if f=='sea':rate=round(rate*(2.4 if 'g' in where else 1.65))
   if name in ['中华花鳅','光唇鱼','黄鳝','沙塘鳢','华鳈','中华沙鳅']:rate=round(rate*1.8)
  fish[name]=[id,rate,rarity,lo,hi]
assert len(src)==len(fish)==106
assert len({l[1] for l in src.values() if len(l)==2})==sum(len(l)==2 for l in src.values())
for i,ns in sites.items():
 assert len(ns)==len(set(ns)) and ns[:2]==[n for n in ns if sum(n in group for group in sites.values())==1]
 print(i,ns[:2],len(ns))
write('species.json',js(src));write('sites.json',js(sites))
p=p[:p.index('const FISH_DB=')]+'const FISH_DB='+js(fish)+';\nconst SITE_NAMES='+js(sites)+';\n'+p[p.index('const PACKAGE_FEE='):]
descs=['步道沿着弧形浅湾展开。静水区的水草给小鱼提供了藏身处。','飞檐水榭倒映在塘心。草食鱼常在缓流接入池塘的地方觅食。','石岸下水深变化大，暖水库湾连着山间支流。','芦苇围着葫芦形深塘。水草边和开阔水面各有伏击猎物的鱼。','石塔与吊脚楼隔水相望，山溪穿过卵石浅滩。摸到胭脂鱼须放生。','沙丘间的月牙形水塘与北方大河相通，岸边浅滩向泥沙深槽延伸。','山溪沿石渠流入古村，白墙黛瓦映在水面。石缝和沙底适合小型底栖鱼藏身。','','草坡下的浅色花岗岩围出潮池，潮沟通向近岸沙底。','咸淡水在棚屋下交汇，木桩和红树林根系间有大片泥滩。','北方近海的灰白卵石滩。水温偏低，礁隙是近岸鱼的藏身处。','松林下的岩池连着浅海沙滩，退潮后留意贴着沙底的鱼。','暖海中的玄武岩柱围住珊瑚沙岸，礁盘藏着斑点各异的石斑鱼。','倾斜的岩层延伸到浅湾。涨潮时，沙底和礁区的鱼会沿潮沟进入。','暖流经过山湾外的岛礁。清澈的岩池与珊瑚礁相通。']
p=p[:p.index('const SITE_INTRO=')]+'const SITE_INTRO='+js(descs)+'\n'+p[p.index('if(!siteUnlocked(placeID))'):]
p=p.replace('共 106 种鱼',"共 '+Object.keys(FISH_DB).length+' 种鱼").replace('let uid=[placeID,save.day,k,spawnSequence++]',"let uid=['fish33',placeID,save.day,types[k][1],spawnSequence++]")
p=p.replace('pvCam.aspect=canvas.width/canvas.height','pvCam.aspect=r.domElement.width/r.domElement.height').replace('m.position.set(-.5,(id>=200?.04:0),0);if(id>=200)m.rotation.x=.67','').replace('m.scale.setScalar(min(1.06,.46/(m.userData.ratio||.45)))','''const aspect=canvas.width/canvas.height,viewW=2*1.5*Math.tan(14*PI/180)*min(aspect,pvCam.aspect)
 m.scale.setScalar(min(viewW*.86,viewW/aspect*.79/(m.userData.ratio||.45)))
 m.position.x=-m.scale.x*.5''').replace("canvas.getContext('2d').drawImage(r.domElement,0,0,r.domElement.width,r.domElement.height,0,0,canvas.width,canvas.height)","""const rw=r.domElement.width,rh=r.domElement.height,sw=min(rw,rh*aspect),sh=sw/aspect
 canvas.getContext('2d').drawImage(r.domElement,(rw-sw)/2,(rh-sh)/2,sw,sh,0,0,canvas.width,canvas.height)""")
write('play.js',p)
s=read('body.js')
s=s[:s.index('const FISH_VAR')]+Path('plate.js').read_text('utf-8-sig').replace('SPECIES_DATA',js(src))+"""
function anatomy(id){
 if(!SPECIES[id])throw Error('Unknown fish '+id)
 const [name,key]=SPECIES[id],native=typeof key==='number'
 let sample,w,h
 if(native){
 const base=key
"""+s[s.index(' const slot='):s.index(' const a=ctx.getImageData')].replace('let w=','w=').replace('const sample=','sample=')+"""
 }else{sample=plate(id);w=sample.width;h=sample.height}
 const a=sample.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data
"""+s[s.index(' let w2='):s.index(' const widthRatio=')]+""" if(len<24||!big)throw Error('Missing silhouette '+name)
 const widthRatio=native?(key===9?.19:[3,166,102,104].includes(key)?.73:[5,18,19,15,20,23,36,39,163].includes(key)?.4:.55):({cat:.85,eel:.94,flat:1.08,goby:.81,carp:.51,disc:.31,dart:.65,jack:.42,loach:.79,mudskip:.76,snake:.81}[key]||.57)
"""+s[s.index(' return {image:sample'):s.index('function paintFishPixels')]+s[s.index('const shellPhoto='):s.index('function refineFishModel')]
s=s.replace(' refineFishModel(group,id);',""" group.userData.species=id;group.userData.fishName=SPECIES[id][0]
 const [fishName,form,bodyDepth]=SPECIES[id]
 if(['cat','eeltail','loach','gudgeon'].includes(form)){
  const isCat=form==='cat'||form==='eeltail',silurus=['兰州鲇','鲶鱼'].includes(fishName)
  const pairCount=isCat?(silurus?2:4):form==='gudgeon'?1:fishName==='泥鳅'?5:3
  const whisker=mat(isCat?0x785941:0x846e46,{roughness:.42,side:T.DoubleSide})
  const y=(cy-mid[x0+Math.round(len*.018)])/len
  for(let side of [-1,1])for(let j=0;j<pairCount;j++){
   let l=(isCat?[silurus?.29:.39,.145,.105,.079]:[.072,.054,.049,.039,.032])[j],dy=(j===0?.062:.10-j*.008)*(isCat?1:.45)
   let dx=.015+j*.003,z=.011*side
   tube3(group,[[dx,y-.004,z],[dx+l*.19,y-dy*.36,z*3],[dx+l*.57,y-dy,z*(isCat?9:4)],[dx+l,y-dy*(j===0?.73:1.27),z*(isCat?12:5)]],isCat?.0027:.0019,whisker)
  }
 }
 if(SPECIES[id][0]==='鲤鱼'){
  for(const side of [-1,1])for(let j=0;j<2;j++)tube3(group,[[.032,-.014,side*.018],[.051,-.033,side*.041],[.068+.019*j,-.045-.021*j,side*.057]],.0023,mat(0x95754e))
 }""")
write('body.js',s.replace('FISH_ATLAS_IDS.indexOf(id)','FISH_ATLAS_IDS.indexOf(base)'))
write('ui.html',read('ui.html').replace('1.32<span','1.33<span'))
s=read('build32.cjs').split("fs.writeFileSync(root+'/摸鱼-1.32.html',grab);")[0].replace('src31','src33').replace('build31','build33')
s=s.replace('const capture=',"const qa=process.argv.includes('--qa');if(qa)source+='\\n'+read(src+'/qa132.js')+'\\n'+read(src+'/audit.js');\nconst capture=")
write('build33.cjs',s+"fs.writeFileSync(root+(qa?'/build33/test.html':'/摸鱼-1.33.html'),grab);\n")
write('package33.ps1','\n'.join(l for l in read('package_split.ps1').splitlines() if 'build131_lure' not in l).replace('},'+chr(10)+')','}'+chr(10)+')').replace('1.32','1.33').replace('132_grab','133_grab').replace('src31','src33').replace("code='33'","code='34'"))


