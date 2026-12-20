    const edge=d-25
    city(u,1.19,d+1,w+.33,5.62,52,0x77776a)
    city(u,1.64,edge,w+.32,4.51,.65,0x565d5e)
    city(u,3.95,edge+3.2,w+.37,.33,7.31,0xc3b8a2)
    city(u,4.36,edge+.12,w+.31,.45,.38,0x959a94)
    city(u,1.8,edge-.41,.44,4.1,.33,0x848686)
    for(let j of [-1,1]){
     let a=u+j*2
     city(a,5.45,edge+5,.33,2.91,.33,0x514335)
     put('stone',ca*a-sa*(edge+5),7.2+sin(i*2+j)*.5,-sa*a-ca*(edge+5),2.38,1.8+.49*cos(i*3+j),2.06,i%3?0x415d46:0x667f50,az+i)
    }
