import {createRequire} from "node:module"; const {chromium}=createRequire(import.meta.url)("playwright");
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
// Parcours complet de l’assistant d’émission : formulaire, bibliothèque, mémoire du formulaire et pack OBS de l’émission.
const here=path.dirname(fileURLToPath(import.meta.url));
const shots=process.env.SHOW_SCREENSHOTS||'';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1440,height:960},acceptDownloads:true});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
page.on('dialog',d=>d.accept());
await page.goto(pathToFileURL(path.join(here,'index.html')).href);await page.waitForSelector('#prop-text');
await page.getByRole('button',{name:'✨ Assistant d’émission'}).click();
assert.ok(await page.locator('#showDialog').evaluate(d=>d.open));
assert.equal(await page.locator('#showBandStyleWrap').isVisible(),false,'style des synthés masqué en magazine');
await page.locator('#showCreate').click();
assert.match(await page.locator('#showError').textContent(),/nom de l’émission/);
await page.locator('#showName').fill('Ici on en parle');
assert.equal(await page.locator('#showError').textContent(),'');
await page.locator('#showSpecial').fill('Spéciale Noël');
await page.locator('#showHost').fill('Emma Courrège');
await page.locator('#showHostRole').fill('Présentatrice');
await page.locator('#showGuests').fill('Rabah Bahloul ; Président et fondateur d’Arts Mada\nJudith Brunel ; Chroniqueuse juridique\nPatrick Moles - Comédien');
await page.locator('#showPhone').fill('Jean-Louis Triebe');
await page.locator('#showTopics').fill('Bonnes résolutions\nVitraux de Notre-Dame ; Claire Tabouret et l’atelier Simon-Marq\nTendance JOMO');
await page.locator('#showCredit').fill('Cédric Oloa');
await page.locator('#showLook').selectOption('magazine-motion');
if(shots)await page.locator('#showDialog').screenshot({path:path.join(shots,'assistant.png')});
await page.locator('#showCreate').click();
await page.getByText('13 scènes créées pour « Ici on en parle »',{exact:false}).waitFor();
assert.equal(await page.locator('#showDialog').evaluate(d=>d.open),false);
assert.equal(await page.locator('#libraryCount').textContent(),'13 création(s)');
assert.equal(await page.locator('#obsScope').inputValue(),'show:ici on en parle');
assert.equal(await page.locator('#obsName').inputValue(),'Arts Mada — Ici on en parle');
assert.equal(await page.locator('#projectName').inputValue(),'Ici on en parle · 01 Ouverture');
const names=await page.locator('#library .library-row strong').allTextContents();
assert.deepEqual(names.map(n=>n.split(' · ').slice(1).join(' · ')),['01 Ouverture','02 Plateau','03 Synthé Emma Courrège','04 Synthé Rabah Bahloul','05 Synthé Judith Brunel','06 Synthé Patrick Moles','07 Téléphone Jean-Louis Triebe','08 Sujet 1 · Bonnes résolutions','09 Sujet 2 · Vitraux de Notre-Dame','10 Sujet 3 · Tendance JOMO','11 À retenir','12 Pause','13 Fin']);
if(shots)await page.screenshot({path:path.join(shots,'apres-creation.png')});
// Chaque scène générée se charge et s’affiche ; captures pour la relecture visuelle.
for(let i=0;i<names.length;i++){
  await page.locator('#library .library-row').nth(i).getByRole('button',{name:'Charger'}).click();
  await page.waitForFunction(n=>document.querySelector('#projectName').value===n,names[i]);
  if(shots){await page.waitForTimeout(150);await page.locator('#canvas').screenshot({path:path.join(shots,String(i+1).padStart(2,'0')+'.png')})}
}
// Une scène retouchée puis enregistrée reste rattachée à son émission.
await page.locator('#library .library-row').nth(3).getByRole('button',{name:'Charger'}).click();
await page.getByRole('button',{name:'Synthé — RABAH BAHLOUL',exact:true}).click();
await page.waitForFunction(()=>document.querySelector('#prop-text')?.value==='RABAH BAHLOUL');
await page.locator('#prop-sub').fill('Président et fondateur de Radio Arts Mada');
await page.locator('#save').click();await page.getByText('Création enregistrée dans la bibliothèque.').waitFor();
await page.reload();await page.waitForSelector('#prop-text');
await page.waitForFunction(()=>[...document.querySelectorAll('#obsScope option')].some(o=>o.value==='show:ici on en parle'&&o.textContent.includes('13 scènes')));
// Le formulaire se souvient de la dernière émission.
await page.getByRole('button',{name:'✨ Assistant d’émission'}).click();
assert.equal(await page.locator('#showName').inputValue(),'Ici on en parle');
assert.equal(await page.locator('#showTopics').inputValue(),'Bonnes résolutions\nVitraux de Notre-Dame ; Claire Tabouret et l’atelier Simon-Marq\nTendance JOMO');
assert.equal(await page.locator('#showLook').inputValue(),'magazine-motion');
await page.locator('#showLook').selectOption('static');assert.equal(await page.locator('#showBandStyleWrap').isVisible(),true);
await page.locator('#showCancel').click();
await page.locator('#obsScope').selectOption('show:ici on en parle');
const [download]=await Promise.all([page.waitForEvent('download',{timeout:180000}),page.locator('#obsExport').click()]);
const json=(await fs.readFile(await download.path())).toString('utf8');
const order=['01 — Ici on en parle · 01 Ouverture','04 — Ici on en parle · 04 Synthé Rabah Bahloul','13 — Ici on en parle · 13 Fin'].map(n=>json.search(new RegExp('"name": ?"'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'"')));
assert.ok(order.every(i=>i>0)&&order[0]<order[1]&&order[1]<order[2],'scènes de l’émission dans l’ordre du pack');
assert.ok(json.includes('Président et fondateur de Radio Arts Mada'),'retouche incluse dans le pack');
assert.match(await page.locator('#obsStatus').textContent(),/13 compositions/);
await browser.close();assert.deepEqual(errors,[]);
console.log('PASS : assistant d’émission magazine, 13 scènes ordonnées, retouche rattachée, mémoire du formulaire, pack OBS de l’émission, zéro erreur JS.');
