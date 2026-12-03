const PF={sz:480,ema:0,n:0,D:[],M:[],R:[],V:0,F:0,K:0,on:false,fast:true,fe:'',fr:0};
const VC={3:'car',4:'motorcycle',6:'bus',8:'truck'};
async function vdetect(m,src,ms){
  if(!PF.fast||!m.model?.executeAsync||!window.tf)return m.detect(src,12,ms);
  let res=null;
  try{
    const W=src.width,H=src.height,inp=tf.tidy(()=>tf.expandDims(tf.browser.fromPixels(src)));
    try{res=await m.model.executeAsync(inp)}finally{inp.dispose()}
    const sh=res[0].shape,n=sh[1],k=sh[2];
    if(res[1].shape[1]!==n||res[1].shape[res[1].shape.length-1]!==4)throw new Error('forme');
    const[S,B]=await Promise.all([res[0].data(),res[1].data()]);tf.dispose(res);res=null;
    const c=[];
    for(let i=0,o=0;i<n;i++,o+=k){
      if(S[o+2]<ms&&S[o+3]<ms&&S[o+5]<ms&&S[o+7]<ms)continue;
      let mx=0,j=-1;for(let q=0;q<k;q++)if(S[o+q]>mx){mx=S[o+q];j=q}
      const cl=VC[j+1];if(!cl)continue;
      const y0=B[i*4]*H,x0=B[i*4+1]*W;c.push({bbox:[x0,y0,B[i*4+3]*W-x0,B[i*4+2]*H-y0],class:cl,score:mx});
    }
    c.sort((a,b)=>b.score-a.score);const out=[];
    for(const d of c){if(out.length>=12)break;if(!out.some(q=>iou(q.bbox,d.bbox)>ms))out.push(d)}
    return out;
  }catch(e){PF.fast=false;PF.fe=String(e?.message||e).slice(0,60);if(res)tf.dispose(res);return m.detect(src,12,ms)}
}
setInterval(()=>{if(running)$('#fps').textContent=PF.fr+' img/s';PF.fr=0},1000);
const keep=(a,x)=>{a.push(x);if(a.length>150)a.shift()};
let dcv=null,dcx=null;
function dsrc(){
  const vw=v.videoWidth,vh=v.videoHeight,k=Math.min(1,PF.sz/Math.max(vw,vh)),w=Math.round(vw*k),h=Math.round(vh*k);
  if(!dcv){dcv=document.createElement('canvas');dcx=dcv.getContext('2d')}
  if(dcv.width!==w||dcv.height!==h){dcv.width=w;dcv.height=h}
  dcx.drawImage(v,0,0,w,h);return{src:dcv,k};
}
function tune(ms){
  keep(PF.D,ms);PF.K++;PF.ema=PF.ema?PF.ema*.85+ms*.15:ms;
  if(++PF.n%12)return;
  if(PF.ema>80&&PF.sz>320)PF.sz-=80;else if(PF.ema<40&&PF.sz<640)PF.sz+=80;
}
const _mo=motion;motion=function(){const a=performance.now();_mo();keep(PF.M,performance.now()-a);PF.V++};
const _dr=draw;draw=function(){const a=performance.now();_dr();if(running){keep(PF.R,performance.now()-a);PF.F++;PF.fr++}};
const st=a=>{if(!a.length)return'—';const s=[...a].sort((x,y)=>x-y);return s[s.length>>1].toFixed(1)+' ms (pire 10 % : '+s[Math.floor(s.length*.9)].toFixed(1)+' ms)'};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function diag(){
  if(PF.on)return;
  if(!running){await start();if(!running)return}
  PF.on=true;$('#settings').hidden=true;$('#detail').hidden=true;$('#diag').hidden=true;
  toast('Mesure en cours : vise la rue et ne touche à rien pendant 8 secondes…',8500);
  await wait(2000);
  PF.D=[];PF.M=[];PF.R=[];PF.V=PF.F=PF.K=0;const t0=performance.now();
  await wait(6000);
  PF.on=false;if(!running)return;
  const s=(performance.now()-t0)/1000,f=x=>(x/s).toFixed(1),tr=stream?.getVideoTracks()[0]?.getSettings?.()||{};
  let gpu='?';try{const gl=document.createElement('canvas').getContext('webgl'),e=gl.getExtension('WEBGL_debug_renderer_info');gpu=gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)}catch{}
  $('#dgo').textContent=['Scanner auto : diagnostic v12',
    'Repérage des voitures : '+f(PF.K)+' /s',
    'Images caméra : '+f(PF.V)+' /s',
    'Images écran : '+f(PF.F)+' /s',
    'Durée d’un repérage : '+st(PF.D),
    'Stabilisation : '+st(PF.M),
    'Dessin : '+st(PF.R),
    'Taille d’analyse : '+PF.sz+' px',
    'Mode de repérage : '+(PF.fast?'rapide':'standard'+(PF.fe?' ('+PF.fe+')':'')),
    'Caméra : '+(tr.width||v.videoWidth)+'×'+(tr.height||v.videoHeight)+(tr.frameRate?' à '+Math.round(tr.frameRate)+' img/s':''),
    'Moteur : '+(window.tf?.getBackend?.()||'?')+' · '+gpu,
    'Écran : '+innerWidth+'×'+innerHeight+' ×'+devicePixelRatio,
    'Véhicules suivis : '+tracks.length,
    navigator.userAgent].join(String.fromCharCode(10));
  $('#diag').hidden=false;
}
$('#dtest').addEventListener('click',diag);
$('#dcopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#dgo').textContent);toast('Rapport copié : colle-le dans la conversation.')}catch{const r=document.createRange();r.selectNodeContents($('#dgo'));getSelection().removeAllRanges();getSelection().addRange(r);toast('Texte sélectionné : appuie sur Copier.')}});
$('#dclose2').addEventListener('click',()=>$('#diag').hidden=true);
