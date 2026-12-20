from pathlib import Path
p=Path('stone.js')
s=p.read_text().replace('// Blend rounded',"""const mineralSlope=(()=>{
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
// Blend rounded""").replace('tideRock,mineralMap:', 'tideRock,mineralSlope:{value:mineralSlope},mineralMap:').replace('uniform sampler2D mineralMap;', 'uniform sampler2D mineralMap,mineralSlope;')
i=s.index('    float heightR=');j=s.index('    specularStrength',i)
s=s[:i]+"""    vec3 uvR=pos*.39;
    vec2 rz=texture2D(mineralSlope,uvR.xy).rg-.502;
    vec2 ry=texture2D(mineralSlope,uvR.xz).rg-.502;
    vec2 rx=texture2D(mineralSlope,uvR.zy).rg-.502;
    vec3 slope=w.x*vec3(0.,rx.yx)+w.y*vec3(ry.x,0.,ry.y)+w.z*vec3(rz,0.);
    slope-=gn*dot(slope,gn);
    normal=normalize(normal-mat3(viewMatrix)*slope*(.34+.61*rockStyle.x));
"""+s[j:]
s=s.replace('y+.09*q+.022*sin(13*x+5*y)','y+.012*q+.005*sin(13*x+5*y)+.021*x').replace('x*r+.067*y','x*r+.067*y')
p.write_text(s)
p=Path('main.js')
s=p.read_text().replace('rock(x,-1,z,7+', "add('islet',x,-1,z,7+").replace('rock(side*19,0,-17', "add('islet',side*19,0,-17").replace('rock(cos(a)*d,-1.6',"add('islet',cos(a)*d,-1.6").replace("if(key==='rock')geo=lithicShape(style,3)","""if(key==='rock')geo=lithicShape(style,3)
  if(key==='islet'){
   geo=lithicShape('river',4)
   const pos=geo.attributes.position
   for(let i=0;i<pos.count;i++){
    let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),w=1-.58*y
    pos.setXYZ(i,x*w,y+.06*cos(x*12+z*4),z*w)
   }
   geo.computeVertexNormals()
  }""").replace("geo,key==='rock'||key==='basalt'","geo,key==='islet'?lithic('granite'):key==='rock'||key==='basalt'")
p.write_text(s)
