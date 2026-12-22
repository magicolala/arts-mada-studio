const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {createCanvas,Image,loadImage}=require('@napi-rs/canvas');
const file=fs.readFileSync(__dirname+'/index.html','utf8'),js=file.match(/<script>\n([\s\S]*)<\/script>/)[1];
const context={globalThis:{},Date,Math,Number,console,Image,Map};
vm.createContext(context);
vm.runInContext(js.slice(0,js.indexOf('const imageCache='))+'\nthis.api={renderScene,templates,lower,layer,ticker,card};',context);
const {renderScene,templates,lower,layer,ticker,card}=context.api;
const c=createCanvas(1920,1080),ctx=c.getContext('2d'),images=new Map(),sample=createCanvas(80,40);
sample.getContext('2d').fillStyle='#00ff77';sample.getContext('2d').fillRect(0,0,80,40);
(async()=>{const img=await loadImage(sample.toBuffer('image/png'));
images.set('sample',img);
for(const t of templates){renderScene(c,{layers:t.make()},0,images);const data=c.toBuffer('image/png');assert.equal(data.readUInt32BE(16),1920);assert.equal(data.readUInt32BE(20),1080)}
renderScene(c,{layers:[lower()]},0,images);assert.equal(ctx.getImageData(0,0,1,1).data[3],0);assert.ok(ctx.getImageData(110,900,1,1).data[3]>0);
const p={layers:[ticker()]};renderScene(c,p,0,images);const a=Buffer.from(ctx.getImageData(400,978,1400,102).data);renderScene(c,p,2,images);assert.notDeepEqual(a,Buffer.from(ctx.getImageData(400,978,1400,102).data));
renderScene(c,{layers:[layer('image',{src:'sample',x:100,y:100,w:400,h:200})]},0,images);assert.equal(ctx.getImageData(200,150,1,1).data[1],255);
renderScene(c,{layers:card('LES RENDEZ-VOUS\nDU MYSTÈRE','Avec Patricia Doré')},0,images);assert.equal(ctx.getImageData(0,0,1,1).data[3],255);
console.log('PASS : '+templates.length+' modèles rendus en Full HD, transparence, titre, défilement, calque image.');

})().catch(err=>{console.error(err);process.exit(1)});
