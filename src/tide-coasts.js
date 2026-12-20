let referenceCoast=new T.Group();scene.add(referenceCoast);
const coastProfiles=[
 ['浙江 · 东极岛','花岗岩潮池','浅色花岗岩 · 草坡海岬',0x9a9488,0x52775d,0x206a82],
 ['大奥岛 · 棚屋水湾','棚屋潮湾','木桩棚屋 · 红树林水道',0x746349,0x708450,0x356e7b],
 ['辽宁 · 长山群岛','卵石潮池','灰白卵石 · 岛链远景',0x777e80,0x6c7c56,0x396575],
 ['山东 · 田横岛','潮间岩池','松林红瓦 · 宽阔海湾',0x8c7256,0x7c854d,0x377a85],
 ['广西 · 涠洲岛','火山岩潮池','深色玄武岩 · 珊瑚沙岸',0x3f4543,0x578059,0x247f86],
 ['福建 · 漳州海岸','层岩潮池','倾斜层岩 · 金色沙线',0x897664,0x647c50,0x2b7783],
 ['福建 · 大屿山','山湾潮池','草坡山湾 · 远海岛影',0x8b8c80,0x60856a,0x276f7e]
];
let refuges=[]
function rebuildReferenceCoast(){
 referenceCoast.children.forEach(o=>{o.dispose();o.geometry.dispose();o.material.dispose()});referenceCoast.clear()
 refuges=[]
 U.pondColor.value.set(waters[placeID][4])
 let k=placeID-7,profile=coastProfiles[k-1],seedR=941+placeID*327
 const rnd=()=>((seedR=Math.imul(seedR,1664525)+1013904223>>>0)/4294967296)
 let batches={},obj=new T.Object3D()
 function add(key,x,y,z,w,h,d,c,rot=0,tilt=0,light=1){
  obj.position.set(x,y,z);obj.rotation.set(0,rot,tilt);obj.scale.set(w,h,d);obj.updateMatrix()
  ;(batches[key]??=[]).push([obj.matrix.clone(),new T.Color(c).multiplyScalar(light)])
 }
 const box=(...a)=>add('box',...a),rock=(...a)=>add('rock',...a)
 const col=pond?[0x877761,0x817464,0x777975,0x756452,0x656859,0xb68658,0x827e70][placeID]:profile?.[3]||0x716960
 if(pond){
  for(let i=0;i<6;i++){
   let a=i*PI/3-.99+placeID*.08,d=rimAt(a)*(.39+.26*rnd()),x=d*cos(a),z=d*sin(a)
   if(z>0&&abs(x)<1.75)x=x<0?-1.85:1.85
   refuges.push({x,z})
   for(let j=0;j<36;j++){
    let a=j*2.4,r=j===0?.43+.19*rnd():j<5?.24+rnd()*.19:.035+rnd()*.11,q=j===0?0:.33+rnd()*(j<5?.32:.69),u=x+q*cos(a),v=z+q*sin(a),y=floor(u,v)
    rock(u,y+.11*r,v,r,r*.79,r*.81,col,a,.18*sin(j),.67+rnd()*.57)
    if(j<5)rock(u+.13*r,y+.34*r,v-.12*r,r*.73,r*.59,r*.58,placeID===5?0xbb906a:0x596338,a,.18*sin(j))
    if(j>25&&placeID!==5)add('reed',u,y+.13,v,.026,.23+rnd()*.24,.029,0x768844,a,.46)
   }
  }
 }else{
  sea.children[0].material.color.setHex([0xb9b1a2,0xe0d4c1,0xab9978,0xc9ced0,0xd9bb92,0x96877b,0xe9c598,0xc2b99e][k])
  sea.children.slice(2).forEach(o=>o.visible=false)
  stones.visible=k===0
  for(let j=0;j<15;j++){
   let x=(j-7)*9,z=-39-rnd()*19,h=(k===3?3:k===7?16:7)*(.4+rnd())
   rock(x,-1,z,7+rnd()*9,h,10,profile?.[4]||0x496760,j,.18)
  }
  for(let i=0;i<64;i++){
   let a=i*2.4,u=.91+rnd()*.64,x=6.9*cos(a)*u,z=5.4*sin(a)*u
   if(z>0&&abs(x)<2.55||z<0&&abs(x)<(k===2?5:2.2))continue
   let y=floor(x,z)-.24,s=.46+rnd()*1.16
   if(k===5){
    for(let j=0;j<9;j++)add('basalt',x+(j%3-1)*.57,y,z+(Math.floor(j/3)-1)*.54,.37,s*(1+rnd()),.36,col,0,.09,.67+rnd()*.56)
   }else if(k===6){
    let dip=-.14-.19*rnd(),angle=.14+.47*rnd()
    rock(x,y-.14,z,s*1.32,.7,s*.83,0x67533d,angle,dip)
    for(let j=0;j<5;j++)rock(x+j*.061,y+j*.193,z,s*(1.13+rnd()*.43),.18+rnd()*.077,s*(.61+rnd()*.23),j%2?col:0xa78965,angle,dip,.72+rnd()*.41)
   }else rock(x,y,z,s,k===3||k===2?s*.32:s*.73,s*.81,col,a,.23*sin(a),.7+rnd()*.6)
  }
  for(let i=0;i<640;i++){
   let a=i*2.4,d=.58+rnd()*.46,x=6.9*cos(a)*d,z=5.4*sin(a)*d,s=.042+rnd()*(k===3?.27:.13)
   if(z>0&&abs(x)<1.8)continue
   let y=floor(x,z)
   rock(x,y,z,s,s*.68,s*.83,i%6?col:0xdacbb4,a,.2,.61+rnd()*.84)
   if(i%5===0)rock(x,y+s*.46,z,s*.66,s*.46,s*.56,0x525c31,a)
  }
  if(k===0||k===6)for(let i=0;i<17;i++){
   let a=i*PI/16;rock((k?4:-5)+cos(a)*3.5,.55+sin(a)*3.7,-11,1.1,.83,1.72,col,.1,a-PI/2,.74+rnd()*.49)
  }
  if(k===1||k===7)for(let side of [-1,1]){
   rock(side*19,0,-17,14,k===7?10:5,10,profile[4],.15,side*.28)
   for(let j=0;j<100;j++)add('reed',side*(3+rnd()*4),1.63,-4-rnd()*2,.045,.75+rnd(),.043,0xcbad69,j,.42)
  }
  if(k===1){add('basalt',-9,6,-15,.77,5,.77,0xf7eee0);add('basalt',-9,8.5,-15,1,.73,1,0xbc4232)}
  if(k===2||k===4){
   for(let i=-4;i<=4;i++){
    let x=i*4.3,z=-13-abs(i)*1.8+rnd()*.8,y=k===2?2.15+rnd()*.6:2.6+abs(i)*.73
    if(k===4)rock(x,.4,z,5,y,5,0x52663e)
    box(x,y+1.15,z,4,2.3,3,i%2?0xe4dfcc:0xa5b9b8)
    for(let j=-1;j<=1;j++){box(x+j*1.15,y+1.32,z+1.52,.82,.97,.08,0x284151);box(x+j*1.15,y+1.32,z+1.58,.044,.97,.05,0xeeede2)}
    for(let s of [-1,1]){
     box(x+s*1.09,y+2.59,z,2.38,.17,3.74,k===2?0x637a80:0xb74c2f,0,-s*.31)
     if(k===2)for(let j=-1;j<=1;j++)box(x+s*1.64,y/2-.6,z+j*1.98,.14,y+1.2,.14,0x514332)
     else for(let j=0;j<4;j++)rock(x+s*2.1,y+1+j*.45,z+2,1-j*.16,.78,.94,0x294c37)
    }
    if(k===2){box(x,y,z+1.98,4.4,.19,1.3,0x675845);box(x,y+.72,z+2.53,4.4,.08,.08,0x745e42);for(let j=-4;j<=4;j++)box(x+j*.48,y+.36,z+2.53,.05,.72,.05,0x675845)}
   }
  }
 }
 for(let [key,arr] of Object.entries(batches)){
  let geo=key==='box'?new T.BoxGeometry():key==='rock'?new T.IcosahedronGeometry(1,2):key==='reed'?new T.ConeGeometry(1,1,4):new T.CylinderGeometry(.96,1,1,6)
  if(key==='basalt'){let p=geo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setY(i,y+.087*sin(x*4+z*6))}geo.computeVertexNormals()}
  if(key==='rock'){
   let p=geo.attributes.position
   for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=1+(pond||k===3?.038:.115)*sin(7*x+4*z)*cos(8*y-z)
    p.setXYZ(i,x*q+.089*y,y*q+.05*sin(x*6+z),z*q)
   }
   geo.computeVertexNormals()
  }
  let m=new T.InstancedMesh(geo,surface(new T.MeshLambertMaterial()),arr.length)
  arr.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,c)})
  m.castShadow=m.receiveShadow=true;referenceCoast.add(m)
 }
 r.shadowMap.needsUpdate=true
}

