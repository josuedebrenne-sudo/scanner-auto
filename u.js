// Compte : email + mot de passe, sauvegarde en ligne de la progression (compteur, derniers scans, Autodex).
(()=>{
const CFG=window.SB_CFG||{u:'https://kwflarlogxrpoyimnarp.supabase.co',k:'sb_publishable_MuGRuS8E00U-zaTWBwVRgQ_ijjhpnvU'};
const URL0=CFG.u,KEY0=CFG.k;
const on=!!(URL0&&KEY0);
const ST={get:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},set:(k,x)=>{try{x==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(x))}catch{}}};
let A=ST.get('sa_acct');if(!A||!A.rt||!A.id)A=null;
let mode='up',busy=null,again=false,dirty=false,tmr=0,lastOk=0,state='',why='',refreshing=null,lastRun=0;
const tried=new Set();
const sget=()=>{const s=ST.get('sa_sync')||{};return{own:s.own||'',b:s.b||null,ph:Array.isArray(s.ph)?s.ph:[]}};
const sset=s=>ST.set('sa_sync',s);

// ---- réseau ----
async function api(path,o={}){
  const h={apikey:KEY0,'Content-Type':'application/json'};
  if(o.auth!==false)h.Authorization='Bearer '+await tok();
  if(o.prefer)h.Prefer=o.prefer;
  let r;
  try{r=await fetch(URL0+path,{method:o.method||'GET',headers:h,body:o.body===undefined?undefined:JSON.stringify(o.body)})}
  catch{const e=new Error('net');e.net=1;throw e}
  const tx=await r.text();let j=null;try{j=tx?JSON.parse(tx):null}catch{}
  if(!r.ok){const e=new Error(String((j&&(j.msg||j.message||j.error_description||j.error))||('HTTP '+r.status)));e.st=r.status;e.code=String((j&&(j.error_code||j.code))||'');throw e}
  return j;
}
function setSess(j){
  if(!j||!j.access_token||!j.user)throw new Error('session');
  A={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(+j.expires_in||3600)*1000,id:j.user.id,em:j.user.email||(A&&A.em)||''};
  ST.set('sa_acct',A);
}
async function tok(){
  if(!A){const e=new Error('out');e.out=1;throw e}
  if(Date.now()<A.exp-60000)return A.at;
  if(!refreshing)refreshing=api('/auth/v1/token?grant_type=refresh_token',{method:'POST',auth:false,body:{refresh_token:A.rt}}).then(setSess).finally(()=>{refreshing=null});
  try{await refreshing}catch(e){if(e.st&&e.st<500&&e.st!==429)lost();throw e}
  if(!A){const e=new Error('out');e.out=1;throw e}
  return A.at;
}
function lost(){
  A=null;ST.set('sa_acct',null);state='';paint();
  toast('Ta session a expiré : reconnecte-toi pour continuer la sauvegarde.',5000);
}
function errText(e){
  if(e.net)return'Pas de connexion internet.';
  const c=e.code,m=e.message.toLowerCase();
  if(c==='invalid_credentials'||m.includes('invalid login'))return'Email ou mot de passe incorrect.';
  if(c==='user_already_exists'||c==='email_exists'||m.includes('already registered'))return'Un compte existe déjà avec cet email. Choisis « Se connecter ».';
  if(c==='weak_password'||m.includes('password should'))return'Mot de passe trop court : 6 caractères minimum.';
  if(c==='email_address_invalid'||c==='validation_failed'||m.includes('invalid format'))return'Cette adresse email n’est pas valide.';
  if(c==='email_not_confirmed')return'Confirme d’abord ton adresse email, puis connecte-toi.';
  if(c==='signup_disabled')return'La création de compte est fermée pour le moment.';
  if(e.st===429||c.startsWith('over_'))return'Trop d’essais. Réessaie dans quelques minutes.';
  if(e.st>=500)return'Le serveur de sauvegarde ne répond pas. Réessaie plus tard.';
  return'Erreur : '+e.message;
}

// ---- fusion des progressions ----
const num=x=>Number.isFinite(+x)&&+x>0?Math.floor(+x):0;
function norm(d){
  d=d&&typeof d==='object'?d:{};const s=d.s&&typeof d.s==='object'?d.s:{};
  return{s:{tot:num(s.tot),ide:num(s.ide),td:num(s.td),dk:typeof s.dk==='string'?s.dk:''},
    h:Array.isArray(d.h)?d.h.filter(e=>e&&typeof e==='object'&&e.id):[],
    d:d.d&&typeof d.d==='object'&&!Array.isArray(d.d)?d.d:{}};
}
function local(){roll();return{s:{tot:num(HS.tot),ide:num(HS.ide),td:num(HS.td),dk:HS.dk||''},h:H.slice(),d:XS.c}}
function mcount(L,C,b){
  const today=new Date().toDateString();b=b||{tot:0,ide:0,td:0,dk:''};
  const lt=L.dk===today?Math.max(0,L.td-(b.dk===today?num(b.td):0)):0;
  return{tot:C.tot+Math.max(0,L.tot-num(b.tot)),ide:C.ide+Math.max(0,L.ide-num(b.ide)),td:(C.dk===today?C.td:0)+lt,dk:today};
}
function mhist(a,b){
  const m=new Map();
  for(const e of a)m.set(e.id,e);
  for(const e of b){const o=m.get(e.id);if(!o)m.set(e.id,e);else if(!o.im&&e.im)m.set(e.id,{...o,im:e.im,k:o.k||e.k})}
  return[...m.values()].sort((x,y)=>(y.ts||0)-(x.ts||0)).slice(0,12);
}
function ment(a,b){
  if(!a)return{...b};if(!b)return{...a};
  const nw=a.l>=b.l?a:b,ol=nw===a?b:a;
  const r={...ol,...nw};
  r.n=Math.max(num(a.n),num(b.n));r.f=Math.min(a.f||Infinity,b.f||Infinity);if(!Number.isFinite(r.f))r.f=nw.l||Date.now();
  r.l=Math.max(a.l||0,b.l||0);r.nw=a.nw&&b.nw?1:0;
  for(const k of['p','g','y','col','x'])if(!r[k]&&ol[k])r[k]=ol[k];
  r.im=a.im||b.im||'';delete r.hp;
  return r;
}
function mdex(a,b){const r={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))r[k]=ment(a[k],b[k]);return r}
function pack(m,ph){
  const d={};
  for(const k in m.d){const e={...m.d[k]};delete e.im;if(ph.has(k))e.hp=1;d[k]=e}
  return{v:1,s:m.s,h:m.h.map(e=>({id:e.id,ts:e.ts,n:e.n,p:e.p,k:e.k,im:e.im||''})),d};
}
// Applique sur place pour garder les objets que le reste de l'appli tient encore.
function applyMerge(m,L0){
  roll();
  const ex={tot:Math.max(0,num(HS.tot)-L0.s.tot),ide:Math.max(0,num(HS.ide)-L0.s.ide),td:HS.dk===L0.s.dk?Math.max(0,num(HS.td)-L0.s.td):num(HS.td)};
  HS.tot=m.s.tot+ex.tot;HS.ide=m.s.ide+ex.ide;HS.td=m.s.td+ex.td;HS.dk=m.s.dk;
  const byId=new Map(H.map(e=>[e.id,e]));
  const nh=mhist(H,m.h.map(e=>{const o=byId.get(e.id);if(o){if(!o.im&&e.im)o.im=e.im;if(!o.k&&e.k)o.k=e.k;return o}return e}));
  H.splice(0,H.length,...nh);
  for(const k in m.d){const c=XS.c[k];if(c){const im=c.im;Object.assign(c,ment(c,m.d[k]));c.im=im||c.im||''}else XS.c[k]={...m.d[k]}}
}
function applyReplace(C){
  HS.tot=C.s.tot;HS.ide=C.s.ide;const today=new Date().toDateString();HS.td=C.s.dk===today?C.s.td:0;HS.dk=today;
  H.splice(0,H.length,...C.h.slice(0,12));
  const d={};for(const k in C.d){const e={...C.d[k]};delete e.hp;e.im='';d[k]=e}
  XS.c=d;
}
const saveLocal=()=>{_hs();_xs()};

// ---- synchronisation ----
async function sync(o={}){
  if(!on||!A)return;
  if(busy){again=true;return busy}
  clearTimeout(tmr);
  busy=(async()=>{
    state='run';paint();lastRun=Date.now();
    let res='';
    try{
      const S=sget();
      const rows=await api('/rest/v1/progress?select=data&user_id=eq.'+encodeURIComponent(A.id));
      const raw=rows&&rows[0]?rows[0].data:null,C=norm(raw);
      const ph=new Set(S.own===A.id?S.ph:[]);
      for(const k in C.d)if(C.d[k]&&C.d[k].hp)ph.add(k);
      if(S.own&&S.own!==A.id){
        dirty=false;applyReplace(C);saveLocal();
        sset({own:A.id,b:{...C.s},ph:[...ph]});res='replace';
      }else{
        dirty=false;
        const L0=local();L0.s={...L0.s};
        const m={s:mcount(L0.s,C.s,S.own===A.id?S.b:null),h:mhist(L0.h,C.h),d:mdex(L0.d,C.d)};
        const up=Object.keys(XS.c).filter(k=>XS.c[k].im&&!ph.has(k)&&XS.c[k].im.length<190000);
        for(let i=0;i<up.length;i+=12){
          const ch=up.slice(i,i+12);
          await api('/rest/v1/photos?on_conflict=user_id,k',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',body:ch.map(k=>({user_id:A.id,k,im:XS.c[k].im}))});
          for(const k of ch)ph.add(k);
          sset({...S,ph:[...ph]});
        }
        const doc=pack(m,ph);
        if(JSON.stringify(doc)!==JSON.stringify(raw))
          await api('/rest/v1/progress?on_conflict=user_id',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',body:{user_id:A.id,data:doc,updated_at:new Date().toISOString()}});
        applyMerge(m,L0);saveLocal();
        sset({own:A.id,b:{...m.s},ph:[...ph]});res=raw?'merge':'new';
      }
      await fetchPhotos(ph);
      lastOk=Date.now();state='ok';why='';
    }catch(e){
      if(e.out){state=''}else{dirty=true;state=e.net?'net':'err';why=errText(e)}
      res='';
    }finally{busy=null;paint();rerender()}
    return res;
  })();
  const r=await busy;
  if(again){again=false;sync()}
  return r;
}
async function fetchPhotos(ph){
  const miss=Object.keys(XS.c).filter(k=>!XS.c[k].im&&ph.has(k)&&!tried.has(k));
  for(let i=0;i<miss.length;i+=25){
    const ch=miss.slice(i,i+25);for(const k of ch)tried.add(k);
    const list=ch.map(k=>'"'+k.replace(/"/g,'')+'"').join(',');
    const rows=await api('/rest/v1/photos?select=k,im&k=in.('+encodeURIComponent(list)+')');
    let got=false;
    for(const r of rows||[]){const c=XS.c[r.k];if(c&&!c.im&&typeof r.im==='string'&&r.im.startsWith('data:image/')){c.im=r.im;got=true}}
    if(got)_xs();
  }
}
function later(ms=5000){dirty=true;if(!on||!A)return;clearTimeout(tmr);tmr=setTimeout(()=>sync(),ms);paint()}
function rerender(){try{if(xOpen)renderDex();else if(tab==='home')renderHome()}catch{}}

// Toute sauvegarde locale déclenche une sauvegarde en ligne un peu plus tard.
const _hs=hsave,_xs=xsave;
hsave=function(){_hs();later()};
xsave=function(){const r=_xs();later();return r};

// ---- interface ----
function hhmm(t){return new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}
function paint(){
  if(!on){$('#hacc').hidden=true;$('#hAcc').hidden=true;$('#setAccW').hidden=true;return}
  $('#hKey').hidden=true;try{aiChip()}catch{}
  $('#hacc').hidden=false;$('#setAccW').hidden=false;
  $('#hacc').classList.toggle('on',!!A);
  $('#hacc').setAttribute('aria-label',A?'Mon compte (connecté)':'Mon compte');
  $('#hAcc').hidden=!!A;
  $('#setAcc').textContent=A?'Connecté avec '+A.em+'. Ta progression est sauvegardée en ligne.':'Pas de compte : ta progression reste seulement sur ce téléphone.';
  $('#acOut').hidden=!!A;$('#acIn').hidden=!A;
  $('#acH').textContent=A?'Ton compte':mode==='up'?'Créer un compte':'Se connecter';
  if(A){
    $('#acM').textContent=A.em;
    $('#acS').textContent=state==='run'?'Sauvegarde en cours…'
      :state==='net'?'Pas de connexion internet : la sauvegarde reprendra toute seule.'
      :state==='err'?why+' Nouvel essai dans une minute.'
      :dirty?'Modifications en attente de sauvegarde…'
      :lastOk?'Progression sauvegardée à '+hhmm(lastOk)+'.'
      :'Ta progression est sauvegardée en ligne.';
  }
}
function setMode(m){
  mode=m;
  $('#acSu').setAttribute('aria-selected',String(m==='up'));$('#acSi').setAttribute('aria-selected',String(m==='in'));
  $('#acGo').textContent=m==='up'?'Créer mon compte':'Me connecter';
  $('#acP').setAttribute('autocomplete',m==='up'?'new-password':'current-password');
  $('#acHint').hidden=m!=='up';
  $('#acErr').hidden=true;paint();
}
function openAcct(m){
  for(const id of['#settings','#detail','#diag'])$(id).hidden=true;
  if(m&&!A)setMode(m);
  $('#acErr').hidden=true;paint();$('#acct').hidden=false;
}
const closeAcct=()=>{$('#acct').hidden=true};
function showErr(t){const e=$('#acErr');e.textContent=t;e.hidden=false}

async function submit(ev){
  ev.preventDefault();if($('#acGo').disabled)return;
  const em=$('#acE').value.trim().toLowerCase(),pw=$('#acP').value;
  if(!/^[^ @]+@[^ @]+[.][^ @.]{2,}$/.test(em)){showErr('Entre une adresse email valide, par exemple prenom@gmail.com.');return}
  if(mode==='up'&&pw.length<6){showErr('Choisis un mot de passe d’au moins 6 caractères.');return}
  if(!pw){showErr('Entre ton mot de passe.');return}
  const up=mode==='up',b=$('#acGo');b.disabled=true;b.textContent=up?'Création…':'Connexion…';$('#acErr').hidden=true;
  try{
    const j=await api(up?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{method:'POST',auth:false,body:{email:em,password:pw}});
    if(up&&!j.access_token){showErr('Compte créé. Ouvre l’email de confirmation, puis reviens ici et choisis « Se connecter ».');setMode('in');return}
    setSess(j);if(!A.em)A.em=em;
    $('#acP').value='';$('#acP').type='password';$('#acPt').textContent='Afficher';$('#acPt').setAttribute('aria-pressed','false');
    paint();
    const r=await sync();
    toast(state!=='ok'?'Connecté. La sauvegarde reprendra dès que possible.'
      :up&&r==='replace'?'Compte créé. La progression de ton ancien compte reste dans cet ancien compte.'
      :up?'Compte créé : ta progression est sauvegardée.'
      :r==='replace'||r==='merge'?'Connecté : ta progression est récupérée.':'Connecté : ta progression est sauvegardée.',4500);
  }catch(e){showErr(errText(e))}
  finally{b.disabled=false;b.textContent=mode==='up'?'Créer mon compte':'Me connecter'}
}
async function logout(){
  if(!A)return;
  if(dirty)try{await sync()}catch{}
  const at=A.at;
  try{await fetch(URL0+'/auth/v1/logout',{method:'POST',headers:{apikey:KEY0,Authorization:'Bearer '+at}})}catch{}
  A=null;ST.set('sa_acct',null);state='';lastOk=0;setMode('in');paint();
  toast('Déconnecté. Ta progression reste aussi sur ce téléphone.');
}
async function delAcct(){
  if(!A)return;
  if(!confirm('Supprimer ton compte ? Ta sauvegarde en ligne sera effacée pour de bon. Ta progression reste sur ce téléphone.'))return;
  try{await api('/rest/v1/rpc/delete_me',{method:'POST',body:{}})}
  catch(e){toast(e.out?'Reconnecte-toi pour supprimer ton compte.':errText(e),5000);return}
  A=null;ST.set('sa_acct',null);sset({own:'',b:null,ph:[]});state='';lastOk=0;setMode('up');paint();closeAcct();
  toast('Compte supprimé. Ta progression reste sur ce téléphone.',4500);
}

if(on){
  $('#hacc').addEventListener('click',()=>openAcct());
  $('#haccb').addEventListener('click',()=>openAcct('up'));
  $('#setAccB').addEventListener('click',()=>openAcct());
  $('#acSu').addEventListener('click',()=>setMode('up'));
  $('#acSi').addEventListener('click',()=>setMode('in'));
  $('#acF').addEventListener('submit',submit);
  $('#acX').addEventListener('click',closeAcct);
  $('#acX2').addEventListener('click',closeAcct);
  $('#acLo').addEventListener('click',logout);
  $('#acDel').addEventListener('click',delAcct);
  $('#acPt').addEventListener('click',()=>{const p=$('#acP'),s=p.type==='password';p.type=s?'text':'password';$('#acPt').textContent=s?'Masquer':'Afficher';$('#acPt').setAttribute('aria-pressed',String(s))});
  document.addEventListener('visibilitychange',()=>{
    if(!A)return;
    if(document.hidden){if(dirty)sync()}
    else if(Date.now()-lastRun>30000)sync();
  });
  addEventListener('online',()=>{if(A&&dirty)sync()});
  setInterval(()=>{if(A&&dirty&&!busy&&state!=='run'&&Date.now()-lastRun>55000)sync()},15000);
  if(A)setTimeout(()=>sync(),700);
}
window.__acct={sync,on,open:openAcct,tok,url:URL0,key:KEY0,get A(){return A},get state(){return state},get dirty(){return dirty}};
setMode(A?'in':'up');paint();
})();
