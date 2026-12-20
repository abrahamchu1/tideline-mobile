  // Side groves continue beyond the last shops on both ends of the lake.
  for(let side of [-1,1]){
   const leaves=[0x4e743e,0x798439,0xb08c37,0x8a933e,0xc38632,0x386649]
   for(let j=0;j<68;j++){
    let z=R(-17,26),x=side*R(z>10?25.8:17.8,37),h=R(3.35,7.7),y=hill(x,z)-.14
    let hue=leaves[Math.floor(R(0,5.99))]
    place('pole',x,y+h*.31,z,.103,h*.68,.115,0x59442f)
    for(let n=0;n<4;n++){
     let a=n*2.4+j,r=h*R(.165,.255)
     place('leaf',x+cos(a)*r*.72,y+h*(.64+n*.055),z+sin(a)*r*.72,r,r*1.16,r,hue,0,a)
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
