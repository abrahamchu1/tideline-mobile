const SPECIES=SPECIES_DATA
const FISH_ATLAS_IDS=[100,101,102,104,165,115,116,162,163,159,166,157]
function plate(id){
 const [name,k,d,peak,gill,d0,d1,fh,fork,dark,side,fin,mark]=SPECIES[id]
 const canvas=document.createElement('canvas');canvas.width=520;canvas.height=440
 const c=canvas.getContext('2d',{willReadFrequently:true});c.translate(10,220);c.scale(5,5)
 const one=(...a)=>a.includes(k),is=(...a)=>a.includes(mark),cat=one('cat','eeltail'),eel=one('eel','eeltail'),round=one('goby','flat','mudskip','loach','snake','puffer'),short=one('disc','bass','croaker','puffer')
 let seed=(id+7)*11731
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tip=eel?99:one('jack')?77:fork>6?81:85
 const lip=is('up')?-d*.29:is('lip','flat','loach')||one('gudgeon','loach')?d*.19:cat?-.06*d:is('predator')?-.11*d:0
 const arch=one('carp','disc','bass','croaker')?.56:.51
 function edge(x,j){
  x=clamp(x,0,tip)
  const f=x/peak,u=clamp((x-peak)/(tip-peak)),root=cat||round||eel?.39:one('disc','jack')?.94:.71
  const neck=eel?.032:cat?.34:round?.46:short?.24:one('jack')?.17:.31
  const archPower=is('triangle')&&j<0?1.2:is('bighead')?.44:is('predator','up','butterfly')?1.06:is('bream')?.55:root
  const v=x<peak?.068+.932*powS(sin(f*1.5708),archPower):1-(1-neck)*powS(.5-.5*cos(PI*u),eel?1.36:is('triangle')?.63:short?1.28:.89)
  const jaw=(is('predator','up','horse')&&x<gill?sin(PI*x/gill)*d*.09:0)
  const brow=j===-1&&x<gill&&short?.055*d*sin(x/gill*PI*2):0
  const nape=(is('bighead')&&x<gill?.04*d*sin(x/gill*PI):0)
  return brow+jaw+nape+lip*(1-clamp(f))**2+j*d*(j<0?arch:1-arch)*v+(is('up')?-1.7:0)*u*u
 }
 function powS(v,p){return Math.pow(max(0,v),p)}
 function curve(points,color,line=0){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}
 }
 function oval(x,y,a,b,col,rot=0){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,rot,0,2*PI);c.fill()
 }
 function gradient(a,b,stops){
  let g=c.createLinearGradient(0,a,0,b);for(const [n,col] of stops)g.addColorStop(n,col);return g
 }
 const ink='#241e1bae',light='#fffeeab0'
 function fan(x0,y0,x1,y1,points,tint=fin){
  const g=gradient(y0,y0+(points[0][1]-y0||1),[[0,dark],[.6,tint],[1,tint+'cc']])
  curve([[x0,y0],...points,[x1,y1]],g)
  const n=Math.max(10,Math.round(Math.hypot(x1-x0,y1-y0)*1.1))
  for(let i=0;i<=n;i++){
   let t=i/n,u=t*(points.length-1),j=min(points.length-2,Math.floor(u)),a=u-j
   let p=points[j],q=points[j+1]
   curve([[x0+t*(x1-x0),y0+t*(y1-y0)],[p[0]*(1-a)+q[0]*a,p[1]*(1-a)+q[1]*a]],i%2?'#ffefbe78':'#2119107f',.17)
  }
  curve(points,ink,.24)
 }
 const cy=(edge(tip,-1)+edge(tip,1))*.5
 if(!eel){
  let h=min(20,max(d*.32,fh*.87,6.3)+max(0,fork)*.47)
  let pts=[]
  for(let i=-12;i<=12;i++){
   let v=i/12
   const arch=Math.abs(v),r=one('jack')?1.73:one('carp')?1.22:1.47
   const end=fork>1?98-fork*(1-arch**r)+1.3*arch-v*.53:99-(one('snake','cat','goby')?5.6:3.1)*v*v+fork*arch
   pts.push([end+(random()-.5)*.49,cy+h*v*(1+.058*sin(id*2))])
  }
  fan(tip-4,edge(tip,-1)*.82,tip-4,edge(tip,1)*.82,pts)
 }
 function sail(a,b,h,j=-1,spiny=false){
  const path=[],n=spiny?20:14
  for(let i=0;i<=n;i++){
   const u=i/n,x=a+(b-a)*u
   const z=(eel?sin(PI*u):one('snake')?.7+.23*sin(PI*u):.19+.82*(1-u**1.45))*(.68+.32*sin(.59+3.6*u)+.052*sin(i*2))
   path.push([x+(1-u)*min(h*.38,(b-a)*.46)+u*min(5,h*.37),edge(x,j)+j*h*z*(spiny&&i%2?.77:1)])
  }
  fan(a,edge(a,j)*.78,b,edge(b,j)*.77,path)
 }
 const split=one('goby','mudskip','mullet','flat','jack')||is('sand')
 if(split){
  sail(d0,d0+11,fh,-1,true);sail(d0+(one('mullet')?21:14),d1,fh*.82)
 }else if(one('bass','croaker','disc')){
  let m=d0+(d1-d0)*.51;sail(d0,m,fh,-1,true);sail(m-3,d1,fh*.74)
 }else if(name!=='黄鳝')sail(d0,eel&&k==='eel'?98:d1,fh)
 if(cat&&!eel&&!['鲶鱼','兰州鲇'].includes(name))sail(63,74,4)
 if(k==='eeltail')sail(43,98,4)
 if(is('tail'))for(let x=47;x<75;x+=2.4)for(let j=1;j<4;j++)oval(x,edge(x,-1)-j*.83,.37,.31,ink)
 if(name!=='黄鳝')sail(cat?(fork===0?36:49):eel?49:one('snake')?42:is('bream','up','triangle')?48:59, eel?98:cat&&fork===0?85:77,cat&&fork===0?4.4:fh*.61,1)
 if(!eel&&!one('puffer'))sail(short||cat||one('goby','mudskip','flat')?30:43,short||cat||one('goby','mudskip','flat')?37:50,fh*.68,1)
 let hull=[]
 for(let j of [-1,1])for(let i=0;i<=130;i++){
  let x=tip*(j===-1?i:130-i)/130;hull.push([x,edge(x,j)])
 }
 c.save();curve(hull,gradient(-d*arch,d*(1-arch),[[0,dark],[.22,dark],[.52,side],[.82,is('belly')?'#e47834':'#ddd8bd'],[1,'#958e74']]))
 c.clip()
 for(let x=0;x<tip;x+=.2){
  const a=edge(x,-1),b=edge(x,1)
  c.fillStyle=gradient(a,b,[[0,'#080a13aa'],[.16,'#36454433'],[.36,'#fbffff55'],[.53,'#ffffff00'],[.8,'#fff8e363'],[1,'#17130f74']]);c.fillRect(x,a,.21,b-a)
 }
 const bars={four:4,seven:7,sergeant:5,trevally:8,rings:4,horse:11,stripe:10,bars:8,rock:5,zebra:12,chain:8,saddle:4,bands:4,mandarin:5}
 if(bars[mark])for(let i=0;i<bars[mark];i++){
  let x=(i+.66)*tip/bars[mark],w=tip/bars[mark]*.22
  oval(x,is('horse','stripe')?0:-d*.18,w,is('horse','stripe','chain')?d*.29:d*.62,is('horse','stripe')?'#13576baf':'#171911b8',is('chain','mandarin')?-.48:.09)
 }
 if(is('clouds','marble')){
  for(let j=0;j<110;j++){
   let x=8+random()*70,y=edge(x,-1)*random()
   oval(x,y,random()*2+.28,random()*.71+.21,'#17161140',random()-.45)
  }
 }
 if(is('bighead'))for(let i=0;i<69;i++)oval(gill+random()*48,d*(random()*.67-.47),random()*4+.6,random()*2+.25,'#22201c6a',random()-.5)
 if(is('bluestripe'))for(let j=0;j<4;j++){
  let pts=[];for(let x=9;x<75;x++)pts.push([x,edge(x,-1)*(.76-j*.25)])
  curve(pts,'#26505b',1.42);curve(pts,'#87e8ff',.83)
 }
 if(is('butterfly')){
  for(let j=0;j<9;j++)for(let n=0;n<21;n++)oval(20+j*5+n*1.48,24-2.2*n,.4,.51,'#422e13b0')
  oval(11,-9,5.6,17,'#171717',-.24);oval(20,-13,4.6,20,'#fff6d4',-.22)
  oval(32,-18,5,20,'#31251a',.43);oval(79,-2,4,7,'#2c2113')
 }
 if(is('clown'))for(let x of (is('clown')?[18,55]:[12,40,56,72]))oval(x,0,5,d,is('clown')?'#fffdf4':'#312c1c',is('clown')?-.09:-.45)
 if(is('mullet','grey','tiger','catline','hex','line','scute','shine','yellow','jade','sand','rabbit','jack')){
  let count=is('grey','mullet')?7:is('tiger','catline')?3:is('hex')?5:1
  for(let j=0;j<count;j++){
   let path=[]
   for(let x=4;x<tip;x++){
    let u=.49+(j-(count-1)/2)*.095
    path.push([x,edge(x,-1)*(1-u)+edge(x,1)*u+(is('scute')&&x<43?-2:0)])
   }
   curve(path,is('catline','hex')?'#ffec9f':is('scute','shine','jack','sand')?'#ffffffac':'#17191691',is('tiger','line','catline')?1.35:.41)
  }
 }
 if(is('coin','pepper','honey','pearl','lemons','rabbit','plum','freckle','mud','sparse','rock','blue','flat','mandarin','marble','clouds','dusky','sleeper','loach','blotch','dots','zebra','chain','tusk','cheek')){
  for(let i=0;i<(is('coin','sparse')?45:230);i++){
   let x=tip*random(),y=d*(random()*.88-.55),r=(.2+random())*(is('coin','honey','marble','clouds','sleeper')?2.45:is('freckle','mud','blue','loach')?.46:1.04)
   oval(x,y,r*(is('marble','clouds')?1.9:1),r,is('pearl')?'#fffbdd':is('lemons')?'#ffd747':is('blue','cheek')?'#69d0fa':is('tusk')?'#ff9848':is('marble','clouds')?'#c7b57550':'#1a110ea7',random())
  }
 }
 if(is('loach','dots','plum','blotch','stars','lance'))for(let x=gill;x<tip;x+=is('stars')?3:6)oval(x,0,is('stars')?.49:1.9,is('stars')?.42:1.5,is('stars')?'#fffef1':'#33261ecc')
 if(is('tail')){
  for(let x=26;x<76;x+=8)oval(x,1.1*sin(x),2,1.25,'#453923b0')
  oval(27,2.5,2,1.8,ink);oval(28,2,1.1,1.7,light)
 }
 if(is('shoulder','tail','bitter','spine'))oval(is('shoulder')?25:tip-5,-2,2.4,1.6,ink)
 if(is('three'))for(let [x,y] of [[14,-14],[46,-11]])oval(x,y,5,5,'#fff')
 if(!cat&&!eel&&!one('loach','puffer','flat','mudskip')){
  let step=is('bighead','glass')?.81:one('carp')?2.35:one('disc')?1.84:1.46
  for(let row=-20;row<=20;row++)for(let x=gill+(row%2)*step*.5;x<tip;x+=step){
   let y=row*step*.76+.00095*(x-46)**2
   if(y<edge(x,-1)||y>edge(x,1))continue
   c.beginPath();c.arc(x,y,step*.54,-1,1);c.strokeStyle='rgba(28,19,9,'+(.26+random()*.44)+')';c.lineWidth=.22;c.stroke()
   oval(x+.31*step,y-.19*step,step*.22,.18,'rgba(255,255,227,'+random()*.69+')',.51)
  }
 }
 for(let i=0;i<290;i++){
  let x=random()*tip,y=edge(x,-1)+random()*(edge(x,1)-edge(x,-1))
  oval(x,y,random()*1.8+.1,random()*.55,random()>.48?'#fffdeb22':'#170e0824',random()-.5)
 }
 let eyeX=one('mudskip')?6:gill*(is('predator')?.65:is('up')?.56:.43),eyeY=is('bighead')?.055*d:one('flat','mudskip')?edge(eyeX,-1)+.8:-d*.158+lip*.65
 if(!one('mudskip'))eyeY=max(eyeY,edge(eyeX,-1)+min(d*.124,2.6))
 if(name!=='黄鳝'){
  let y=edge(gill,1)*.8
  c.beginPath();c.moveTo(gill*.78,edge(gill,-1)*.75);c.quadraticCurveTo(gill*1.39,y*.81,gill*.68,y);c.strokeStyle=ink;c.lineWidth=cat?.2:.5;c.stroke()
  c.translate(-.5,0);c.strokeStyle=light;c.lineWidth=.24;c.stroke();c.translate(.5,0)
 }
 if(!eel&&!cat){
  const gleam=c.createRadialGradient(gill*.72,0,.3,gill*.72,0,gill*.49)
  gleam.addColorStop(0,'#f4f6dc8c');gleam.addColorStop(.7,'#d3c79810');gleam.addColorStop(1,'#19150739')
  oval(gill*.67,0,gill*.44,d*.46,gleam)
  for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(gill*(.61+j*.06),edge(gill,-1)*.61)
   c.quadraticCurveTo(gill*(1.02+j*.05),d*.26,gill*(.43+j*.055),edge(gill,1)*.82)
   c.strokeStyle=j%2?'#3f2f228c':'#fff9df91';c.lineWidth=.36;c.stroke()
  }
 }
 const gape=gill*(cat||one('bass','snake','flat')||is('horse','predator','up')?.69:.34)
 curve([[0,lip],[gape*.48,lip+.95],[gape,lip+1.45],[gape+.25,lip+1.38]],'#170e0c',.52)
 curve([[0,lip+.63],[gape,lip+1.99]],light,.33)
 c.restore()
 if(name!=='黄鳝'){
  let x=gill*.91,y=d*.048,l=min(21,8+fh*.73)
  fan(x,y,x+.5,y+min(3,d*.14),[[x+l,y+1.6],[x+l*.76,y+min(6,d*.27)],[x+l*.39,y+min(6,d*.27)]],fin)
 }
 let er=min(d*.115,is('jack','mandarin')?4:cat?1.54:2.64)
 if(one('mudskip'))er=2.25
 oval(eyeX,eyeY,er*1.17,er*1.17,'#1a1913')
 oval(eyeX,eyeY,er,er,is('redEye')?'#df4119':'#cfb669')
 oval(eyeX,eyeY,er*.73,er*.73,'#080f16')
 oval(eyeX-er*.27,eyeY-er*.31,er*.28,er*.22,'#ffffff')
 c.resetTransform()
 const im=c.getImageData(0,0,520,440),a=im.data
 for(let i=0;i<a.length;i+=4)if(a[i+3]){
  let v=(random()+random()-1)*(cat?23:39)
  for(let j=0;j<3;j++)a[i+j]+=v
 }
 c.putImageData(im,0,0)
 return canvas
}
