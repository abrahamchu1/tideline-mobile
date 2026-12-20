 // Occluded bends, evergreen foothills and broken skylines beyond casting range.
 if(k<4||k===7){
  const art=artRandom(3191+k)
  for(let side of [-1,1]){
   let elevation=(z,v)=>-2.8+Math.pow(v,.8)*(k===3?44:19)*(1+.25*sin(z*.071+side)+.15*cos(z*.16+4*v)+.06*sin(z*.48+6*v))
   let distance=(z,v)=>side*(124+9*sin(z*.073+side)+v*76)
   patch(156,24,(u,v)=>{
    let z=u*(width+152)-width-76
    return [distance(z,v),elevation(z,v),z,C(k===3?0x726e62:0x395c52).multiplyScalar(.94+.09*cos(z*.42+v*5))]
   })
   for(let i=0;i<185;i++){
    let z=art()*(width+110)-width-55,v=.15+.72*art(),h=2+art()*7
    put('pine',distance(z,v),elevation(z,v)+h*.34,z,h*.25,h,h*.24,art()<.47?0x345143:0x2d493c,z)
   }
  }
  // Keep the original simulation RNG progression.
  for(let i=0;i<336;i++)rand()
 }
