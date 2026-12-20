from pathlib import Path
p=Path('stone.js')
s=p.read_text().replace('float mineral=clamp(.42+.74*stone.r+.63*fine.r','float mineral=clamp(.21+1.04*stone.r+.85*fine.r').replace('float heightR=', '''float quartz=smoothstep(.61,.87,fine.r)*smoothstep(.31,.68,stone.r);
    diffuseColor.rgb+=vec3(.153,.14,.124)*quartz*(1.-wet*.56)*(1.-rockStyle.z*.83);
    float heightR=''').replace('stone.a*.046+fine.a*.009','stone.a*.065+fine.a*.014')
s+="""
// Vary strike, taper and lean per block with the same transform in the depth pass.
function rockTransform(m,i){
 const a=sin(i*47.13+3.2),b=cos(i*13.39)
 return m.multiply(new T.Matrix4().set(1+.062*a,.081*b,.064*a,0, .027*b,1+.054*b,.031*a,0, .099*b,.072*a,1-.067*b,0, 0,0,0,1))
}
function basaltPillar(){
 const g=new T.CylinderGeometry(1,1,1,6,5),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=sin(4.1*x+2.1*z)
  const r=(y>.49?.79:y>.29?.995:.98)+.063*q+.049*cos(18*y+3*z)
  p.setXYZ(i,x*r+.067*y,y+.09*q+.022*sin(13*x+5*y),z*r)
 }
 g.computeVertexNormals()
 return g
}
"""
p.write_text(s)
p=Path('main.js');s=p.read_text().replace("if(key==='basalt'){","if(key==='basalt'&&k===5)geo=basaltPillar();else if(key==='basalt'){").replace('m.setMatrixAt(i,a);m.setColorAt(i,c)',"m.setMatrixAt(i,key==='rock'||key==='basalt'&&k===5?rockTransform(a,i):a);m.setColorAt(i,c)")
p.write_text(s)
p=Path('engine.js');s=p.read_text().replace('inst.setMatrixAt(i,m);inst.setColorAt(i,c)});world.add(inst)', 'inst.setMatrixAt(i,styles[id]?rockTransform(m,i):m);inst.setColorAt(i,c)});world.add(inst)')
p.write_text(s)
PY=Path('capture.js').read_text().replace('window.renderSite','window.closeRock').replace('frames=0;reflection()',"""if(pond){
  depth=.245;pool.position.y=depth
  const {x,z}=refuges[0];cam.position.set(x+.22,1.32,z+1.35);cam.lookAt(x,.31,z)
 }else{cam.position.set(3.8,2.48,2.52);cam.lookAt(6.9,1.57,-.7)}
 frames=0;reflection()""")
Path('close.js').write_text(PY)
for v in (29,31):
 s=Path(f'../src{v}/build.cjs').read_text().replace("read(src+'/capture.js')","read(src+'/capture.js')+'\\n'+read('close.js')").replace(f'build{v}/scene.html',f'build31/qa{v}.html')
 Path(f'qa{v}.cjs').write_text(s)
s=Path('test.cjs').read_text()
s=s[:s.index(" await p.goto")]+""" for(let ver of [29,31]){
  await p.goto(root+'build31/qa'+ver+'.html');await p.waitForFunction(()=>window.closeRock)
  for(let i of [0,8,10,12,13]){
   let pic=await p.evaluate(i=>closeRock(i),i)
   fs.writeFileSync(dir+'detail'+i+'-'+ver+'.jpg',Buffer.from(pic.split(',')[1],'base64'))
  }
 }
"""+s[s.index(" console.log('errors'"):]
Path('detail.cjs').write_text(s)
