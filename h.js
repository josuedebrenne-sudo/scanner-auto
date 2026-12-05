const HS={tot:0,td:0,dk:'',ide:0};
let H=[],tab='home';
try{Object.assign(HS,JSON.parse(localStorage.getItem('sa_stats')||'{}'))}catch{}
try{H=JSON.parse(localStorage.getItem('sa_hist')||'[]');if(!Array.isArray(H))H=[]}catch{H=[]}
function roll(){const d=new Date().toDateString();if(HS.dk!==d){HS.dk=d;HS.td=0}}
function hsave(){try{localStorage.setItem('sa_stats',JSON.stringify(HS));localStorage.setItem('sa_hist',JSON.stringify(H))}catch{}}
function mini(src,cb){
  if(!src)return;const im=new Image();
  im.onload=()=>{const c=document.createElement('canvas');c.width=128;c.height=96;const g=c.getContext('2d'),s=Math.max(128/im.width,96/im.height),w=im.width*s,h=im.height*s;g.drawImage(im,(128-w)/2,(96-h)/2,w,h);try{cb(c.toDataURL('image/jpeg',.72))}catch{}};
  im.src=src;
}
function hlog(t){
  const i=t.info;if(!t.loggedInfo)HS.ide++;t.loggedInfo=i;
  let e=t.hid&&H.find(x=>x.id===t.hid);
  if(!e){t.hid=Date.now()+'-'+t.id;e={id:t.hid,ts:Date.now(),im:''};H.unshift(e);if(H.length>12)H.length=12;mini(t.thumb,u=>{e.im=u;hsave();if(tab==='home')renderHome()})}
  e.n=nameOf(i);e.p=priceOf(i);
}
function htrack(){
  let ch=false;
  for(const t of tracks){
    if(!t.counted&&(t.ask||!SHOT&&t.info)){t.counted=true;roll();HS.tot++;HS.td++;ch=true}
    if(t.info&&t.loggedInfo!==t.info&&t.state!=='pending'&&!t.rl){hlog(t);ch=true}
  }
  if(ch)hsave();
}
function ago(ts){
  const m=Math.round((Date.now()-ts)/60000);if(m<1)return'à l’instant';if(m<60)return m+' min';
  const h=Math.round(m/60);if(h<24)return h+' h';
  return new Date(ts).toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
}
function renderHome(){
  roll();
  $('#hTot').textContent=nf.format(HS.tot);$('#hTotL').textContent=HS.tot>1?'voitures scannées':'voiture scannée';
  $('#hDay').textContent=nf.format(HS.td);$('#hIde').textContent=nf.format(HS.ide);
  $('#hKey').hidden=hasAI()||!!(acct()&&acct().on);
  $('#hList').innerHTML=H.length?H.map((e,i)=>`<li data-i="${i}">${e.im?`<img src="${esc(e.im)}" alt="">`:'<span class="ph"></span>'}<div><b>${esc(e.n)}</b><span>${esc(e.p)}</span></div><time>${esc(ago(e.ts))}</time></li>`).join(''):'<li class="empty">Aucune voiture identifiée pour l’instant.</li>';
}
function ui(n){
  tab=n;$('#home').hidden=n!=='home';
  for(const b of document.querySelectorAll('.tabs button'))b.setAttribute('aria-selected',String(b.dataset.t===n));
}
function setTab(n){
  if(tab===n)return;ui(n);
  if(n==='home'){if(running)stop();renderHome()}
  else if(!running&&!starting)start();
}
const _hst=start;start=async function(o){if(tab!=='cam')ui('cam');await _hst(o);if(tab!=='cam'&&running)stop()};
const _hsp=stop;stop=function(){try{htrack()}catch{}_hsp()};
const _hsc=schedule;schedule=function(){_hsc();try{htrack()}catch{}};
for(const b of document.querySelectorAll('.tabs button'))b.addEventListener('click',()=>setTab(b.dataset.t));
$('#hgo').addEventListener('click',()=>setTab('cam'));
$('#hset').addEventListener('click',openSettings);
$('#hkeyb').addEventListener('click',openSettings);
$('#save').addEventListener('click',()=>setTimeout(()=>{if(tab==='home')renderHome()},0));
setInterval(()=>{if(tab==='home'&&!document.hidden)renderHome()},30000);
ui('home');renderHome();
