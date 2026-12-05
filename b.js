function iou(a,b){const x1=Math.max(a[0],b[0]),y1=Math.max(a[1],b[1]),x2=Math.min(a[0]+a[2],b[0]+b[2]),y2=Math.min(a[1]+a[3],b[1]+b[3]);const i=Math.max(0,x2-x1)*Math.max(0,y2-y1);return i/((a[2]*a[3]+b[2]*b[3]-i)||1)}
function update(ds,now,g){
  ds=ds.map(d=>({class:d.class,score:d.score,bbox:[d.bbox[0]-g[0],d.bbox[1]-g[1],d.bbox[2],d.bbox[3]]}));
  ds.sort((a,b)=>b.score-a.score);
  const keep=[];for(const d of ds)if(!keep.some(k=>iou(k.bbox,d.bbox)>.55))keep.push(d);
  const pairs=[];tracks.forEach((t,i)=>keep.forEach((d,j)=>{const o=iou(t.box,d.bbox);if(o>.2)pairs.push([o,i,j])}));
  pairs.sort((a,b)=>b[0]-a[0]);
  const ut=new Set(),ud=new Set();
  for(const[,i,j]of pairs){
    if(ut.has(i)||ud.has(j))continue;ut.add(i);ud.add(j);
    const t=tracks[i],d=keep[j];t.box=smooth(t,d.bbox,now);t.hits++;t.miss=0;
    if(t.cls!==d.class&&d.score>.6)t.cls=d.class;
  }
  tracks.forEach((t,i)=>{if(!ut.has(i))t.miss++});
  for(const t of tracks)if(t.miss>10){t.gone=now;grave.push(t)}
  tracks=tracks.filter(t=>t.miss<=10);grave=grave.filter(t=>now-t.gone<2500);
  keep.forEach((d,j)=>{
    if(ud.has(j))return;
    const o=grave.find(t=>iou(t.box,d.bbox)>.2);
    if(o){grave.splice(grave.indexOf(o),1);o.f=null;o.box=smooth(o,d.bbox,now);o.miss=0;o.hits++;tracks.push(o);return}
    const t={id:nextId++,box:null,f:null,born:now,cls:d.class,hits:1,miss:0,state:'new',info:null,tries:0,sentArea:0,thumb:''};t.box=smooth(t,d.bbox,now);tracks.push(t);
  });
}

const near=t=>t.box[2]>=Math.max(90,v.videoWidth*.14)&&t.box[3]>=60;
const A=t=>t.box[2]*t.box[3];
// Rien ne part à l'IA sans le bouton Scanner : seules les voitures « armées » par l'utilisateur sont envoyées.
const SHOT=!!$('#shot');
function want(t){return t.state==='new'&&(!!t.arm||!SHOT)}
let aiStop=null;
const stopped=()=>!key&&aiStop&&Date.now()<aiStop.until?aiStop:null;
function schedule(){
  if(!hasAI()||(key&&keyBad)||stopped())return;
  const now=performance.now();
  const cand=tracks.filter(t=>t.miss===0&&t.hits>=2&&near(t)&&want(t,now))
    .sort((a,b)=>(b.state==='new')-(a.state==='new')||A(b)-A(a));
  for(const t of cand){if(inflight>=MAXPAR)break;identify(t)}
}
function flash(){const a=$('#app');a.classList.remove('fl');void a.offsetWidth;a.classList.add('fl');try{navigator.vibrate?.(25)}catch{}}
function shoot(){
  if(!running)return;
  if(!hasAI()){needAI(true);return}
  if(key&&keyBad){openSettings();toast('Clé API refusée : vérifie-la dans les réglages.');return}
  if(stopped()){toast(stopped().msg,4500);return}
  const vis=tracks.filter(t=>t.miss<=1&&t.hits>=2);
  if(!vis.length){toast('Aucune voiture repérée : vise une voiture pour qu’un cercle l’entoure.');return}
  const nr=vis.filter(near);
  if(!nr.length){toast('Rapproche-toi de la voiture pour la scanner.');return}
  const todo=nr.filter(t=>!t.info&&t.state!=='pending'&&!t.arm).sort((a,b)=>A(b)-A(a)).slice(0,MAXPAR);
  if(!todo.length){toast(nr.some(t=>t.state==='pending'||t.arm)?'Scan déjà en cours…':'Déjà identifiée : touche son étiquette pour voir la fiche.');return}
  for(const t of todo){t.arm=true;t.ask=true;t.state='new';t.tries=0;t.rl=0;t.retry=false}
  flash();schedule();
}

// L'appli choisit seule l'IA : Haiku d'abord, puis une IA plus précise seulement si besoin.
const AIM=['claude-haiku-5-5','claude-sonnet-5-5','claude-opus-5-5'],CR={faible:1,moyenne:2,haute:3};
const isc=(i,l)=>i?CR[i.conf]*3+l:-1;
function nextLv(t,res,l){
  const b=t.info;
  if(!b)return l===0?1:-1;
  if(b.conf==='haute'||res.info!==b)return -1;
  return b.conf==='faible'?(l<2?2:-1):(l===0?1:-1);
}
async function identify(t,l){
  const up0=l!=null;if(!up0){l=t.rl||0;t.rl=0;t.tries++;t.arm=false}
  const m=AIM[l];let up=-1;
  t.state='pending';t.retry=false;t.etxt='';t.sentArea=A(t);t.sentAt=performance.now();inflight++;aiChip();
  const[bx,by,w,h]=t.box,x=bx+gx,y=by+gy,p=.08,vw=v.videoWidth,vh=v.videoHeight;
  const sx=Math.max(0,x-w*p),sy=Math.max(0,y-h*p),sw=Math.min(vw,x+w*(1+p))-sx,sh=Math.min(vh,y+h*(1+p))-sy;
  const k=Math.min(1,CROP/Math.max(sw,sh)),cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(sw*k));cv.height=Math.max(1,Math.round(sh*k));
  cv.getContext('2d').drawImage(v,sx,sy,sw,sh,0,0,cv.width,cv.height);
  const url=cv.toDataURL('image/jpeg',.9);t.thumb=url;
  try{
    const img=url.split(',')[1],sa=!key;let r;
    if(!sa)r=await fetch(API,{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:m,max_tokens:260,messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:img}},{type:'text',text:PROMPT}]}]})});
    else{
      // IA partagée : la clé reste sur le serveur, qui vérifie le compte et la limite du jour.
      let tk;try{tk=await acct().tok()}catch(x){throw{sh:sa,status:x?.st||0,code:x?.out||(x?.st>=400&&x?.st<500)?'auth':''}}
      try{r=await fetch(acct().url+'/functions/v1/scan',{method:'POST',headers:{'content-type':'application/json',apikey:acct().key,Authorization:'Bearer '+tk},body:JSON.stringify({lv:l,img})})}
      catch{throw{sh:sa}}
    }
    const j=await r.json().catch(()=>null);
    if(!r.ok)throw{sh:sa,status:r.status,msg:j?.error?.message||'',code:sa&&j?.error?.code||''};
    const res=parse((j?.content||[]).filter(b=>b.type==='text').map(b=>b.text).join(''));
    if(res.plate)t.plate=res.plate;
    if(res.info&&(up0||isc(res.info,l)>=isc(t.info,t.lv))){if(!t.info)found++;t.info=res.info;t.lv=l}
    up=nextLv(t,res,l);t.chk=up>0;
    t.state=up>0?'pending':t.info||t.plate?'done':'none';
  }catch(e){
    const s=e?.status;t.state='error';t.chk=false;
    if(e?.sh&&(e.code||s===401||s===403))aiFail(t,e.code||'auth',e.msg);
    else if(s===401||s===403){keyBad=true;toast('Clé API refusée : vérifie-la dans les réglages.');openSettings()}
    else if(s===404||s===400)toast('Erreur API : '+String(e.msg||s).slice(0,140),5000);
    else{toast(s?'IA surchargée, nouvel essai dans un instant.':'Pas de connexion à l’IA.');if(t.tries<4){t.retry=true;t.rl=l;setTimeout(()=>{if(t.state==='error'){t.state='new';t.arm=true}},2500)}}
  }finally{inflight--;aiChip();if(cur===t&&!$('#detail').hidden)showDetail(t);if(up>0){if(running&&tracks.includes(t))identify(t,up);else{t.chk=false;t.state=t.info||t.plate?'done':'none'}}}
}
const AIF={auth:['Reconnecte-toi à ton compte pour scanner.','Compte déconnecté',0],
  quota_user:['Tu as utilisé toutes tes analyses IA d’aujourd’hui. Reviens demain !','Limite du jour atteinte',6e5],
  quota_all:['L’IA partagée a atteint sa limite du jour. Reviens demain !','Limite du jour atteinte',6e5],
  no_key:['L’IA partagée n’est pas encore prête. Réessaie plus tard.','IA indisponible',6e5],
  key_refused:['L’IA partagée est indisponible pour le moment.','IA indisponible',6e5]};
function aiFail(t,c,msg){
  const f=AIF[c]||['Erreur IA : '+String(msg||c).slice(0,120),'IA indisponible',0];
  t.etxt=f[1];if(f[2])aiStop={until:Date.now()+f[2],msg:f[0],txt:f[1]};toast(f[0],5000);
}
function parse(s){
  const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<a)return{};
  let o;try{o=JSON.parse(s.slice(a,b+1))}catch{return{}}
  if(!o||typeof o!=='object')return{};
  const plate=plateOf(o.plaque,o.pays_plaque,o.region_plaque);
  if(!o.marque)return{plate};
  const t=x=>String(x??'').trim().slice(0,50),oc=Array.isArray(o.occasion)?o.occasion.map(pos).filter(Boolean):[];
  return{plate,info:{marque:t(o.marque),modele:t(o.modele),generation:t(o.generation),annees:t(o.annees),neuf:pos(o.prix_neuf),
    omin:oc.length?Math.min(...oc):null,omax:oc.length?Math.max(...oc):null,conf:cf(o.confiance),col:t(o.couleur)}};
}
const cf=x=>{x=String(x||'').toLowerCase();return['haute','moyenne','faible'].includes(x)?x:'moyenne'};
const nameOf=i=>[i.marque,i.modele].filter(Boolean).join(' ');
const priceOf=i=>i.omin?(r100(i.omin)===r100(i.omax)?'≈ '+eur(i.omin):`≈ ${nf.format(r100(i.omin))} – ${eur(i.omax)}`):i.neuf?'Neuf ≈ '+eur(i.neuf):'Prix inconnu';
function lines(t){
  if(t.info)return[nameOf(t.info),t.chk?'Vérification…':priceOf(t.info)];
  const k=VEH[t.cls];
  if(!hasAI())return[k,acct()&&acct().on?'Compte requis':'Clé API manquante'];
  if(t.state==='pending')return['Identification…',k];
  if(t.state==='error')return[k,key&&keyBad?'Clé API refusée':t.retry?'Nouvel essai…':t.etxt||'IA indisponible'];
  if(t.state==='none'||t.state==='done')return[k,'Modèle non reconnu'];
  return t.arm||!SHOT?[k,'Analyse…']:near(t)?[k,'Appuie sur Scanner']:[k,'Rapproche-toi'];
}
