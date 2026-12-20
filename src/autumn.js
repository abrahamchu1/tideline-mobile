  const rng=artRandom(3281),roots=[]
  function branch(a,b,r){
   const delta=b.clone().sub(a)
   dummy.position.lerpVectors(a,b,.5);dummy.scale.set(r,delta.length(),r)
   dummy.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());dummy.updateMatrix()
   ;(batch.pole??=[]).push([dummy.matrix.clone(),new T.Color(0x503d2c)])
  }
  for(let j=-10;j<=10;j++){
   let a=-PI/2+j*.19+.045*(rng()-.5),[x,z]=bank(a,6.65+1.36*rng())
   let h=3.9+3.18*rng(),b=V(x,1.46,z),fork=V(x+.42*rng()-.18,1.5+h*.43,z+.29*rng()-.12)
   roots.push([x,z,2.13]);branch(b,fork,h*.032)
   let tone=[0xb56b24,0x748238,0xc39937,0x6a7331,0x8e4723][(j+10)%5]
   for(let n=0;n<6;n++){
    const t=n*2.4+j,r=(.15+.093*rng())*h
    let end=V(fork.x+cos(t)*h*.23,1.48+h*(.57+.24*rng()),fork.z+sin(t)*h*.23)
    branch(fork,end,.08)
    let top=end.clone().add(V(cos(t+.43)*.63,.84+rng()*.51,sin(t+.43)*.63))
    branch(end,top,.041)
    place('leaf',top.x,top.y,top.z,r,r*(.77+.41*rng()),r*.94,tone,0,t,(rng()-.5)*.38)
   }
   if(j%3!==0)for(let n=0;n<5;n++){
    let t=n*2.4,r=.45+rng()*.55
    place('leaf',x+cos(t)*1.31,1.87+r*.38,z+sin(t)*1.31,r,r*.85,r,n%2?0x697427:0x80672d,0,t)
   }
  }
  groundShade(valley,roots,()=>1.54)
