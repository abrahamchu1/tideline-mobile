// Deterministic art variation, separate from simulation and placement RNGs.
function artRandom(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const breezeClock={value:0},leafGain={value:1.68},canopySun={value:new T.Vector3(-.54,.74,.42)}
function canopyMap(needle){
 const c=document.createElement('canvas'),ctx=c.getContext('2d'),rand=artRandom(needle?817:3711)
 c.width=c.height=512
 ctx.lineCap='round'
 function stem(x,y,u,v,width){
  ctx.strokeStyle='#645440';ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y)
  ctx.quadraticCurveTo((x+u)/2+(rand()-.5)*9,(y+v)/2+4,u,v);ctx.stroke()
 }
 function leaf(x,y,a,l,w,n){
  n=Math.floor(max(48,min(255,n)))
  ctx.fillStyle='rgb('+n+','+n+','+Math.floor(n*.935)+')'
  if(needle){ctx.beginPath();ctx.ellipse(x,y,l,w,a,0,6.284);ctx.fill();return}
  const dx=l*cos(a),dy=l*sin(a),wx=-w*sin(a),wy=w*cos(a)
  ctx.beginPath();ctx.moveTo(x-dx,y-dy)
  ctx.quadraticCurveTo(x-.26*dx+wx*1.85,y-.26*dy+wy*1.85,x+dx,y+dy)
  ctx.quadraticCurveTo(x-.2*dx-wx*1.6,y-.2*dy-wy*1.6,x-dx,y-dy);ctx.fill()
  if(l>5){
   ctx.fillStyle='rgba(255,255,210,.23)';ctx.beginPath();ctx.moveTo(x-dx,y-dy)
   ctx.quadraticCurveTo(x-.26*dx+wx*1.85,y-.26*dy+wy*1.85,x+dx,y+dy);ctx.fill()
  }
 }
 if(needle){
  stem(255,506,256,10,5)
  for(let i=0;i<115;i++){
   let t=(i+1)/116,side=i%2?1:-1,span=side*(8+206*t**.8)*(.49+rand()*.51),y=13+420*t
   let rise=(rand()-.59)*53+37*t
   stem(256,y,256+span,y+rise,2.9-1.6*t)
   for(let j=0;j<32;j++){
    let u=j/32,x=256+span*u,b=y+rise*u+11*sin(PI*u),h=(rand()-.6)*(15+t*51)
    for(let l=0;l<6;l++)leaf(x+side*l*2+rand()*6,b+h*l/6,side*(rand()-.77),5+rand()*7,1+rand()*1.9,116+rand()*82+u*40-l*h*.12)
   }
  }
 }else{
  // Broken silhouettes: woody scaffold, branch tips, shaded leaflets and sunlit fringes.
  let tips=[]
  for(let i=0;i<19;i++){
   const a=i*2.39996,r=112+rand()*79,x=257+r*cos(a),y=250+sin(a)*r*.93
   stem(252,346,x,y,2+rand()*3)
   for(let j=0;j<6;j++){
    let t=.34+rand()*.7,u=252+t*(x-252)+(rand()-.5)*55,v=346+t*(y-346)-rand()*34
    stem(252+(x-252)*t*.7,346+(y-346)*t*.7,u,v,1.6)
    tips.push([u,v,18+rand()*33,rand()*45])
   }
  }
  tips.sort((a,b)=>b[1]-a[1])
  for(let [u,v,r,l] of tips){
   for(let j=0;j<12;j++){
    let a=rand()*6.283,d=rand()*r,x=u+d*cos(a),y=v+d*sin(a)*.8
    let tone=115+l+(350-v)*.19+rand()*34-32*sin(a)
    for(let k=0;k<14;k++){
     let b=rand()*6.28,s=Math.sqrt(rand())*r*.38
     leaf(x+s*cos(b),y+s*sin(b),a+rand()*1.9,3+rand()*5,1.5+rand()*2.1,tone+rand()*64-33-28*sin(b))
    }
   }
  }
 }
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;return tex
}
const leavesHQ=canopyMap(false),firHQ=canopyMap(true)
function branchCards(needle){
 let p=[],uv=[],ix=[],norm=[],w=needle?1.15:1.28,h=needle?.59:1.28
 for(let i=0;i<3;i++){
  let a=i*PI/3,dx=cos(a),dz=sin(a),n=p.length/3
  for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){
   let bow=needle?.04*v:.29*(1-u*u)+.24*v-.12*v*v
   let r=w*u*(needle?1:1-.12*v*v)
   p.push(dx*r-dz*bow,h*v+.11*u*sin(a*4),dz*r+dx*bow)
   uv.push((u+1)*.5,(v+1)*.5)
   norm.push(dx*u-.41*dz,.49+v,dz*u+.41*dx)
   if(u<1&&v<1){let k=n+(v+1)*3+u+1;ix.push(k,k+1,k+4,k,k+4,k+3)}
  }
 }
 let g=new T.BufferGeometry()
 for(let [key,data,size] of [['position',p,3],['normal',norm,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
 g.setIndex(ix);return g
}
function leafMaterial(needle){
 let m=new T.MeshLambertMaterial({map:(needle?firHQ:leavesHQ).clone(),alphaTest:.32,side:T.DoubleSide})
 m.map.needsUpdate=true
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{leafGain,canopySun,breezeClock})
  s.vertexShader='uniform float breezeClock;varying vec3 leafNormal;varying float leafTone;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  vec3 anchor=instanceMatrix[3].xyz;
  float phase=dot(anchor.xz,vec2(.49,.32));
  float strength=smoothstep(0.,.88,uv.y)*.032;
  transformed.x+=strength*(sin(breezeClock*1.7+phase)+.43*sin(3.12*breezeClock+phase*2.6));
  transformed.z+=strength*.48*cos(breezeClock*1.44+phase);
  leafNormal=normalize(mat3(instanceMatrix)*normal);
  leafTone=.81+.33*fract(sin(phase)*39.2);`)
  s.fragmentShader='uniform float leafGain;uniform vec3 canopySun;varying vec3 leafNormal;varying float leafTone;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 leafN=normalize(leafNormal);
   normal=normalize(mat3(viewMatrix)*leafN);
   float tip=smoothstep(.08,.94,vMapUv.y);
   diffuseColor.rgb*=leafTone*mix(vec3(.71,.76,.82),vec3(1.24,1.18,1.05),tip);
  `).replace('#include <opaque_fragment>',`
   float through=pow(max(dot(normalize(-vViewPosition),mat3(viewMatrix)*canopySun),0.),4.);
   vec3 ambient=reflectedLight.indirectDiffuse*vec3(1.21,1.38,1.51);
   vec3 sunlit=reflectedLight.directDiffuse*vec3(1.56,1.49,1.33);
   outgoingLight=ambient+sunlit+diffuseColor.rgb*leafGain*(.19+through*tip*vec3(.52,.38,.13));
   #include <opaque_fragment>
  `)
 }
 return m
}
// Low ground cover, stems and dry litter in a single indexed mesh per scene.
function groundCover(parent,count,sample,season,id){
 let rnd=artRandom(id*515+13),p=[],ix=[],col=[]
 const dry=season==='冬',gold=season==='秋',warm=gold||dry
 function vertex(x,y,z,c,k){p.push(x,y,z);col.push(c.r*k,c.g*k,c.b*k)}
 for(let i=0;i<count;i++){
  let point=sample(rnd,i);if(!point)continue
  let [x,y,z,s,rocky]=point
  let c=new T.Color((dry?[0xb28b51,0x82633d,0xe1c38d]:gold?[0x8f8638,0xb68841,0x748139]:[0x6b812d,0x587032,0x9aab49])[i%3])
  if(rocky)c.setHex(i%3?0x697c4e:0xb8a05e)
  if(i%4!==0)for(let j=0;j<8;j++){
   let a=j*2.4+x,h=s*(.38+rnd()*.8),u=x+s*.32*cos(a),v=z+s*.32*sin(a)
   let w=min(.024,h*.065),dx=w*sin(a),dz=-w*cos(a),b=h*(rnd()*.6+.19),n=p.length/3
   for(let f of [0,.57]){
    let l=b*f*f,k=1-f*.69
    for(let side of [-1,1])vertex(u+l*cos(a)+side*k*dx,y-.052+h*f,v+l*sin(a)+side*k*dz,c,.22+f*1.43)
   }
   vertex(u+b*cos(a),y-.052+h*.91,v+b*sin(a),c,1.64)
   ix.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4)
  }
  if(i%3===0||warm){
   for(let j=0;j<(warm?5:2);j++){
    let a=rnd()*6.28,u=x+.52*(rnd()-.5),v=z+.52*(rnd()-.5),l=.026+rnd()*.064,n=p.length/3
    let color=new T.Color((warm?[0xb36e29,0xbda049,0x80412b,0x956c3f]:[0x726134,0x69543a,0x7e762c,0x949065])[j%4])
    for(let [f,w] of [[-1,0],[0,.51],[0,-.51],[1,0]])vertex(u+l*(cos(a)*f+sin(a)*w),y+.018+.012*w,v+l*(sin(a)*f-cos(a)*w),color,.75+f*.24)
    ix.push(n,n+1,n+2,n+1,n+2,n+3)
   }
  }
 }
 if(!p.length)return
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals()
 let o=mesh(parent,g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));o.receiveShadow=true;o.userData.understory=true
}
// Forest floor AO is baked into radial vertex colours on a terrain-following skirt.
function groundShade(parent,roots,level){
 let p=[],c=[],ix=[]
 for(let [x,z,r] of roots){
  let m=p.length/3
  p.push(x,level(x,z)+.024,z);c.push(.023,.018,.012,.57)
  for(let i=0;i<12;i++){
   let a=i*PI/6,u=x+cos(a)*r,v=z+sin(a)*r*.76
   p.push(u,level(u,v)+.016,v);c.push(.033,.029,.022,0)
   ix.push(m,m+i+1,m+1+(i+1)%12)
  }
 }
 if(!p.length)return
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,4));geo.setIndex(ix)
 let under=mesh(parent,geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 under.userData.understory=true
}
function soilDetail(mat){
 const base=surface(mat)
 const prepare=base.onBeforeCompile
 base.customProgramCacheKey=()=> 'earth28'
 base.onBeforeCompile=s=>{
  prepare(s)
  s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>',`
   #include <alphamap_fragment>
   float moss=smoothstep(.34,.77,qnoise(qp*.26)*.57+qnoise(qp*1.44)*.28+gn*.15);
   float vein=abs(qnoise(qp*vec2(3.1,.83)+gn*.59)-.48);
   diffuseColor.rgb*=mix(vec3(.87,.92,1.),vec3(1.08,1.04,.81),moss);
   diffuseColor.rgb*=1.-.16*(1.-smoothstep(.0,.055,vein))*(1.-smoothstep(.04,.17,f));
  `)
 }
 return base
}
