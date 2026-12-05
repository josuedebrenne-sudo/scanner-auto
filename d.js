function openSettings(){
  $('#detail').hidden=true;$('#key').value=key;
  $('#settings').hidden=false;
}
$('#save').addEventListener('click',()=>{
  const k=$('#key').value.trim();
  if(k&&!k.startsWith('sk-ant-')){toast('Cette clé ne ressemble pas à une clé Anthropic (sk-ant-…).');return}
  key=k;keyBad=false;
  store.set('sa_key',key);
  for(const t of tracks)if(t.state==='error'){t.state='new';t.arm=true}
  $('#settings').hidden=true;aiChip();toast(key?'Réglages enregistrés.':'Clé effacée.');
});
$('#close').addEventListener('click',()=>$('#settings').hidden=true);
$('#set').addEventListener('click',()=>$('#settings').hidden?openSettings():$('#settings').hidden=true);
$('#go').addEventListener('click',()=>running?stop():start());
$('#shot')?.addEventListener('click',()=>shoot());
$('#flip').addEventListener('click',async()=>{if(starting)return;facing=facing==='environment'?'user':'environment';if(running){stop();await start({flip:true})}else toast(facing==='user'?'Caméra avant sélectionnée.':'Caméra arrière sélectionnée.')});

function showDetail(t){
  cur=t;
  const i=t.info,k=VEH[t.cls];
  const sub=i?[i.generation&&(/^g[ée]n/i.test(i.generation)?i.generation:'Génération '+i.generation),i.annees,k].filter(Boolean).join(' · '):'';
  const occ=i?.omin?(r100(i.omin)===r100(i.omax)?eur(i.omin):eur(i.omin)+' – '+eur(i.omax)):'—';
  const nm=i?nameOf(i):lines(t)[0];
  const conf={haute:'●●● haute',moyenne:'●●○ moyenne',faible:'●○○ faible'};
  $('#detailIn').innerHTML=`<div class="det">${t.thumb?`<img src="${esc(t.thumb)}" alt="">`:''}<div><h2${nm.length>22?' class=lg':''}>${esc(nm)}</h2><p class="small">${esc(sub)}</p></div></div>
  ${i?`<p class="small" style="margin-top:14px">Prix d'occasion estimé</p><p class="price">${esc(occ)}</p><dl><dt>Neuf (catalogue)</dt><dd>${i.neuf?esc('≈ '+eur(i.neuf)):'—'}</dd><dt>Confiance</dt><dd>${esc(conf[i.conf])}</dd></dl>`:`<p class="small" style="margin-top:14px">${esc(lines(t)[1])}</p>`}
  ${infoHtml(t)}
  <p class="small">Estimation de l'IA d'après l'image, pour le marché français : un ordre de grandeur, pas une cotation.</p>
  <div class="row"><button class="b pri" id="again" type="button">${i?'Ré-identifier':'Identifier'}</button><button class="b" id="dclose" type="button">Fermer</button></div>`;
  $('#again').disabled=!tracks.includes(t)||!hasAI()||t.state==='pending';
  $('#again').onclick=()=>{const deep=!!t.ask;t.state='new';t.tries=0;t.rl=deep?2:0;t.lv=-9;t.arm=true;t.ask=true;$('#detail').hidden=true;toast(deep?'Vérification approfondie lancée.':'Identification lancée.')};
  $('#dclose').onclick=()=>{$('#detail').hidden=true;cur=null};
  $('#inf').onclick=()=>openInfo(t);
  $('#settings').hidden=true;$('#detail').hidden=false;
}
c.addEventListener('click',e=>{
  const rc=c.getBoundingClientRect(),x=e.clientX-rc.left,y=e.clientY-rc.top;
  const In=h=>x>=h.x&&x<=h.x2&&y>=h.y&&y<=h.y2,h=hits.find(h=>h.pv&&In(h))||[...hits].reverse().find(In);
  if(h?.pv)openInfo(h.t);else if(h)showDetail(h.t);else{$('#detail').hidden=true;$('#settings').hidden=true;cur=null}
});
document.addEventListener('visibilitychange',async()=>{if(!document.hidden&&running)v.play().catch(()=>{});if(!document.hidden&&running&&!wake){try{wake=await navigator.wakeLock?.request('screen')}catch{}}else if(document.hidden)wake=null});
addEventListener('keydown',e=>{if(e.key==='Escape'){cur=null;$('#detail').hidden=true;$('#settings').hidden=true}});
const PV='https://www.paruvendu.fr/',BR={'mercedes-benz':'mercedes','mercedes-amg':'mercedes','vw':'volkswagen','ds-automobiles':'ds','range-rover':'land-rover'};
function slug(s){s=[...String(s||'').toLowerCase().normalize('NFD')].filter(ch=>{const n=ch.charCodeAt(0);return n<768||n>879}).join('');return s.replace(/&/g,' ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
function pvLinks(i){
  const b=i&&slug(i.marque),B=b&&(BR[b]||b),m=B&&slug(i.modele);
  if(!B)return{cote:PV+'cote-auto-gratuite/'};
  return{cote:PV+'cote-auto-gratuite/'+B+'/'+(m?m+'/':''),ann:PV+'a/voiture-occasion/'+B+'/'+(m?m+'/':''),marque:m?PV+'cote-auto-gratuite/'+B+'/':null};
}
function infoHtml(t){
  const P=t.plate,i=t.info,L=plateLink(P),A=(u,x)=>`<a class="b" href="${esc(u)}" target="_blank" rel="noopener">${esc(x)}</a>`;
  const note=!P?'':P.cc==='FR'?'Le bouton ouvre directement la cote du modèle reconnu par l’IA.':L?'Le bouton ouvre les données publiques du véhicule pour cette plaque.':'Pas de recherche publique par plaque connue pour ce pays : le bouton ouvre les infos du modèle reconnu par l’IA.';
  return`${P?`<div class="plq"><span class="plt"><i>${esc(P.cc||'?')}</i><b>${esc(P.txt)}</b></span></div>`:'<p class="small">Plaque pas encore lue : approche-toi de l’avant ou de l’arrière du véhicule.</p>'}
  <div class="row"><button class="b pri" id="inf" type="button"${P||i?'':' disabled'}>Infos du véhicule</button></div>
  ${i?`<div class="row" style="margin-top:10px">${A(pvLinks(i).cote,'Cote du modèle')}${A(modelSearch(i),'Fiche du modèle')}</div>`:''}
  ${note?`<p class="small">${note}</p>`:''}`;
}
