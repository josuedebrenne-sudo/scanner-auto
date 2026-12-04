// Autodex : collection des modèles scannés, façon encyclopédie à compléter.
const XB=[],XK={};let XN=0,XNC=0;
function tk(s){
  s=[...String(s||'').toLowerCase().normalize('NFD')].filter(ch=>{const n=ch.charCodeAt(0);return n<768||n>879}).join('');
  return s.replace(/([a-z])([0-9])/g,'$1 $2').replace(/([0-9])([a-z])/g,'$1 $2').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
}
for(const line of CAT){
  if(line==='--'){XNC=1;continue}
  const[bh,ml]=line.split('|'),[bn,ba]=bh.split('~'),b={n:bn,id:slug(bn),nc:XNC,al:[tk(bn),...(ba?ba.split('/').map(tk):[])],m:[]};
  for(const it of ml.split(',')){
    const i=it.indexOf(':'),n=it.slice(0,i);let r=it.slice(i+1),al=[];const q=r.indexOf('=');if(q>=0){al=r.slice(q+1).split('/');r=r.slice(0,q)}
    const sz=r.match(/@([0-9.]+)/),m={n,ty:r.match(/^[a-z0-9]+/)[0],k:sz?+sz[1]:1,rd:r.includes('!')?.55:r.includes('~')?1.5:1,key:b.id+'/'+slug(n),b,no:++XN,al:[tk(n),...al.map(tk)]};
    b.m.push(m);XK[m.key]=m;
  }
  XB.push(b);
}
const XS={c:{}};
try{const o=JSON.parse(localStorage.getItem('sa_dex')||'{}');if(o&&o.c&&typeof o.c==='object')XS.c=o.c}catch{}
function xsave(){
  for(let i=0;i<60;i++){
    try{localStorage.setItem('sa_dex',JSON.stringify(XS));return true}
    catch{const o=Object.values(XS.c).filter(c=>c.im).sort((a,b)=>a.l-b.l)[0];if(!o)return false;o.im=''}
  }
  return false;
}
function sub(h,n){
  if(!n.length||n.length>h.length)return false;
  for(let i=0;i+n.length<=h.length;i++){let ok=true;for(let j=0;j<n.length;j++)if(h[i+j]!==n[j]){ok=false;break}if(ok)return true}
  return false;
}
function xbrand(s){const t=tk(s);let best=null,bs=0;for(const b of XB)for(const a of b.al){const l=a.join(' ').length;if(l>bs&&sub(t,a)){best=b;bs=l}}return best}
function xmatch(i){
  const b=xbrand(i.marque);if(!b)return{b:null,m:null};
  const pick=(h,min)=>{let best=null,bs=0;for(const m of b.m)for(const a of m.al){if(a.length<min||!sub(h,a))continue;const sc=a.length*100+a.join('').length;if(sc>bs){bs=sc;best=m}}return best};
  const mt=tk(i.modele);return{b,m:pick(mt,1)||pick([...tk(i.marque),...mt],2)};
}
const XCOL=[['bordeaux',[112,22,38]],['bleu marine',[27,40,84]],['marine',[27,40,84]],['bleu nuit',[27,40,84]],['bleu fonce',[30,52,110]],['bleu clair',[112,162,222]],['bleu ciel',[112,162,222]],['bleu',[36,87,197]],['anthracite',[58,62,68]],['gris fonce',[70,74,81]],['gris clair',[192,196,201]],['argent',[196,200,205]],['gris',[130,135,142]],['noir',[24,25,28]],['blanc',[238,239,240]],['rouge',[196,30,38]],['vert fonce',[30,78,48]],['vert',[44,128,72]],['kaki',[110,112,74]],['jaune',[242,196,24]],['orange',[236,118,28]],['marron',[106,72,48]],['brun',[106,72,48]],['chocolat',[80,52,36]],['beige',[205,186,148]],['sable',[205,186,148]],['creme',[232,222,192]],['ivoire',[232,226,204]],['violet',[104,60,156]],['mauve',[150,110,170]],['rose',[226,120,160]],['turquoise',[30,170,170]],['dore',[200,160,70]],['or',[200,160,70]],['bronze',[150,100,60]],['cuivre',[170,100,60]],['champagne',[214,196,160]]];
function xcol(n){const t=tk(n);if(!t.length)return null;for(const[k,c]of XCOL)if(sub(t,tk(k)))return c;return null}
function xguess(i,t){
  const h=tk(i.modele+' '+i.marque),has=w=>w.some(x=>h.includes(x));
  if(has(['break','sw','estate','touring','avant','combi','variant','wagon','tourer','shooting']))return'brk';
  if(has(['cabriolet','cabrio','spider','spyder','roadster','convertible','barchetta']))return'cab';
  if(has(['coupe']))return'cou';
  if(has(['pick','pickup']))return'pick';
  if(has(['van','fourgon','camping','fourgonnette']))return'van';
  if(has(['suv','crossover','cross','4x4']))return'suv';
  return t&&t.cls==='truck'?'suv':'com';
}
const cap1=s=>{s=String(s||'').trim();return s?s[0].toUpperCase()+s.slice(1):s};
const pad=n=>'#'+String(n).padStart(3,'0');
function xthumb(src,cb){
  if(!src)return;const im=new Image();
  im.onload=()=>{const c=document.createElement('canvas');c.width=240;c.height=160;const g=c.getContext('2d'),s=Math.max(240/im.width,160/im.height),w=im.width*s,h=im.height*s;g.drawImage(im,(240-w)/2,(160-h)/2,w,h);try{cb(c.toDataURL('image/jpeg',.72))}catch{}};
  im.src=src;
}
function xname(kk){const m=XK[kk],c=XS.c[kk];return m?m.b.n+' '+m.n:c&&c.x?c.x.bn+' '+c.x.m:''}
function dexCap(t){
  const i=t.info;if(!i||!i.marque||i.conf==='faible')return null;
  const r=xmatch(i);let kk;
  if(r.m)kk=r.m.key;
  else{if(!String(i.modele||'').trim())return null;kk=(r.b?r.b.id:'x-'+slug(i.marque))+'/x-'+slug(i.modele)}
  if(t.dexKey===kk)return kk;t.dexKey=kk;
  const now=Date.now();let c=XS.c[kk];const isNew=!c;
  if(!c){c=XS.c[kk]={n:0,f:now,nw:1};if(!r.m)c.x={b:r.b?r.b.id:'x-'+slug(i.marque),bn:r.b?r.b.n:cap1(i.marque),m:cap1(i.modele),ty:xguess(i,t)}}
  c.n++;c.l=now;c.p=priceOf(i);c.g=i.generation||c.g||'';c.y=i.annees||c.y||'';
  if(!c.col)c.col=xcol(i.col)||(t.rgb?t.rgb.map(Math.round):null);
  if(!c.im)xthumb(t.thumb,u=>{c.im=u;xsave()});
  xsave();
  if(isNew)toast('Nouveau dans l’Autodex : '+xname(kk)+(r.m?' ('+pad(r.m.no)+')':'')+' !',4500);
  return kk;
}
const _xh=hlog;hlog=function(t){_xh(t);try{const kk=dexCap(t),e=t.hid&&H.find(x=>x.id===t.hid);if(e&&kk)e.k=kk}catch{}};
// ---- interface ----
let xOpen=false,xTab='',xQ='';
const xGot=()=>Object.keys(XS.c).filter(kk=>XK[kk]).length;
const xExtra=()=>Object.keys(XS.c).filter(kk=>!XK[kk]&&XS.c[kk].x);
function xItem(kk){
  const m=XK[kk];if(m)return{kk,n:m.n,bn:m.b.n,ty:m.ty,k:m.k,rd:m.rd,no:m.no};
  const c=XS.c[kk];return{kk,n:c.x.m,bn:c.x.bn,ty:c.x.ty||'com',k:1,rd:1,no:0};
}
function xBrands(){
  const L=XB.map(b=>({id:b.id,n:b.n,nc:b.nc,tot:b.m.length,got:b.m.filter(m=>XS.c[m.key]).length})),ex={};
  for(const kk of xExtra()){const x=XS.c[kk].x,o=L.find(b=>b.id===x.b);if(o){o.got++;o.tot++}else{ex[x.b]=ex[x.b]||{id:x.b,n:x.bn,nc:2,tot:0,got:0};ex[x.b].tot++;ex[x.b].got++}}
  return L.concat(Object.values(ex).sort((a,b)=>a.n.localeCompare(b.n,'fr')));
}
function xList(){
  if(xQ){
    const q=tk(xQ),out=[];
    const ok=s=>q.every(w=>s.some(x=>x.startsWith(w)));
    for(const b of XB)for(const m of b.m)if(ok([...b.al.flat(),...m.al.flat()]))out.push(m.key);
    for(const kk of xExtra()){const x=XS.c[kk].x;if(ok(tk(x.bn+' '+x.m)))out.push(kk)}
    return out.slice(0,80);
  }
  if(xTab==='mine')return Object.keys(XS.c).filter(kk=>XK[kk]||XS.c[kk].x).sort((a,b)=>XS.c[b].l-XS.c[a].l);
  const b=XB.find(b=>b.id===xTab);
  return(b?b.m.map(m=>m.key):[]).concat(xExtra().filter(kk=>XS.c[kk].x.b===xTab));
}
function xCard(kk,brand){
  const it=xItem(kk),c=XS.c[kk],e={ty:it.ty,k:it.k,rd:it.rd,key:kk};
  return`<button type="button" class="dc${c?' got':''}${c&&c.nw?' nw':''}" data-k="${esc(kk)}"><span class="dn">${it.no?pad(it.no):'Bonus'}</span>${c?'<span class="dok" aria-label="Scannée">✓</span>':''}${c&&c.nw?'<span class="dnew">Nouveau</span>':''}${carSVG(e,!!c,c&&c.col,'d'+hsh(kk))}${brand?`<i>${esc(it.bn)}</i>`:''}<b>${esc(it.n)}</b><small>${c?'Scannée'+(c.n>1?' ×'+c.n:''):'À scanner'}</small></button>`;
}
function xBTile(b){
  const B=XB.find(x=>x.id===b.id),ks=(B?B.m.map(m=>m.key):[]).concat(xExtra().filter(kk=>XS.c[kk].x.b===b.id)),got=ks.find(kk=>XS.c[kk])||'',kk=got||ks[0],it=xItem(kk);
  return`<button type="button" class="dc br${b.got?' got':''}" data-b="${esc(b.id)}"><span class="dn">${b.got} / ${b.tot}</span>${carSVG({ty:it.ty,k:it.k,rd:it.rd,key:kk},!!got,got&&XS.c[got].col,'t'+hsh(b.id))}<b>${esc(b.n)}</b><small>${b.tot} modèle${b.tot>1?'s':''}</small></button>`;
}
function xIndex(BL){
  const S=[['Grandes marques',0],['Marques de niche et de collection',1],['Bonus (hors catalogue)',2]];
  return S.map(([t,n])=>{const L=BL.filter(b=>b.nc===n).sort((a,b)=>a.n.localeCompare(b.n,'fr'));return L.length?`<h3 class="dxsec">${t} <span>${L.length}</span></h3>`+L.map(xBTile).join(''):''}).join('');
}
function renderDex(){
  const got=xGot(),ex=xExtra().length,all=Object.keys(XS.c).length;
  if(!xTab)xTab=all?'mine':'all';
  $('#dxp').textContent=nf.format(got)+' / '+nf.format(XN)+' modèles débloqués'+(ex?' · '+ex+' hors catalogue':'');
  $('#dxbi').style.width=(got/XN*100).toFixed(2)+'%';
  const BL=xBrands(),tabs=[{id:'all',n:'Toutes les marques'},{id:'mine',n:'Mes voitures',got:all}].concat(BL);
  $('#dxtabs').innerHTML=tabs.map(b=>`<button type="button" role="tab" data-b="${esc(b.id)}" aria-selected="${!xQ&&b.id===xTab}">${b.id==='all'?'☰ ':b.id==='mine'?'★ ':''}${esc(b.n)}${b.id==='all'?'':` <span>${b.id==='mine'?b.got:b.got+'/'+b.tot}</span>`}</button>`).join('');
  const L=!xQ&&xTab==='all'?[]:xList(),brand=!!xQ||xTab==='mine';
  $('#dxg').innerHTML=!xQ&&xTab==='all'?xIndex(BL):L.length?L.map(kk=>xCard(kk,brand)).join(''):`<p class="dxe">${xQ?'Aucun modèle trouvé.':'Aucune voiture débloquée pour l’instant.<br>Scanne une voiture avec ta clé API : elle apparaîtra ici en couleur.'}</p>`;
  $('.dxs').scrollTop=0;
  const sel=$('#dxtabs [aria-selected=true]');if(sel)sel.scrollIntoView({block:'nearest',inline:'center'});
  let ch=false;for(const kk of L){const c=XS.c[kk];if(c&&c.nw){c.nw=0;ch=true}}if(ch)xsave();
}
function xDetail(kk){
  const it=xItem(kk),c=XS.c[kk],e={ty:it.ty,k:it.k,rd:it.rd,key:kk},nm=it.bn+' '+it.n;
  const dt=ts=>new Date(ts).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
  const sub2=c?[c.g&&(/^g[ée]n/i.test(c.g)?c.g:'Génération '+c.g),c.y].filter(Boolean).join(' · '):'';
  const pv=pvLinks({marque:it.bn,modele:it.n});
  $('#detailIn').innerHTML=`<div class="dxd${c?' got':''}"><div class="dxa">${carSVG(e,!!c,c&&c.col,'z'+hsh(kk))}</div>
  <p class="dxno">${it.no?pad(it.no):'Bonus · hors catalogue'} · ${esc(TYN[it.ty]||'Voiture')}</p><h2${nm.length>22?' class=lg':''}>${esc(nm)}</h2>
  ${c?`${sub2?`<p class="small">${esc(sub2)}</p>`:''}<p class="price">${esc(c.p||'')}</p>
  <dl><dt>Scannée</dt><dd>${c.n} fois</dd><dt>Première fois</dt><dd>${esc(dt(c.f))}</dd><dt>Dernière fois</dt><dd>${esc(ago(c.l))}</dd></dl>
  ${c.im?`<p class="small" style="margin-top:16px">Ta photo</p><img class="dxph" src="${esc(c.im)}" alt="Photo de la ${esc(nm)} scannée">`:''}
  <div class="row"><a class="b" href="${esc(pv.cote)}" target="_blank" rel="noopener">Cote du modèle</a><button class="b" id="dxc" type="button">Fermer</button></div>`
  :`<p class="small">Pas encore scannée. Trouve-la dans la rue et passe-la dans le scanner pour la débloquer en couleur.</p>
  <div class="row"><button class="b pri" id="dxs" type="button">Scanner</button><button class="b" id="dxc" type="button">Fermer</button></div>`}</div>`;
  cur=null;$('#settings').hidden=true;$('#detail').hidden=false;
  $('#dxc').onclick=()=>{$('#detail').hidden=true};
  const sb=$('#dxs');if(sb)sb.onclick=()=>{$('#detail').hidden=true;closeDex();setTab('cam')};
}
function xHome(){
  const got=xGot(),last=Object.keys(XS.c).filter(kk=>XK[kk]||XS.c[kk].x).sort((a,b)=>XS.c[b].l-XS.c[a].l)[0],ic=last||'';
  if($('#hdexi').dataset.k!==ic){$('#hdexi').dataset.k=ic;const it=last&&xItem(last);$('#hdexi').innerHTML=it?carSVG({ty:it.ty,k:it.k,rd:it.rd,key:last},1,XS.c[last].col,'h'+hsh(last)):carSVG({ty:'cit',key:'icone'},0)}
  $('#hdexs').textContent=nf.format(got)+' / '+nf.format(XN)+' modèles débloqués';
  $('#hdexb').style.width=(got/XN*100).toFixed(2)+'%';
}
function openDex(kk){
  if(!xOpen){xOpen=true;$('#home').hidden=true;$('#dex').hidden=false;try{history.pushState({dex:1},'')}catch{}}
  renderDex();if(kk)xDetail(kk);
}
function closeDex(pop){
  if(!xOpen)return;xOpen=false;$('#dex').hidden=true;$('#detail').hidden=true;
  if(tab==='home'){$('#home').hidden=false;renderHome()}
  if(!pop&&history.state&&history.state.dex){try{history.back()}catch{}}
}
addEventListener('popstate',()=>{if(xOpen)closeDex(true)});
const _xui=ui;ui=function(n){_xui(n);if(n!=='home'&&xOpen)closeDex()};
const _xrh=renderHome;renderHome=function(){_xrh();xHome();for(const li of document.querySelectorAll('#hList li[data-i]')){const e=H[+li.dataset.i];li.classList.toggle('lnk',!!(e&&e.k&&XS.c[e.k]))}};
$('#hdex').addEventListener('click',()=>openDex());
$('#dxb').addEventListener('click',()=>closeDex());
document.querySelector('.tabs button[data-t=home]').addEventListener('click',()=>{if(xOpen&&tab==='home')closeDex()});
$('#dxtabs').addEventListener('click',ev=>{const b=ev.target.closest('[data-b]');if(!b)return;xTab=b.dataset.b;if(xQ){xQ='';$('#dxq').value=''}renderDex()});
$('#dxg').addEventListener('click',ev=>{const d=ev.target.closest('[data-k]');if(d){xDetail(d.dataset.k);return}const b=ev.target.closest('[data-b]');if(b){xTab=b.dataset.b;renderDex()}});
$('#dxq').addEventListener('input',()=>{xQ=$('#dxq').value.trim();renderDex()});
$('#hList').addEventListener('click',ev=>{const li=ev.target.closest('li[data-i]'),e=li&&H[+li.dataset.i];if(e&&e.k&&XS.c[e.k])openDex(e.k)});
// premières captures : reprend l'historique existant
if(!store.get('sa_dex')){
  for(const e of H){if(!e.n)continue;const r=xmatch({marque:e.n,modele:e.n});
    if(r.m&&!XS.c[r.m.key]){XS.c[r.m.key]={n:1,f:e.ts,l:e.ts,nw:1,p:e.p,im:e.im||''};e.k=r.m.key}}
  xsave();hsave();
}
renderHome();
