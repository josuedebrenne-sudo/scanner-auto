// Autodex : profils latéraux paramétriques en mètres (avant de la voiture à droite).
// L longueur, H hauteur, wb empattement, fo porte-à-faux avant, r roue, gc garde au sol, hn capot avant, hc base du pare-brise,
// xc capot (depuis l'avant), xw haut du pare-brise (depuis l'avant), xr fin du toit (depuis l'arrière), xd/hd base lunette, xt/ht haut du coffre, hb ligne de caisse, rd rondeur
const TY={
mic:[2.7,1.55,1.87,.42,.27,.16,.78,.98,.55,1.02,.22,.05,1.08,1.04,.03,.98,.9],
mini:[3.65,1.5,2.4,.64,.29,.16,.75,.97,.85,1.48,.42,.08,1.0,.96,.04,.94,1],
cit:[4.05,1.44,2.58,.85,.31,.15,.72,.95,1.02,1.72,.55,.1,.99,.95,.04,.93,1],
com:[4.3,1.46,2.63,.88,.32,.15,.73,.96,1.1,1.85,.6,.12,1.0,.96,.04,.95,1],
ber:[4.72,1.44,2.85,.82,.33,.15,.72,.96,1.2,1.95,1.08,.48,1.0,.98,.07,.95,1],
fbk:[4.78,1.41,2.87,.86,.34,.14,.7,.94,1.24,2.0,1.4,.22,.99,.97,.05,.92,1],
lux:[5.2,1.5,3.1,.9,.35,.15,.74,.98,1.35,2.15,1.2,.52,1.03,1.0,.07,.97,1],
brk:[4.78,1.48,2.84,.86,.33,.15,.72,.96,1.18,1.95,.32,.08,1.01,.97,.04,.96,1],
suvp:[4.3,1.56,2.6,.88,.35,.2,.84,1.04,1.08,1.82,.58,.12,1.1,1.05,.04,1.03,1],
suv:[4.58,1.66,2.7,.92,.37,.22,.9,1.1,1.14,1.86,.5,.12,1.14,1.1,.05,1.09,1],
suvg:[4.95,1.76,2.98,.95,.39,.23,.97,1.17,1.22,1.95,.42,.1,1.2,1.16,.05,1.15,.9],
suvc:[4.75,1.6,2.85,.92,.37,.2,.86,1.06,1.18,1.95,1.15,.22,1.08,1.05,.05,1.04,1],
'4x4':[4.6,1.95,2.85,.78,.4,.3,1.08,1.22,.92,1.2,.1,.02,1.5,1.55,0,1.25,.45],
mon:[4.5,1.7,2.78,.9,.33,.17,.82,1.04,.95,1.8,.26,.06,1.12,1.08,.03,1.0,1],
ludo:[4.4,1.84,2.78,.86,.32,.18,.88,1.08,.88,1.38,.08,.02,1.75,1.7,0,1.08,.6],
van:[5.4,2.3,3.4,.9,.36,.22,.98,1.22,.78,1.25,.05,.01,2.2,2.18,0,1.18,.4],
pick:[5.3,1.82,3.2,.95,.39,.28,1.05,1.22,1.28,1.88,1.98,1.92,1.12,1.12,0,1.2,.6],
pickg:[5.9,1.95,3.6,1.0,.42,.3,1.18,1.32,1.38,1.95,2.15,2.08,1.25,1.25,0,1.3,.55],
cou:[4.6,1.36,2.75,.95,.34,.13,.66,.9,1.3,2.05,1.35,.45,.93,.9,.06,.88,1],
cab:[4.0,1.26,2.35,.8,.31,.12,.62,.86,1.2,1.72,1.05,.52,.88,.87,.06,.84,1],
spt:[4.6,1.18,2.68,1.08,.35,.1,.55,.78,1.15,1.78,1.95,.4,.95,.9,.04,.8,1],
bee:[4.08,1.5,2.4,.85,.33,.18,.82,.98,.95,1.55,1.15,.35,.95,.78,.05,.92,1.9],
cyb:[5.68,1.79,3.81,.98,.43,.33,1.0,1.28,1.25,2.6,3.0,.1,1.22,1.2,0,1.12,.12]
};
const TYN={mic:'Micro-citadine',mini:'Mini-citadine',cit:'Citadine',com:'Compacte',ber:'Berline',fbk:'Berline fastback',lux:'Grande berline',brk:'Break',suvp:'SUV compact',suv:'SUV',suvg:'Grand SUV',suvc:'SUV coupé','4x4':'4x4',mon:'Monospace',ludo:'Ludospace',van:'Utilitaire',pick:'Pick-up',pickg:'Grand pick-up',cou:'Coupé',cab:'Cabriolet',spt:'Supercar',bee:'Classique',cyb:'Pick-up électrique'};
const TWO={cou:1,cab:1,spt:1,mic:1};
function hsh(s){let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function shape(e){
  let[L,H,wb,fo,r,gc,hn,hc,xc,xw,xr,xd,hd,ht,xt,hb,rd]=TY[e.ty]||TY.com;
  const h=hsh(e.key||e.nm||''),j=i=>((h>>>(i*4))&15)/15-.5,k=e.k||1,ky=(1+k)/2;
  if(e.ty!=='cyb'){H*=1+j(0)*.06;xw+=j(1)*.22;xr+=j(2)*.18;hn+=j(3)*.05;ht+=j(4)*.04;r*=1+j(5)*.07;xc+=j(6)*.1;hb+=j(7)*.03}
  [L,wb,fo,xc,xw,xr,xd,xt]=[L,wb,fo,xc,xw,xr,xd,xt].map(x=>x*k);
  [H,hn,hc,hd,ht,hb]=[H,hn,hc,hd,ht,hb].map(y=>gc+(y-gc)*ky);r*=ky;
  if(e.rd)rd*=e.rd;
  xr=Math.min(xr,L-xw-.05);xd=Math.max(xd,xt+.02);hb=Math.min(hb,H-.3);
  return{L,H,wb,fo,r,gc,hn,hc,xc,xw,xr,xd,hd,ht,xt,hb,rd,ty:e.ty};
}
function rpath(V,f){
  const n=V.length,cut=(A,B,r)=>{const dx=A[0]-B[0],dy=A[1]-B[1],l=Math.hypot(dx,dy);if(l<1e-6)return[B[0],B[1]];const k=Math.min(r/l,.5);return[B[0]+dx*k,B[1]+dy*k]};
  const P=V.map((v,i)=>{if(!v[2])return{a:v,b:v};const p=V[(i+n-1)%n],q=V[(i+1)%n];return{a:cut(p,v,v[2]),b:cut(q,v,v[2]),c:v}});
  let d='M'+f(P[0].b);
  for(let i=1;i<=n;i++){const k=i%n,p=P[k],v=V[k];d+=(v[3]?'A'+v[3].toFixed(1)+','+v[3].toFixed(1)+' 0 1 0 ':'L')+f(p.a);if(p.c)d+='Q'+f(p.c)+' '+f(p.b)}
  return d+'Z';
}
const mixc=(c,t,a)=>c.map((x,i)=>Math.round(x+(t[i]-x)*a));
const rgbs=c=>'rgb('+c.join(',')+')';
function carSVG(e,lit,col,id){
  const q=shape(e),{L,H,wb,fo,r,gc,hn,hc,xc,xw,xr,xd,hd,ht,xt,hb,rd}=q;
  const W=240,G=101,s=Math.min(46,224/L,84/H),ox=(W-L*s)/2;
  const X=x=>ox+x*s,Y=y=>G-y*s,f=p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1),R=m=>m*s*rd;
  const af=L-fo,ar=af-wb,ra=r*1.12,dx=Math.sqrt(Math.max(.01,ra*ra-(r-gc)*(r-gc)));
  const M=(x,y,rr)=>[X(x),Y(y),rr||0];
  const V=[M(ar-dx,gc),M(.03,gc+.09,R(.05)),M(0,gc+(ht-gc)*.42,R(.22)),M(xt,ht,R(.14)),M(xd,hd,R(.1)),M(xr,H,R(.3)),M(L-xw,H,R(.42)),M(L-xc,hc,R(.1)),M(L-.16,hn,R(.18)),M(L,gc+(hn-gc)*.52,R(.2)),M(L-.04,gc+.09,R(.05)),M(af+dx,gc),[X(af-dx),Y(gc),0,ra*s],M(ar+dx,gc),[X(ar-dx),Y(gc),0,ra*s]];
  V.pop();V[0][3]=ra*s;
  const fs=p=>p[0].toFixed(1)+','+p[1].toFixed(1),id1=id||('c'+(hsh(e.key||e.nm||'')%1e6)),body=rpath(V,fs);
  const sh=`<ellipse cx="${X(L/2).toFixed(1)}" cy="${G+1.5}" rx="${(L*s*.56).toFixed(1)}" ry="5" fill="url(#s${id1})"/>`;
  const defs0=`<radialGradient id="s${id1}"><stop offset="0" stop-color="#000" stop-opacity="${lit?.55:.4}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;
  const wh=x=>`<circle cx="${X(x).toFixed(1)}" cy="${Y(r).toFixed(1)}" r="${(r*s).toFixed(1)}" style="fill:var(--silw,#2e343d)"/>`;
  if(!lit)return`<svg viewBox="0 0 ${W} 108" aria-hidden="true"><defs>${defs0}</defs>${sh}<path d="${body}" style="fill:var(--sil,#3a414c)"/>${wh(ar)}${wh(af)}</svg>`;
  col=col||[200,204,210];
  const lum=(col[0]*.3+col[1]*.59+col[2]*.11)/255;
  const c1=rgbs(mixc(col,[255,255,255],.34)),c2=rgbs(col),c3=rgbs(mixc(col,[0,0,0],.45)),edge=lum<.25?'#ffffff40':'#00000033';
  const xAt=(A,B,y)=>A[0]+(y-A[1])*(B[0]-A[0])/((B[1]-A[1])||1e-6);
  const wt=Math.min(H-.085,hb+.62),wb0=hb+.025,thin=TWO[q.ty]||q.ty==='fbk'||q.ty==='ber'||q.ty==='lux'||q.ty==='suvc'?.2:.14;
  const fb=Math.min(xAt([L-xc,hc],[L-xw,H],wb0)-.09,L-xc-.06),ft=xAt([L-xc,hc],[L-xw,H],wt)-.09;
  let rb=Math.max(xAt([xd,hd],[xr,H],wb0)+thin,xt+.22),rt=Math.max(xAt([xd,hd],[xr,H],wt)+thin*.8,xt+.2);
  if(q.ty==='spt'){rb=Math.max(rb,xr-.75);rt=Math.max(rt,xr-.05)}
  if(q.ty==='van'){rb=rt=L-xw-.5}
  rt=Math.min(rt,ft-.2);rb=Math.min(rb,fb-.3);
  const win=rpath([M(rb,wb0,R(.05)),M(rt,wt,R(.1)),M(ft,wt,R(.1)),M(fb,wb0,R(.04))],fs);
  const four=!TWO[q.ty]&&q.ty!=='van',bx=rb+(fb-rb)*(q.ty==='pick'||q.ty==='pickg'?.5:.47);
  const arcY=x=>{for(const a of[af,ar]){const d=Math.abs(x-a);if(d<ra)return r+Math.sqrt(ra*ra-d*d)+.03}return gc+.1};
  const dl=x=>`<path d="M${f([x,wb0-.01])}L${f([x-.02,arcY(x)])}" stroke="${edge}" stroke-width="1.1" fill="none"/>`;
  let det='';
  if(four)det+=`<path d="M${f([bx-.05,wb0-.01])}L${f([bx+.05,wb0-.01])}L${f([bx-.02,wt+.02])}L${f([bx-.12,wt+.02])}Z" fill="${c2}"/>`;
  else if(q.ty==='cou'||q.ty==='cab')det+=`<path d="M${f([rb+(fb-rb)*.22,wb0])}L${f([rb+(fb-rb)*.2,wt])}" stroke="${c2}" stroke-width="2.2"/>`;
  const doors=q.ty==='van'?[fb+.05,rb-.04,rb-1.1]:four?[fb+.05,bx,rb+.06]:[fb+.05,rb+(fb-rb)*.2];
  for(const x of doors)det+=dl(x);
  const hy=hb-.11,hd2=(x)=>`<rect x="${X(x).toFixed(1)}" y="${Y(hy).toFixed(1)}" width="${(.17*s).toFixed(1)}" height="${(.035*s+.6).toFixed(1)}" rx="1" fill="${edge}"/>`;
  det+=hd2(four?bx+.12:rb+(fb-rb)*.3);if(four)det+=hd2(rb+.16);
  const cy=Math.min(hn-.05,(hn+hb)/2-.04);det+=`<path d="M${f([xt+.1,cy])}L${f([L-.3,cy])}" stroke="#ffffff" stroke-opacity="${lum>.8?.55:.22}" stroke-width="1"/>`;
  if(/^suv|4x4|pick/.test(q.ty))for(const a of[af,ar])det+=`<path d="M${f([a+ra+.02,gc])}A${((ra+.02)*s).toFixed(1)},${((ra+.02)*s).toFixed(1)} 0 1 0 ${f([a-ra-.02,gc])}" fill="none" stroke="#1c1e22" stroke-width="${(.09*s).toFixed(1)}"/>`;
  const tall=ht-gc>1.0;
  const tl=tall?[[.0,hb+.28],[.08,hb+.28],[.08,hb-.12],[.0,hb-.12]]:[[.01,ht-.05],[.24,ht-.04],[.22,ht-.15],[.02,ht-.16]];
  const hl=[[L-.42,hn-.035],[L-.12,hn-.05],[L-.08,hn-.12],[L-.34,hn-.11]];
  const poly=a=>'M'+a.map(f).join('L')+'Z';
  det+=`<path d="${poly(tl)}" fill="#c8161d"/><path d="${poly(hl)}" fill="#f3f1ea" stroke="#00000040" stroke-width=".6"/>`;
  const mir=`<path d="M${f([fb-.02,wb0+.02])}L${f([fb-.2,wb0+.04])}L${f([fb-.2,wb0+.13])}L${f([fb-.05,wb0+.12])}Z" fill="${c3}"/>`;
  const refl=`<path d="M${f([ft-.28,wt+.1])}L${f([ft-.12,wt+.1])}L${f([fb-.85,wb0-.1])}L${f([fb-1.05,wb0-.1])}Z" fill="#fff" opacity=".13" clip-path="url(#w${id1})"/>`;
  const rim=x=>{const cx=X(x),cy=Y(r),R0=r*s;let sp='';for(let i=0;i<5;i++){const a=i*1.2566+.3;sp+=`M${(cx+Math.cos(a)*R0*.14).toFixed(1)},${(cy+Math.sin(a)*R0*.14).toFixed(1)}L${(cx+Math.cos(a)*R0*.6).toFixed(1)},${(cy+Math.sin(a)*R0*.6).toFixed(1)}`}
    return`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R0.toFixed(1)}" fill="#16181b"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R0*.66).toFixed(1)}" fill="url(#r${id1})"/><path d="${sp}" stroke="#565d66" stroke-width="${(R0*.12).toFixed(1)}" stroke-linecap="round"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R0*.15).toFixed(1)}" fill="#2a2e34"/>`};
  return`<svg viewBox="0 0 ${W} 108" aria-hidden="true"><defs>${defs0}<linearGradient id="b${id1}" x1="0" y1="${Y(H).toFixed(1)}" x2="0" y2="${Y(gc).toFixed(1)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c1}"/><stop offset=".5" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient><linearGradient id="g${id1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a5c"/><stop offset="1" stop-color="#0f141b"/></linearGradient><radialGradient id="r${id1}" cx=".4" cy=".35"><stop offset="0" stop-color="#eef1f4"/><stop offset="1" stop-color="#7b838d"/></radialGradient><clipPath id="w${id1}"><path d="${win}"/></clipPath><clipPath id="k${id1}"><path d="${body}"/></clipPath></defs>${sh}<path d="${body}" fill="url(#b${id1})" stroke="${edge}" stroke-width=".8"/><path d="${win}" fill="url(#g${id1})"/>${refl}<g clip-path="url(#k${id1})">${det}</g>${mir}${rim(ar)}${rim(af)}</svg>`;
}
