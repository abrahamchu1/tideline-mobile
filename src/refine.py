from pathlib import Path
def get(n):return Path(n).read_text(encoding='utf-8-sig')
def put(n,s):Path(n).write_text(s,encoding='utf8')
p=get('main.js').replace('[i%4],a,j)','[i%4],.12*sin(a*6),a+j)').replace('d=R(23,66),x=d*cos(a),z=d*sin(a),y=hill(x,z)-.65','d=R(23,66),x=d*cos(a),z=d*sin(a),y=hill(x,z)-.89')
p=p.replace('1.5+h*.43','1.5+h*(.27+.14*rng())').replace('branch(fork,end,.08)','''let joint=fork.clone().lerp(end,.48).add(V(.21*sin(t),.21*cos(j+t),-.15*cos(t)))
    branch(fork,joint,.078);branch(joint,end,.056)''').replace('branch(end,top,.041)','''branch(end,top,.041)
    let lateral=end.clone().add(V(cos(t-.58)*.68,.33,sin(t-.58)*.68))
    branch(end,lateral,.028)
    let sheet=r*.68
    dummy.position.copy(lateral);dummy.scale.set(sheet,sheet*.82,sheet);dummy.rotation.set(.12,t,0);dummy.updateMatrix()
    ;(batch.canopy??=[]).push([dummy.matrix.clone(),new T.Color(tone).multiplyScalar(.76)])''')
p=p.replace('for(let j=-4;j<=4;j++){\n   let x=j*7,h=R(5,11)','''for(let i=0;i<90;i++){
   let x=rng()*45-22.5,z=-21-rng()*5,h=1.9+4*rng()
   dummy.position.set(x,1.56+h*.41,z);dummy.scale.set(h*.49,h*.68,h*.47);dummy.rotation.set(0,i,0);dummy.updateMatrix()
   ;(batch.canopy??=[]).push([dummy.matrix.clone(),new T.Color(i%3?0x526036:0x87642d)])
  }
  for(let j=-4;j<=4;j++){
   let x=j*7,h=R(5,11)''')
p=p.replace('  for(let j=0;j<165;j++){','  for(let j=0;j<88;j++){').replace('d=31+rnd2()*24','d=42+rnd2()*24')
p=p.replace("key==='rock'?new T.IcosahedronGeometry(1,2)","key==='rock'?new T.IcosahedronGeometry(1,2)")
p=p.replace("let m=new T.InstancedMesh(geo,surface(new T.MeshLambertMaterial()),arr.length)","let m=new T.InstancedMesh(geo,key==='rock'?soilDetail(new T.MeshLambertMaterial()):surface(new T.MeshLambertMaterial()),arr.length)")
put('main.js',p)
s=get('engine.js')
s=s[:s.index(' // River bends close')]+get('bends.js')+get('scrub.js')+s[s.index(' if(k===0||k===2||k===7){'):]
s=s.replace("autumn?[0xb75719","autumn&&!pine?[0xb75719").replace('let c=C(autumn&&!pine?','let c=C(autumn?').replace('  for(let j=0;j<(pine?3:5);j++){','  if(pine&&autumn)c.setHex(0x36553c)\n  for(let j=0;j<(pine?3:5);j++){')
s=s.replace(' pole(a,b,r,c);pole(b,V(b.x+.22,y+h,b.z),r*.63,c)',''' pole(a,b,r,c);pole(b,V(b.x+.22,y+h,b.z),r*.63,c)
 if(d<8){
  for(let root=0;root<5;root++){
   let q=root*2.4+x,l=r*(1.9+1.7*abs(cos(q))),u=x+l*cos(q),v=z+l*sin(q)
   pole(V(x,y+.65,z),V(u,bankY(u,d+side*l*sin(q))-.037,v),r*.52,c)
  }
 }''')
s=s.replace('if(n>0)for(let k=0;k<2;k++)spray','if(n>0)for(let k=0;k<2;k++)spray')
s=s.replace("let x=range(-139,139),d=i<67?", "let x=range(-139,139),d=i<67?")
s=s.replace('if(!iceMode&&![17,18,19,20].includes(site))','if(!iceMode&&![17,18,19,20].includes(site))')
s=s.replace("if(side>0&&d<7)shadows.push","if(side>0&&d<7)shadows.push")
s=s.replace("if(q%2===0)put('leaf',b.x,b.y-.13,b.z,h*.42,h*.35,h*.43","if(q%2===0&&(season!=='冬'||q===0||q===4))put('leaf',b.x,b.y-.13,b.z,h*.42,h*.35,h*.43")
s=s.replace('let shade=[],idx=[]','let shade=[],idx=[]')
s=s.replace("for(let j=0;j<10;j++){\n let t=range(.29,.94)","for(let j=0;j<10;j++){\n let t=range(.29,.94)")
s=s.replace("for(let i=0;i<336;i++)rand()", "for(let i=0;i<336;i++)rand()")
s=s.replace("put('trunk',x,y+h*.31,z,h*.024,h*.64,h*.024,0x544033)","""put('trunk',x,y+h*.31,z,h*.024,h*.64,h*.024,0x544033)
 if(!far&&!pine)for(let i=0;i<4;i++){
  let a=i*2.399+x
  put('trunk',x+cos(a)*h*.083,y+h*.47,z-sin(a)*h*.083,h*.009,h*.38,h*.009,0x564632,a,-.47)
 }""")
put('engine.js',s)
p=get('nature.js').replace("  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>').replace","  s.fragmentShader=s.fragmentShader.replace")
put('nature.js',p)
