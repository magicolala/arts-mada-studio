const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {createCanvas,Image,loadImage}=require('@napi-rs/canvas');
const source=fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>\n([\s\S]*)<\/script>/)[1];
const tmpCanvas=()=>{const c=createCanvas(1,1);c.toBlob=fn=>fn(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c};
const controls={obsExport:{},obsStatus:{},obsFolder:{value:'C:\\ArtsMada\\Test'},obsScope:{value:'templates'},obsName:{value:'Test Arts Mada'},obsCamera:{checked:true}};
let archive;
const ctx={console,Image,Blob,TextEncoder,Uint8Array,DataView,Map,Set,Math,Date,JSON,Number,atob,globalThis:{},localStorage:{setItem(){}},document:{createElement:()=>tmpCanvas(),getElementById:id=>controls[id]},$:id=>controls[id]};
vm.createContext(ctx);
const head=source.slice(0,source.indexOf('const imageCache='));
const animated=source.slice(source.indexOf('function safeJSON('),source.indexOf("$('html').onclick="));
const clean=source.slice(source.indexOf('function cleanProject('),source.indexOf('let db,library='));
const obs=source.slice(source.indexOf('function obsUuid('),source.indexOf("$('obsExport').onclick="));
vm.runInContext(head+'\n'+animated+'\n'+clean+'\n'+obs+'\nthis.api={renderScene,templates,lower,layer,ticker,motionLayer,MOTION_STYLES,motionActive,officialLogo,ARTS_MADA_LOGO,buildOBSCollection,normalizedFolder,makeArchive,animatedHTML,cleanProject,collectOBSProjects,windowsRelocator,runOBSExport,parsePeople,buildShow,showKey};',ctx);
const api=ctx.api;
(async()=>{
 assert.equal(api.normalizedFolder('C:\\ArtsMada\\Test'),'C:/ArtsMada/Test');assert.equal(api.normalizedFolder('/home/obs/test'),'/home/obs/test');assert.throws(()=>api.normalizedFolder('relative'));assert.throws(()=>api.normalizedFolder('C:\\ArtsMada\\..\\test'));
 const logo=await loadImage(Buffer.from(api.ARTS_MADA_LOGO.split(',')[1],'base64'));assert.equal(logo.width,1278);
 const images=new Map([[api.ARTS_MADA_LOGO,logo]]);
 const c=createCanvas(1920,1080),pixel=(x,y)=>Array.from(c.getContext('2d').getImageData(x,y,1,1).data);
 api.renderScene(c,{layers:[api.lower({backgroundOpacity:0,textOpacity:100,logo:''})]},0,images);assert.equal(pixel(100,920)[3],0);
 api.renderScene(c,{layers:[api.lower({backgroundOpacity:50,textOpacity:100,logo:''})]},0,images);assert.ok(pixel(100,920)[3]>=126&&pixel(100,920)[3]<=129);
 api.renderScene(c,{layers:[api.layer('shape',{x:0,y:0,w:800,h:600,color:'#ff0000',fade:'left',feather:50})]},0,images);
 assert.ok(pixel(0,200)[3]<5);assert.ok(pixel(200,200)[3]>110&&pixel(200,200)[3]<145);assert.equal(pixel(500,200)[3],255);
 api.renderScene(c,{layers:[api.layer('shape',{x:0,y:0,w:800,h:600,color:'#0000ff'}),api.layer('shape',{x:0,y:0,w:800,h:600,color:'#ff0000',fade:'left',feather:50})]},0,images);assert.ok(pixel(0,200)[2]>245,'Fade must not erase the layer below');assert.ok(pixel(500,200)[0]>245);
 api.renderScene(c,{layers:[api.officialLogo()]},0,images);assert.ok(pixel(1700,120)[3]>0);
 // Each broadcast effect evolves over time and freezes at zero speed.
 for(const [style] of api.MOTION_STYLES){
   const l=api.motionLayer({motionStyle:style}),p={layers:[l]};
   api.renderScene(c,p,0,images);const first=c.toBuffer('image/png');
   api.renderScene(c,p,6,images);assert.notDeepEqual(first,c.toBuffer('image/png'),style+' moves');
   l.motionSpeed=0;assert.equal(api.motionActive(l),false);
   api.renderScene(c,p,0,images);const still=c.toBuffer('image/png');
   api.renderScene(c,p,6,images);assert.deepEqual(still,c.toBuffer('image/png'),style+' freezes');
   l.motionIntensity=0;l.opacity=100;api.renderScene(c,p,6,images);assert.deepEqual(pixel(50,50),pixel(1800,1000),style+' zero intensity is flat');
 }
 const backdrop=api.motionLayer({motionStyle:'ribbons',opacity:50,motionSpeed:82,motionAccent:'#135dab',motionIntensity:72});
 api.renderScene(c,{layers:[backdrop]},3,images);assert.ok(pixel(900,400)[3]>=126&&pixel(900,400)[3]<=129,'background layer alpha composites once');
 const bandMotion=api.lower({motionStyle:'waves',backgroundOpacity:50,logo:''});
 api.renderScene(c,{layers:[bandMotion]},3,images);assert.equal(pixel(10,10)[3],0,'no paint outside band');assert.ok(pixel(100,870)[3]>=126&&pixel(100,870)[3]<=129,'inline alpha composites once');
 const project={name:'Test </script>',layers:[backdrop,api.lower({text:'Test </script>',backgroundOpacity:30,textOpacity:90,fade:'right',feather:20,motionStyle:'studio'}),api.ticker()]};

 const cleaned=api.cleanProject(project);assert.equal(cleaned.layers[1].backgroundOpacity,30);assert.equal(cleaned.layers[1].fade,'right');assert.equal(cleaned.layers[1].textOpacity,90);assert.equal(cleaned.layers[0].motionStyle,'ribbons');assert.equal(cleaned.layers[0].motionSpeed,82);assert.equal(cleaned.layers[0].motionAccent,'#135dab');assert.equal(cleaned.layers[0].motionIntensity,72);assert.equal(cleaned.layers[1].motionStyle,'studio');
 const html=api.animatedHTML(cleaned);const exported=html.match(/<script>([\s\S]*)<\/script>/)[1];new vm.Script(exported);assert.ok(!exported.includes('Test </script>'));assert.ok(exported.includes('project.layers.some(motionActive)'));assert.ok(exported.includes('function paintBackgroundMotion'));
 const coll=api.buildOBSCollection('Test',[{name:'Bandeau',file:'01-bandeau'}],'C:/ArtsMada/Test/assets/',true);
 assert.equal(coll.scene_order.length,3);assert.equal(coll.current_scene,'00 — Plateau');
 const byName=new Map(coll.sources.map(s=>[s.name,s]));
 for(const s of coll.sources.filter(s=>s.id==='scene'))for(const item of s.settings.items){assert.equal(item.source_uuid,byName.get(item.name).uuid)}
 assert.ok(coll.sources.every(s=>/^[0-9a-f]{8}-/.test(s.uuid)));
 assert.ok(api.windowsRelocator().includes('Arts_Mada_IMPORT.json'));
 ctx.imageCache=images;ctx.loadImage=async url=>{if(!images.has(url))images.set(url,await loadImage(Buffer.from(url.split(',')[1],'base64')))};
 ctx.readLibrary=async()=>[{id:'saved-1',project:{name:'Invité sauvegardé',layers:[api.lower({text:'Sophie Martin'})]}}];
 ctx.project=project;ctx.savedId=null;ctx.checklistText=()=> '[ ] Test checklist';
 ctx.download=async (blob,name)=>{archive=blob;assert.ok(name.endsWith('.zip'))};
 await api.runOBSExport();assert.ok(archive,controls.obsStatus.textContent);fs.writeFileSync('/tmp/artsmada-obs-test.zip',Buffer.from(await archive.arrayBuffer()));
 // Assistant d’émission : lecture des invités, ordre et contenu des scènes, pack limité à l’émission.
 assert.deepEqual(JSON.parse(JSON.stringify(api.parsePeople('Rabah Bahloul ; Directeur\n\n  Jean-Louis Durand - Écrivain\nJudith Brunel, Chroniqueuse, juriste\nPatrick Moles'))),[{name:'Rabah Bahloul',role:'Directeur'},{name:'Jean-Louis Durand',role:'Écrivain'},{name:'Judith Brunel',role:'Chroniqueuse, juriste'},{name:'Patrick Moles',role:''}]);
 assert.throws(()=>api.buildShow({name:'  ',scenes:['opening']}),/nom de l’émission/);
 assert.throws(()=>api.buildShow({name:'Test',scenes:['bands']}),/au moins une personne/);
 const show=api.buildShow({name:'Les Rendez-vous  du mystère',host:'Emma Leroy',guests:'Rabah Bahloul ; Directeur\nJudith Brunel ; Chroniqueuse juridique',look:'static',bandStyle:'minimal',ticker:'Chaque samedi à 14 h',scenes:['opening','waiting','direct','bands','pause','end']});
 assert.equal(show.key,'les rendez-vous du mystère');
 assert.deepEqual(JSON.parse(JSON.stringify(show.scenes.map(s=>s.name.split(' · ')[1]))),['01 Générique','02 Attente','03 Direct','04 Synthé Emma Leroy','05 Synthé Rabah Bahloul','06 Synthé Judith Brunel','07 Défilant','08 Interruption','09 Fin']);
 const hostBand=show.scenes[3].layers[0];assert.equal(hostBand.type,'band');assert.equal(hostBand.text,'EMMA LEROY');assert.equal(hostBand.sub,'Présentation');assert.equal(hostBand.show,'Les Rendez-vous du mystère');assert.equal(hostBand.style,'minimal');
 assert.equal(show.scenes[0].layers.at(-1).text,'LES RENDEZ-VOUS DU MYSTÈRE');assert.equal(show.scenes[6].layers[0].type,'ticker');
 for(const s of show.scenes){const p=api.cleanProject(s);api.renderScene(c,p,0,images);assert.ok(p.layers.some(l=>!l.hidden),s.name)}
 const animatedShow=api.buildShow({name:'Ici on en parle',guests:'Anne Martin ; Autrice',look:'motion',scenes:['opening','bands']});
 assert.equal(animatedShow.scenes[0].layers[0].type,'motion');assert.equal(animatedShow.scenes[1].layers[0].motionStyle,'waves');assert.equal(animatedShow.scenes.length,2);
 const records=show.scenes.map((p,i)=>({id:'s'+i,show:{id:show.key,name:show.show,order:i},project:api.cleanProject(p)})).reverse();
 const edited={...records.at(-1).project,name:'Générique retouché'};
 const picked=api.collectOBSProjects('show:'+show.key,[...records,{id:'other',project:{name:'Autre',layers:[api.lower()]}}],edited,'s0');
 assert.equal(picked.length,9);assert.equal(picked[0].name,'Générique retouché');assert.ok(picked[1].name.endsWith('02 Attente'));assert.ok(picked.every(p=>p.name!=='Autre'));
 assert.throws(()=>api.collectOBSProjects('show:inconnue',records,edited,null),/plus de scène/);
 console.log(controls.obsStatus.textContent);
 console.log('PASS : six animations, gel à 0 %, alpha global et intégré, sauvegarde JSON, HTML autonome, référence UUID, ZIP et assistant d’émission.');
})().catch(err=>{console.error(err);process.exit(1)});
