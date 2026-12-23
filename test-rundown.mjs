import {createRequire} from "node:module"; const {chromium}=createRequire(import.meta.url)("playwright");
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
// Parcours du conducteur : l’animatrice remplit le formulaire, envoie le lien ; la régie l’ouvre et crée les scènes OBS.
const here=path.dirname(fileURLToPath(import.meta.url));
const shots=process.env.SHOW_SCREENSHOTS||'';
const url=pathToFileURL(path.join(here,'index.html')).href;
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const errors=[];
async function open(ctx,hash){const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());await page.goto(url+hash);await page.waitForSelector('#prop-text',{state:'attached'});return page}

// Côté animatrice.
const host=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await open(host,'#conducteur');
assert.ok(await page.locator('#rundownView').isVisible(),'le conducteur s’ouvre depuis le lien #conducteur');
assert.equal(await page.locator('main').isVisible(),false,'le studio est masqué');
await page.getByRole('radio',{name:/Ici on en parle/}).click();
assert.equal(await page.locator('#rdName').inputValue(),'Ici on en parle');
assert.equal(await page.locator('#rdHost').inputValue(),'Emma Courrège');
assert.equal(await page.locator('#rdList > li').count(),8,'déroulé type du modèle');
await page.locator('#rdDate').fill('2026-12-27');
await page.locator('#rdStart').fill('15:00');
await page.locator('#rdSpecial').fill('Spéciale fin d’année');
// Invités : Entrée passe à la ligne suivante.
await page.getByRole('button',{name:'+ Ajouter un invité'}).click();
await page.getByLabel('Nom de l’invité 1').fill('Rabah Bahloul');
await page.getByLabel('Fonction de l’invité 1').fill('Président et fondateur d’Arts Mada');
await page.getByLabel('Fonction de l’invité 1').press('Enter');
await page.getByLabel('Nom de l’invité 2').fill('Judith Brunel, avocate');
await page.getByLabel('Fonction de l’invité 2').fill('Chroniqueuse juridique');
assert.match(await page.locator('.rd-t-tour .rd-hint').textContent(),/Emma Courrège, Rabah Bahloul, Judith Brunel, avocate/);
// Sujets : titres, précision, note régie.
const topics=page.locator('#rdList > li.rd-t-topic');
await topics.nth(0).getByLabel('Titre du sujet').fill('Bilan culturel de l’année');
await topics.nth(1).getByLabel('Titre du sujet').fill('Les vitraux de Notre-Dame');
await topics.nth(1).getByLabel('Précision à l’écran').fill('Claire Tabouret et l’atelier Simon-Marq');
await topics.nth(1).getByRole('button',{name:'+ Note pour la régie'}).click();
await topics.nth(1).getByLabel(/Note pour la régie/).fill('Lancer le reportage photo');
let warn=await page.locator('#rdChecks .warn').allTextContents();
assert.ok(warn.some(t=>/Sujet 3 : ajoute un titre/.test(t)),'le sujet sans titre est signalé');
await page.locator('#rdChecks .warn',{hasText:'Sujet 3'}).click();
await page.keyboard.type('Résolutions 2027');
// Ajout d’un intervenant au téléphone : il se place avant la fin, avec son champ prêt.
await page.locator('#rdAddBar').getByRole('button',{name:'Téléphone'}).click();
await page.keyboard.type('Jean-Louis Triebe');
const order=await page.locator('#rdList > li').evaluateAll(l=>l.map(x=>x.className.match(/rd-t-(\w+)/)[1]));
assert.deepEqual(order,['opening','tour','topic','topic','pause','topic','recap','phone','end']);
// Déplacer le téléphone avant « À retenir », allonger un sujet, puis horaires.
await page.locator('#rdList > li.rd-t-phone').getByRole('button',{name:'Monter'}).click();
await topics.nth(0).getByRole('button',{name:'Une minute de plus'}).click();
assert.match(await page.locator('#rdList > li').nth(6).getAttribute('class'),/rd-t-phone/);
const times=await page.locator('#rdList .rd-at').allTextContents();
assert.deepEqual(times,['15:00','15:01','15:06','15:22','15:37','15:39','15:54','16:02','16:05']);
assert.match(await page.locator('#rdDurText').textContent(),/1 h 06 sur 1 h prévues · dépasse de 6 min/);
assert.match(await page.locator('#rdClock').textContent(),/15h00 → 16h06/);
await topics.nth(0).getByRole('button',{name:'Une minute de moins'}).click();
await page.locator('#rdList > li.rd-t-pause').getByRole('button',{name:'Supprimer la séquence'}).click();
assert.equal(await page.locator('#rdList > li').count(),8);
await page.locator('#rdToast').getByRole('button',{name:'Annuler'}).click();
assert.equal(await page.locator('#rdList > li').count(),9,'annuler restaure la séquence');
await page.locator('#rdTarget').selectOption('90');
warn=await page.locator('#rdChecks .warn').allTextContents();
assert.deepEqual(warn,[],'plus rien à corriger : '+warn.join(' | '));
assert.match(await page.locator('#rdScenes').textContent(),/^12 scènes OBS/);
if(shots){await page.screenshot({path:path.join(shots,'conducteur.png'),fullPage:true})}
// Mémoire : recharger la page garde tout.
await page.waitForTimeout(500);
await page.reload();await page.waitForSelector('#rdList > li');
assert.equal(await page.locator('#rdList > li').count(),9);
assert.equal(await page.getByLabel('Nom de l’invité 2').inputValue(),'Judith Brunel, avocate');
assert.match(await page.locator('#rdSaved').textContent()+await page.locator('#rdPick option:checked').textContent(),/Ici on en parle — 27\/12\/2026/);
// Modèle personnel et semaine suivante.
await page.getByRole('button',{name:'Enregistrer comme modèle'}).click();
assert.equal(await page.locator('.rd-preset').count(),3);
await page.getByRole('button',{name:'Envoyer à la régie'}).click();
const link=await page.locator('#rdLink').inputValue();
assert.match(link,/#conducteur=[\w-]+$/);
await page.getByRole('button',{name:'Préparer la semaine suivante'}).click();
assert.equal(await page.locator('#rdDate').inputValue(),'2027-01-03');
assert.equal(await page.locator('#rdList > li').count(),9);
assert.equal(await page.locator('#rdList > li.rd-t-topic').first().getByLabel('Titre du sujet').inputValue(),'','sujets vidés');
assert.equal(await page.getByLabel('Nom de l’invité 1').inputValue(),'Rabah Bahloul','équipe gardée');
assert.equal(await page.locator('#rdPick option').count(),2);
// Feuille imprimable.
await page.locator('#rdPick').selectOption({index:1});
await page.evaluate(()=>rdBuildSheet());
const sheet=await page.locator('#printSheet').innerText();
assert.match(sheet,/Conducteur — Ici on en parle · Spéciale fin d’année/);
assert.match(sheet,/15:538 minTéléphone · Jean-Louis Triebe10/);
assert.match(sheet,/Tour de table02, 03, 04, 05/);assert.match(sheet,/Lancer le reportage photo07/);
// Mobile.
if(shots){const m=await host.newPage();await m.setViewportSize({width:390,height:844});await m.goto(url+'#conducteur');await m.waitForSelector('#rdList > li');await m.screenshot({path:path.join(shots,'conducteur-mobile.png'),fullPage:true});await m.close()}

// Côté régie : autre navigateur, ouvre le lien, crée les scènes.
const regie=await browser.newContext({viewport:{width:1440,height:1000}});
const rp=await open(regie,'#conducteur='+link.split('#conducteur=')[1]);
await rp.waitForSelector('#rdList > li');
assert.match(await rp.locator('#rdToast').textContent(),/Conducteur reçu : Ici on en parle — 27\/12\/2026/);
assert.equal(new URL(rp.url()).hash,'#conducteur','le lien est nettoyé');
assert.equal(await rp.locator('#rdList > li').count(),9);
await rp.locator('#rdRegie summary').click();
await rp.locator('#rdLook').selectOption('magazine-motion');
await rp.getByRole('button',{name:'Créer les scènes'}).click();
await rp.waitForFunction(()=>!document.body.classList.contains('rd-mode'));
const rows=await rp.locator('#library .library-row strong').allTextContents();
assert.equal(rows.length,12);
assert.deepEqual(rows.slice(0,5),['Ici on en parle · 01 Ouverture','Ici on en parle · 02 Plateau','Ici on en parle · 03 Synthé Emma Courrège','Ici on en parle · 04 Synthé Rabah Bahloul','Ici on en parle · 05 Synthé Judith Brunel, avocate']);
assert.ok(rows.includes('Ici on en parle · 10 Téléphone Jean-Louis Triebe'),rows.join('\n'));
assert.match(await rp.locator('#obsScope').inputValue(),/^show:ici on en parle$/);
// Le modèle est aussi proposé dans l’assistant (côté animatrice, où il a été enregistré).
await page.locator('.rd-back').click();
await page.getByRole('button',{name:'✨ Assistant d’émission'}).click();
await page.locator('#showPreset').selectOption({label:'Ici on en parle (mon modèle)'});
assert.equal(await page.locator('#showHost').inputValue(),'Emma Courrège');
assert.match(await page.locator('#showGuests').inputValue(),/Rabah Bahloul ; Président/);
assert.deepEqual(errors,[]);
await browser.close();
console.log('PASS : conducteur rempli par l’animatrice, horaires, annulation, mémoire, modèle, semaine suivante, impression, lien vers la régie, 12 scènes créées, zéro erreur JS.');
