from pathlib import Path
def get(n):return Path(n).read_text(encoding='utf-8-sig')
def old(n):return get('../src27/'+n)
def put(n,s):Path(n).write_text(s,encoding='utf8')
def cut(s,a,b,t):return s[:s.index(a)]+t+'\n'+s[s.index(b,s.index(a)):]
for n in ['build.cjs','ui.html','package_split.ps1']:
 s=old(n).replace('1.27','1.28').replace('src27','src28').replace('build27','build28').replace('build127_','build128_').replace('versionCode="28"','versionCode="29"')
 if n=='build.cjs':
  s=s.split('// Package the two self-contained')[0]+"\nconsole.log('1.28 standalone games built')\n"
  s=s.replace("const read=f=>","const read=f=>").replace("read(src+'/main.js')","read(src+'/main.js').replace('//NATURE',()=>read(src+'/nature.js'))").replace("engine=read(src+'/engine.js');","engine=read(src+'/engine.js').replace('//NATURE',()=>read(src+'/nature.js'));")
 put(n,s)
for n in ['main.js','engine.js']:
 s=old(n)
 s=cut(s,'function canopyMap','// World-space detail','//NATURE')
 s=s.replace('o.castShadow=true;o.receiveShadow=true','o.castShadow=!o.userData.understory;o.receiveShadow=true')
 s=s.replace('qp=vec2(qWorld.x+qWorld.z,qWorld.y*.074)*4.;','qp=vec2(qWorld.x+.82*qWorld.z+.013*sin(5.*qWorld.y),qWorld.y*.092)*6.;')
 s=s.replace("sun.shadow.normalBias=.058","sun.shadow.normalBias=.032")
 put(n,s)
s=get('main.js')
s=s.replace('function reflection(){','function reflection(){\n breezeClock.value=t;')
s=s.replace('desert?groundMat:surface(groundMat)','desert?groundMat:soilDetail(groundMat)')
s=s.replace('const high=24+4.5*cos(angle*7+.35)+3*sin(angle*15)+1.5*cos(angle*32)+.7*sin(angle*63)','const high=21.8+3.6*cos(angle*7+.35)+1.9*sin(angle*15)+.67*cos(angle*32)+.31*sin(angle*63)')
s=s.replace('smooth(30,48,d)*(.31*cos(.9*x)+.38*sin(z*.94))','smooth(30,48,d)*(.24*cos(.68*x)+.23*sin(z*.66)+1.32*sin(.23*x+.19*z))')
s=s.replace('0x536982:0x52705e','0x69839b:0x526655')
s=s.replace('if(k===6)return 1.47','if(k===6)return 1.47+smooth(28,65,d)*(6+3*sin(a*5)+1.5*cos(a*13))')
s=s.replace('let a=-PI/2+j*.19,[x,z]=bank(a,6.9)','let a=-PI/2+j*.19,[x,z]=bank(a,6.9)')
start=s.index('  for(let j=-10;j<=10;j++){',s.index('geos.sail=shape'))
stop=s.index('  for(let j=-4;j<=4;j++){',start)
s=s[:start]+get('autumn.js')+'  for(let j=0;j<126;j++)rand()\n'+s[stop:]
s=s.replace('h=R(6,14)','h=R(5,11)').replace('r,r*1.16,r,hue','r,r*(.82+.29*cos(j)),r,hue')
s=s.replace('if(special)regionalShore()',"""if(special)regionalShore()
if(k!==6){
 groundCover(valley,reduced?500:960,r=>{
  let a=r()*PI*2,dist=rimAt(a)*(1.17+.32*r()),x=dist*cos(a),z=dist*sin(a)
  if(z>0&&abs(x)<3||k===0&&z>0||k===4&&x>0||desert&&sin(a*8)<.78)return
  return [x,desert?hill(x,z):floor(x,z),z,(.11+.37*r())*(desert?.65:1),desert]
 },k===0?'秋':desert?'冬':'夏',k)
}""")
s=s.replace('  m.castShadow=m.receiveShadow=true;referenceCoast.add(m)','  m.castShadow=m.receiveShadow=true;referenceCoast.add(m)')
s=s.replace('o=>{o.dispose();o.geometry.dispose();o.material.dispose()}','o=>{o.dispose?.();o.geometry.dispose();o.material.dispose()}')
s=s.replace(' for(let [key,arr] of Object.entries(batches)){',""" if(!pond){
  const rnd2=artRandom(199+k)
  for(let j=0;j<165;j++){
   let a=j*2.401,d=31+rnd2()*24,y=2+2.6*sin(a*5+.9*k)+1.42*cos(a*9)
   if(sin(a*4+k)>.55)continue
   rock(cos(a)*d,-1.6,sin(a)*d,4.4+rnd2()*6,2.8+max(0,y),6.8,0x456055,a,.12,.94)
  }
  groundCover(referenceCoast,350,r=>{
   let a=r()*PI*2,d=rimAt(a)*(1.04+r()*.15),x=d*cos(a),z=d*sin(a)
   if((z>0&&abs(x)<2.8)||sin(a*8)<.37)return
   return [x,floor(x,z),z,.14+r()*.36,true]
  },'夏',k)
 }
 for(let [key,arr] of Object.entries(batches)){""")
put('main.js',s)
s=get('engine.js')
s=s.replace('function update(dt){','function update(dt){\n breezeClock.value+=dt*(.56+min(1.7,Number(wind)*.14||.4));canopySun.value.copy(sun.position).normalize()')
s=s.replace('mesh(world,geo,surface(new T.MeshLambertMaterial({map:soil','mesh(world,geo,soilDetail(new T.MeshLambertMaterial({map:soil')
s=s.replace('let shade=[],idx=[]',get('creek.js')+'\nlet shade=[],idx=[]')
s=s.replace('v*(20+7*sin(a*9+k)+5*cos(a*18)+range(-1,1)+k*18)','v*(19+5*sin(a*7+k)+2.1*cos(a*16)+.72*sin(a*39)+range(-.36,.36)+k*18)')
s=s.replace('let x=(.5-u)*540','let x=(.5-u)*540').replace('.057*sin(x*.55+v*4)+range(-.034,.034)', '.036*sin(x*.34+v*4)+range(-.012,.012)')
s=s.replace('a=x*.039+offset,b=sin(a)+.51*cos(a*2.67)+.22*sin(a*6)+.07*cos(a*22)','a=x*.031+offset,b=sin(a)+.44*cos(a*2.67)+.16*sin(a*5)+.05*cos(a*11)').replace('+.03*cos(44*v+a*16)','+.012*cos(26*v+a*9)')
s=s.replace('range(.63,1.23)','range(.83,1.09)')
s=s.replace(' for(let [id,arr] of Object.entries(batch)){let inst=',""" if(!iceMode&&![17,18,19,20].includes(site)){
  const coastal=marine||site===24,focus=site===13?-28:0
  groundCover(world,reduced?1080:2060,(r,i)=>{
   const side=site>=13&&i%3===2?-1:1,x=focus+(r()-.5)*(i%4===0?144:52)
   let d=.33+r()**1.66*5.8,z=(side>0?shore(x):far(x))+side*d
   if((abs(x-focus)<1.52&&side>0&&d<1.9)||cos(x*.78+z*.69)+sin(x*.37)<-.94||dock(x,z))return
   let y=site===13?bankY(x,d):site>=14?nativeBank(x,d):ground(x,z)
   return [x,y,z,(.09+.49*r())*(coastal?.62:1),coastal]
  },coastal?'夏':season,site+96)
 }
 for(let [id,arr] of Object.entries(batch)){let inst=""")
s=s.replace('put(\'trunk\',x,y+h*.33,z,h*.022,h*.7,h*.022,autumn?',"""if(!pine&&Math.abs(x)<68)for(let i=0;i<3;i++){
   let a=i*2.4+x
   put('trunk',x+.072*h*cos(a),y+h*.47,z-.072*h*sin(a),.011*h,.39*h,.011*h,0x514331,a,-.41)
  }
  put('trunk',x,y+h*.33,z,h*.022,h*.7,h*.022,autumn?""")
s=s.replace("r,pine?h*.54:r*1.42,r,c.clone()","r,pine?h*.54:r*(1.06+.36*sin(x+j)),r,c.clone()")
put('engine.js',s)
