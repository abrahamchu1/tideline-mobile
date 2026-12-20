const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..'),src=__dirname,tools=process.argv[2]||path.resolve('work/tideline-tools'),esbuild=require(path.join(tools,'node_modules/esbuild'));
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replaceAll('\r','');
const credits='<details style="position:fixed;bottom:4px;right:6px;z-index:9999;font:12px system-ui;color:white;background:#0b263bcc;border-radius:6px;padding:4px;max-width:70vw"><summary>音源</summary>海鸥录音 Chroicocephalus philadelphia / Larus atricilla · Tony Phillips · CC BY 3.0<br>https://commons.wikimedia.org/wiki/File:Chroicocephalus_philadelphia.ogg<br>https://commons.wikimedia.org/wiki/File:Larus_atricilla.ogg<br>https://creativecommons.org/licenses/by/3.0/<br>白头鹎 Pycnonotus sinensis call · CC0<br>水花 Bathtub water splashes · gradha · 公有领域<br>录音经过剪辑、滤波及音量调整。</details>';
const sound=read(src+'/sound.js').replace('SAMPLE_BANK',()=>read(src+'/samples.json'));
const journal='/* Chroicocephalus philadelphia and Larus atricilla by Tony Phillips, trimmed, filtered and normalized. https://commons.wikimedia.org/wiki/File:Chroicocephalus_philadelphia.ogg https://commons.wikimedia.org/wiki/File:Larus_atricilla.ogg https://creativecommons.org/licenses/by/3.0/ */'+read(src+'/tide-journal.js')+';\n'+sound;
const embedded=(file,mime)=>JSON.stringify('data:image/'+mime+';base64,'+fs.readFileSync(src+'/'+file).toString('base64'));
function replaceOnce(s,a,b){if(s.split(a).length!==2)throw Error('Expected unique target '+a.slice(0,80));return s.replace(a,()=>b)}
function compile(s){return esbuild.buildSync({stdin:{contents:s,resolveDir:tools},bundle:true,minify:true,write:false,target:'chrome100'}).outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}
const spec=JSON.parse(read(src+'/species.json'))
const slots=new Set()
for(const row of Object.values(spec)){
 if(row.length!==2&&row.length!==7)throw Error('Bad atlas record '+row[0])
 const slot=row.length===2?'base'+row[1]:row.slice(2,5).join('/')
 if(slots.has(slot))throw Error('Duplicate fish '+row[0])
 slots.add(slot)
}
if(slots.size!==106)throw Error('Fish count')
let source=(read(src+'/main.js').replace('//NATURE',()=>read(src+'/nature.js')+'\n'+read(src+'/stone.js').replace('MINERAL_DATA',read(src+'/mineral.dat')))+'\n'+read(src+'/play.js')).replace('//BODY',()=>read(src+'/body.js').replace('ATLAS_SPECIES',()=>JSON.stringify(spec)));
let old=read(process.env.TIDELINE_TEMPLATE||path.join(root,'摸鱼-1.11.html')),script=old.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1],prefix=script.slice(0,script.indexOf('(()=>'));
const qa=process.argv.includes('--qa');if(qa)source+='\n'+read(src+'/qa132.js')+'\n'+read(src+'/audit.js');
const capture=process.argv.includes('--capture');
const covers24=Array.from({length:15},(_,i)=>capture||i===7?'':'data:image/jpeg;base64,'+fs.readFileSync(src+'/covers/'+i+'.jpg').toString('base64'));
prefix=prefix.slice(0,prefix.indexOf('const views='))+'const views='+JSON.stringify(covers24)+prefix.slice(prefix.indexOf('],imgs=[')+1);
if(capture)source+='\n'+read(src+'/capture.js');

const textures=Array.from({length:Math.max(...Object.values(spec).map(r=>r[2]||0))-5},(_,i)=>embedded('atlases/'+(i+1)+'.png','png'))
const speciesAtlas='data:image/png;base64,'+fs.readFileSync(src+'/fish-atlas.png').toString('base64');

let grab=read(src+'/ui.html')+'<script>'+journal+'</script><script>'+prefix+'imgs[2]=null;imgs[4]=null;imgs[5]='+JSON.stringify(speciesAtlas)+';imgs.push('+textures.join(',')+');'+
compile(source.replace('SHELL_ATLAS',()=>embedded('shells.png','png')))+'</script></html>';
if(capture){fs.writeFileSync(root+'/build34/scene.html',grab);process.exit(0)}
fs.writeFileSync(root+(qa?'/build34/test.html':'/摸鱼-1.34.html'),grab);
