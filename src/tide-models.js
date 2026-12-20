// Native Three.js anatomy additions. No sprites are substituted for turtle geometry.
function paintFishPixels(id,a,w,h){
 if(![100,102,104,108,114,115,116,159,162,163,165,166].includes(id))return;
 for(let k=0;k<a.length;k+=4){
  if(a[k+3]<100)continue;
  const Y=.2126*a[k]+.7152*a[k+1]+.0722*a[k+2];if(Y<22)continue;
  const u=(k/4%w)/w,v=Math.floor(k/4/w)/h;
  let r=Y,g=Y,b=Y;
  const sx=(u*11+Math.sin(Math.floor(v*7)*2.7)*.28)%1-.5,sy=(v*7+Math.sin(Math.floor(u*11)*1.8)*.23)%1-.5,spot=sx*sx+sy*sy<.023;
  if(id===100){r=Y*1.04+13;g=Y*.89+8;b=Y*.58+8}
  if(id===102){r=Y*.47;g=Y*.52;b=Y*.55}
  if(id===104){r=Y*.82+4;g=Y*.88+5;b=Y*.65+8}
  if(id===108){r=Y*1.02+9;g=Y*.92+7;b=Y*.67+8}
  if(id===165){r=Y*1.1+25;g=Y*.89+12;b=Y*.38+8}
  if(id===115){r=Y*.9+65;g=Y*.3+15;b=Y*.2+12;if(spot){r=25;g=Y*.5+72;b=Y*.55+100}}
  if(id===116){r=Y*.97+17;g=Y*.94+12;b=Y*.83+13;if(spot){r=Y*.18;g=Y*.18;b=Y*.16}}
  if(id===162){r=Y*.48+5;g=Y*.88+17;b=Y*.8+20;if(u<.35&&Math.sin(v*80+u*21)>.86){r*=1.15;g*=.62;b*=.64}}
  if(id===163){const band=Math.floor(u*9)%3===1?.28:1;r=(Y*.95+12)*band;g=(Y*.83+10)*band;b=(Y*.7+8)*band}
  if(id===159){const marbling=Math.sin(u*76+Math.sin(v*41)*2)*Math.cos(v*66+u*20)>.26?.46:1;r=(Y*.82+12)*marbling;g=(Y*.77+9)*marbling;b=(Y*.5+8)*marbling}
  if(id===166){r=Y*.64+7;g=Y*.71+8;b=Y*.59+7}
  if(id===114){r=Y*.92;g=Y*.95;b=Y*.86}
  a[k]=Math.min(255,r);a[k+1]=Math.min(255,g);a[k+2]=Math.min(255,b);
 }
}
const shellPhoto=new Image();shellPhoto.src=SHELL_ATLAS
function turtleModel(id){
 const g=new T.Group(),soft=id===201,snap=id===202,feet=[],skin=soft?0x888155:snap?0x73634c:0x565d37
 let seedT=id,rand=()=>((seedT=Math.imul(seedT,1664525)+1013904223>>>0)/4294967296)
 // Continuous sections, with relief and pigmentation evaluated on the same surface.
 function grid(parent,n,m,fn){
  const p=[],c=[],ix=[]
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   let [x,y,z,col,l]=fn(i/n,2*PI*j/m),k=p.length/3
   p.push(x,y,z);c.push(...new T.Color(col).multiplyScalar(l*(.86+.27*rand())).toArray())
   if(i*j)ix.push(k-m-2,k-1,k,k-m-2,k,k-m-1)
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(ix);geo.computeVertexNormals()
  return mesh(parent,geo,mat(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.53}))
 }
 const plates=[]
 for(let row=-2;row<=2;row++)for(let i=0;i<(abs(row)===1?4:5);i++)plates.push([(i-(abs(row)===1?1.5:2))*.39,row*.49])
 const carapace=grid(g,92,152,(r,a)=>{
  let u=r*cos(a),v=r*sin(a),w=1+.075*u,edge=1+(snap?.044:.009)*r**7*sin(22*a),l=1,h=0
  if(soft){
   let b=sin(23*u+sin(v*18))*cos(v*21+sin(13*u))
   l=.86+.14*sin(6*a+r*17)+.14*b-(b>.76?.43:0)+.55*smooth(.78,1,r)
  }else{
   let d=5,e=5
   for(let [x,z] of plates){let q=hypot(u-x,(v-z)*.81);if(q<d){e=d;d=q}else e=min(e,q)}
   let seam=r>.86?min(abs(sin(12*a))*.14,r-.86):min(e-d,.86-r)
   l=(.56+.59*smooth(0,.04,seam))*(1+.15*sin(103*d+sin(a*13)))+(r>.965?.38:0)
   h=.003*smooth(0,.036,seam)+(snap?.057:.015)*Math.exp(-((abs(v)-.46*Math.round(abs(v)/.46))**2)/.004)*(abs(v)<.7?1:0)*(1-r**5)*(snap?.64+.36*sin(u*18):1)
  }
  return [.51+.35*u*edge,-.026+(soft?.109:.165)*sqrt(1-r*r)+h,.248*v*w*edge,soft?0x717448:snap?0x594c31:0x494123,l]
 })
 const tex=new T.Texture(shellPhoto);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true
 const uv=[]
 for(let i=0;i<=92;i++)for(let j=0;j<=152;j++){
  let a=2*PI*j/152,r=i/92,u=r*cos(a),v=r*sin(a)
  uv.push((506+(snap?419:402)*u)/1024,1-((soft?760:snap?1272:254)+(snap?227:soft?222:229)*v)/1536)
 }
 carapace.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 Object.assign(carapace.material,{map:tex,bumpMap:tex,bumpScale:.0016,roughness:.39,vertexColors:false})
 function loft(parent,rows,col,kind){
  return grid(parent,(rows.length-1)*8,48,(u,a)=>{
   let k=u*(rows.length-1),i=min(rows.length-2,Math.floor(k)),[x,y,z,h,b]=rows[i].map((q,j)=>q+(rows[i+1][j]-q)*(k-i))
   let f=sin(a),stripe=sin(a*16+u*6+sin(12*u)),l=.92+.13*sin(u*66+cos(8*a))+.09*stripe
   let tile=cos(19*a+sin(u*48))*sin(u*74+cos(a*22))
   l*=.9+.21*tile
   if(kind==='head'){
    if(snap&&u<.45){b*=1.07;h*=1.12}
    if((soft||snap)&&tile>.44)l*=.54
    if(!soft&&!snap&&stripe>.52&&f>-.65)l*=2.6;if(abs(f+.29+.075*cos(u*15))<.084&&u<.43)l*=.09;if(f<-.36)l*=1.6}
   if(kind==='neck'){let q=.97+.052*sin(43*u+cos(4*a));h*=q;b*=q;l*=.85+.22*cos(43*u+cos(4*a))}
   if(kind==='skull'){
    let cells=cos(u*36+1.4*sin(8*a))+sin(13*a+.54*cos(u*22))
    l*=.96+.22*cells+(cells>1.3?.24:0)
    if(snap&&f>.5)h*=1+.055*cells
   }
   if(kind==='tail'&&snap&&f>.92)h+=.023*(1-u)*abs(sin(26*u))
   return [x,y+h*f,z+b*cos(a),col,l]
  })
 }
 loft(g,[[.16,-.03,0,0,0],[.23,-.043,0,.035,.15],[.44,-.052,0,.048,.226],[.64,-.045,0,.042,.221],[.8,-.04,0,.03,.127],[.86,-.03,0,0,0]],0xb2945f)
 let head=new T.Group();g.add(head);head.position.set(.26,-.034,0)
 let b=snap?.107:.073
 let jaw=new T.Group();head.add(jaw)
 const dot=(par,x,y,z,r,col)=>{let o=mesh(par,new T.SphereGeometry(r,14,10),mat(col,{roughness:.29}),x,y,z);return o}
 if(soft){
  loft(head,[[-.257,.012,0,.012,.016],[-.23,.018,0,.034,.047],[-.19,.023,0,.059,b*.92],[-.14,.025,0,.062,b],[-.1,.017,0,.047,b*.76],[-.05,0,0,.043,.051],[.04,0,0,.053,.066]],skin,'head')
  loft(head,[[-.321,.035,0,.014,.017],[-.29,.028,0,.013,.015],[-.221,.02,0,.026,.031]],skin)
 }else if(snap){
  // Nuchal folds, wide cranium and a projecting upper beak
  loft(head,[[-.19,.015,0,.044,.06],[-.135,.012,0,.079,.094],[-.082,.006,0,.084,.093],[.004,0,0,.067,.071],[.092,-.01,0,.045,.064]],0x705137,'neck')
  loft(head,[[-.352,.019,0,.002,.005],[-.342,.057,0,.035,.025],[-.317,.081,0,.035,.051],[-.291,.079,0,.041,.069],[-.256,.074,0,.055,.094],[-.203,.057,0,.069,.116],[-.159,.038,0,.079,.114],[-.108,.027,0,.066,.091],[-.061,.005,0,.044,.065]],0x554332,'skull')
  loft(head,[[-.331,.045,0,.004,.02],[-.294,.037,0,.009,.062],[-.243,.023,0,.012,.084],[-.182,.004,0,.019,.1],[-.139,0,0,.024,.088]],0x281713)
  jaw.position.set(-.155,-.003,0)
  loft(jaw,[[-.173,.028,0,.003,.007],[-.159,.002,0,.022,.039],[-.129,-.015,0,.027,.061],[-.074,-.026,0,.035,.083],[-.02,-.025,0,.044,.096],[.036,-.009,0,.037,.078]],0x543d29,'skull')
  loft(jaw,[[-.15,.003,0,.004,.023],[-.084,.006,0,.013,.064],[-.034,.01,0,.014,.076],[.003,.01,0,.005,.055]],0x4e2920)
  let tongue=dot(jaw,-.072,.014,0,.022,0x99685e);tongue.scale.set(2,.52,1.5)
  for(let side of [-1,1])for(let i=0;i<8;i++){
   let q=dot(head,-.061+i*.012,-.051,side*.06,.014,0x785535)
   q.scale.set(.42,1.7,.84);q.rotation.z=.5
  }
 }else{
  loft(head,[[-.165,.009,0,.045,.061],[-.095,.004,0,.057,.063],[-.034,.001,0,.058,.065],[.064,-.01,0,.052,.07]],0x967345,'neck')
  loft(head,[[-.279,.019,0,.013,.024],[-.271,.029,0,.036,.042],[-.248,.037,0,.047,.063],[-.207,.038,0,.052,.077],[-.163,.034,0,.056,.078],[-.129,.023,0,.052,.071],[-.086,.017,0,.044,.063]],0x80603c,'skull')
  loft(head,[[-.269,-.002,0,.004,.029],[-.242,-.006,0,.011,.057],[-.194,-.007,0,.012,.069],[-.132,-.001,0,.012,.059]],0x30251a)
  loft(head,[[-.266,-.009,0,.005,.029],[-.246,-.017,0,.013,.051],[-.209,-.024,0,.022,.067],[-.15,-.021,0,.028,.066],[-.097,-.01,0,.028,.059]],0xa98451,'skull')
 }
 for(let s of [-1,1]){
  const ex=soft?-.195:snap?-.257:-.222,ey=soft?.053:snap?.091:.044,ez=soft?.061:snap?.091:.074,er=soft?.015:snap?.013:.019
  let lid=dot(head,ex,ey,s*(ez-.006),er*1.47,soft?skin:snap?0x4a3927:0x725033)
  lid.scale.set(1.15,.93,.76)
  dot(head,ex,ey,s*(ez+.002),er,snap?0xac8841:0x987847)
  dot(head,ex-.002,ey,s*(ez+.007),er*.83,0x17140e)
  dot(head,ex-.006,ey+.006,s*(ez+.007+er*.7),.0028,0xfff9e6)
  dot(head,soft?-.32:snap?-.333:-.272,soft?.041:snap?.092:.053,s*.013,.0046,0x221d16)
  if(snap)for(let i=0;i<6;i++){
   let t=i/5
   let wart=dot(head,-.227+t*.094,.071-t*.02,s*(.109+.005*sin(t*PI)),.009,i%2?0x89704b:0x70543a)
   wart.scale.set(1.14,.68,.67)
  }
  for(let front of [-1,1]){
   let p=new T.Group();g.add(p);feet.push([p,s,front]);p.position.set(.51+front*.18,-.046,.148*s)
   loft(p,[[0,0,0,.041,.04],[.052*front,-.013,.069*s,.045,.058],[.092*front,-.038,.112*s,.029,.04],[.159*front,-.054,.13*s,.019,soft?.082:.056],[.184*front,-.058,.129*s,0,0]],skin)
   for(let j=-1;j<=1;j++){
    let z=.13*s+j*.03,x=front*(.191-.009*abs(j))
    let toe=dot(p,x-front*.02,-.054,z,.014,skin);toe.scale.set(2.2,.84,1.09)
    let path=new T.CatmullRomCurve3([V(x,-.054,z),V(x+.018*front,-.057,z+j*.003),V(x+.032*front,-.069,z+j*.006)])
    let claw=new T.TubeGeometry(path,6,.006,6)
    let attr=claw.attributes.position
    for(let q=0;q<attr.count;q++){let a=Math.floor(q/7)/6,v=V().fromBufferAttribute(attr,q).lerp(path.getPointAt(a),a*a);attr.setXYZ(q,v.x,v.y,v.z)}
    mesh(p,claw,mat(0xb3a07d))
   }
  }
 }
 let tail=new T.Group();g.add(tail);tail.position.set(.77,-.043,0)
 loft(tail,[[0,0,0,.035,.042],[.086,-.01,0,.024,.024],[snap?.34:.18,-.029,.027,0,0]],skin,'tail')
 g.userData={species:id,ratio:soft?.2:.34,swim(time,freq,amp){let a=time*(2+freq*.14);for(let [p,s,f] of feet){p.rotation.y=s*.41*sin(a+s*f*1.57);p.rotation.x=.22*cos(a+s*f*1.57)}jaw.rotation.z=snap?.49+.24*sin(a*1.71):0;head.rotation.z=snap?-.24+.079*sin(a):soft?.12*sin(a):.038+.06*sin(a);head.position.x=.26+.025*cos(a);tail.rotation.y=.27*sin(a)}}
 return g
}

function refineFishModel(group,id){
 const o=group.children.find(x=>x.isMesh&&x.geometry?.attributes?.position);if(!o)return;
 const p=o.geometry.attributes.position,profiles={100:[1.12,1.1,.06],101:[.9,.91,-.03],102:[.88,1.14,.01],103:[.75,.93,-.02],104:[.83,1.04,0],109:[.65,.37,0],133:[.9,.42,0],147:[1.2,.75,.03],151:[.63,.57,0],153:[1.14,1.05,.04],156:[1.25,.7,.02],157:[1.18,.95,.035],159:[.45,.72,0],160:[1.09,.97,.04],163:[1.6,.78,.07],166:[.47,.66,0]};
 if([114,146,159,166].includes(id))profiles[id]=[.43,.64,0];
 if([24,128,137,142,148].includes(id))profiles[id]=[.76,1.2,.015];
 if([112,136,147,156].includes(id))profiles[id]=[1.22,.72,.035];
 if([120,127,129,130,139].includes(id))profiles[id]=[.89,.97,.01];
 if([115,116,162].includes(id))profiles[id]=[1.1,1.13,.035];
 const custom=typeof FISH_ATLAS_IDS!=='undefined'&&FISH_ATLAS_IDS.includes(id);
 const v=custom?[1,1,0]:profiles[id]||[1+((id*7)%9-4)*.018,1+((id*3)%7-3)*.035,0];
 for(let i=0;i<p.count;i++){const u=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setY(i,y*v[0]+v[2]*Math.exp(-((u-.35)/.2)**2));p.setZ(i,z*v[1]*(id===101?1+.4*Math.exp(-((u-.16)/.15)**2):1))}p.needsUpdate=true;o.geometry.computeVertexNormals();group.userData.ratio*=v[0];
 if([100,24,128,137,142,148].includes(id)){
  const barb=mat(0xb6a685,{roughness:.55});for(const side of [-1,1]){const pts=[V(.035,-.012,side*.035),V(-.018,-.038,side*.09),V(-.035,-.09,side*.12)];mesh(group,new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.003,5),barb)}
 }
 if(id===163&&!custom){
  const shape=new T.Shape();shape.moveTo(.24,.055);shape.lineTo(.35,.38);shape.quadraticCurveTo(.43,.49,.48,.23);shape.lineTo(.63,.075);shape.closePath();
  const fin=mesh(group,new T.ShapeGeometry(shape),mat(0x88785c,{side:T.DoubleSide,transparent:true,opacity:.87,roughness:.65}));
  for(let k=0;k<6;k++){const points=[V(.27+k*.057,.07,.002),V(.35+k*.032,.35-k*.033,.002)];mesh(group,new T.TubeGeometry(new T.CatmullRomCurve3(points),4,.002,4),mat(0x4b4538))}
 }
 group.userData.species=id;
}
