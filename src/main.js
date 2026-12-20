import * as T from 'three'
const {PI,sin,cos,min,max,abs,sqrt,hypot}=Math,V=(...a)=>new T.Vector3(...a),clamp=(x,a=0,b=1)=>min(b,max(a,x)),smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b),$=id=>document.getElementById(id),cv=document.querySelector('canvas'),scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.014,180),reduced=navigator.maxTouchPoints>0,r=new T.WebGLRenderer({canvas:cv,antialias:true})
let fishSheets=imgs.map(s=>{if(!s)return null;let a=new Image;a.src=s;return a})
scene.add(cam)
//BODY
let hands=[hand(-1,true),hand(1,true)]
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setPixelRatio(min(devicePixelRatio,reduced?1.2:1.5));r.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
scene.background=new T.Color(0xb8d8e7);scene.fog=new T.FogExp2(0xcbe0e8,.025)
let sun=new T.DirectionalLight(0xffe3c0,2.62);sun.position.set(-5,9,5);scene.add(sun,new T.HemisphereLight(0xe4f1ff,0x99876f,1.52))
// Generate the leaf clusters once per game, independent of the gameplay RNG.
//NATURE
// World-space detail stays anchored while walking, including cliffs and banks.
function surface(m,wood=false){
 m.customProgramCacheKey=()=>wood?'bark17':'strata17'
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 qWorld;\n'+s.vertexShader.replace('#include <project_vertex>',`
 vec4 qw=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 qw=instanceMatrix*qw;
 #endif
 qWorld=(modelMatrix*qw).xyz;
 #include <project_vertex>`)
 s.fragmentShader=`varying vec3 qWorld;
 float qhash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float qnoise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(qhash(a),qhash(a+vec2(1.,0.)),b.x),mix(qhash(a+vec2(0.,1.)),qhash(a+1.),b.x),b.y);}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 qp=qWorld.xz+qWorld.y*vec2(.42,1.14);
 ${wood?'qp=vec2(qWorld.x+.82*qWorld.z+.013*sin(5.*qWorld.y),qWorld.y*.092)*6.;':''}
 float f=length(fwidth(qp));
 float gn=qnoise(qp*.69)*.44+qnoise(qp*3.2)*.31+mix(qnoise(qp*14.3),.5,smoothstep(.03,.12,f))*.25;
 float grit=mix(qnoise(qp*69.),.5,smoothstep(.008,.038,f));
 diffuseColor.rgb*=mix(vec3(.38,.36,.34),vec3(1.43,1.37,1.23),gn)*(.69+.62*grit);
 ${wood?`
 float grain=qp.x*1.31+qnoise(qp*vec2(.68,1.42))*.5+.12*gn;
 float split=abs(fract(grain)-.5);
 float sharp=1.-smoothstep(.055,.22,f);
 float relief=smoothstep(.012,.11,split)-.76;
 float lichen=smoothstep(.58,.77,qnoise(qWorld.xz*3.+qWorld.y*vec2(.91,1.73))*.71+gn*.29);
 diffuseColor.rgb*=1.+sharp*(relief*.67+.25*(gn-.5)+.19*sin(grain*19.));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.155,.154,.092)*(.62+gn),lichen*.52*sharp);
 `:''}
 diffuseColor.rgb*=.64+.36*smoothstep(-.12,.52,qWorld.y);
 `)
 }
 return m
}
function enableSun(renderer,extent){
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 sun.castShadow=true;sun.shadow.mapSize.setScalar(reduced?1024:2048)
 Object.assign(sun.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:.5,far:310})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00024;sun.shadow.normalBias=.032;sun.shadow.radius=reduced?1.15:1.86
}
function shadowsFor(group){
 group.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.understory;o.receiveShadow=true}})
}


enableSun(r,36);sun.position.set(-42,58,32)
const skyDome=mesh(scene,new T.SphereGeometry(144,38,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
vertexShader:'varying vec3 skyV;void main(){skyV=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 skyV;
float hs(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float ns(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hs(a),hs(a+vec2(1,0)),b.x),mix(hs(a+vec2(0,1)),hs(a+1.),b.x),b.y);}
void main(){vec3 d=normalize(skyV);float h=max(d.y,0.);vec2 u=d.xz/(.085+h)*2.12;
float f=.49*ns(u)+.27*ns(u*2.17)+.14*ns(u*5.2)+.1*ns(u*11.1);
vec3 c=mix(vec3(.71,.81,.84),vec3(.077,.31,.65),1.-exp(-h*3.6));
c=mix(c,vec3(.98,.942,.89),smoothstep(.415,.72,f)*smoothstep(.015,.19,h));
c+=vec3(1.,.82,.54)*pow(max(0.,dot(d,normalize(vec3(-42.,58.,32.)))),32.)*.77;
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}))
skyDome.renderOrder=-99
let seed=991,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),R=(a,b)=>a+rand()*(b-a)
let tex=new T.TextureLoader().load(beach);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
const waters=[
 ['禾原 · 月弦湖','长椭圆塘','滨湖步道 · 蓝色雕塑',1.56,0x305e83,0xc5dfeb],
 ['翠埕 · 檐角塘','圆角方塘','飞檐水榭',1.16,0x597254,0xc9deea],
 ['岚峰 · 三湾水库','三湾塘','峰林石岸',1.24,0x267d7b,0xc4dfe6],
 ['芦泽 · 深山鱼塘','葫芦塘','芦苇泥岸',1.47,0x777039,0xd3dcdc],
 ['栖岭 · 吊脚塘','曲腰塘','吊脚木楼',1.65,0x24594f,0xc2d7df],
 ['漠洲 · 沙丘塘','月牙塘','沙丘绿洲',1.42,0x265d91,0xb1d7f0],
 ['墨溪 · 半月塘','半月塘','白墙黛瓦',1.26,0x637e68,0xd2e0ed],
 ['', '', '',1,0,0]
]
let placeID=7,bankZ=5.78
let referenceCoast=new T.Group();scene.add(referenceCoast);
const coastProfiles=[
 ['礁屿 · 花岗潮池','花岗岩潮池','浅色花岗岩 · 草坡海岬',0x9a9488,0x52775d,0x206a82],
 ['棚湾 · 木桩水湾','棚屋潮湾','木桩棚屋 · 红树林水道',0x746349,0x708450,0x356e7b],
 ['屿链 · 卵石潮池','卵石潮池','灰白卵石 · 岛链远景',0x777e80,0x6c7c56,0x396575],
 ['松岬 · 潮间岩池','潮间岩池','松林红瓦 · 宽阔海湾',0x8c7256,0x7c854d,0x377a85],
 ['玄礁 · 火山岩潮池','火山岩潮池','深色玄武岩 · 珊瑚沙岸',0x3f4543,0x578059,0x247f86],
 ['叠岸 · 层岩潮池','层岩潮池','倾斜层岩 · 金色沙线',0x897664,0x647c50,0x2b7783],
 ['远屿 · 山湾潮池','山湾潮池','草坡山湾 · 远海岛影',0x8b8c80,0x60856a,0x276f7e]
];
let refuges=[]
function rebuildReferenceCoast(){
 referenceCoast.children.forEach(o=>{o.dispose?.();o.geometry.dispose();o.material.dispose()});referenceCoast.clear()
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
   add('islet',x,-1,z,7+rnd()*9,h,10,profile?.[4]||0x496760,j,.18)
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
   add('islet',side*19,0,-17,14,k===7?10:5,10,profile[4],.15,side*.28)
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
     else for(let j=0;j<4;j++)add('shrub',x+s*2.1,y+1+j*.45,z+2,1-j*.16,.78,.94,0x294c37)
    }
    if(k===2){box(x,y,z+1.98,4.4,.19,1.3,0x675845);box(x,y+.72,z+2.53,4.4,.08,.08,0x745e42);for(let j=-4;j<=4;j++)box(x+j*.48,y+.36,z+2.53,.05,.72,.05,0x675845)}
   }
  }
 }
 if(!pond){
  const rnd2=artRandom(199+k)
  for(let j=0;j<88;j++){
   let a=j*2.401,d=42+rnd2()*24,y=2+2.6*sin(a*5+.9*k)+1.42*cos(a*9)
   if(sin(a*4+k)>.55)continue
   add('islet',cos(a)*d,-1.6,sin(a)*d,4.4+rnd2()*6,2.8+max(0,y),6.8,0x456055,a,.12,.94)
  }
  groundCover(referenceCoast,350,r=>{
   let a=r()*PI*2,d=rimAt(a)*(1.04+r()*.15),x=d*cos(a),z=d*sin(a)
   if((z>0&&abs(x)<2.8)||sin(a*8)<.37)return
   return [x,floor(x,z),z,.14+r()*.36,true]
  },'夏',k)
 }
 for(let [key,arr] of Object.entries(batches)){
  let geo=key==='box'?new T.BoxGeometry():key==='shrub'?new T.IcosahedronGeometry(1,2):key==='reed'?new T.ConeGeometry(1,1,4):new T.CylinderGeometry(.96,1,1,6)
  if(key==='basalt'&&k===5)geo=basaltPillar();else if(key==='basalt'){let p=geo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setY(i,y+.087*sin(x*4+z*6))}geo.computeVertexNormals()}
  const style=pond||k===3?'river':k===6?'slab':k===5?'basalt':'granite'
  if(key==='rock')geo=lithicShape(style,3)
  if(key==='islet'){
   geo=lithicShape('river',4)
   const pos=geo.attributes.position
   for(let i=0;i<pos.count;i++){
    let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),w=1-.58*y
    pos.setXYZ(i,x*w,y+.06*cos(x*12+z*4),z*w)
   }
   geo.computeVertexNormals()
  }
  let m=new T.InstancedMesh(geo,key==='islet'?lithic('granite'):key==='rock'||key==='basalt'&&k===5?lithic(style):surface(new T.MeshLambertMaterial()),arr.length)
  arr.forEach(([a,c],i)=>{m.setMatrixAt(i,key==='rock'||key==='basalt'&&k===5?rockTransform(a,i):a);m.setColorAt(i,c)})
  m.castShadow=m.receiveShadow=true;referenceCoast.add(m)
 }
 r.shadowMap.needsUpdate=true
}

coastProfiles.forEach(p=>waters.push([p[0],p[1],p[2],1,p[5],0xb8d8e7]))
function contour(i,a){
 let x=cos(a),z=sin(a),aspect=waters[i][3]
 let q=hypot(x/aspect,z)
 switch(i){
 case 0:return 1/q
 case 1:return 1/Math.pow((x/aspect)**6+z**6,1/6)
 case 2:return (1+.21*cos(3*a+.48)+.085*sin(5*a))/q
 case 3:return (1+.16*cos(2*a)+.12*cos(4*a)+.079*x)/q
 case 4:return (1+.12*sin(2*a)+.08*sin(4*a))/hypot(x/.83,z/1.32)
 case 5:return (1+.13*sin(3*a)-.15*z+.08*cos(5*a))/hypot(x/.87,z/1.37)
 case 6:return 1/max(q,z*1.92)
 default:return 1/hypot(x/6.9,z/5.4)
 }
}
let scales=waters.map((_,i)=>{
 let sum=0;for(let j=0;j<2048;j++)sum+=contour(i,j*PI/1024)**2
 return i>=7?1:sqrt(304*2048/(PI*sum))
})
function rimAt(a,i=placeID){return scales[i]*contour(i,a)}
const radius=(x,z)=>hypot(x,z)/rimAt(Math.atan2(z,x))
function floor(x,z){
 let u=radius(x,z)
 if(placeID===6||placeID===0&&z>0)return 1.54*smooth(.981,1.014,u)
 if(placeID>=7)return 1.52*smooth(.63,1.05,u)+.04*sin(4*x)*cos(z*3)+.26*smooth(1,1.3,u)*sin(x*2+z)
 return 1.54*smooth(.982,1.19,u)+.033*sin(4*x)*cos(z*3)+.019*sin(x-z)
}
function drawMap(){
 const m=$('radar');m.hidden=!pond||mode==='bank'||mode==='pump'||mode==='ready'
 if(m.hidden)return
 let c=m.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,240,180);c.translate(120,90);c.scale(6,6)
 c.beginPath()
 for(let j=0;j<192;j++){let a=j*PI/96,d=rimAt(a);c.lineTo(d*cos(a),d*sin(a))}
 c.closePath();c.fillStyle='#4facae88';c.fill();c.lineWidth=.34;c.strokeStyle='#bceada';c.stroke()
 c.fillStyle='#fff';c.fillRect(-1.1,B-.66,2.2,1.32)
 c.translate(X,Z);c.rotate(yaw);c.beginPath();c.moveTo(0,-1.45);c.lineTo(1,1);c.lineTo(0,.54);c.lineTo(-1,1);c.closePath();c.fillStyle='#ffcd65';c.fill()
}


const sea=new T.Group();scene.add(sea);let ground=new T.PlaneGeometry(23,19,196,160);ground.rotateX(-PI/2)
let p=ground.attributes.position
for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),h=floor(x,z)-3*smooth(1.31,1.68,radius(x,z));p.setY(i,h);ground.attributes.uv.setXY(i,clamp(.5+x/16),clamp(.5-z/12.5))}
ground.computeVertexNormals();mesh(sea,ground,mat(0xffffff,{map:tex}))
let coast=new T.DodecahedronGeometry(1,1),q=coast.attributes.position
for(let i=0;i<q.count;i++){let x=q.getX(i),y=q.getY(i),z=q.getZ(i);q.setXYZ(i,x+.12*sin(z*9+y),y+.15*cos(x*8+z),z+.09*sin(x*7));coast.attributes.uv.setXY(i,.13+.062*x+.03*z,.935+.048*y+.012*z)}
coast.computeVertexNormals()
for(let i=0;i<q.count;i+=3){
 let n=coast.attributes.normal,ax=abs(n.getX(i)),ay=abs(n.getY(i)),az=abs(n.getZ(i))
 for(let j=i;j<i+3;j++){
 let a=ax>max(ay,az)?q.getZ(j):q.getX(j),b=ay>max(ax,az)?q.getZ(j):q.getY(j)
 coast.attributes.uv.setXY(j,.08+.065*a,.66+.083*b)
 }
}
let stones=new T.InstancedMesh(coast,lithic('granite'),1050),dummy=new T.Object3D()
for(let i=0;i<1050;i++){let a=R(0,6.28),u=i<420?R(.78,1.58):R(.57,.94),x=cos(a)*7*u,z=sin(a)*5.4*u,s=i<420?R(.18,1.42):R(.03,.23)
 if(abs(x)<2.4&&z>0||z< -3&&x<1.6&&x> -7.1||x< -4.5&&u<1.25)s*=.09
 dummy.position.set(x,floor(x,z)-.16*s-3*smooth(1.31,1.68,u),z);dummy.scale.set(s,R(.33,1.13)*s,s*.83);dummy.rotation.set(R(-.5,.5),a,R(-.6,.6));dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix);stones.setColorAt(i,new T.Color(0x847a6c).multiplyScalar(R(.39,1.1)))}
sea.add(stones)
for(let i=0;i<16;i++){let a=i*2.4;let m=mesh(sea,coast,mat(0x69746b),44*cos(a),-2,44*sin(a));m.scale.set(11,R(3,10),9);m.material=surface(m.material);for(let j=0;j<10;j++){let b=mesh(sea,coast,surface(mat(0x535c52)),m.position.x+sin(j*5.9)*8,-1,m.position.z+cos(j*2)*6);b.scale.set(4+2*sin(j),2+m.scale.y*(.28+.19*cos(j*3)),4);b.rotation.y=j}}
mesh(scene,new T.PlaneGeometry(170,170),mat(0x286878),0,.5,0).rotation.x=-PI/2
let U={pondColor:{value:new T.Color()},inland:{value:0},refMap:{value:null},time:{value:0},spl:{value:Array.from({length:10},()=>V(0,0,-10))}}
let pool=mesh(scene,new T.CircleGeometry(1,100),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec4 proj;varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=proj=projectionMatrix*viewMatrix*vec4(v,1.);}`,fragmentShader:`
varying vec4 proj;uniform sampler2D refMap;uniform vec3 pondColor;uniform float inland;uniform float time;uniform vec3 spl[10];varying vec3 v;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec2 p=v.xz;float t=time;vec3 view=normalize(cameraPosition-v);
float a=n(p*3.+t*.44),b=n(p*vec2(7.,16.)-t*.82+a),c=n(p*34.+b+t*.48);
vec2 slope=vec2(a+b+c-1.5,b-a+.5*c-.25)*.164+vec2(.015,.034)*(n(p*vec2(9.,29.)+t*1.6)-.5);float foam=0.;
for(int i=0;i<10;i++){float age=t-spl[i].z;if(age>=0.&&age<1.55){vec2 d=p-spl[i].xy;float l=length(d),h=l-age*.81;float s=exp(-abs(h)*8.)*(1.-age/1.55);slope+=d/(.001+l)*sin(h*47.)*s*.56;foam+=s*s*.27;}}
vec3 norm=normalize(vec3(slope.x,1.,slope.y));float f=pow(1.-max(0.,dot(norm,view)),3.);
vec3 col=mix(vec3(.106,.086,.043),vec3(.28,.194,.083),n(p*.94+a*.19)*.8+b*.18);
col=mix(col,vec3(.38,.55,.62),clamp(.065+f*.9+slope.y*.57,0.,1.));
{
vec2 uv=proj.xy/proj.w*.5+.5;uv.y=1.-uv.y;
vec3 ref=texture2D(refMap,clamp(uv+slope*vec2(.105,.19),.001,.999)).rgb;
if(inland<.5)col=mix(mix(col,pondColor,.28),ref,.13+f*.6);else col=mix(mix(vec3(.31,.24,.13),pondColor,smoothstep(.25,1.31,v.y))*(.85+.22*b)+.14*col,ref,clamp(.24+f*.78+.07*a,0.,.94));
}
col+=foam+vec3(1.,.91,.73)*pow(max(0.,dot(reflect(-view,norm),normalize(vec3(-.4,.77,-.55)))),230.)*2.;
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`}))
pool.rotation.x=-PI/2;pool.scale.set(7.65,6.04,1)
let ocean=scene.children.find(o=>o.geometry?.parameters?.width===170);ocean.position.y=-.24
const box=(x,y,z,a,b,d,color)=>mesh(scene,new T.BoxGeometry(a,b,d),mat(color),x,y,z)
let pumpRig=new T.Group(),outlet=new T.Group(),feedLine;scene.add(pumpRig,outlet);let startRig=scene.children.length;let py=floor(-1.13,4.95)
box(-1.13,py+.23,4.95,.59,.45,.54,0xc64624);box(-1.13,py+.46,4.95,.58,.12,.51,0xe4d6b9)
for(let s of [-1,1])tube3(scene,[[-1.48,py,4.95+s*.29],[-1.44,py+.58,4.95+s*.29],[-.82,py+.58,4.95+s*.29],[-.78,py,4.95+s*.29]],.024,palmMat)
tube3(scene,[[-1.1,py+.21,5],[-1.57,1.84,4.9],[-2.23,1.56,3.8],[-2.09,.35,2.8],[-1.94,.09,1.6]],.078,mat(0x6c8d66))

pumpRig.add(...scene.children.slice(startRig));let ac,motor,buffer
function audio(){
 if(!ac){ac=new AudioContext();buffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let d=buffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 let osc=ac.createOscillator();osc.type='triangle';osc.frequency.value=69;motor=ac.createGain();motor.gain.value=0;osc.connect(motor).connect(ac.destination);osc.start()}
 if(ac.state==='suspended')ac.resume()
}
function splash(x,z,power=1,kind){
 if(!ac)return
 let dx=x-X,dz=z-Z,d=hypot(dx,dz)
 TideSound.water(ac,clamp((dx*cos(yaw)+dz*sin(yaw))/(d+.13),-1,1),power,d,kind||(duel?'fight':power>=1.1?'land':'step'))
}
const sprayTint=new T.Color();let spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xe7f5eb,transparent:true,opacity:.72}),520)
spray.frustumCulled=false;scene.add(spray)
function droplets(){
 let n=0
 for(let a of U.spl.value){let age=t-a.z;if(age<0||age>.62)continue
 let kick=a.kick||0;for(let j=1;j<=(kick?50:14);j++){
 let h=(1.1+.64*sin(j*34)+kick*(.65+.51*cos(j*17)))*age-4.8*age*age
 if(h<=0)continue
 dummy.position.set(a.x+age*sin(j*12.3),depth+h,a.y+age*cos(j*17.51));if(hypot(dummy.position.x-X,dummy.position.z-Z)<.28)continue; spray.setColorAt(n,sprayTint.setHex(kick&&pond?(j%3?0xb59e70:0xeee2bf):0xffffff))
 let s=(.006+kick*.004*(1+sin(7*j)))*min(1,cam.position.distanceTo(dummy.position)*1.5);dummy.scale.set(s,s*(1.4+sin(j)),s);dummy.updateMatrix();spray.setMatrixAt(n++,dummy.matrix)
 }}
 if(spray.instanceColor)spray.instanceColor.needsUpdate=true;spray.count=n;spray.instanceMatrix.needsUpdate=true
}
let idx=0
function ripple(x,z,power,kind){U.spl.value[idx++%10].set(x,z,t).kick=duel?(.45+duel.force*.74):0;splash(x,z,power,kind)}


const valley=new T.Group();scene.add(valley)
let boat=null
function rebuild(){
 boat=null
 const k=placeID,desert=k===5,flat=k===0||k===1||desert
 valley.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()};if(o.isInstancedMesh)o.dispose()})
 valley.clear();lotus=null
 seed=991+k*737
 B=k>=7?3.3:rimAt(PI/2)*.78;tub.position.z=B
 bankZ=k>=7?5.78:rimAt(PI/2)*1.24
 pumpRig.position.z=bankZ-5.78
 pumpRig.position.y=k>=7?0:floor(-1.13,bankZ-.83)-py
 let nz=-2;while(radius(-5.35,nz)<1.20)nz-=.1;let offset=k>=7?0:4.15+nz
 outlet.position.z=jetGroup.position.z=offset
 if(feedLine){feedLine.geometry.dispose();scene.remove(feedLine)}
 let points=route.map(v=>V(...v))
 if(k!==7){
 points=[V(-1.27,py+pumpRig.position.y+.31,bankZ-.9)]
 for(let i=0;i<=24;i++){let a=PI/2+.21+i*(PI-.63)/24,d=rimAt(a)*1.24;points.push(V(d*cos(a),desert?hill(d*cos(a),d*sin(a))+.071:1.69,d*sin(a)))}
 points.push(nozzle.clone().addScaledVector(dir,-.52).add(V(0,0,offset)),nozzle.clone().add(V(0,0,offset)))
 }
 feedLine=mesh(scene,new T.TubeGeometry(new T.CatmullRomCurve3(points),140,.106,10),hoseMat)
 pool.scale.set(k>=7?7.65:26,k>=7?6.04:26,1)
 r.shadowMap.needsUpdate=true;shadowsFor(sea);shadowsFor(outlet);shadowsFor(pumpRig);shadowsFor(tub);if(k>=7)return
 U.pondColor.value.set(waters[k][4])



let batch={},geos={shingle:lithicShape('river',1),canopy:branchCards(false),fir:branchCards(true),pads:new T.IcosahedronGeometry(1,0),leaf:new T.IcosahedronGeometry(1,1),reed:new T.ConeGeometry(1,1,4),pole:new T.CylinderGeometry(.76,1,1,7),block:new T.BoxGeometry(),pine:new T.ConeGeometry(1,1,9)}
function place(k,x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
 if(k==='leaf'&&y>1.6&&h<6&&!desert&&col!==0xe43518)k='canopy'
 if(k==='pine')k='fir'
 if((placeID===1||placeID===2||placeID===3)&&x> -7&&x<1.2&&z<0&&z>nz-4.7&&k!=="block")return
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,placeID>=1&&placeID<=3?'XYZ':'YXZ');dummy.updateMatrix()
 ;(batch[k]??=[]).push([dummy.matrix.clone(),new T.Color(col).multiplyScalar(R(.72,1.18))])
}
function land(geo,fn){
 let p=geo.attributes.position,colors=[]
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),[y,c]=fn(x,z);p.setY(i,y);let col=new T.Color(c).multiplyScalar(desert?R(.97,1.03):R(.75,1.17));colors.push(col.r,col.g,col.b)}
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 let groundMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});mesh(valley,geo,desert?groundMat:soilDetail(groundMat))
}
function hill(x,z){
 let d=hypot(x,z),a=Math.atan2(z,x)
 if(desert){
  let wave=sin(.19*x+.11*z+1.42*sin(.173*z))+cos(z*.245+.79*sin(x*.13))
  let ridge=1-abs(sin(.12*z+.079*x+sin(x*.14)))
  return 1.54+smooth(1.13,2.08,radius(x,z))*(1.9+.87*wave+2.64*ridge**2)+smooth(42,56,d)*(9+1.3*sin(a*8)+.81*cos(a*13)+.34*cos(x*1.73))
 }
 if(k===6)return 1.47+smooth(28,65,d)*(6+3*sin(a*5)+1.5*cos(a*13))
 if(k===0){
  let angle=Math.atan2(z,x),ridge=(r,w)=>Math.exp(-(((d-r)/w)**2))
  const near=9+2.5*cos(angle*8)+1.2*sin(angle*17)
  const high=21.8+3.6*cos(angle*7+.35)+1.9*sin(angle*15)+.67*cos(angle*32)+.31*sin(angle*63)
  return 1.46+ridge(42+3*sin(5*angle),8)*near+ridge(66+4*cos(angle*6),12)*high+smooth(30,48,d)*(.24*cos(.68*x)+.23*sin(z*.66)+1.32*sin(.23*x+.19*z))
 }
 if(flat)return 1.46+.2*sin(x*.2)*sin(z*.32)
 return 1.46+smooth(15,42,d)*(6+3*sin(a*7)+2*cos(a*14)+sin(.6*x)*cos(.4*z)+.36*sin(x*1.41+z))+smooth(46,77,d)*(12+8*sin(a*4)+4*sin(a*13))+smooth(75,98,d)*11
}
land(new T.PlaneGeometry(192,192,220,220).rotateX(-PI/2),(x,z)=>[hill(x,z)-2.4*(1-smooth(22,27,hypot(x,z))),desert?(hypot(x,z)>47?0x8e8990:0xe0b688):k===0&&hypot(x,z)>36?(hypot(x,z)>51?0x69839b:0x526655):0x456443])
land(new T.PlaneGeometry(58,58,260,260).rotateX(-PI/2),(x,z)=>{
 let u=radius(x,z);return [desert&&u>1.18?hill(x,z):floor(x,z),desert?0xe2bc87:k===6||k===0&&z>0&&u<1.39?0x797468:u<.96?0x766344:u<1.2?0xa38b67:0x748143]
})
const special=[0,4,5,6].includes(k)
if(!special||k===4){
for(let i=0;i<(desert?0:1450);i++){
 let a=R(-PI,PI),d=R(23,66),x=d*cos(a),z=d*sin(a),y=hill(x,z)-.89,h=R(2.6,7.5)
 if(z<0&&abs(x)<-z*.94&&d<31){if(abs(x)<-z*.65&&d<19)continue;h*=.32}
 if(d<47)place('pole',x,y+h*.29,z,.105,h*.96,.115,0x564537)
 if(i%4===0){for(let j=0;j<3;j++)place('pine',x,y+h*(.51+j*.17),z,h*(.22-j*.042),h*.6,h*(.22-j*.042),0x204b39)}
 else for(let j=0;j<(d>32?2:5);j++){let s=h*R(.13,.29);place('leaf',x+R(-1,1),y+h*R(.54,.91),z+R(-1,1),s,s*1.17,s,[0x375d32,0x637c36,0x335c45,0x75934a][i%4],.12*sin(a*6),a+j)}
}
for(let i=0;i<(desert?0:230);i++){let x=R(-18,18),z=R(-36,-22),s=R(.42,1.92);place('leaf',x,hill(x,z)+.23,z,s,s*.8,s,0x58743c)};}
if(!special){for(let i=0;i<(desert?0:390);i++){
 let a=R(-PI,PI),d=R(1.09,1.26),x=rimAt(a)*d*cos(a),z=rimAt(a)*d*sin(a)
 if(x< -3.65&&z< -2.5||abs(x)<2.6&&z>0||x>2&&x<4.4&&z<0)continue
 let h=R(.24,1.05)
 for(let j=0;j<13;j++){
 let u=x+R(-.15,.15),b=z+R(-.15,.15),y=floor(u,b),len=h*R(.48,1.28)
 place('reed',u,y+len*.39,b,.022,len,.016,j%3?0x829341:0xbfad52,R(-.52,.52),a,R(-.54,.54))
 if(j===0&&h>.6){place('pole',u,y+h*.56,b,.009,h*1.28,.009,0x667b35);place('pole',u,y+h*1.22,b,.024,.17,.024,0x6b3b21)}
 }
}

// Arching grass blades along the old high-water mark
{
 let pts=[],colors=[],ix=[]
 for(let i=0;i<(desert?0:380);i++){
  let a=R(-PI,PI),d=R(1.116,1.31),x=rimAt(a)*d*cos(a),z=rimAt(a)*d*sin(a)
  if(z>0&&abs(x)<3||x< -3.6&&z< -2.6)continue
  let tall=R(.35,1.48)*(.81+.29*cos(6*a))
  for(let j=0;j<21;j++){
   let b=R(0,PI*2),h=tall*R(.54,1.31),w=R(.012,.035),u=x+R(-.17,.17),v=z+R(-.17,.17),base=floor(u,v)-.06
   let col=new T.Color([0x91a052,0x859558,0xafa569,0x667f41][j%4]),bend=R(.25,.9)
   for(let k=0;k<=4;k++){
    let f=k/4,o=h*bend*f*f,n=pts.length/3
    for(let sign of [-1,1]){
     let l=sign*w*(1-f*.98)
     pts.push(u+o*cos(b)-l*sin(b),base+h*(f*1.6-bend*f*f*1.35),v+o*sin(b)+l*cos(b))
     colors.push(...col.clone().multiplyScalar(.23+f).toArray())
    }
    if(k)ix.push(n-2,n-1,n,n,n-1,n+1)
   }
  }
 }
 let grass=new T.BufferGeometry()
 grass.setAttribute('position',new T.Float32BufferAttribute(pts,3));grass.setAttribute('color',new T.Float32BufferAttribute(colors,3));grass.setIndex(ix)
 mesh(valley,grass,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
}
for(let i=0;i<(desert?0:k===3?720:160);i++){
 let a=R(-PI,PI),d=R(1.25,2),x=rimAt(a)*d*cos(a),z=rimAt(a)*d*sin(a),h=R(.24,1.34)
 if(z>0&&abs(x)<3||x<0&&z< -4.1&&z> -8)continue
 place('leaf',x,1.35+h*.57,z,h,h*.93,h*.84,[0x405929,0x73813d,0x526d31][i%3],a,i)
}
for(let i=0;i<430;i++){
 let a=R(-PI,PI),d=R(1.022,1.16),x=rimAt(a)*d*cos(a),z=rimAt(a)*d*sin(a),h=R(.045,.25)
 place('shingle',x,floor(x,z)-.032,z,h,h*.42,h*.81,0x897858,0,i)
}

for(let j=0;j<(k===3?26:0);j++){
 let x=R(-16,-13),z=R(-16,-11),h=R(3,8)
 place('pole',x,1.48+h*.5,z,.048,h,.048,0x71833a)
 for(let i=0;i<18;i++)place('leaf',x+R(-.47,.47),1+h*R(.67,1.1),z+R(-.5,.5),.13,.74,.1,0x60843e,R(-1,1),i,R(-1.3,1.3))
}
}
function building(x,z,w,levels,style){
 let y=1.51,wood=style===4,open=style===1
 let wall=wood?0x9a633b:0xeee8d6,roof=open?0xa34325:0x343940
 if(wood){
 for(let j=-2;j<=2;j++)place('pole',x+w*j*.21,2.4,z+1.33,.13,2.7,.13,0x513427)
 y+=1.62
 }
 for(let i=0;i<levels;i++){
 let b=w*(open?1-i*.19:1),h=2.38
 if(!open)place('block',x,y+h*.5,z,b,h,3.7,wall)
 for(let j=-2;j<=2;j++){
 let u=x+b*j*.19
 place('pole',u,y+1.19,z+1.93,.078,h,.078,open?0xb43822:0x4f3327)
 if(!open)place('block',u,y+1.34,z+1.88,b*.107,1,.054,0x303236)
 }
 if(open||wood){
 place('block',x,y,z,b+.92,.18,5,0x77452c)
 for(let j=-8;j<=8;j++)place('pole',x+b*j/16,y+.37,z+2.36,.028,.76,.028,0x713a28)
 place('block',x,y+.74,z+2.36,b,.09,.09,0x874b38)
 }
 for(let s of [-1,1]){
 place('block',x,y+h+.45,z+s*1.27,b+1.04,.18,2.96,roof,s*.43)
 for(let j=0;j<24;j++)place('block',x+(j/23-.5)*(b+1),y+h+.56,z+s*1.27,.08,.08,2.96,roof,s*.43)
 if(style===6)place('block',x+s*b*.5,y+2.45,z,.23,1.98,3.86,wall)
 if(open)place('leaf',x+s*b*.47,y+2,z+2.13,.2,.31,.2,0xe43518)
 }
 place('block',x,y+h+1.12,z,b+1.35,.18,.19,roof)
 y+=3.01
 }
}
if(k===1){
 for(let j=-4;j<=4;j++){
 let x=j*5.27,z=-3.9
 while(radius(x,z)<1.31)z-=.25
 if(k===4&&j===-1)continue;if(k===1&&abs(j)>1)continue
 building(x,min(z-2,nz-7.2),5.12,k===1?(j?1:3):R(1,2.83)|0,k)
 }
}
function regionalShore(){
 const slate=0x303336,granite=0x898780,wood=0x623820,ink=0x1c2121
 geos.round=new T.SphereGeometry(1,16,12)
 geos.cap=new T.ConeGeometry(1,1,8)
 const box=(x,y,z,w,h,d,c,rot=0,pitch=0,roll=0)=>place('block',x,y,z,w,h,d,c,pitch,rot,roll)
 function bank(a,off=0){let d=rimAt(a)+off;return [d*cos(a),d*sin(a)]}
 function curb(a,b,off,y,width,height,c){
  let [x,z]=bank(a,off),[u,v]=bank(b,off)
  box((x+u)/2,y,(z+v)/2,hypot(u-x,v-z)+.014,height,width,c,Math.atan2(z-v,u-x))
 }
 if(k===0||k===6)for(let i=0;i<144;i++){
  let a=i*PI/72,b=a+PI/72,[x,z]=bank(a)
  if(k===0&&z<0)continue
  const gap=z>0&&x>-.35&&x<2.48
  curb(a,b,.24,.76,.48,1.53,0x666158)
  curb(a,b,.26,1.524,.59,.107,k===6?0xb0a797:0xaaa9a7)
  for(let j=0;j<4;j++)curb(a,b,.88+j*.62,1.538,.618,.065,k===6?0x99958b:0xb1acaa)
  if(k===0&&!gap){
   curb(a,b,.22,2.52,.079,.085,0x874731)
   for(let y of [1.69,2.08,2.45])curb(a,b,.22,y,.038,.032,0xc3d2d7)
   for(let j=0;j<5;j++){
    let [u,v]=bank(a+(b-a)*j/5,.22)
    box(u,2.04,v,j===0?.04:.014,.91,.023,0xb2c4cf)
   }
  }
 }
 // Local axes follow each waterfront facade.
 function facade(x,z,angle,w,n,timber){
  let ca=cos(angle),sa=sin(angle)
  function part(u,y,v,b,h,d,c,tilt=0){
   box(x+ca*u+sa*v,y,z-sa*u+ca*v,b,h,d,c,angle,tilt)
  }
  const y0=timber?2.38:1.54,wall=timber?0x76452d:[0xeee9dc,0xded9ce,0xf5f0e5][Math.floor(R(0,2.99))]
  const top=y0+2.28*n+(timber?0:.28+.25*sin(x*2))
  if(timber){
   for(let j=-2;j<=2;j++)part(w*j*.212,1.39,-.28,.155,2.7,.155,0x422d21)
   part(0,1.45,-1.65,w,1.94,1.7,granite)
  }
  part(0,(top+y0)/2,-1.86,w,top-y0,3.72,wall)
  if(!timber)for(let j=0;j<24;j++){
   let h=R(.12,.78)
   part(R(-.48,.48)*w,y0+.18+h*.5,.014,R(.04,.32),h,.033,0xaca698)
  }
  if(!timber&&x>-.5&&x<3&&z<0){
   part(0,top+.25,.23,w*.76,.64,.36,wall)
   part(0,top+.62,.24,w*.82,.14,.56,slate)
   part(0,top+.81,.22,w*.54,.36,.37,wall)
   part(0,top+1.03,.23,w*.61,.12,.54,slate)
   for(let sign of [-1,1])part(sign*.74,y0+1.29,.27,.17,2.59,.39,0xb6996f)
   part(0,y0+2.55,.28,1.93,.31,.43,0xc79048)
   part(0,y0+2.78,.27,2.33,.15,.87,slate)
  }
  part(0,y0+.19,.035,w,.38,.12,timber?wood:0x645f54)
  for(let f=0;f<n;f++){
   let y=y0+f*2.28
   for(let j=-1;j<=1;j++){
    if(!timber&&j&&sin(x+j+f)>.49)continue
    let u=j*w*.305,door=!f&&!j,b=door?1.04:w*.17
    part(u,y+(door?.96:1.27),.081,b,door?1.92:1.18,.085,ink)
    for(let l=-2;l<=2;l++)part(u+l*b*.236,y+(door?.96:1.27),.14,.029,door?1.92:1.19,.055,wood)
    part(u,y+1.9,.18,b+.21,.11,.29,slate)
    part(u,y+1.44,.15,b,.042,.04,wood)
    if(door)part(0,y+2.06,.12,1.4,.21,.13,0x9e7138)
   }
   if(timber){
    part(0,y,.46,w+.33,.15,1.39,wood)
    for(let j=-9;j<=9;j++)part(j*w/19,y+.45,1.06,.049,.89,.055,wood)
    for(let j=-2;j<=2;j++)part(j*w*.232,y+1.13,1.06,.095,2.26,.095,0x512e21)
    for(let h of [.24,.82])part(0,y+h,1.06,w,.08,.095,0x996543)
    part(0,y+2.19,.78,w+.16,.103,1.66,slate,.19)
   }
   if((timber||n===2)&&f===0)for(let s of [-1,1]){
    let u=s*(timber?w*.36:.81),v=timber?1.2:.37
    part(u,y+1.95,v,.035,.44,.035,wood)
    place('round',x+ca*u+sa*v,y+1.66,z-sa*u+ca*v,.125,.18,.125,0xeb3218)
    part(u,y+1.44,v,.047,.12,.047,0xe9a43c)
   }
  }
  for(let s of [-1,1]){
   part(0,top+.41,-1.86+s*1.12,w+.37,.18,2.51,slate,s*.365)
   for(let j=0;j<22;j++)part((j/21-.5)*(w+.31),top+.51,-1.86+s*1.12,.058,.069,2.51,0x47494a,s*.365)
   if(!timber)for(let j=-2;j<=2;j++){
    let h=1.32-abs(j)*.35
    part(s*w*.485,top+h*.5,-1.86+j*.8,.23,h,.83,wall)
    part(s*w*.485,top+h,-1.86+j*.8,.35,.13,.94,slate)
   }
  }
  part(0,top+.94,-1.86,w+.56,.17,.21,slate)
 }
 if(k===6){
  for(let i=-6;i<=6;i++){
   let a=-PI/2+i*.329,[x,z]=bank(a,2.42+R(0,.46))
   facade(x,z,-a-PI/2,4.1+R(0,.57),[2,1,2,2,1,2,2,1,1,2,1,2,2][i+6],false)
  }
 // Rear lane, built out to meet both side wings.
 for(let j=-3;j<=3;j++){
  let x=j*4.65,z=bankZ+6.15-.023*x*x
  facade(x,z,PI,4.72,[1,2,2,1,2,1,2][j+3],false)
  if(j%2===0){
   for(let s of [-1,1]){
    box(x+1.09*s,2.86,z-.37,.24,2.69,.29,0x867864)
    box(x+1.09*s,1.81,z-.37,.38,.48,.47,0x685e51)
    place('round',x+s*.89,3.59,z-.66,.17,.24,.17,0xd42f16)
    box(x+s*.89,3.31,z-.66,.046,.14,.046,0xffb744)
   }
   box(x,4.26,z-.52,2.97,.2,1.28,slate,0,-.23)
   box(x,4.01,z-.39,2.53,.31,.16,0x635137)
   for(let r=-9;r<=9;r++)box(x+.15*r,4.38,z-.52,.055,.07,1.31,0x383738,0,-.23)
   for(let r=0;r<3;r++)box(x,1.56+.079*r,z-1+r*.21,2.44-.15*r,.105,.31,0x8b8377)
  }
 }
 for(let j=-40;j<=40;j++)box(j*.43,1.557,bankZ+3.66,.425,.048,4.68,0x99958b)

  for(let i=0;i<58;i++){
   let a=-.49+i*.004,[u,v]=bank(a,8+R(0,2))
   place('leaf',u+R(-1.1,1.1),R(5,8),v,1.03,1.5,1.12,0x536538,0,a)
  }
 }
 if(k===4){
  for(let j=0;j<6;j++){
   let a=-1.21+j*.42,[x,z]=bank(a,1.2)
   facade(x,z,-a-PI/2,4.82,[2,3,2,3,3,2][j],true)
  }
  for(let j=0;j<3;j++)facade(-10.6+j*3.08,-18-j*1.27,.24,3.2,j===1?3:2,true)
  for(let i=0;i<98;i++){
   let a=-2.18-i*.015,[u,v]=bank(a,2.7+R(0,2.6)),h=R(1.6,6)
   place('leaf',u,h*.72+1.32,v,1.48,h*.51,1.38,i%3?0x385439:0x506633,0,a)
  }
  let [x,z]=bank(-2.63,.55)
  for(let i=0;i<7;i++){
   let y=1.51+i*.94,r=1.07-i*.098
   place('pole',x,y+.46,z,r,.99,r,0xd2c9ad)
   place('cap',x,y+.99,z,r*1.42,.49,r*1.42,0x656864)
   for(let j=0;j<8;j++){let a=j*PI/4;box(x+.8*r*sin(a),y+.5,z+.8*r*cos(a),.17,.39,.067,ink,a)}
  }
  place('cap',x,8.6,z,.39,1.34,.39,slate)
  for(let i=0;i<53;i++){
   let a=-1.45+i*.046
   for(let j=0;j<4;j++)curb(a,a+.046,.15+j*.28,1.24+j*.114,.32,.23,granite)
  }
  // A moored sampan follows the receding water.
  boat=new T.Group();valley.add(boat);boat.position.set(.46,1.31,.4);boat.rotation.y=-.18
  function plank(x,y,z,w,h,d,c,tilt=0){mesh(boat,new T.BoxGeometry(w,h,d),mat(c),x,y,z).rotation.z=tilt}
  for(let i=-10;i<=10;i++){
   let u=i/10,h=.24*u**4,d=.52-.45*u**4
   plank(i*.25,h,0,.27,.19,d*2,0x763e1b,.35*u**3)
   for(let s of [-1,1])plank(i*.25,h+.125,s*d,.27,.128,.061,0xb37836,.35*u**3)
  }
  for(let u of [-1.19,0,1.19])for(let s of [-1,1])plank(u,.62,s*.39,.041,1.2,.041,wood)
  plank(0,1.25,0,2.94,.083,1.14,0x344854)
 }
 if(k===0){
  // Continuous lakeside retail frontage facing the promenade.
 const shopZ=bankZ+6.9
 box(0,1.48,shopZ-1,52,.16,10,0xa69988)
 for(let j=-74;j<=74;j++)box(j*.32,1.565,shopZ-1,.009,.006,9.9,0x695f52)
 for(let j=-7;j<=7;j++)box(0,1.566,shopZ-1+j*.72,51,.006,.012,0x695f52)
 const shades=[0x2c6759,0x873d29,0x486661,0x256b5f,0x365965,0xa16b3d,0x3b5c45]
 for(let i=-3;i<=3;i++){
  let x=i*6.65,z=shopZ+.22*cos(i*3),green=shades[i+3],trim=0xe8e0c8
  box(x,4.58,z+2.41,6.64,6.2,4.8,i%2?0xb69370:0xede0c8)
  box(x,3.08,z,6.47,2.96,.135,0x1e2a2a)
  for(let j=-3;j<=3;j++){
   let u=x+j*.858
   box(u,3.02,z-.085,.8,2.72,.06,j===0?0x253434:j%2?0x39504e:0x304245)
   if(j!==0){
    box(u,2.29,z-.136,.772,1.18,.018,j%2?0x373932:0x514734)
    for(let v=0;v<3;v++)box(u,2.52+v*.16,z-.157,.76,.021,.018,0x716858)
   }
   box(u,3.72,z-.13,.8,.054,.053,wood)
   box(u,3.08,z-.132,.8,.052,.053,wood)
   box(u,6.47,z-.06,.72,1.57,.092,0x344745)
   box(u,6.47,z-.125,.04,1.61,.05,trim)
   box(u,6.64,z-.13,.78,.045,.05,trim)
   if(abs(j)===2){box(u,3.99,z-.17,.31,.085,.2,0xffbd64);place("round",u,3.938,z-.19,.089,.079,.084,0xffecbf);box(u,4.22,z-.17,.026,.43,.024,ink)}
  }
  for(let s of [-1,1]){
   box(x+s*.34,2.77,z-.21,.036,.46,.055,0xc9a462)
   box(x+s*3.17,3.34,z-.14,.24,3.64,.29,0x544131)
  }
  const sign=document.createElement('canvas');sign.width=640;sign.height=92
  const ctx=sign.getContext('2d')
  ctx.fillStyle='#284136';ctx.fillRect(0,0,640,92)
  ctx.strokeStyle='#dac394';ctx.lineWidth=2;ctx.strokeRect(6,6,628,80)
  ctx.font='bold 48px "Microsoft YaHei", sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff1cc'
  ctx.fillText(['柳 岸 花 房','湖 畔 书 屋','慢 岸 西 餐','罗 马 湖   ·   咖 啡','湖 光 茶 室','麦 香 烘 焙','湖 畔 小 馆'][i+3],320,63)
  let map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mesh(valley,new T.PlaneGeometry(3.48,.5),new T.MeshBasicMaterial({map}),x,4.74,z-1.97).rotation.y=PI
  box(x,5.42,z-.38,6.67,.19,1.13,0x504737)
  box(x,6.21,z-.88,6.61,.07,.074,trim)
  for(let j=-15;j<=15;j++)box(x+j*.21,5.85,z-.88,.035,.76,.035,trim)
  box(x,7.76,z+1.75,6.65,.23,6.14,0x323b38)
  box(x,4.65,z-.92,6.38,.086,2.04,green,0,-.26)
  for(let j=-17;j<=17;j++){
   let u=x+j*.18
   box(u,4.30,z-1.90,.179,.26,.053,j%5===0?trim:green)
   place('round',u,4.17,z-1.90,.09,.059,.028,j%5===0?trim:green)
   if(j%5===0)box(u,4.70,z-.92,.17,.014,2.04,trim,0,-.26)
  }
  for(let s of [-1,1]){
   let u=x+s*1.78,v=z-2.19
   box(u,2.29,v,1.03,.087,.82,0xad7950)
   for(let side of [-1,1]){
    for(let end of [-1,1])box(u+side*.39,1.92,v+end*.32,.046,.73,.046,ink)
    const a=u+side*.84
    box(a,2.01,v,.49,.073,.5,green)
    for(let q of [-1,1]){
     box(a+side*.22,2.04,v+q*.21,.036,.98,.036,0x32564a)
     box(a-side*.2,1.81,v+q*.21,.032,.49,.038,0x32564a)
    }
    for(let h of [2.28,2.41,2.53])box(a+side*.22,h,v,.039,.051,.45,0x32564a)
   }
   for(let j=-6;j<=6;j++){
    box(u+.075*j,2.342,v,.03,.009,.83,0xf0d9bd)
    box(u,2.343,v+.061*j,.99,.008,.019,0xbd5140)
   }
  }
  let u=x+3.19
  box(u,1.83,z-2.94,.69,.54,.64,0x554a39)
  for(let j=0;j<30;j++){
   let xx=u+R(-.38,.38),zz=z-2.94+R(-.35,.35)
   place('round',xx,2.21+R(0,.27),zz,.124,.235,.105,j%3?0x698335:0x49642d)
   if(j%3===0)place('round',xx,2.54+R(0,.1),zz,.043,.041,.05,j%2?0xf4c137:0xe26d47)
  }
  if(i%2){
   place('pole',x,2.84,z-3.32,.042,2.57,.042,wood)
   place('cap',x,4.07,z-3.32,1.39,.56,1.39,green)
  }
 }

 // Curved, tapered blue sculpture in two fans
  const shape=new T.LatheGeometry([[.01,0],[.12,.11],[.27,.35],[.33,.59],[.25,.8],[.11,.95],[.008,1]].map(([x,y])=>new T.Vector2(x,y)),28)
  let p=shape.attributes.position
  for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+.31*p.getY(i)**3)
  shape.computeVertexNormals();geos.sail=shape
  box(-5.59,1.36,-7.61,6.74,.48,2.89,0x9c9587,.39)
  for(let row=0;row<2;row++)for(let j=0;j<5;j++){
   let x=-8.25+j*1.02+row*1.08,z=-7.54-j*.42+row*1.82,h=(1.52+j*.92)*(row?.79:1)
   place('sail',x,1.58,z,1.11+j*.124,h,.83,row?0x5ab1e6:0xb7efff,0,-.42,-.068)
  }
  const rng=artRandom(3281),roots=[]
  function branch(a,b,r){
   const delta=b.clone().sub(a)
   dummy.position.lerpVectors(a,b,.5);dummy.scale.set(r,delta.length(),r)
   dummy.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());dummy.updateMatrix()
   ;(batch.pole??=[]).push([dummy.matrix.clone(),new T.Color(0x503d2c)])
  }
  for(let j=-10;j<=10;j++){
   let a=-PI/2+j*.19+.045*(rng()-.5),[x,z]=bank(a,6.65+1.36*rng())
   let h=3.9+3.18*rng(),b=V(x,1.46,z),fork=V(x+.42*rng()-.18,1.5+h*(.27+.14*rng()),z+.29*rng()-.12)
   roots.push([x,z,2.13]);branch(b,fork,h*.032)
   let tone=[0xb56b24,0x748238,0xc39937,0x6a7331,0x8e4723][(j+10)%5]
   for(let n=0;n<6;n++){
    const t=n*2.4+j,r=(.15+.093*rng())*h
    let end=V(fork.x+cos(t)*h*.23,1.48+h*(.57+.24*rng()),fork.z+sin(t)*h*.23)
    let joint=fork.clone().lerp(end,.48).add(V(.21*sin(t),.21*cos(j+t),-.15*cos(t)))
    branch(fork,joint,.078);branch(joint,end,.056)
    let top=end.clone().add(V(cos(t+.43)*.63,.84+rng()*.51,sin(t+.43)*.63))
    branch(end,top,.041)
    let lateral=end.clone().add(V(cos(t-.58)*.68,.33,sin(t-.58)*.68))
    branch(end,lateral,.028)
    let sheet=r*(.45+.17*(1+sin(t*18.4)))
    if(n%2===0){
     let tip=joint.clone().add(V(.8*cos(t+1.34),.46+.37*sin(t),.8*sin(t+1.34)))
     branch(joint,tip,.029)
     dummy.position.copy(tip);dummy.scale.set(.48*r,.46*r,.59*r);dummy.rotation.set(-.34,t+.62,.34);dummy.updateMatrix()
     ;(batch.canopy??=[]).push([dummy.matrix.clone(),new T.Color(tone).multiplyScalar(.71)])
    }
    dummy.position.copy(lateral);dummy.scale.set(sheet,sheet*.82,sheet);dummy.rotation.set(.12,t,0);dummy.updateMatrix()
    ;(batch.canopy??=[]).push([dummy.matrix.clone(),new T.Color(tone).multiplyScalar(.76)])
    place('leaf',top.x,top.y,top.z,r,r*(.77+.41*rng()),r*.94,tone,0,t,(rng()-.5)*.38)
   }
   if(j%3!==0)for(let n=0;n<5;n++){
    let t=n*2.4,r=.45+rng()*.55
    place('leaf',x+cos(t)*1.31,1.87+r*.38,z+sin(t)*1.31,r,r*.85,r,n%2?0x697427:0x80672d,0,t)
   }
  }
  groundShade(valley,roots,()=>1.54)
  for(let j=0;j<126;j++)rand()
  for(let i=0;i<90;i++){
   let x=rng()*45-22.5,z=-21-rng()*5,h=1.9+4*rng()
   dummy.position.set(x,1.56+h*.41,z);dummy.scale.set(h*.49,h*.68,h*.47);dummy.rotation.set(0,i,0);dummy.updateMatrix()
   ;(batch.canopy??=[]).push([dummy.matrix.clone(),new T.Color(i%3?0x526036:0x87642d)])
  }
  for(let j=-4;j<=4;j++){
   let x=j*7,h=R(5,11)
   box(x,h*.5+1,-31,5,h,5,0xa6aaa8)
   for(let y=2;y<h;y+=1.17)box(x,y,-28.44,4.68,.56,.08,0x496276)
  }
  
  // Side groves continue beyond the last shops on both ends of the lake.
  for(let side of [-1,1]){
   const leaves=[0x4e743e,0x798439,0xb08c37,0x8a933e,0xc38632,0x386649]
   for(let j=0;j<68;j++){
    let z=R(-17,26),x=side*R(z>10?25.8:17.8,37),h=R(3.35,7.7),y=hill(x,z)-.14
    let hue=leaves[Math.floor(R(0,5.99))]
    place('pole',x,y+h*.31,z,.103,h*.68,.115,0x59442f)
    for(let n=0;n<4;n++){
     let a=n*2.4+j,r=h*R(.165,.255)
     place('leaf',x+cos(a)*r*.72,y+h*(.64+n*.055),z+sin(a)*r*.72,r,r*(.82+.29*cos(j)),r,hue,0,a)
    }
   }
   for(let j=0;j<72;j++){
    let z=R(-11,12),x=side*R(16.8,21.4),h=R(.5,1.53)
    place('leaf',x,1.5+h*.41,z,h,h*.71,h*.83,leaves[j%6],0,j)
   }
   for(let j=0;j<11;j++){
    let x=side*(13.7+j*.99),z=bankZ+R(.72,1.58)
    place('pole',x,2.82,z,.075,2.69,.075,0x594430)
    for(let m=0;m<3;m++)place('leaf',x+.52*cos(m*2),4.3+R(-.43,.62),z+.44*sin(m*2),.93,1.31,.91,leaves[(j+2)%6],0,j)
   }
   for(let j=0;j<280;j++){
    let a=(side===1?0:PI)+R(-.45,.45),[x,z]=bank(a,R(.71,1.48)),h=R(.18,.69)
    if(z>0)continue
    place('reed',x,floor(x,z)+h*.4,z,.029,h,.026,j%3?0x8b983a:0xc29d50,.23,j,.36)
   }
  }

 }
 if(k===5){
  for(let i=0;i<185;i++){
   let a=-.71+.39*sin(i*2.12),[x,z]=bank(a,R(1.7,3.4)),h=R(.24,.61)
   place('reed',x,hill(x,z)+h*.36,z,.044,h,.04,0x938954,.3,i,.42)
  }
  for(let j=-2;j<=2;j++){
   let x=j*6+1.8,z=-22-abs(j)*1.8,y=hill(x,z)
   place('pole',x,y+1.22,z,.065,2.6,.065,wood)
   place('cap',x,y+2.73,z,1.56,1.03,1.56,0xb0834e)
   for(let i=0;i<28;i++){let a=i*PI/14;place('pole',x+.698*sin(a),y+2.66,z+.698*cos(a),.035,1.73,.036,0xa67542,-.982,a)}
  }
 }
}

if(special)regionalShore()
if(k!==6){
 groundCover(valley,reduced?500:960,r=>{
  let a=r()*PI*2,dist=rimAt(a)*(1.17+.32*r()),x=dist*cos(a),z=dist*sin(a)
  if(z>0&&abs(x)<3||k===0&&z>0||k===4&&x>0||desert&&sin(a*8)<.78)return
  return [x,desert?hill(x,z):floor(x,z),z,(.11+.37*r())*(desert?.65:1),desert]
 },k===0?'秋':desert?'冬':'夏',k)
}
if(k===2||k===4)for(let j=0;j<24;j++){
 let a=j*2.4,d=R(29,55),h=R(6,21)
 place('leaf',cos(a)*d,1,sin(a)*d,R(4,10),h,R(4,9),0x456c57)
}
for(let [k,items] of Object.entries(batch)){
 let inst=new T.InstancedMesh(geos[k],k==='shingle'?lithic('river'):k==='canopy'||k==='fir'?leafMaterial(k==='fir'):surface(new T.MeshLambertMaterial({flatShading:false}),k==='pole'),items.length)
 items.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,c)});valley.add(inst);if(k==="pads")lotus=inst
}
shadowsFor(valley)
}
let lotus=null;let rt=new T.WebGLRenderTarget(reduced?512:960,reduced?288:540),mirror=cam.clone(false),frames=0
U.refMap.value=rt.texture
function reflection(){
 tideRock.value=depth;breezeClock.value=t;
 if(frames++%(reduced?3:2)!==0)return
 mirror.copy(cam,false);mirror.position.y=depth*2-cam.position.y;mirror.rotation.set(-cam.rotation.x,cam.rotation.y,0,'YXZ')
 bodyRig.visible=pool.visible=spray.visible=false;cam.visible=false
 r.clippingPlanes=[new T.Plane(V(0,1,0),-depth)];r.setRenderTarget(rt);r.render(scene,mirror);r.setRenderTarget(null);r.clippingPlanes=[]
 cam.visible=bodyRig.visible=pool.visible=spray.visible=true
}

// Discharge line and a ballistic stream. Distances are in metres.
let nozzle=V(-5.35,2.27,-4.15),velocity=V(4.82,4.52,-3.34),dir=velocity.clone().normalize()
let fittings=mat(0x889393,{metalness:.35,roughness:.36}),hoseMat=mat(0xb96524)
let route=[[-1.27,py+.31,4.88],[-1.95,1.86,5.35],[-3.7,1.68,5.05],[-5.52,1.67,4.18],[-7.1,1.63,2.12],[-7.52,1.63,-.31],[-6.85,1.65,-2.79],[-6.06,1.68,-3.7],nozzle.clone().addScaledVector(dir,-.52).toArray(),nozzle.toArray()]
startRig=scene.children.length
function joint(dist,radius,len,m){
 let pos=nozzle.clone().addScaledVector(dir,dist),o=mesh(scene,new T.CylinderGeometry(radius,radius,len,24),m)
 o.position.copy(pos);o.quaternion.setFromUnitVectors(up,dir)
}
joint(-.25,.119,.49,fittings);joint(-.014,.139,.036,palmMat);joint(-.38,.132,.052,copper);joint(-.48,.135,.03,palmMat)
let stand=nozzle.clone().addScaledVector(dir,-.27)
box(stand.x,1.71,stand.z,.11,.68,.13,0x65472c)
let catchY=1.65;mesh(sea,new T.BoxGeometry(2.52,2.74,2.44),mat(0x6e685c),-.18,.19,-7.78);box(stand.x,1.14,stand.z,.36,.97,.36,0x655743)
box(-.18,catchY-.08,-7.78,2.45,.144,2.3,0x536760)
for(let s of [-1,1])box(-.18+s*1.23,1.57,-7.78,.11,.39,2.4,0x757265)
outlet.add(...scene.children.slice(startRig));let jetGroup=new T.Group();scene.add(jetGroup);let runoff=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial({color:0xb8e6e4,transparent:true,opacity:.55}),49);jetGroup.add(runoff);runoff.frustumCulled=false
let ribbons=[],N=68,facets=10,flight=(velocity.y+sqrt(velocity.y**2+19.62*(nozzle.y-catchY)))/9.81
for(let k=0;k<6;k++){
 let geo=new T.BufferGeometry(),indices=[],cols=[]
 for(let i=0;i<=N;i++)for(let j=0;j<facets;j++){
 let a=i*facets+j,b=i*facets+(j+1)%facets
 if(i<N)indices.push(a,b,a+facets,b,b+facets,a+facets)
 let bright=.5+.5*cos(j*2*PI/facets)
 cols.push(.26+.53*bright,.55+.38*bright,.54+.43*bright)
 }
 geo.setIndex(indices);geo.setAttribute('position',new T.BufferAttribute(new Float32Array((N+1)*facets*3),3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 let tube=mesh(jetGroup,geo,new T.MeshBasicMaterial({color:k?0xe8ffff:0xffffff,vertexColors:!k,transparent:true,opacity:k?.49:.9,side:T.DoubleSide,depthWrite:false}))
 tube.frustumCulled=false;ribbons.push(geo.attributes.position)
}
let drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xe7ffff,transparent:true,opacity:.76}),640)
drops.frustumCulled=false;jetGroup.add(drops)
let dropSeed=417,prng=()=>((dropSeed=Math.imul(dropSeed,1664525)+1013904223>>>0)/4294967296)
let seeds=Array.from({length:640},()=>[prng(),prng(),prng(),prng()])
let jetAge=0,tail=3,view=0,rush,drainPan
function rushSound(){
 if(!ac||rush)return
 let s=ac.createBufferSource(),filter=ac.createBiquadFilter();s.buffer=buffer;s.loop=true
 filter.type='lowpass';filter.frequency.value=2200;rush=ac.createGain();rush.gain.value=0
 drainPan=ac.createStereoPanner();s.connect(filter).connect(rush).connect(drainPan).connect(ac.destination);s.start()
}
function discharge(dt){
 let on=mode==='pump'
 if(on){jetAge+=dt;tail=0;rushSound()}else tail+=dt
 view=0
 let start=min(flight,tail),end=min(flight,jetAge)
 if(rush){rush.gain.setTargetAtTime((on||tail<flight)&&jetAge>0?.106*smooth(0,.68,jetAge):0,ac.currentTime,.085);drainPan.pan.value=clamp(-.34+.58*view,-1,1)}
 jetGroup.visible=jetAge>0&&tail<flight+.56
 if(!jetGroup.visible)return
 for(let k=0;k<ribbons.length;k++){
 let attr=ribbons[k]
 for(let i=0;i<=N;i++){
 let age=start+(max(start,end)-start)*i/N,u=age/flight,phi=(t-age)*21+k*5.03
 let x=nozzle.x+velocity.x*age,y=nozzle.y+velocity.y*age-4.905*age*age,z=nozzle.z+velocity.z*age
 let rad=k?.019+.015*u:.103+.044*u+.014*sin(phi*2)+.014*u*sin(phi*4)
 let f=k?(k*1.256+.54*sin(phi*.48)):0,off=k?.077+u*u*(.059+.068*cos(phi)):0
 let vy=velocity.y-9.81*age,L=hypot(5.86,vy)
 for(let j=0;j<facets;j++){
 let a=j*2*PI/facets,w=rad*(1+.18*sin(phi+a*3.)),h=cos(f)*off+w*cos(a),b=sin(f)*off+w*sin(a)
 attr.setXYZ(i*facets+j,x-.822*vy/L*h+.57*b,y+5.86/L*h,z+.57*vy/L*h+.822*b)
 }}
 attr.needsUpdate=true
 }
 let flowing=jetAge>=flight&&tail<flight+.49;runoff.visible=flowing;if(flowing){for(let i=0;i<49;i++){let u=(t*1.9+i*.29)%1;dummy.position.set(-.18+.45*sin(i*7)*(.53+u),catchY+.016*sin(i+u*6),-7.68-u*1.19);dummy.scale.set(.032+.029*sin(i),.022,.11+.086*cos(i));dummy.rotation.set(0,0,0);dummy.updateMatrix();runoff.setMatrixAt(i,dummy.matrix)}runoff.instanceMatrix.needsUpdate=true}let n=0
 for(let i=0;i<640;i++){
 let [p,a,b,c]=seeds[i],hit=i>=330,age=(t+p*2)%(hit?.57:flight)
 if(hit){
 if(jetAge<flight||tail>flight+age||age>(.08+.43*b))continue
 let vy=.5+b*2.1
 dummy.position.set(nozzle.x+flight*velocity.x+(.16+age*2.15)*sin(a*6.28),catchY+.025+vy*age-4.905*age*age,nozzle.z+flight*velocity.z+(.23+age*2)*cos(a*6.28))
 }else{
 if(age<start||age>end)continue
 dummy.position.set(nozzle.x+age*(velocity.x+.66*(a-.5)),nozzle.y+age*(velocity.y+.85*(b-.5))-4.905*age*age,nozzle.z+age*(velocity.z+.64*(c-.5)))
 }
 let s=.007+c*.018;dummy.scale.set(s,hit?s*1.65:s*2.2,s);dummy.rotation.set(0,0,hit?sin(a*8):-Math.atan2(4.82,4.52-9.81*age));dummy.updateMatrix();drops.setMatrixAt(n++,dummy.matrix)
 }
 drops.count=n;drops.instanceMatrix.needsUpdate=true
}




// A fixed tub at the entry side. Coordinates stay in world space.
let B=3.3;const tub=new T.Group(),white=mat(0xfafaf4,{roughness:.38}),rim=mat(0xfffdf3),inner=mat(0xbccfd0)
scene.add(tub);tub.position.set(0,.26,B)
function part(x,y,z,w,h,d,m=white){return mesh(tub,new T.BoxGeometry(w,h,d),m,x,y,z)}
part(0,.026,0,2.16,.1,1.31)
part(0,.084,0,2.1,.024,1.27,inner)
for(let s of [-1,1]){
 part(0,.16,.64*s,2.2,.32,.041).rotation.x=.09*s
 part(1.08*s,.16,0,.044,.32,1.32).rotation.z=-.09*s
 part(0,.326,.66*s,2.28,.045,.08,rim)
 part(1.105*s,.326,0,.07,.045,1.36,rim)
 for(let i=-5;i<=5;i++)part(.18*i,.148,.668*s,.032,.29,.019)
 tube3(tub,[[1.1*s,.28,-.16],[1.2*s,.28,-.15],[1.2*s,.28,.15],[1.1*s,.28,.16]],.021,rim)
}

let throwStart,throwRot,landing,travel=0,handTime=0,gait=0,pace=0,launchHands=[],pressed=null,searching=0
const marker=mesh(scene,new T.RingGeometry(.114,.161,40),new T.MeshBasicMaterial({side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true,opacity:.92}))
marker.rotation.x=-PI/2;marker.renderOrder=1000;marker.visible=false
function distanceToTub(){return hypot(X,Z-B)}
function direction(){let a=Math.atan2(-X,Z-B)-yaw;return Math.atan2(sin(a),cos(a))}
function inTub(p){return abs(p.x)<1&&abs(p.z-B)<.55}
function power(){return clamp(phase/1.25)}
function target(){
 let d=.86+2.12*power()
 return V(X+d*sin(yaw),.423,Z-d*cos(yaw))
}
function release(id,cancel=false){
 if(pressed!==id)return
 pressed=null;hold=false
 if(mode!=='charge')return
 if(cancel){mode='carry';phase=.5;return}
 landing=target()
 if(!inTub(landing))landing.y=max(depth,floor(landing.x,landing.z))
 handTime=.29+min(.36,held.kg*.055);phase=0;mode='wind'
}

function sizeInTub(f){if(pond)return min(.393,.148+f.size*.37,.18/max(.22,f.m.userData.ratio));return min(.635,.228+f.size*.54,.269/max(.22,f.m.userData.ratio))}
// 鱼落入白盆后的自然落点：按实际入盆位置夹进盆内，压到盆里已有的鱼就叠在它上面，不设固定槽位、不限尾数。
function tubRest(f){
 let s=f.tubSize=sizeInTub(f),thk=f.tubThick=max(.055,(f.m.userData.ratio||.45)*s),r=f.tubR=s*.33
 let a=f.spin||0,ex=.48*s*abs(cos(a))+.18*s*abs(sin(a))+.02,ez=.48*s*abs(sin(a))+.18*s*abs(cos(a))+.02
 let x0=-1.02+ex,x1=1.02-ex,z0=B-.58+ez,z1=B+.58-ez
 let x=clamp(landing.x,x0,x1),z=clamp(landing.z,z0,z1)
 for(let pass=0;pass<24;pass++){
  let hit=null,best=0,dx=0,dz=0
  for(let g of loot||[]){
   let ax=x-g.center.x,az=z-g.center.z,d=hypot(ax,az),gap=(r+g.tubR)*.86
   if(d<gap-1e-4&&gap-d>best){
    best=gap-d;hit=g
    if(d<1e-4){ax=sin((loot.length+1)*2.37+g.kg*3.1);az=cos((loot.length+1)*1.73+g.kg*1.9);d=1}
    dx=ax/d;dz=az/d
   }
  }
  if(!hit)break
  let moved=false
  for(let k=0;k<4&&!moved;k++){
   let ux=k===0?dx:k===1?-dz:k===2?dz:-dx,uz=k===0?dz:k===1?dx:k===2?-dx:-dz
   let nx=clamp(x+ux*(best+.003),x0,x1),nz=clamp(z+uz*(best+.003),z0,z1)
   if(hypot(nx-x,nz-z)>.004){x=nx;z=nz;moved=true}
  }
  if(!moved)break
 }
 let y=.356+thk*.43
 for(let g of loot||[]){
  if(hypot(x-g.center.x,z-g.center.z)<(r+g.tubR)*.86)y=max(y,g.center.y+(thk+g.tubThick)*.46)
 }
 return V(x,y,z)
}
function beginFlight(){
 let f=held;launchHands=hands.map(o=>({p:o.grip.position.clone(),q:o.grip.quaternion.clone()}))
 cam.updateMatrixWorld(true);f.m.updateMatrixWorld(true)
 throwStart=f.m.localToWorld(V(.48,0,0));throwRot=f.m.getWorldQuaternion(new T.Quaternion())
 scene.attach(f.m)
 travel=.36+.09*hypot(X-landing.x,Z-landing.z)+.05*Math.cbrt(f.kg);f.spin=(loot.length%2?PI:0)+sin(loot.length*4.18+.7)*.128;phase=0;mode='flight'
}
function fishPose(f,center,q,s){
 f.m.scale.setScalar(s);f.m.quaternion.copy(q);f.m.position.copy(center).sub(V(.48*s,0,0).applyQuaternion(q))
}
function finishToss(){
 let f=held
 if(!inTub(landing)){
  cam.add(f.m);f.m.visible=false
  let x=landing.x,z=landing.z
  if(abs(x)<1.36)z=min(z,B-.88)
  let b=max(1,radius(x,z)/(pond?.88:.56))
  fish.push({k:f.k,kg:f.kg,size:f.size,x:x/b,z:z/b,a:-PI/2,next:t+.38})
  splash(x/b,z/b,1.7);held=null;mode='wade';phase=0;say('投偏了 · 鱼滑回水里了');return
 }
 let spare=model(types[f.k][0]);spare.visible=false;cam.add(spare);models[f.k]=spare
 f.at=t;f.from=landing.clone();f.center=tubRest(f);f.from.y=max(landing.y,f.center.y+.12)
 f.shadow=mesh(scene,new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x345354,transparent:true,opacity:clamp(.24-max(0,f.center.y-.43)*.38,.06,.24),depthWrite:false}))
 f.shadow.rotation.x=-PI/2;f.shadow.scale.set(sizeInTub(f)*.46,sizeInTub(f)*.145,1);f.shadow.position.copy(landing);f.shadow.position.y=.36;coins+=f.value;loot.push(f);save.xp+=catchXP(f);persist();pricePop(f);held=null;mode='wade';phase=0;say(f.name==='鳄龟'?f.name+'【'+f.rarity+'】外来入侵种 · 不放生，入盆交白盆处理':f.name+'【'+f.rarity+'】入盆 · 自己转身继续摸鱼')
 splash(landing.x,landing.z,2.2);navigator.vibrate?.(55)
}
function clearTub(){
 for(let f of loot||[]){scene.remove(f.m,f.shadow);f.shadow.material.dispose();f.shadow.geometry.dispose();f.m.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})}
 if(held?.m){held.m.visible=false;cam.add(held.m)}
 marker.visible=false
}
function turnStep(dt){
 tub.visible=depth<.63

 if(mode==='flight'){
 let u=clamp(phase/travel),p=throwStart.clone().lerp(landing,u)
 p.y+=4.905*travel*travel*u*(1-u)
 let q=throwRot.clone().slerp(new T.Quaternion().setFromEuler(new T.Euler(PI/2,held.spin,0,'YXZ')),smooth(0,1,u))
 q.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),.39*sin(PI*u)))
 fishPose(held,p,q,held.size+(sizeInTub(held)-held.size)*u);held.m.userData.swim(t,21,.106)
 if(u>=1)finishToss()
 }
 for(let f of loot){
 let age=t-f.at,u=Math.exp(-age*3.6),wiggle=.5+.5*sin(t*2.12+f.kg*19)
 let drop=clamp(age/.4,0,1),p=f.center.clone()
 p.x+=(f.from.x-f.center.x)*(1-smooth(0,.3,age));p.z+=(f.from.z-f.center.z)*(1-smooth(0,.3,age))
 p.y=f.center.y+(f.from.y-f.center.y)*drop*drop+(age>.4?.036*Math.exp(-(age-.4)*12)*abs(sin((age-.4)*18)):0)+.005*sin(t*5+f.kg)
 f.shadow.position.x=p.x;f.shadow.position.z=p.z
 let q=new T.Quaternion().setFromEuler(new T.Euler(PI*.5+(.13+u*.61)*sin(age*12),f.spin+.046*sin(t*4+f.kg),0,'YXZ'))
 fishPose(f,p,q,sizeInTub(f));f.m.userData.swim(t,5+18*u,.023+.039*wiggle+.083*u)
 }
}
function animateGrip(g,bob){updateMoisture(g>.68);
 let h=held&&mode!=='flight',s=h?held.size:.5,kg=h?held.kg:0,small=kg<.85,heavy=kg>=3,weight=clamp(kg/6)
 let low=mode==='carry'?smooth(0,.46,phase):mode==='charge'||mode==='wind'?1:0
 let a=mode==='wind'?clamp(phase/handTime):0,draw=sin(PI*a),push=smooth(.35,1,a)
 let battling=h&&duel,embracing=h&&(kg>8||(kg>=3&&(!duel||duel.energy<=.5))),thrash=battling?(.35+duel.force*.65):0,slip=battling?duel.slip:0
 let pitchFish=small?-.44:heavy?.13:-.03
 let rot=new T.Quaternion().setFromEuler(new T.Euler(.08*sin(t*5),.07*cos(t*7),pitchFish+.043*sin(t*9)))
 let u=1-g,sway=(heavy?.019:.008)*sin(t*10)+pace*.016*sin(gait)
 let center=V((small?.049:0)+sway,-.015-.185*g*g-.117*low-.074*draw+.174*push+sway+.012*pace*cos(2*gait),-.53-.18*s-.15*g+.094*draw-.21*push)
 if(battling){
 center.set(.064*thrash*sin(phase*14)+duel.side*.027*duel.grip,.012+.056*thrash*sin(phase*19)-.17*slip,-.68+.036*cos(phase*16)-.24*slip)
 rot.setFromEuler(new T.Euler(.36*thrash*sin(phase*15),.26*thrash*cos(phase*12),.31*thrash*sin(phase*17)+.16*weight))
 }else if(h&&mode==='lift'){center.y+=.21*g;rot.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),weight*.59*sin(PI*g)))}
 if(embracing){center.y+=.08;center.z+=.16;rot.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),.06*sin(t*2)))}
 if(h&&mode==='releaseFish'){center.y-=smooth(0,1.55,phase)*.68;center.z-=smooth(0,1.55,phase)*.30}
 if(h){fishPose(held,center,rot,s);held.m.userData.swim(t,battling?21:mode==='lift'?17:10,.098+thrash*.159)}
 for(let j=0;j<2;j++){
 let side=2*j-1,rest=V(side*.165,-.143+.008*sin(t*2+side),-.44+.012*cos(t*1.4+side)),angle=.89+.102*sin(t*1.46+side),roll=.16+.12*sin(t*.83+side)
 if(h){
 let spread=battling?.23:heavy?.276:small?.083:.215
 rest.copy(center).add(V((side*spread-.031)*s,-s*(heavy?.14:.118)-.026,.058).applyQuaternion(rot))
 angle=.04;roll=-2.59
 if(!battling&&small&&!j){let free=smooth(.19,.88,u);rest.lerp(V(-.21,-.17-.055*low+.1*push,-.434-.15*push),free);angle-=free*.46;roll+=1.96*free}
 if(heavy){rest.y-=.022*(1-push);rest.z+=.025}
 rest.x+=side*.042*push
 }else{
 let down=mode==='flight'?smooth(0,.49,phase):mode==='wade'?1-smooth(0,.47,phase):0
 rest.x+=side*.066*down+.026*pace*sin(gait)
 rest.y-=.079*down+.018*side*pace*sin(gait)
 }
 let sweep=(1-progress)*.034*sin(t*5.1+j*1.7)
 let pos=rest.lerp(V(side*(.168-.104*(h?1:progress))+sweep,-.062+.022*sin(6*t+side),-.697+.027*cos(t*4+side)),g)
 let q=new T.Quaternion().setFromEuler(new T.Euler(angle*u+g*(.09+.38*progress),(.285+.08*g)*side,side*(g*(-.28-1.24*progress)+u*roll)))
 if(mode==='flight'){
 let relax=smooth(.025,.47,phase),follow=sin(PI*clamp(phase/.43))
 pos.lerp(launchHands[j].p,1-relax);pos.z-=.063*follow;pos.x+=side*.049*follow
 q.slerp(launchHands[j].q,1-relax)
 }
 if(battling){
 let k=duel.grip
 pos.copy(center).add(V((side*.25-.012)*s,-s*(j?.038:.094),.044).applyQuaternion(rot))
 pos.x+=side*(.036*(1-k)+.13*slip);pos.z+=slip*.27
 q.setFromEuler(new T.Euler(.16+.22*sin(t*12+j)*thrash,side*.31,side*(j?-1.53:-2.44)+.16*thrash*sin(phase*17)))
 }else if(h&&mode==='lift'){pos.lerp(rest.clone().copy(center).add(V(side*.228*s,-s*.105,.044).applyQuaternion(rot)),g)}
 if(embracing){pos.copy(center).add(V(side*(j?.31:.28)*s,-s*.15-.025,.04).applyQuaternion(rot));q.setFromEuler(new T.Euler(.13,side*.38,side*-2.2))}
  hands[j].curl(battling?.24+.63*duel.grip:h?(small&&!j?.12:(.68+.18*small)*(1-push)):g*(.27+.69*progress)+.12);hands[j].move(pos,q,V((embracing?.68:.42)*side,-.51,embracing?.02:-.12),1.13)
 }
 if(mode==='wind'&&a>=1)beginFlight()
}

function pending(){if(held){say(held.protect?'请先把保护动物放生回原水域':'请先把抱着的鱼放进白盆');return true}return false}

