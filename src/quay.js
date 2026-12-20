 // A raised platform ties the buildings to the quay. Keep the fairway clear.
 if(k===6){
  let z=-width+9
  block(95,1.3,z-32,226,5.4,64,0x797868)
  block(95,3.96,z-2.6,226,.22,5.5,0xb2a892)
  block(95,1.42,z+.31,226,4.72,.63,0x575956)
  block(95,3.77,z+.37,226,.45,.97,0xcdc5b2)
  for(let j=0;j<56;j++){
   let x=-16+4*j
   block(x,1.65,z+.74,.36,4.08,.32,0x85857e)
   block(x,4.59,z-.19,.08,1.23,.08,0x3e4a49)
   if(j%7!==2){
    block(x,5.29,z-4,.36,2.61,.35,0x534639)
    put('stone',x,7.14+.42*cos(j),z-4,2.15,1.65+.38*sin(j*4),1.93,j%3?0x415e3b:0x607342,j)
   }
   if(j%4===0){
    block(x,6.8,z-1,.14,5.63,.14,0x38403f)
    block(x,9.61,z-1,.91,.18,.39,0xf8e7bb)
   }
  }
  block(95,5.14,z-.19,226,.08,.08,0x465257)
 }
