function iou(a,b){const x1=Math.max(a[0],b[0]),y1=Math.max(a[1],b[1]),x2=Math.min(a[0]+a[2],b[0]+b[2]),y2=Math.min(a[1]+a[3],b[1]+b[3]);const i=Math.max(0,x2-x1)*Math.max(0,y2-y1);return i/((a[2]*a[3]+b[2]*b[3]-i)||1)}
function update(ds,now){
  ds.sort((a,b)=>b.score-a.score);
  const keep=[];for(const d of ds)if(!keep.some(k=>iou(k.bbox,d.bbox)>.55))keep.push(d);
  const pairs=[];tracks.forEach((t,i)=>keep.forEach((d,j)=>{const o=iou(t.box,d.bbox);if(o>.2)pairs.push([o,i,j])}));
  pairs.sort((a,b)=>b[0]-a[0]);
  const ut=new Set(),ud=new Set();
  for(const[,i,j]of pairs){
    if(ut.has(i)||ud.has(j))continue;ut.add(i);ud.add(j);
    const t=tracks[i],d=keep[j];t.box=t.box.map((x,k)=>x+(d.bbox[k]-x)*.65);t.hits++;t.miss=0;
    if(t.cls!==d.class&&d.score>.6)t.cls=d.class;
  }
  tracks.forEach((t,i)=>{if(!ut.has(i))t.miss++});
  for(const t of tracks)if(t.miss>10){t.gone=now;grave.push(t)}
  tracks=tracks.filter(t=>t.miss<=10);grave=grave.filter(t=>now-t.gone<2500);
  keep.forEach((d,j)=>{
    if(ud.has(j))return;
    const g=grave.find(t=>iou(t.box,d.bbox)>.2);
    if(g){grave.splice(grave.indexOf(g),1);g.box=d.bbox.slice();g.miss=0;g.hits++;tracks.push(g);return}
    tracks.push({id:nextId++,box:d.bbox.slice(),cls:d.class,hits:1,miss:0,state:'new',info:null,tries:0,sentArea:0,thumb:''});
  });
}

const near=t=>t.box[2]>=Math.max(90,v.videoWidth*.14)&&t.box[3]>=60;
const A=t=>t.box[2]*t.box[3];
function want(t,now){
  if(t.state==='new')return true;
  if((t.state!=='done'&&t.state!=='none')||t.tries>=3)return false;
  return(!t.plate&&now-t.sentAt>2500)||(t.info?.conf==='faible'&&A(t)>t.sentArea*1.8);
}
function schedule(){
  if(!key||keyBad)return;
  const now=performance.now();
  const cand=tracks.filter(t=>t.miss===0&&t.hits>=2&&near(t)&&want(t,now))
    .sort((a,b)=>(b.state==='new')-(a.state==='new')||A(b)-A(a));
  for(const t of cand){if(inflight>=MAXPAR)break;identify(t)}
}

async function identify(t){
  t.state='pending';t.tries++;t.sentArea=A(t);t.sentAt=performance.now();inflight++;aiChip();
  const[x,y,w,h]=t.box,p=.08,vw=v.videoWidth,vh=v.videoHeight;
  const sx=Math.max(0,x-w*p),sy=Math.max(0,y-h*p),sw=Math.min(vw,x+w*(1+p))-sx,sh=Math.min(vh,y+h*(1+p))-sy;
  const k=Math.min(1,CROP/Math.max(sw,sh)),cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(sw*k));cv.height=Math.max(1,Math.round(sh*k));
  cv.getContext('2d').drawImage(v,sx,sy,sw,sh,0,0,cv.width,cv.height);
  const url=cv.toDataURL('image/jpeg',.85);t.thumb=url;
  try{
    const r=await fetch(API,{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:mdl,max_tokens:180,messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:url.split(',')[1]}},{type:'text',text:PROMPT}]}]})});
    const j=await r.json().catch(()=>null);
    if(!r.ok)throw{status:r.status,msg:j?.error?.message||''};
    const res=parse((j?.content||[]).filter(b=>b.type==='text').map(b=>b.text).join(''));
    if(res.plate)t.plate=res.plate;
    if(res.info&&(!t.info||t.info.conf==='faible'||res.info.conf!=='faible')){if(!t.info)found++;t.info=res.info}
    t.state=t.info||t.plate?'done':'none';
  }catch(e){
    const s=e?.status;t.state='error';
    if(s===401||s===403){keyBad=true;toast('Clé API refusée : vérifie-la dans les réglages.');openSettings()}
    else if(s===404||s===400)toast('Erreur API : '+String(e.msg||s).slice(0,140),5000);
    else{toast(s?'IA surchargée, nouvel essai dans un instant.':'Pas de connexion à l’IA.');if(t.tries<4)setTimeout(()=>{if(t.state==='error')t.state='new'},2500)}
  }finally{inflight--;aiChip()}
}
function plateOf(p){
  if(typeof p!=='string')return null;
  const s=p.toUpperCase().replace(/[^A-Z0-9]/g,'');
  let m=s.match(/^([A-Z]{2})([0-9]{3})([A-Z]{2})$/);
  if(m)return{txt:m[1]+'-'+m[2]+'-'+m[3],fr:true};
  m=s.match(/^([0-9]{1,4})([A-Z]{1,3})([0-9]{2}|2A|2B|97[0-9])$/);
  if(m)return{txt:m[1]+' '+m[2]+' '+m[3],fr:true};
  return s.length>=4&&s.length<=10&&/[0-9]/.test(s)&&/[A-Z]/.test(s)?{txt:s,fr:false}:null;
}
function parse(s){
  const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<a)return{};
  let o;try{o=JSON.parse(s.slice(a,b+1))}catch{return{}}
  if(!o||typeof o!=='object')return{};
  const plate=plateOf(o.plaque);
  if(!o.marque)return{plate};
  const t=x=>String(x??'').trim().slice(0,50),oc=Array.isArray(o.occasion)?o.occasion.map(pos).filter(Boolean):[];
  return{plate,info:{marque:t(o.marque),modele:t(o.modele),generation:t(o.generation),annees:t(o.annees),neuf:pos(o.prix_neuf),
    omin:oc.length?Math.min(...oc):null,omax:oc.length?Math.max(...oc):null,conf:['haute','moyenne','faible'].includes(o.confiance)?o.confiance:'moyenne'}};
}
const nameOf=i=>[i.marque,i.modele].filter(Boolean).join(' ');
const priceOf=i=>i.omin?(r100(i.omin)===r100(i.omax)?'≈ '+eur(i.omin):`≈ ${nf.format(r100(i.omin))} – ${eur(i.omax)}`):i.neuf?'Neuf ≈ '+eur(i.neuf):'Prix inconnu';
function lines(t){
  if(t.info)return[nameOf(t.info),priceOf(t.info)];
  const k=VEH[t.cls];
  if(!key)return[k,'Clé API manquante'];
  if(t.state==='pending')return['Identification…',k];
  if(t.state==='error')return[k,keyBad?'Clé API refusée':'Nouvel essai…'];
  if(t.state==='none')return['Véhicule','non identifié'];
  return near(t)?[k,'Analyse…']:[k,'Rapproche-toi'];
}
