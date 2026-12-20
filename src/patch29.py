from pathlib import Path
def change(name,*pairs):
 p=Path(name);s=p.read_text('utf-8-sig')
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s,encoding='utf-8-sig' if name.endswith('ps1') else 'utf8')
for name in ['package_split.ps1','build.cjs','ui.html']:
 change(name,('1.28','1.29'))
for name in ['package_split.ps1','build.cjs']:change(name,('src28','src29'))
change('package_split.ps1',('build128','build129'),('versionCode="29"','versionCode="30"'))
change('build.cjs',('build28','build29'))
change('test.cjs',('build28','build29'),('[28,27]','[29]'),('version===28','version===29'))
for name in ['engine.js','main.js']:
 change(name,('sun.shadow.normalBias=.032','sun.shadow.normalBias=.032;sun.shadow.radius=reduced?1.15:1.86'),('diffuseColor.rgb*=.64+',"""\x24{wood?`
 float grain=qp.x*1.31+qnoise(qp*vec2(.68,1.42))*.5+.12*gn;
 float split=abs(fract(grain)-.5);
 float sharp=1.-smoothstep(.055,.22,f);
 float relief=smoothstep(.012,.11,split)-.76;
 float lichen=smoothstep(.58,.77,qnoise(qWorld.xz*3.+qWorld.y*vec2(.91,1.73))*.71+gn*.29);
 diffuseColor.rgb*=1.+sharp*(relief*.67+.25*(gn-.5)+.19*sin(grain*19.));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.155,.154,.092)*(.62+gn),lichen*.52*sharp);
 `:''}
 diffuseColor.rgb*=.64+""".replace(chr(92)+chr(120)+'24',chr(36))))
change('main.js',('let tone=[0xb56b24','let tone=[0xb56b24'),('let sheet=r*.68','''let sheet=r*(.45+.17*(1+sin(t*18.4)))
    if(n%2===0){
     let tip=joint.clone().add(V(.8*cos(t+1.34),.46+.37*sin(t),.8*sin(t+1.34)))
     branch(joint,tip,.029)
     dummy.position.copy(tip);dummy.scale.set(.48*r,.46*r,.59*r);dummy.rotation.set(-.34,t+.62,.34);dummy.updateMatrix()
     ;(batch.canopy??=[]).push([dummy.matrix.clone(),new T.Color(tone).multiplyScalar(.71)])
    }'''))
p=Path('nature.js')
s=p.read_text()
s=s.replace('ctx.beginPath();ctx.ellipse(x,y,l,w,a,0,6.284);ctx.fill()',"""if(needle){ctx.beginPath();ctx.ellipse(x,y,l,w,a,0,6.284);ctx.fill();return}
  const dx=l*cos(a),dy=l*sin(a),wx=-w*sin(a),wy=w*cos(a)
  ctx.beginPath();ctx.moveTo(x-dx,y-dy)
  ctx.quadraticCurveTo(x-.26*dx+wx*1.85,y-.26*dy+wy*1.85,x+dx,y+dy)
  ctx.quadraticCurveTo(x-.2*dx-wx*1.6,y-.2*dy-wy*1.6,x-dx,y-dy);ctx.fill()
  if(l>5){
   ctx.fillStyle='rgba(255,255,210,.23)';ctx.beginPath();ctx.moveTo(x-dx,y-dy)
   ctx.quadraticCurveTo(x-.26*dx+wx*1.85,y-.26*dy+wy*1.85,x+dx,y+dy);ctx.fill()
  }""").replace('j<13','j<12').replace('k<17','k<14').replace('2+rand()*4,1.1+rand()*1.9','3+rand()*5,1.5+rand()*2.1')
s=s[:s.index('  let a=i*PI/3')]+"""  let a=i*PI/3,dx=cos(a),dz=sin(a),n=p.length/3
  for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){
   let bow=needle?.04*v:.29*(1-u*u)+.24*v-.12*v*v
   let r=w*u*(needle?1:1-.12*v*v)
   p.push(dx*r-dz*bow,h*v+.11*u*sin(a*4),dz*r+dx*bow)
   uv.push((u+1)*.5,(v+1)*.5)
   norm.push(dx*u-.41*dz,.49+v,dz*u+.41*dx)
   if(u<1&&v<1){let k=n+(v+1)*3+u+1;ix.push(k,k+1,k+4,k,k+4,k+3)}
  }
"""+s[s.index(' }\n let g=new T.BufferGeometry()'):]
s=s.replace('new T.MeshBasicMaterial({map:','new T.MeshLambertMaterial({map:')
s=s[:s.index('  leafNormal=')]+"""  leafNormal=normalize(mat3(instanceMatrix)*normal);
  leafTone=.81+.33*fract(sin(phase)*39.2);`)
  s.fragmentShader='uniform float leafGain;uniform vec3 canopySun;varying vec3 leafNormal;varying float leafTone;\\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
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
"""+s[s.index(' }\n return m\n}'):]
p.write_text(s)
