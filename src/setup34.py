from pathlib import Path
import json
def read(f):return Path('../src33/'+f).read_text('utf-8-sig')
def save(f,s):Path(f).write_text(s,encoding='utf-8-sig' if f.endswith('.ps1') else 'utf8')
s=read('body.js')
s=s[:s.index('const SPECIES=')]+'const SPECIES=ATLAS_SPECIES\n'+s[s.index('const FISH_ATLAS_IDS='):s.index('function plate(')]+s[s.index('function anatomy('):]
s=s.replace('}else{sample=plate(id);w=sample.width;h=sample.height}',""" }else{
   const [,,sheet,x,y,sx,sy]=SPECIES[id],image=fishSheets[sheet]
   if(!image?.naturalWidth||!sx||!sy)throw Error('Missing atlas: '+name)
   w=sx+10;h=sy+10
   sample=document.createElement('canvas');sample.width=w;sample.height=h
   sample.getContext('2d',{willReadFrequently:true}).drawImage(image,x-5,y-5,w,h,0,0,w,h)
  }""")
s=s[:s.index(' const [fishName,form,bodyDepth]')]+s[s.index(" if(SPECIES[id][0]==='鲤鱼')"):]
save('body.js',s)
s=read('build33.cjs').replace('src33','src34').replace('build33','build34').replace('1.33','1.34')
s=s.replace("()=>read(src+'/body.js')","()=>read(src+'/body.js').replace('ATLAS_SPECIES',()=>JSON.stringify(spec))")
s=s.replace('let source=',"""const spec=JSON.parse(read(src+'/species.json'))
const slots=new Set()
for(const row of Object.values(spec)){
 if(row.length!==2&&row.length!==7)throw Error('Bad atlas record '+row[0])
 const slot=row.length===2?'base'+row[1]:row.slice(2,5).join('/')
 if(slots.has(slot))throw Error('Duplicate fish '+row[0])
 slots.add(slot)
}
if(slots.size!==106)throw Error('Fish count')
let source=""")
s=s[:s.index('const allFishAssets=')]+"""const textures=Array.from({length:Math.max(...Object.values(spec).map(r=>r[2]||0))-5},(_,i)=>embedded('atlases/'+(i+1)+'.png','png'))
"""+s[s.index('const speciesAtlas='):]
s=s[:s.index("+'imgs[2]=")]+"""+'imgs[2]=null;imgs[4]=null;imgs[5]='+JSON.stringify(speciesAtlas)+';imgs.push('+textures.join(',')+');'+
"""+s[s.index("compile(source.replace"):]
save('build34.cjs',s)
save('ui.html',read('ui.html').replace('1.33<span','1.34<span'))
for f in ['package33.ps1','check33.cjs','smoke.cjs']:
 s=read(f).replace('src33','src34').replace('build33','build34').replace('build133','build134').replace('1.33','1.34').replace("code='34'","code='35'")
 save(f.replace('33','34'),s)
