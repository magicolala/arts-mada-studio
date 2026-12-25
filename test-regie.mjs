// Régie en direct face à un faux OBS (protocole obs-websocket 5). Usage : node test-regie.mjs
import {chromium} from "playwright-core";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {pathToFileURL,fileURLToPath} from "node:url";
const sha=t=>createHash("sha256").update(t).digest("base64");
const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
const page=await browser.newPage({viewport:{width:1280,height:900}});
const errors=[];page.on("pageerror",e=>errors.push(e.message));
let scenes=[],switched=[],obs;
await page.routeWebSocket("ws://127.0.0.1:4455/",ws=>{
  obs=ws;
  const send=(op,d)=>ws.send(JSON.stringify({op,d}));
  ws.onMessage(raw=>{
    const {op,d}=JSON.parse(raw);
    if(op===1){
      if(d.authentication!==sha(sha("secret"+"sel")+"defi"))return ws.close({code:4009});
      return send(2,{negotiatedRpcVersion:1});
    }
    if(d.requestType==="SetCurrentProgramScene")switched.push(d.requestData.sceneName);
    send(7,{requestId:d.requestId,requestType:d.requestType,requestStatus:{result:true,code:100},
      responseData:d.requestType==="GetSceneList"?{scenes:scenes.map(sceneName=>({sceneName})),currentProgramSceneName:"autre"}:{}});
  });
  send(0,{rpcVersion:1,authentication:{salt:"sel",challenge:"defi"}});
});
await page.clock.install();
await page.goto(pathToFileURL(fileURLToPath(new URL("index.html",import.meta.url))).href+"#conducteur");
const all=await page.evaluate(()=>{
  rd.name="Essai";rd.segments=[rdNewSeg("opening"),rdNewSeg("pause",{minutes:2}),rdNewSeg("end")];rdRenderAll();
  return buildRundown(rdForBuild()).scenes.map(s=>s.name);
});
assert.equal(all.length,3);
scenes=all.slice(0,2);           // la scène de fin manque dans OBS
await page.locator("#rdLive").click();
await page.locator("#livePassword").fill("faux");await page.locator("#liveConnect").click();
await page.getByText("Mot de passe OBS incorrect.").waitFor();
assert.equal(await page.evaluate(()=>localStorage.getItem("arts-mada-regie-obs")),null);
await page.locator("#livePassword").fill("secret");await page.locator("#liveConnect").click();
await page.getByText("2 scènes sur 3 trouvées").waitFor();
assert.deepEqual(switched,[],"la connexion ne change aucune scène");
await page.locator("#liveNext").click();
await page.getByText("À l’antenne : "+all[0]).waitFor();
await page.locator("#liveNext").click();
await page.getByText("À l’antenne : "+all[1]).waitFor();
await page.locator("#liveAuto").check();
await page.clock.runFor(125000);
await page.getByText("Scène absente d’OBS : « "+all[2]).waitFor();
assert.equal(await page.locator("#liveAuto").isChecked(),false,"une scène absente coupe l’enchaînement");
assert.deepEqual(switched,all.slice(0,2));
obs.send(JSON.stringify({op:5,d:{eventType:"CurrentProgramSceneChanged",eventData:{sceneName:all[0]}}}));
await page.getByText("Scène changée dans OBS : "+all[0]).waitFor();
assert.match(await page.locator("#liveSteps .on small").textContent(),/Ouverture/);
await page.locator("#liveAuto").check();
await page.clock.runFor(61000);
await page.getByText("À l’antenne : "+all[1]).waitFor();
assert.deepEqual(switched,[all[0],all[1],all[1]],"enchaînement automatique");
obs.close();await page.getByText("Connexion à OBS perdue").waitFor();
assert.ok(await page.locator("#liveNext").isDisabled());
await page.setViewportSize({width:390,height:800});
assert.ok(await page.evaluate(()=>document.getElementById("obsLive").scrollWidth<=innerWidth),"pas de débordement mobile");
await page.screenshot({path:process.env.SHOT||"/tmp/regie.png"});
assert.deepEqual(errors,[]);
await browser.close();
console.log("PASS régie en direct : authentification, aucune bascule à la connexion, suivant, enchaînement, scène absente, recalage depuis OBS, perte de connexion, mobile");
