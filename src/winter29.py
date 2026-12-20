from pathlib import Path
p=Path('engine.js');s=p.read_text().replace('let twigs=[],shadows=[]','let twigs=[],rootZones=[],detail=artRandom(3548)').replace('if(side>0&&d<7)shadows.push([x,z,side,r])','''if(d<8){
 rootZones.push([x,z,1.1+r*3.5])
 for(let j=0;j<4;j++){
  let t=.21+.58*detail(),q=j*2.4+x,l=.53+detail()*1.35
  let o=a.clone().lerp(b,t),elbow=o.clone().add(V(l*.46*cos(q),l*.43,l*.46*sin(q)))
  let tip=elbow.clone().add(V(l*.47*cos(q+.31),l*.58,l*.47*sin(q+.31)))
  pole(o,elbow,r*.21,c);pole(elbow,tip,r*.108,c)
  for(let n=0;n<7;n++){
   let start=elbow.clone().lerp(tip,n/7),v=q+n*2.39,end=start.clone().add(V(.36*cos(v),.17+.55*detail(),.36*sin(v)))
   twigs.push(...start.toArray(),...end.toArray())
  }
 }
}''')
i=s.index('let shade=[],idx=[]',s.index('groundShade(world,rootPatches'))
j=s.index('let lines=new T.BufferGeometry()',i)
s=s[:i]+"""groundShade(world,rootZones,bankLevel)
let lp=[],lc=[],li=[]
for(let [x,z,r] of rootZones){
 if(abs(x)>76)continue
 for(let k=0;k<98;k++){
  let theta=detail()*TAU,dist=r*(.14+1.46*detail()**1.56),u=x+dist*cos(theta),v=z+dist*sin(theta)
  let len=.039+.086*detail(),q=detail()*TAU,col=C([0x845129,0xa5783b,0x925e24,0x67422a,0xc19654][k%5]),n=lp.length/3
  for(let [a,b,w] of [[-1,0,.83],[0,-.5,1],[0,0,.69],[.14,.49,.74],[1,0,1.11]]){
   let X=u+len*(a*cos(q)-b*sin(q)),Z=v+len*(a*sin(q)+b*cos(q))
   lp.push(X,bankLevel(X,Z)+.022+len*(b*b+.16*a*a),Z)
   lc.push(col.r*w,col.g*w,col.b*w)
  }
  li.push(n,n+1,n+2,n,n+2,n+3,n+1,n+4,n+2,n+2,n+4,n+3)
 }
}
let litter=new T.BufferGeometry()
litter.setAttribute('position',new T.Float32BufferAttribute(lp,3));litter.setAttribute('color',new T.Float32BufferAttribute(lc,3));litter.setIndex(li);litter.computeVertexNormals()
mesh(world,litter,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})).userData.understory=true
"""+s[j:]
p.write_text(s)
