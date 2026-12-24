import {chromium} from "playwright-core";
import fs from "node:fs";import path from "node:path";import assert from "node:assert/strict";
const [studio,shots]=process.argv.slice(2);
const html=fs.readFileSync(studio,"utf8");
const browser=await chromium.launch({executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe"});
const errors=[];
async function client(seed){
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  if(seed)await ctx.addInitScript(s=>{if(!localStorage.getItem("seeded")){localStorage.setItem("seeded","1");localStorage.setItem("arts-mada-presets",JSON.stringify(s))}},seed);
  await ctx.route("https://x.test/**",async r=>{
    const u=new URL(r.request().url());
    if(u.pathname==="/studio/")return r.fulfill({body:html,contentType:"text/html; charset=utf-8"});
    if(u.pathname.startsWith("/artsmada/")){
      const resp=await r.fetch({url:"http://127.0.0.1:18299"+u.pathname.slice(9)+u.search,headers:await r.request().allHeaders()});
      return r.fulfill({response:resp});
    }
    r.fulfill({status:404,body:"non"});
  });
  const page=await ctx.newPage();
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("https://x.test/studio/#conducteur");
  return page;
}
const team=p=>p.locator(".team-btn");
async function login(p,user){
  await team(p).click();
  await p.getByLabel("Identifiant").fill(user);await p.getByLabel("Mot de passe").fill("essai-equipe-studio");
  await p.getByRole("button",{name:"Se connecter"}).last().click();
  try{await p.waitForFunction(u=>document.querySelector(".team-btn").textContent==="✓ Équipe · "+u,user,{timeout:15000})}catch(e){console.log("ÉTAT",await p.locator(".team-btn").textContent(),"|",await p.locator("#teamLoginMsg").textContent(),"|",await p.evaluate(()=>cloud.error+" pending="+cloud.pending+" state="+cloud.state));throw e}
}
const idle=p=>p.waitForFunction(()=>cloud.pending===0&&!cloud.pulling&&cloud.state==="ok",null,{timeout:15000});
const seed=[{id:"mon-local",label:"Modèle local",name:"Modèle local",segments:[{type:"opening",minutes:1}]}];
const A=await client(seed);
assert.equal(await team(A).textContent(),"Se connecter");
await team(A).click();await A.screenshot({path:path.join(shots,"team-login.png")});
await A.getByRole("button",{name:"Fermer"}).click();
await login(A,"essai");
await A.locator("#rdName").fill("Émission partagée");
await A.waitForFunction(()=>document.getElementById("rdSaved").textContent==="✓ Enregistré pour l’équipe",null,{timeout:15000});
await A.evaluate(async()=>{await writeRecord({id:"h-test",updated:Date.now(),project:{name:"Synthé partagé",layers:[]}});await renderLibrary()});
await idle(A);
await A.screenshot({path:path.join(shots,"team-on.png")});
const B=await client();
await login(B,"emma");await idle(B);
const opts=await B.locator("#rdPick option").allTextContents();
assert.ok(opts.some(t=>t.startsWith("Émission partagée")),opts.join("|"));
assert.ok(await B.evaluate(()=>rdCustom.some(p=>p.id==="mon-local")),"modèle local envoyé à l’équipe");
assert.ok(await B.evaluate(()=>library.some(r=>r.project.name==="Synthé partagé")),"habillage partagé");
const sharedId=await A.evaluate(()=>rd.id);
await B.locator("#rdPick").selectOption(sharedId);
await B.locator("#rdSpecial").fill("Spéciale Noël");
await B.locator("body").click({position:{x:5,y:5}});
await B.evaluate(()=>{rdCustom=rdCustom.filter(p=>p.id!=="mon-local");rdStore(RD_PRESETS,rdCustom)});
await B.evaluate(()=>eraseRecord("h-test").then(renderLibrary));
await idle(B);
await A.locator("body").click({position:{x:5,y:5}});
await A.evaluate(()=>cloudPull());await idle(A);
assert.equal(await A.locator("#rdSpecial").inputValue(),"Spéciale Noël","modif d’Emma reçue");
assert.equal(await A.evaluate(()=>rdCustom.some(p=>p.id==="mon-local")),false,"suppression du modèle reçue");
assert.equal(await A.evaluate(()=>library.some(r=>r.id==="h-test")),false,"suppression de l’habillage reçue");
await B.locator(".team-btn").first().evaluate(b=>b.click());
await B.getByRole("button",{name:"Se déconnecter"}).click();
await B.waitForFunction(()=>document.querySelector(".team-btn").textContent==="Se connecter");
const bad=await client();
await team(bad).click();await bad.getByLabel("Identifiant").fill("essai");await bad.getByLabel("Mot de passe").fill("faux");
await bad.getByRole("button",{name:"Se connecter"}).last().click();
await bad.waitForSelector("#teamLoginMsg:not([hidden])");
assert.match(await bad.locator("#teamLoginMsg").textContent(),/incorrect/);
assert.deepEqual(errors,[]);
await browser.close();console.log("PASS espace équipe : connexion, envoi du local, partage modèle/conducteur/habillage, modifs et suppressions reçues, déconnexion, mauvais mot de passe");
