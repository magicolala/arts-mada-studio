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
vm.runInContext(head+'\n'+animated+'\n'+clean+'\n'+obs+'\nthis.api={renderScene,templates,lower,layer,ticker,motionLayer,MOTION_STYLES,motionActive,officialLogo,ARTS_MADA_LOGO,buildOBSCollection,normalizedFolder,makeArchive,animatedHTML,cleanProject,collectOBSProjects,windowsRelocator,runOBSExport,parsePeople,buildShow,showKey,magCard,magBar,magBand,magPhone};',ctx);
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
 // Assistant d’émission : lecture des lignes, conducteur magazine, variante classique, pack limité à l’émission.
 assert.deepEqual(JSON.parse(JSON.stringify(api.parsePeople('Rabah Bahloul ; Directeur\n\n  Jean-Louis Durand - Écrivain\nJudith Brunel, Chroniqueuse, juriste\nPatrick Moles'))),[{name:'Rabah Bahloul',role:'Directeur'},{name:'Jean-Louis Durand',role:'Écrivain'},{name:'Judith Brunel',role:'Chroniqueuse, juriste'},{name:'Patrick Moles',role:''}]);
 assert.throws(()=>api.buildShow({name:'  ',scenes:['opening']}),/nom de l’émission/);
 assert.throws(()=>api.buildShow({name:'Test',scenes:['bands','topics']}),/Rien à créer/);
 const all=['opening','waiting','direct','plateau','bands','phone','topics','recap','pause','end'];
 const show=api.buildShow({name:'Ici on  en parle',special:'Spéciale Noël',host:'Emma Courrège',guests:'Rabah Bahloul ; Président et fondateur d’Arts Mada\nJudith Brunel ; Chroniqueuse juridique',phone:'Jean-Louis Triebe',topics:'Bonnes résolutions\nVitraux de Notre-Dame ; Claire Tabouret',credit:'Cédric Oloa',ticker:'Chaque samedi à 15 h',scenes:all.filter(s=>!['waiting','direct'].includes(s))});
 assert.equal(show.key,'ici on en parle');
 assert.deepEqual(JSON.parse(JSON.stringify(show.scenes.map(s=>s.name.split(' · ').slice(1).join(' · ')))),['01 Ouverture','02 Plateau','03 Synthé Emma Courrège','04 Synthé Rabah Bahloul','05 Synthé Judith Brunel','06 Téléphone Jean-Louis Triebe','07 Sujet 1 · Bonnes résolutions','08 Sujet 2 · Vitraux de Notre-Dame','09 Défilant','10 À retenir','11 Pause','12 Fin']);
 const [opening]=show.scenes[0].layers;assert.equal(opening.style,'magazine');assert.equal(opening.text,'ICI ON EN PARLE');assert.equal(opening.sub,'Spéciale Noël  •  Avec Emma Courrège');assert.equal(opening.color,'#d8b46a');
 const [bar,synthe]=show.scenes[3].layers;assert.equal(bar.style,'bar');assert.equal(bar.text,'ICI ON EN PARLE');assert.equal(bar.sub,'Avec Emma Courrège');assert.equal(bar.show,'Culture / Société / Actualité');
 assert.equal(synthe.style,'magazine');assert.equal(synthe.text,'RABAH BAHLOUL');assert.equal(synthe.sub,'Président et fondateur d’Arts Mada');
 const phone=show.scenes[5].layers;assert.deepEqual(JSON.parse(JSON.stringify(phone.map(l=>l.style))),['bar','phone','magazine']);assert.equal(phone[2].sub,'Intervention téléphonique');
 assert.equal(show.scenes[7].layers[0].sub,'Claire Tabouret');assert.equal(show.scenes[6].layers[0].sub,'Culture / Société / Actualité');
 assert.equal(show.scenes[11].layers[0].sub,'Présentation : Emma Courrège\nRéalisation technique : Cédric Oloa');
 // Chaque scène se rend, survit au nettoyage JSON et produit un HTML autonome valide.
 for(const s of show.scenes){const p=api.cleanProject(s);assert.deepEqual(JSON.parse(JSON.stringify(p.layers.map(l=>l.style))),JSON.parse(JSON.stringify(s.layers.map(l=>l.style))),s.name);api.renderScene(c,p,0,images);new vm.Script(api.animatedHTML(p).match(/<script>([\s\S]*)<\/script>/)[1])}
 // Rendu magazine : carton opaque, bandeau opaque sous y=940 et transparent au-dessus, badge téléphone animé.
 api.renderScene(c,{layers:[api.magCard('TEST','Sous-titre','Émission')]},0,images);assert.equal(pixel(600,700)[3],255);assert.deepEqual(pixel(1900,500).slice(0,3),[0xb5,0x14,0x3b]);
 api.renderScene(c,{layers:[api.magBar('Ici on en parle','Avec Emma')]},0,images);assert.equal(pixel(800,1000)[3],255);assert.equal(pixel(800,900)[3],0);assert.equal(pixel(1700,1000)[0],0xb5);assert.ok(pixel(117,1000)[3]>0,'logo');
 assert.equal(api.motionActive(api.magPhone('Test')),true);assert.equal(api.motionActive(api.magBar('Test')),false);
 const classic=api.buildShow({name:'Les Rendez-vous du mystère',host:'Emma Leroy',look:'motion',bandStyle:'minimal',scenes:['opening','bands','end']});
 assert.equal(classic.scenes[0].layers[0].type,'motion');assert.equal(classic.scenes[1].layers.length,1);assert.equal(classic.scenes[1].layers[0].style,'minimal');assert.equal(classic.scenes[2].layers.at(-1).sub,'Présentation : Emma Leroy');
 const records=show.scenes.map((p,i)=>({id:'s'+i,show:{id:show.key,name:show.show,order:i},project:api.cleanProject(p)})).reverse();
 const edited={...records.at(-1).project,name:'Ouverture retouchée'};
 const picked=api.collectOBSProjects('show:'+show.key,[...records,{id:'other',project:{name:'Autre',layers:[api.lower()]}}],edited,'s0');
 assert.equal(picked.length,12);assert.equal(picked[0].name,'Ouverture retouchée');assert.ok(picked[1].name.endsWith('02 Plateau'));assert.ok(picked.every(p=>p.name!=='Autre'));
 assert.throws(()=>api.collectOBSProjects('show:inconnue',records,edited,null),/plus de scène/);
 console.log(controls.obsStatus.textContent);
 console.log('PASS : six animations, gel à 0 %, alpha global et intégré, sauvegarde JSON, HTML autonome, référence UUID, ZIP et assistant d’émission.');
})().catch(err=>{console.error(err);process.exit(1)});
