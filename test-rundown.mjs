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
assert.equal(await page.locator('#rdList > li').count(),10,'déroulé type du modèle, génériques compris');
assert.deepEqual(await page.locator('#rdList > li.rd-t-jingle .rd-seg-fields input').evaluateAll(l=>l.map(i=>i.value)),['Générique de début','Générique de fin']);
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
assert.deepEqual(order,['jingle','opening','tour','topic','topic','pause','topic','recap','jingle','phone','end']);
// Déplacer le téléphone avant « À retenir », allonger un sujet, puis horaires.
await page.locator('#rdList > li.rd-t-phone').getByRole('button',{name:'Monter'}).click();
await page.locator('#rdList > li.rd-t-phone').getByRole('button',{name:'Monter'}).click();
await topics.nth(0).getByRole('button',{name:'Une minute de plus'}).click();
assert.match(await page.locator('#rdList > li').nth(7).getAttribute('class'),/rd-t-phone/);
const times=await page.locator('#rdList .rd-at').allTextContents();
assert.deepEqual(times,['15:00','15:01','15:02','15:07','15:23','15:38','15:40','15:55','16:03','16:06','16:07']);
assert.match(await page.locator('#rdDurText').textContent(),/1 h 08 sur 1 h prévues · dépasse de 8 min/);
assert.match(await page.locator('#rdClock').textContent(),/15h00 → 16h08/);
await topics.nth(0).getByRole('button',{name:'Une minute de moins'}).click();
await page.locator('#rdList > li.rd-t-pause').getByRole('button',{name:'Supprimer la séquence'}).click();
assert.equal(await page.locator('#rdList > li').count(),10);
await page.locator('#rdToast').getByRole('button',{name:'Annuler'}).click();
assert.equal(await page.locator('#rdList > li').count(),11,'annuler restaure la séquence');
await page.locator('#rdTarget').selectOption('90');
warn=await page.locator('#rdChecks .warn').allTextContents();
assert.deepEqual(warn,[],'plus rien à corriger : '+warn.join(' | '));
assert.match(await page.locator('#rdScenes').textContent(),/^12 scènes OBS/);
if(shots){await page.screenshot({path:path.join(shots,'conducteur.png'),fullPage:true})}
// Mémoire : recharger la page garde tout.
await page.waitForTimeout(500);
await page.reload();await page.waitForSelector('#rdList > li');
assert.equal(await page.locator('#rdList > li').count(),11);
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
assert.equal(await page.locator('#rdList > li').count(),11);
assert.equal(await page.locator('#rdList > li.rd-t-topic').first().getByLabel('Titre du sujet').inputValue(),'','sujets vidés');
assert.equal(await page.getByLabel('Nom de l’invité 1').inputValue(),'Rabah Bahloul','équipe gardée');
assert.equal(await page.locator('#rdPick option').count(),2);
// Feuille imprimable.
await page.locator('#rdPick').selectOption({index:1});
await page.evaluate(()=>rdBuildSheet());
const sheet=await page.locator('#printSheet').innerText();
assert.match(sheet,/Conducteur — Ici on en parle · Spéciale fin d’année/);
assert.match(sheet,/15:548 minTéléphone · Jean-Louis Triebe10/);
assert.match(sheet,/Générique de débutJingle habituel/);
assert.match(sheet,/Tour de table02, 03, 04, 05/);assert.match(sheet,/Lancer le reportage photo07/);assert.doesNotMatch(sheet,/null/);
// Mobile.
if(shots){const m=await host.newPage();await m.setViewportSize({width:390,height:844});await m.goto(url+'#conducteur');await m.waitForSelector('#rdList > li');await m.screenshot({path:path.join(shots,'conducteur-mobile.png'),fullPage:true});await m.close()}

// Côté régie : autre navigateur, ouvre le lien, crée les scènes.
const regie=await browser.newContext({viewport:{width:1440,height:1000}});
const rp=await open(regie,'#conducteur='+link.split('#conducteur=')[1]);
await rp.waitForSelector('#rdList > li');
assert.match(await rp.locator('#rdToast').textContent(),/Conducteur reçu : Ici on en parle — 27\/12\/2026/);
assert.equal(new URL(rp.url()).hash,'#conducteur','le lien est nettoyé');
assert.equal(await rp.locator('#rdList > li').count(),11);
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
// Médias : lien reconnu, passage direct au convertisseur ; lien refusé signalé.
await page.locator('#rdAddBar').getByRole('button',{name:'Média'}).click();
const media=page.locator('#rdList > li.rd-t-media');
await media.getByLabel('Lien de la vidéo').fill('https://youtu.be/dQw4w9WgXcQ');
assert.match(await media.locator('.rd-media-tag').textContent(),/YouTube · convertible en MP4/);
assert.equal(await media.getByRole('link',{name:'Convertir en MP4 ↗'}).getAttribute('href'),'https://cedric-os.tail4864f4.ts.net:10000/artsmada/?url='+encodeURIComponent('https://youtu.be/dQw4w9WgXcQ')+'&q=1080');
await media.getByRole('button',{name:'Bande-annonce'}).click();
assert.equal(await media.getByLabel('Ce que c’est').inputValue(),'Bande-annonce');
await media.getByLabel('Lien de la vidéo').fill('https://open.spotify.com/track/123');
assert.match(await media.locator('.rd-media-tag').textContent(),/Spotify est protégé/);
assert.equal(await media.getByRole('link',{name:'Convertir en MP4 ↗'}).count(),0);assert.doesNotMatch(await media.locator('.rd-media').textContent(),/null/);
assert.ok((await page.locator('#rdChecks .warn').allTextContents()).some(x=>/Média : Spotify/.test(x)));
await media.getByLabel('Lien de la vidéo').fill('https://www.instagram.com/reel/abc/');
// Jingles : jingle fourni par lien, ou demande à la régie avec suggestions.
await page.locator('#rdAddBar').getByRole('button',{name:'Jingle'}).click();
const jingle=page.locator('#rdList > li.rd-t-jingle').nth(2);
await jingle.getByRole('button',{name:'Virgule sonore'}).click();
await jingle.getByRole('radio',{name:'Jingle spécial à créer'}).click();
assert.ok((await page.locator('#rdChecks .warn').allTextContents()).some(x=>/Jingle « Virgule sonore » : décris le jingle souhaité/.test(x)));
await jingle.getByRole('button',{name:'Spécial Noël'}).click();
assert.equal(await jingle.getByLabel('Le jingle souhaité').inputValue(),'Spécial Noël');
const first=page.locator('#rdList > li.rd-t-jingle').first();
await first.getByRole('radio',{name:'Mon jingle'}).click();
await first.getByLabel('Lien de ton jingle').fill('https://drive.google.com/file/d/abc/view');
assert.match(await first.locator('.rd-media-tag').textContent(),/Lien transmis à la régie \(drive.google.com\)/);
const medias=await page.locator('#rdMedias').textContent();
assert.match(medias,/À récupérer \(2\)/);assert.match(medias,/Jingle · Générique de début/);assert.match(medias,/Bande-annonce/);assert.match(medias,/Jingles à créer \(1\)/);assert.match(medias,/Spécial Noël/);
// Blocs prêts : trois séquences d’un coup ; suggestions de fonction.
const before=await page.locator('#rdList > li').count();
await page.locator('#rdBlocks').getByRole('button',{name:'+ Pause avec jingles'}).click();
assert.equal(await page.locator('#rdList > li').count(),before+3);
await page.locator('#rdHostChips').getByRole('button',{name:'Animateur',exact:true}).click();
assert.equal(await page.locator('#rdHostRole').inputValue(),'Animateur');
// Scène live : artiste, chanson, besoins cumulés, synthé « En live ».
await page.locator('#rdAddBar').getByRole('button',{name:'Scène live'}).click();
const stage=page.locator('#rdList > li.rd-t-stage');
await stage.getByLabel('Artiste').fill('Nora Lys');
await stage.getByLabel('Chanson').fill('Lumière');
await stage.getByRole('button',{name:'Micro main'}).click();
await stage.getByRole('button',{name:'Instrumental à lancer'}).click();
await stage.getByRole('button',{name:'Micro main'}).click();
assert.equal(await stage.getByLabel('Besoins techniques').inputValue(),'Micro main · Instrumental à lancer');
await stage.getByLabel('Instrumental ou playback').fill('https://www.youtube.com/watch?v=abcdefghijk');
assert.match(await stage.locator('.rd-media-tag').textContent(),/YouTube · convertible/);
assert.match(await page.locator('#rdMedias').textContent(),/Instrumental · Nora Lys \(« Lumière »\)/);
assert.ok((await page.evaluate(()=>buildRundown(rdForBuild()).scenes.map(s=>s.name))).some(n=>/Live Nora Lys$/.test(n)));
// IA : la demande contient le format et la description ; la réponse est vérifiée, prévisualisée, appliquée puis annulable.
const countBeforeAi=await page.locator('#rdList > li').count();
await page.getByRole('button',{name:'Créer avec l’IA'}).click();
await page.locator('#rdAiAsk').fill('Spéciale Noël d’une heure avec Rabah Bahloul, deux sujets et Nora Lys en live.');
const prompt=await page.locator('#rdAiPrompt').inputValue();
assert.match(prompt,/"type":"arts-mada-conducteur"/);assert.match(prompt,/- "stage" : scène live/);assert.match(prompt,/N’invente ni nom/);assert.match(prompt,/Spéciale Noël d’une heure avec Rabah Bahloul/);assert.match(prompt,/"name":"Ici on en parle"/);
await page.locator('#rdAiReply').fill('pas de json ici');await page.getByRole('button',{name:'Vérifier la réponse'}).click();
assert.match(await page.locator('#rdAiPreview').textContent(),/Réponse inutilisable/);
assert.ok(await page.locator('#rdAiApply').isDisabled());
const reply='Voici le conducteur :\n```json\n'+JSON.stringify({type:'arts-mada-conducteur',version:1,conducteur:{name:'Ici on en parle',special:'Spéciale Noël',target:60,guests:[{name:'Rabah Bahloul',role:'Président et fondateur d’Arts Mada'}],segments:[
 {type:'jingle',title:'Générique de début',mode:'usual',minutes:1},{type:'opening',minutes:1},{type:'tour',minutes:5},{type:'topic',title:'Noël en musique',minutes:15},
 {type:'stage',title:'Nora Lys',detail:'Lumière',tech:'Micro main',minutes:5},{type:'karaoke',title:'inconnu',minutes:3},{type:'topic',title:'Traditions',minutes:15},
 {type:'pause',minutes:2},{type:'jingle',title:'Générique de fin',minutes:1},{type:'end',minutes:1}]}})+'\n```\nBonne émission !';
await page.locator('#rdAiReply').fill(reply);await page.getByRole('button',{name:'Vérifier la réponse'}).click();
const preview=await page.locator('#rdAiPreview').textContent();
assert.match(preview,/Ici on en parle · 9 séquences · 46 min · 1 invité/);assert.match(preview,/Scène live · Nora Lys/);assert.match(preview,/1 séquence\(s\) d’un type inconnu ignorée/);assert.doesNotMatch(preview,/null/);
await page.getByRole('button',{name:'Remplacer mon conducteur'}).click();
assert.equal(await page.locator('#rdAi').evaluate(d=>d.open),false);
assert.equal(await page.locator('#rdList > li').count(),9);
assert.equal(await page.locator('#rdSpecial').inputValue(),'Spéciale Noël');
assert.equal(await page.locator('#rdHost').inputValue(),'Emma Courrège','l’animation actuelle est gardée');
assert.equal(await page.locator('#rdDate').inputValue(),'2026-12-27','la date actuelle est gardée');
assert.ok((await page.evaluate(()=>buildRundown(rdForBuild()).scenes.map(s=>s.name))).some(n=>/Live Nora Lys$/.test(n)));
await page.locator('#rdToast').getByRole('button',{name:'Annuler'}).click();
assert.equal(await page.locator('#rdList > li').count(),countBeforeAi,'annuler rend le conducteur d’avant');
// Frise compacte toujours visible en défilant.
await page.locator('#rdS4').scrollIntoViewIfNeeded();await page.waitForTimeout(300);
assert.ok(await page.locator('#rdMini').isVisible(),'frise compacte visible en bas de page');
assert.equal(await page.locator('#rdMini .rd-run-seg').count(),await page.locator('#rdList > li').count());
if(shots)await page.screenshot({path:path.join(shots,'conducteur-scroll.png')});
await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(300);
assert.equal(await page.locator('#rdMini').isVisible(),false,'cachée quand la grande frise est à l’écran');
await page.locator('.rd-back').click();
await page.getByRole('button',{name:'✨ Assistant d’émission'}).click();
await page.locator('#showPreset').selectOption({label:'Ici on en parle (mon modèle)'});
assert.equal(await page.locator('#showHost').inputValue(),'Emma Courrège');
assert.match(await page.locator('#showGuests').inputValue(),/Rabah Bahloul ; Président/);
assert.deepEqual(errors,[]);
await browser.close();
console.log('PASS : conducteur rempli par l’animatrice, horaires, annulation, mémoire, modèle, semaine suivante, impression, lien vers la régie, 12 scènes créées, médias vers le convertisseur, jingles, suggestions, blocs prêts, création avec l’IA, frise collante, zéro erreur JS.');
