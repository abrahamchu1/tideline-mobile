from pathlib import Path
def get(n):return Path(n).read_text(encoding='utf-8-sig')
def old(n):return get('../src24/'+n)
def put(n,s):Path(n).write_text(s,encoding='utf8')
for n in ['build.cjs','package.ps1','ui.html','capture.cjs']:
 s=old(n).replace('1.24','1.25').replace('src24','src25').replace('build24','build25').replace('versionCode="25"','versionCode="26"')
 if n=='capture.cjs':
  s=s[:s.index(' for(let i of [0,6]')]+""" for(let [n,a] of [['left',-1.57],['right',1.57],['front',0],['corner',2.05]])await save('../build25/'+n+'.jpg',0,a,-.035,false)
 await save('covers/0.jpg',0,0,-.109)
"""+s[s.index('}finally'):]
 put(n,s)
s=old('main.js').replace(' if(flat)return',get('hills.js')+' if(flat)return')
s=s.replace('for(let j=-4;j<=4;j++)place(\'round\',j*15,0,-60,21,11+4*cos(j*1.7),14,0x607b91)','\n'+get('groves.js'))
s=s.replace('0xdeb787):0x456443','0xdeb787):0x456443').replace('0xe0b688):0x456443','0xe0b688):k===0&&hypot(x,z)>36?(hypot(x,z)>51?0x536982:0x52705e):0x456443')
s=s.replace('k===6||k===0&&z>0?0x797468','k===6||k===0&&z>0&&u<1.39?0x797468')
put('main.js',s)
put('play.js',old('play.js').replace('scene.fog.density=pond?.019:.025','scene.fog.density=placeID===0?.014:pond?.019:.025'))
s=old('engine.js').replace(' if(urban){\n for(let i=0;i<98;i++){',' if(urban){\n'+get('quay.js')+' for(let i=0;i<98;i++){')
s=s.replace('continue;for(let u=-2;u<=2;u++)block(x+u*w*.184,h/2','continue;let base=k===6?4:0;for(let u=-2;u<=2;u++)block(x+u*w*.184,base+h/2').replace('block(x,h*.5,z,w,h,8,C(0x92aec1)','block(x,base+h*.5,z,w,h,8,C(0x92aec1)').replace('block(x,j,z+4.05,w*.94','block(x,base+j,z+4.05,w*.94')
s=s[:s.index('    city(u,.54,d,w')]+get('westbank.js')+'\n'+s[s.index('    let h=(s<0?14:11)'):]
s=s.replace('  function tower(u,d,w,h,c){','  function highrise(u,y,d,w,h,b,c){city(u,y+4,d,w,h,b,c)}\n  function tower(u,d,w,h,c){')
a=s.index('  function tower(u,d,w,h,c){');b=s.index('  const glass=[',a)
s=s[:a]+s[a:b].replace('city(','highrise(')+s[b:]
a=s.index('  const profile=[[0,8]');b=s.index('  for(let j=0;j<3;j++){\n   let x=32',a)
s=s[:a]+s[a:b].replace('city(','highrise(').replace('ca*u-sa*d,0,-sa','ca*u-sa*d,4,-sa')+s[b:]
s=s.replace('city(u,1.19,d+1','city(u,1.19,d+1')
put('engine.js',s)
