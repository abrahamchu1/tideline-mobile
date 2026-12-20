const tideRock={value:0}
const mineralMap=(()=>{
 const bytes=atob('MINERAL_DATA'),data=new Uint8Array(bytes.length)
 for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i)
 let t=new T.DataTexture(data,512,512,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
})()
const mineralSlope=(()=>{
 const data=mineralMap.image.data,grad=new Uint8Array(512*512*2)
 for(let i=0;i<512*512;i++){
  const h=(x,y)=>data[4*((((i>>9)+y)&511)*512+((i+x)&511))+3]
  grad[2*i]=max(0,min(255,128+2*(h(1,0)-h(-1,0))))
  grad[2*i+1]=max(0,min(255,128+2*(h(0,1)-h(0,-1))))
 }
 const t=new T.DataTexture(grad,512,512,T.RGFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
})()
// Blend rounded edges and fractured faces, preserving coincident vertices.
function lithicShape(kind,detail){
 let g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position
 const round=kind==='river',slab=kind==='slab'
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  let d=1/(abs(x)**3.8+abs(y)**3.8+abs(z)**3.8)**(1/3.8)
  let r=1+(d-1)*(round?.19:.88)+(round?.038:.089)*(sin(4*x+1.7*y)*cos(z*5-y)+.51*sin(8*z-6*x+2*y))
  let Y=y*r
  if(!round)Y=min(Y,.81+.13*x-.08*z+.047*sin(6*x+z))
  p.setXYZ(i,r*x+.124*y,Y+(slab?.055:.031)*sin(5*x+z),r*z-.071*x)
 }
 g.computeVertexNormals()
 let n=g.attributes.normal,a=round?.81:slab?.19:.36
 for(let i=0;i<p.count;i++){
  let q=new T.Vector3().fromBufferAttribute(n,i).lerp(new T.Vector3().fromBufferAttribute(p,i).normalize(),a).normalize()
  n.setXYZ(i,q.x,q.y,q.z)
 }
 return g
}
function lithic(kind,wall=false){
 let mat=new T.MeshPhongMaterial({specular:0x606666,shininess:29,vertexColors:wall,side:wall?T.DoubleSide:T.FrontSide})
 mat.customProgramCacheKey=()=> 'lithic31'+kind+wall
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{tideRock,mineralSlope:{value:mineralSlope},mineralMap:{value:mineralMap},rockStyle:{value:new T.Vector3(kind==='river'?.35:1,kind==='slab'?1:0,kind==='basalt'?1:0)}})
  s.vertexShader='varying vec3 stonePos; varying vec2 stoneTint;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 stonePoint=vec4(transformed,1.);
    stoneTint=vec2(.5,1.);
    #ifdef USE_INSTANCING
     stonePoint=instanceMatrix*stonePoint;
     stoneTint=vec2(fract(sin(dot(instanceMatrix[3].xz,vec2(12.3,7.78)))*423.29),smoothstep(-.96,.5,position.y));
    #endif
    stonePos=(modelMatrix*stonePoint).xyz;
    #include <project_vertex>`)
  s.fragmentShader=`uniform float tideRock;uniform sampler2D mineralMap,mineralSlope;uniform vec3 rockStyle;
   varying vec3 stonePos;varying vec2 stoneTint;
   vec4 strata(vec3 p,vec3 w){
    return texture2D(mineralMap,p.zy)*w.x+texture2D(mineralMap,p.xz)*w.y+texture2D(mineralMap,p.xy)*w.z;
   }
   `+s.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 gn=normalize(normal*mat3(viewMatrix)),w=gn*gn;
    w*=w;w/=max(dot(w,vec3(1.)),.001);
    vec3 pos=stonePos+stoneTint.x*vec3(2.91,.21,1.92);
    vec4 stone=strata(pos*.39,w);
    vec4 fine=strata(pos*2.13+stone.b*.057,w);
    float layers=stonePos.y+.16*stonePos.x-.08*stonePos.z+.093*stone.b+.037*stone.r;
    float bed=rockStyle.y*(1.-smoothstep(.08,.56,fwidth(layers)*6.))*(1.-smoothstep(.01,.17,abs(fract(layers*6.)-.5)));
    float fissure=clamp(stone.g+.52*fine.g,0.,1.)*rockStyle.x;
    float pits=rockStyle.z*smoothstep(.60,.93,1.-fine.r);
    float wet=1.-smoothstep(.015,.21,stonePos.y-tideRock+.082*(fine.b-.5)+.09*(stone.r-.5));
    float waterEdge=1.-smoothstep(.04,.33,abs(stonePos.y-tideRock+.14*(stone.b-.5)));
    float moss=smoothstep(.55,.84,stone.b*.69+fine.b*.19+.12*gn.y+.19*waterEdge);
    float mineral=clamp(.21+1.04*stone.r+.85*fine.r+.19*(stoneTint.x-.5),.31,1.91);
    diffuseColor.rgb*=mix(vec3(.84,.92,1.07),vec3(1.17,1.05,.88),stone.b)*mineral;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.60,.79,.34)+vec3(.026,.034,.008),moss*.83);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.53,.61,.63),wet)*(.52+.48*stoneTint.y);
    diffuseColor.rgb*=max(.16,1.-.71*fissure-.34*bed-.49*pits);
    float quartz=smoothstep(.61,.87,fine.r)*smoothstep(.31,.68,stone.r);
    diffuseColor.rgb+=vec3(.153,.14,.124)*quartz*(1.-wet*.56)*(1.-rockStyle.z*.83);
    vec3 uvR=pos*.39;
    vec2 rz=texture2D(mineralSlope,uvR.xy).rg-.502;
    vec2 ry=texture2D(mineralSlope,uvR.xz).rg-.502;
    vec2 rx=texture2D(mineralSlope,uvR.zy).rg-.502;
    vec3 slope=w.x*vec3(0.,rx.yx)+w.y*vec3(ry.x,0.,ry.y)+w.z*vec3(rz,0.);
    slope-=gn*dot(slope,gn);
    normal=normalize(normal-mat3(viewMatrix)*slope*(.34+.61*rockStyle.x));
    specularStrength=(.036+.48*wet)*(1.-.76*fissure)*(.49+.63*fine.b);
   `)
 }
 return mat
}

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
  p.setXYZ(i,x*r+.067*y,y+.012*q+.005*sin(13*x+5*y)+.021*x,z*r)
 }
 g.computeVertexNormals()
 return g
}
