from pathlib import Path
for f in ['build.cjs','package_split.ps1','ui.html','test.cjs']:
 p=Path(f);s=p.read_text('utf-8-sig').replace('1.29','1.31').replace('src29','src31').replace('build29','build31').replace('build129','build131').replace('versionCode="30"','versionCode="32"')
 s=s.replace('[29]','[31]').replace('version===29','version===31') if f=='test.cjs' else s
 if f=='build.cjs':s=s.replace("()=>read(src+'/nature.js')","()=>read(src+'/nature.js')+'\\n'+read(src+'/stone.js').replace('MINERAL_DATA',read(src+'/mineral.dat'))")
 p.write_text(s,encoding='utf-8-sig' if f.endswith('ps1') else 'utf8')
p=Path('main.js');s=p.read_text()
s=s.replace("rock(x+s*2.1","add('shrub',x+s*2.1").replace("key==='rock'?new T.IcosahedronGeometry(1,2)","key==='shrub'?new T.IcosahedronGeometry(1,2)")
i=s.index("  if(key==='rock'){");j=s.index('  arr.forEach',i)
s=s[:i]+"""  const style=pond||k===3?'river':k===6?'slab':k===5?'basalt':'granite'
  if(key==='rock')geo=lithicShape(style,3)
  let m=new T.InstancedMesh(geo,key==='rock'||key==='basalt'&&k===5?lithic(style):surface(new T.MeshLambertMaterial()),arr.length)
"""+s[j:]
s=s.replace("place('leaf',x,floor(x,z)-.032","place('shingle',x,floor(x,z)-.032").replace('geos={canopy:',"geos={shingle:lithicShape('river',1),canopy:").replace("geos[k],k==='canopy'","geos[k],k==='shingle'?lithic('river'):k==='canopy'")
s=s.replace('coast,mat(0xffffff,{map:tex}),1050',"coast,lithic('granite'),1050").replace('new T.Color().setScalar(R(.39,1.1))','new T.Color(0x847a6c).multiplyScalar(R(.39,1.1))').replace('breezeClock.value=t;', 'tideRock.value=depth;breezeClock.value=t;')
p.write_text(s)
p=Path('engine.js');s=p.read_text()
s=s.replace("if(id==='leaf'&&y>0", """if(id==='stone'&&![0x415e3b,0x607342,0x415d46,0x667f50,0x51743f,0xfdf7e9,0x267be6,0xe4edee,0x488139].includes(color)){
  id=w<.55?'cobble':(site===24||h<w*.25)?'slabRock':'boulder'
 }
 if(id==='leaf'&&y>0""")
s=s.replace("for(let [id,arr] of Object.entries(batch)){let inst=new T.InstancedMesh(geo[id],id==='canopy'","""const styles={cobble:'river',slabRock:'slab',boulder:marine?'granite':site===16?'river':'granite'}
 for(let [id,arr] of Object.entries(batch)){
 if(styles[id])geo[id]=lithicShape(styles[id],id==='cobble'?1:3)
 let inst=new T.InstancedMesh(geo[id],styles[id]?lithic(styles[id]):id==='canopy'""")
s=s.replace('function patch(nx,nz,fn){','function patch(nx,nz,fn,crag=false){').replace('mesh(world,geo,soilDetail','mesh(world,geo,crag?lithic("slab",true):soilDetail').replace('stratum*range(.73,1.16))]})','stratum*range(.73,1.16))]},true)')
s=s.replace('new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),450',"lithicShape('river',1),lithic('river'),450")
s=s.replace("put('box',x,1,z+j*2,.94,4,.88,rockColor","put('boulder',x,1,z+j*2,.58,2.22,.55,rockColor")
p.write_text(s)
