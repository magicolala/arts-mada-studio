/* Régie en direct : le conducteur pilote les scènes d’OBS Studio (serveur WebSocket intégré, protocole 5).
   Les noms de scènes sont ceux du pack OBS exporté. Le mot de passe reste sur cet ordinateur. */
(()=>{
const STORE='arts-mada-regie-obs',CODES={4009:'Mot de passe OBS incorrect.'};
let socket=null,ready=false,requestId=0,steps=[],current=-1,since=0,program='',obsScenes=new Set(),message='';
const pending=new Map();
const saved=()=>{try{return JSON.parse(localStorage.getItem(STORE))||{}}catch{return {}}};

const address=rdEl('input',{id:'liveAddress',value:saved().address||'127.0.0.1:4455',autocomplete:'off'});
const password=rdEl('input',{id:'livePassword',type:'password',value:saved().password||'',autocomplete:'off'});
const auto=rdEl('input',{id:'liveAuto',type:'checkbox'});
const connectButton=rdEl('button',{type:'button',id:'liveConnect',onclick:()=>socket?disconnect():connect()});
const status=rdEl('p',{id:'liveStatus',role:'status'});
const clock=rdEl('p',{id:'liveClock'});
const list=rdEl('ol',{id:'liveSteps'});
const previous=rdEl('button',{type:'button',id:'livePrevious',text:'◀ Précédent',onclick:()=>take(current-1)});
const next=rdEl('button',{type:'button',id:'liveNext',class:'primary',onclick:()=>take(current+1)});
const dialog=rdEl('dialog',{id:'obsLive','aria-labelledby':'liveTitle'},
 rdEl('div',{class:'live-head'},rdEl('h2',{id:'liveTitle',text:'Régie en direct'}),rdEl('button',{type:'button',text:'Fermer',onclick:()=>dialog.close()})),
 rdEl('p',{class:'muted',text:'Dans OBS : Outils → Paramètres du serveur WebSocket → activer le serveur, puis copier son mot de passe. Importer d’abord le pack OBS de l’émission. Si le navigateur demande l’accès au réseau local, accepter.'}),
 rdEl('div',{class:'live-link'},rdEl('label',{},'Adresse d’OBS',address),rdEl('label',{},'Mot de passe',password),connectButton),
 status,clock,list,
 rdEl('div',{class:'live-controls'},previous,next,rdEl('label',{class:'live-auto'},auto,'Enchaîner tout seul à la fin de la durée prévue')));
document.body.append(dialog);

/* Une étape par scène, dans l’ordre du conducteur ; seule la dernière scène d’une séquence porte l’enchaînement. */
function buildSteps(){
 const built=buildRundown(rdForBuild()),times=rundownTimes(rd.start,rd.segments);
 return rd.segments.flatMap((s,i)=>built.refs[i].map((n,j,all)=>({
  scene:built.scenes[n].name,at:times.rows[i].at||'',
  label:RUNDOWN_TYPES[s.type].name+(s.title.trim()?' · '+s.title.trim():''),
  seconds:j===all.length-1?s.minutes*60:0})));
}
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
/* Durée d’une séquence : comptée depuis sa première scène, partagée entre ses scènes. */
const sequenceSeconds=i=>{let j=i;while(j<steps.length-1&&!steps[j].seconds)j++;return steps[j].seconds};

function paint(){
 connectButton.textContent=ready?'Se déconnecter':socket?'Annuler':'Se connecter à OBS';
 status.textContent=message;
 status.className=ready?'ok':'';
 list.replaceChildren(...steps.map((step,i)=>{
  const missing=ready&&!obsScenes.has(step.scene);
  return rdEl('li',{class:(i===current?'on':'')+(missing?' missing':'')},
   rdEl('button',{type:'button',onclick:()=>take(i),...(ready&&!missing?{}:{disabled:'disabled'}),...(i===current?{'aria-current':'step'}:{})},
    rdEl('span',{class:'live-at',text:step.at}),rdEl('strong',{text:step.label}),
    rdEl('small',{text:missing?'Scène absente d’OBS : '+step.scene:step.scene})));
 }));
 previous.disabled=!ready||current<=0;
 next.disabled=!ready||current>=steps.length-1;
 next.textContent=current<0?'▶ Prendre l’antenne':'Suivant ▶';
 tick();
}
function tick(){
 if(current<0){clock.textContent='';return}
 const planned=sequenceSeconds(current),elapsed=Math.floor((Date.now()-since)/1000),left=planned-elapsed;
 clock.textContent=planned?(left>=0?'Reste '+mmss(left):'Dépassement '+mmss(-left))+' · séquence de '+mmss(planned):'En cours depuis '+mmss(elapsed);
 clock.className=planned&&left<0?'over':'';
 if(auto.checked&&ready&&planned&&left<=0&&current<steps.length-1&&!pending.size)take(current+1);
}
setInterval(()=>{if(current>=0)tick()},500);

function send(op,d){socket.send(JSON.stringify({op,d}))}
function request(requestType,requestData){
 const id=String(++requestId);
 return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});send(6,{requestType,requestId:id,requestData})});
}
async function take(i){
 const step=steps[i];
 if(!ready||!step)return;
 if(!obsScenes.has(step.scene)){auto.checked=false;message='Scène absente d’OBS : « '+step.scene+' ». Réimporte le pack OBS, puis reconnecte-toi.';return paint()}
 // Passer à une autre scène de la même séquence ne remet pas son chronomètre à zéro.
 const sameSequence=current>=0&&i>current&&steps.slice(current,i).every(s=>!s.seconds);
 try{
  await request('SetCurrentProgramScene',{sceneName:step.scene});
  current=i;if(!sameSequence)since=Date.now();message='À l’antenne : '+step.scene;
 }catch(e){auto.checked=false;message='OBS a refusé le changement de scène : '+e.message}
 paint();
}
const digest=async text=>btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))));
async function received(ws,{op,d}){
 if(op===0){
  const a=d.authentication;
  const authentication=a?await digest(await digest(password.value+a.salt)+a.challenge):undefined;
  if(ws===socket)send(1,{rpcVersion:1,eventSubscriptions:4,authentication});
 }else if(op===2){
  ready=true;
  try{localStorage.setItem(STORE,JSON.stringify({address:address.value.trim(),password:password.value}))}catch{}
  const scenes=await request('GetSceneList');
  obsScenes=new Set(scenes.scenes.map(s=>s.sceneName));program=scenes.currentProgramSceneName;
  const found=steps.filter(s=>obsScenes.has(s.scene)).length;
  message='Connecté à OBS · '+found+' scènes sur '+steps.length+' trouvées. Rien ne change tant que tu n’as pas pris l’antenne.';
  paint();
 }else if(op===5&&d.eventType==='CurrentProgramSceneChanged'){
  // Changement fait directement dans OBS : la conduite se recale sur la scène affichée.
  program=d.eventData.sceneName;
  if(current>=0&&steps[current].scene!==program){
   const i=steps.findIndex((s,n)=>n>current&&s.scene===program);
   const j=i>=0?i:steps.findIndex(s=>s.scene===program);
   if(j>=0){current=j;since=Date.now()}
   message='Scène changée dans OBS : '+program;paint();
  }
 }else if(op===7){
  const wait=pending.get(d.requestId);if(!wait)return;pending.delete(d.requestId);
  d.requestStatus.result?wait.resolve(d.responseData):wait.reject(Error(d.requestStatus.comment||'erreur '+d.requestStatus.code));
 }
}
function connect(){
 let ws;
 try{ws=new WebSocket('ws://'+address.value.trim(),'obswebsocket.json')}catch{message='Adresse d’OBS invalide (exemple : 127.0.0.1:4455).';return paint()}
 socket=ws;message='Connexion à OBS…';
 ws.onmessage=e=>{if(ws===socket)received(ws,JSON.parse(e.data)).catch(error=>{message='OBS : '+error.message;paint()})};
 ws.onclose=e=>{if(ws!==socket)return;const was=ready;reset();auto.checked=false;
  message=CODES[e.code]||(was?'Connexion à OBS perdue. L’enchaînement automatique est coupé.':'OBS injoignable : vérifie qu’il est ouvert et que son serveur WebSocket est activé.');paint()};
 paint();
}
function reset(){socket=null;ready=false;obsScenes=new Set();for(const wait of pending.values())wait.reject(Error('connexion fermée'));pending.clear()}
function disconnect(){const ws=socket;reset();auto.checked=false;message='Déconnecté d’OBS.';ws?.close();paint()}

$('rdLive').onclick=()=>{
 let fresh;
 try{fresh=buildSteps()}catch(e){rdToast(e.message);return}
 // Même conducteur rouvert pendant le direct : on garde la position.
 const at=current>=0?fresh.findIndex((s,i)=>i>=current&&s.scene===steps[current].scene):-1;
 steps=fresh;current=at;paint();dialog.showModal();
};
})();
