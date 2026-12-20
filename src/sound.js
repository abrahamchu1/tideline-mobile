// Public domain: gradha, Bathtub water splashes. CC0: Pycnonotus sinensis call.
// Gull segments by Tony Phillips, CC BY 3.0, trimmed, filtered and normalized.
window.TideSound=(()=>{
 const samples=SAMPLE_BANK, cache={},last={},random=Math.random
 function cue(ac,key,pan,gain,rate=1,offset=0,length=9){
  if(!ac||ac.state!=='running')return
  if(!cache[key]){
   let bytes=atob(samples[key]),buf=ac.createBuffer(1,bytes.length/2,22050),data=buf.getChannelData(0)
   for(let j=0;j<data.length;j++)data[j]=((bytes.charCodeAt(j*2)|bytes.charCodeAt(j*2+1)<<8)<<16>>16)/32768
   cache[key]=buf
  }
  let src=ac.createBufferSource(),p=ac.createStereoPanner(),g=ac.createGain(),at=ac.currentTime
  src.buffer=cache[key];src.playbackRate.value=rate;p.pan.value=pan
  const dur=Math.min(length,src.buffer.duration-offset)/rate
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(gain,at+.006);g.gain.setValueAtTime(gain,at+dur*.71);g.gain.linearRampToValueAtTime(0,at+dur)
  src.connect(g).connect(p).connect(ac.destination);src.start(at,offset);src.stop(at+dur)
 }
 function water(ac,pan,strength,distance,kind){
  const at=ac.currentTime
  if(last.ctx!==ac){last.ctx=ac;last.step=last.land=last.burst=last.fight=0}
  if(at<(last[kind]||0))return
  last[kind]=at+({burst:.095,fight:.135,step:.17,land:.06}[kind])
  const list={burst:[0,3,9,4],fight:[2,5,6,7,8],step:[1,3,4,9],land:[0,1,5,7]}[kind]
  let n=list[Math.floor(random()*list.length)]
  if(last.clip===n)n=list[(list.indexOf(n)+1)%list.length]
  last.clip=n
  let vol=Math.min(.85,strength*(kind==='fight'?.52:.63))/(1+distance*.5)
  cue(ac,'water'+n,pan,kind==='burst'?vol*.1:vol,(kind==='step'?1.18:kind==='land'?.79:.94)+random()*.17,0,kind==='burst'?.57:kind==='step'?.33:kind==='fight'?.78:1.35)
 }
 let wait=1,prev=''
 function birds(ac,dt,site,season,coast,tropical,other){
  let id=site+season
  if(prev!==id){wait=1.1;prev=id}
  wait-=dt;if(wait>0)return
  let spring=season==='春',winter=season==='冬',summer=season==='夏',pan=random()*1.46-.73
  let w=random(),regional=(site*7%11)/11
  if(coast){
   const harbour=[2,7,18,20].includes(site),island=[4,8,11,12,13,14].includes(site)
   const variant=w<(winter?.035:summer?.41:.19)*(island?1.55:harbour?.46:1)?2:Number(w>(winter?.74:summer?.56:.49))
   cue(ac,'gull'+variant,pan,(harbour?.14:.2)+random()*.08,.81+.23*regional+random()*.12)
   wait=(winter?6:summer?12:8)+random()*8+regional*3
  }else{
   if(tropical&&w<(winter?.34:.67))cue(ac,'bulbul'+Number(random()<.48),pan,.23,.93+random()*.15)
   else other(ac.currentTime+.03,pan,.38+random()*.18,season,regional)
   wait=(winter?12:spring?3.4:summer?5:7)+random()*5+regional*2
  }
 }
 return {water,birds}
})()
