const $=s=>document.querySelector(s);
const v=$('#v'),c=$('#c'),ctx=c.getContext('2d');
const VEH={car:'Voiture',truck:'Utilitaire',bus:'Bus',motorcycle:'Moto'};
const API='https://api.anthropic.com/v1/messages',MAXPAR=3,CROP=960;
const nf=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0});
const r100=n=>Math.round(n/100)*100,eur=n=>nf.format(r100(n))+String.fromCharCode(160)+'€';
const pos=x=>{let s=String(x??'').replace(/[^0-9.,]/g,'');if(/^[0-9]{1,3}([.,][0-9]{3})+$/.test(s))s=s.replace(/[.,]/g,'');else s=s.replace(',','.');const n=s?Number(s):NaN;return Number.isFinite(n)&&n>0?n:null};
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const store={get:k=>{try{return localStorage.getItem(k)||''}catch{return''}},set:(k,x)=>{try{localStorage.setItem(k,x)}catch{}}};
let key=store.get('sa_key');try{localStorage.removeItem('sa_model')}catch{}
let model=null,stream=null,running=false,facing='environment',tracks=[],grave=[],nextId=1,inflight=0,found=0,fps=0,lastT=0,wake=null,hits=[],toastT=0,keyBad=false,starting=false,loopId=0,cur=null,gx=0,gy=0;

const PROMPT=`Image recadrée d'un véhicule filmé en direct (rue, parking, salon, rassemblement…), en ${new Date().getFullYear()}. Identifie précisément sa marque et son modèle, quels que soient son pays d'origine, son époque ou sa rareté : marques européennes, japonaises (y compris modèles JDM), coréennes, chinoises (BYD, MG, Geely, Chery, NIO, Xpeng, Li Auto…), américaines, indiennes, russes, voitures anciennes et de collection, supercars, hypercars, petites séries, kit cars, utilitaires, pick-ups, camping-cars et motos. Sers-toi de tous les indices : logo, monogrammes et inscriptions, calandre, phares, feux arrière, rétroviseurs, jantes, silhouette et proportions. Si le véhicule est modifié, préparé ou sous film, donne le modèle d'origine. Lis aussi sa plaque d'immatriculation si elle est visible.
Réponds uniquement avec un objet JSON sur une ligne, sans autre texte, au format :
{"marque":"Renault","modele":"Clio","generation":"V","annees":"2019-2023","prix_neuf":19000,"occasion":[10000,15000],"confiance":"haute","couleur":"gris","plaque":"AB-123-CD","pays_plaque":"FR","region_plaque":null}
prix_neuf : prix catalogue en France, en euros, de la version la plus courante de cette génération ; si ce modèle n'est pas vendu en France, convertis en euros son prix sur son marché d'origine. occasion : fourchette de prix d'occasion actuelle en France, en euros, selon l'âge apparent (pour une voiture de collection, sa cote actuelle). modele : nom commercial de base tel que listé sur les sites d'annonces (ex. Clio, 308 SW, Classe A, Série 3, Skyline GT-R, Atto 3), sans la génération. confiance : haute seulement si tu es certain de la marque et du modèle exact ; moyenne si la marque est sûre mais que tu hésites entre des modèles ou versions proches ; faible si tu n'es pas sûr de la marque ou si l'image est trop floue, de trop loin ou trop partielle. couleur : couleur principale de la carrosserie en français, en un ou deux mots (ex. blanc, noir, gris foncé, bleu, rouge). Si le modèle exact est incertain, donne toujours le plus probable avec "confiance":"faible" plutôt que null. plaque : les caractères exacts de la plaque, quel que soit son pays, seulement si tous sont lisibles avec certitude, sinon null ; ne devine jamais un caractère. pays_plaque : pays d'immatriculation en code ISO à 2 lettres (FR, DE, GB, NL, ES, IT, US…), déduit des lettres de la bande bleue, du format, des couleurs ou du drapeau ; null si incertain. region_plaque : État ou province pour les plaques des États-Unis, du Canada ou d'Australie (ex. CA, TX, QC), sinon null. Si aucun véhicule n'est visible : {"marque":null,"plaque":null}`;

// IA partagée : sans clé perso, un compte connecté passe par le relais du serveur.
const acct=()=>window.__acct||null;
const shared=()=>!key&&!!(acct()&&acct().A);
const hasAI=()=>!!key||shared();
function needAI(op){
  if(acct()&&acct().on){if(op)acct().open('up');toast('Crée un compte gratuit pour identifier les voitures avec l’IA.',4500)}
  else{if(op)openSettings();toast('Ajoute ta clé API pour identifier les voitures.')}
}
function toast(t,ms=3500){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),ms)}
const aiChip=()=>{const el=$('#ai');el.classList.toggle('on',inflight>0);el.textContent=!hasAI()?(acct()&&acct().on?'IA : compte requis':'IA : clé manquante'):key&&keyBad?'IA : clé refusée':inflight?`IA : ${inflight} en cours`:`IA : ${found} identifié${found>1?'s':''}`};
aiChip();

const modelReady=(async()=>{
  if(!window.tf||!window.cocoSsd)throw new Error('lib');
  try{await tf.setBackend('webgl')}catch{}
  await tf.ready();
  const m=await cocoSsd.load({base:'lite_mobilenet_v2'});
  const z=document.createElement('canvas');z.width=z.height=96;await m.detect(z);
  return m;
})();
modelReady.then(m=>{model=m;$('#st').textContent='Détecteur prêt. Appuie sur Démarrer.'}).catch(()=>{$('#st').textContent='Le détecteur n’a pas pu se charger : vérifie ta connexion puis recharge la page.'});
if(!isSecureContext)$('#st').textContent='Cette page doit être ouverte en HTTPS pour accéder à la caméra.';

let askedKey=false;
async function start(o){
  if(running||starting)return;
  if(!isSecureContext||!navigator.mediaDevices?.getUserMedia){toast('La caméra exige une page ouverte en HTTPS.');return}
  starting=true;setGo();let s;
  try{s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:720}}})}
  catch(e){starting=false;setGo();toast(e?.name==='NotAllowedError'?'Accès à la caméra refusé : autorise-le dans les réglages du navigateur.':'Aucune caméra disponible.');return}
  stream=s;v.srcObject=s;await v.play().catch(()=>{});
  const vt=s.getVideoTracks()[0];if(vt)vt.onended=()=>{if(stream===s){stop();toast('La caméra a été coupée.')}};
  starting=false;running=true;fps=0;lastT=0;gx=gy=0;$('#intro').hidden=true;setGo();mStart();
  try{wake=await navigator.wakeLock?.request('screen')}catch{}
  if(stream!==s){wake?.release?.().catch(()=>{});wake=null;return}
  if(!hasAI()&&!o?.flip){needAI(!askedKey);askedKey=true}
  try{model=model||await modelReady}catch{toast('Détecteur indisponible : vérifie ta connexion.');stop();return}
  if(stream===s)detectLoop(++loopId);
}
function stop(){
  running=false;starting=false;loopId++;stream?.getTracks().forEach(t=>t.stop());stream=null;v.srcObject=null;
  tracks=[];grave=[];found=0;cur=null;wake?.release?.().catch(()=>{});wake=null;
  $('#intro').hidden=false;$('#detail').hidden=true;$('#fps').textContent='— img/s';setGo();aiChip();
}
const setGo=()=>{const b=$('#go');b.textContent=starting?'Ouverture…':running?'Arrêter':'Démarrer';b.disabled=starting;b.classList.toggle('pri',!running);b.classList.toggle('stop',running)};

let vfL=-1,tDet=0;
async function detectLoop(id){
  if(!running||id!==loopId)return;
  if(document.hidden||v.readyState<2||!v.videoWidth){setTimeout(()=>detectLoop(id),150);return}
  const t1=performance.now();
  if(MS.n===vfL||t1-tDet<50){requestAnimationFrame(()=>detectLoop(id));return}
  vfL=MS.n;tDet=t1;
  const g=[gx,gy],S=dsrc(),t0=performance.now();let preds=[];
  try{preds=await vdetect(model,S.src,0.4)}catch{}
  if(!running||id!==loopId)return;
  const now=performance.now();tune(now-t0);
  if(lastT)fps=fps?fps*.85+(1000/(now-lastT))*.15:1000/(now-lastT);
  lastT=now;
  update(preds.filter(p=>VEH[p.class]).map(p=>({class:p.class,score:p.score,bbox:p.bbox.map(x=>x/S.k)})),now,g);
  schedule();
  requestAnimationFrame(()=>detectLoop(id));
}
