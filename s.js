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
const mixc=(c,t,a)=>c.map((x,i)=>Math.round(x+(t[i]-x)*a));
const rgbs=c=>'rgb('+c.join(',')+')';
// Spline Kochanek-Bartels (tension par point, 1 = angle vif) convertie en courbes de Bézier.
function kb(P){
  const n=P.length,T=[],o=[];
  for(let i=0;i<n;i++){
    const p=P[i],t=1-(p[2]||0);
    if(!i||i===n-1){const q=i?P[i-1]:P[1],m=i?[(p[0]-q[0])*t,(p[1]-q[1])*t]:[(q[0]-p[0])*t,(q[1]-p[1])*t];T.push([m,m]);continue}
    const a=P[i-1],b=P[i+1],d0=Math.hypot(p[0]-a[0],p[1]-a[1]),d1=Math.hypot(b[0]-p[0],b[1]-p[1]),S=d0+d1||1,dx=b[0]-a[0],dy=b[1]-a[1];
    T.push([[dx*d0/S*t,dy*d0/S*t],[dx*d1/S*t,dy*d1/S*t]]);
  }
  for(let i=0;i<n-1;i++){const p=P[i],q=P[i+1],u=T[i][1],w=T[i+1][0];o.push([p,[p[0]+u[0]/3,p[1]+u[1]/3],[q[0]-w[0]/3,q[1]-w[1]/3],q])}
  return o;
}
const bz=(g,t)=>{const u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;return[a*g[0][0]+b*g[1][0]+c*g[2][0]+d*g[3][0],a*g[0][1]+b*g[1][1]+c*g[2][1]+d*g[3][1]]};
function smp(S,i0,i1,n){const o=[];for(let i=i0;i<i1;i++)for(let k=0;k<n;k++)o.push(bz(S[i],k/n));o.push(S[i1-1][3]);return o}
function ofs(P,D){const n=P.length;return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[p[0]+dy/l*D[i],p[1]-dx/l*D[i]]})}
function clip(P,a,b,c){const o=[],n=P.length,f=p=>a*p[0]+b*p[1]+c;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n],fp=f(p),fq=f(q);if(fp>=0)o.push(p);if((fp>=0)!==(fq>=0)){const t=fp/(fp-fq);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return o}
const crossX=(P,y,i0,i1,st)=>{for(let i=i0;i!==i1;i+=st){const p=P[i],q=P[i+st];if(!q)break;if((p[1]-y)*(q[1]-y)<=0&&p[1]!==q[1])return p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])}return null};
const TALL={suv:1,suvg:1,'4x4':1,mon:1,ludo:1,van:1,brk:1,mini:1,mic:1,suvp:1};
const CP={mic:[.3,.14],mini:[.4,.16],cit:[.42,.16],com:[.42,.16],ber:[.3,.12],fbk:[.46,.2],lux:[.3,.12],brk:[.13,.08],suvp:[.2,.1],suv:[.15,.08],suvg:[.13,.07],suvc:[.38,.18],'4x4':[.1,.06],mon:[.13,.07],ludo:[.1,.06],van:[0,0],pick:[.08,.06],pickg:[.08,.06],cou:[.32,.14],cab:[.24,.1],spt:[.26,.12],bee:[.3,.18],cyb:[.3,.15]};
function carSVG(e,lit,col,id){
  const q=shape(e),{L,H,wb,fo,r,gc,hn,hc,xc,xw,xr,xd,hd,ht,xt,hb,rd,ty}=q;
  const hs=hsh(e.key||e.nm||'');id=id||('c'+(hs%1e6));const bit=n=>(hs>>>n)&1,jj=n=>((hs>>>n)&15)/15-.5;
  const two=TWO[ty],tall=TALL[ty],pick=ty==='pick'||ty==='pickg',van=ty==='van',rugged=/^suv|4x4|pick/.test(ty)&&ty!=='suvc';
  const classic=ty==='bee'||rd>=1.45,boxy=rd<.8,sporty=ty==='spt'||ty==='cou'||ty==='cab'||ty==='suvc'||ty==='fbk';
  const rails=ty==='suvg'||ty==='4x4'||ty==='ludo'||((ty==='suv'||ty==='brk'||ty==='suvp')&&bit(4));
  const spare=ty==='4x4'&&bit(6);
  const W=240,G=101,ex=spare?.17:0,s=Math.min(46,222/(L+ex),84/(H+(rails?.06:0))),ox=(W-(L+ex)*s)/2+ex*s;
  const X=x=>ox+x*s,Y=y=>G-y*s,P=p=>[X(p[0]),Y(p[1])],F=p=>p[0].toFixed(1)+','+p[1].toFixed(1),FM=p=>F(P(p)),n1=v=>(v*s).toFixed(1);
  const af=L-fo,ar=af-wb,ra=r*1.13+.012,yb=gc+.04,yRk=yb+.13;
  const cl=v=>Math.max(0,Math.min(.95,v)),T1=cl(.95-.5*rd),T2=cl(1.08-.36*rd),T3=cl(.32-.12*rd);
  // Silhouette latérale : spline du pare-chocs arrière au pare-chocs avant, puis passages de roue.
  const merge=xd-xt<.09&&Math.abs(hd-ht)<.12,U=[[.07,yb+.01,T2],[0,gc+(ht-gc)*.3,T3],[Math.max(0,xt*.4),gc+(ht-gc)*.74,T3]];
  if(!merge)U.push([xt,ht,T2]);
  const iRW=U.length;U.push(merge?[Math.max(xt,xd),Math.max(ht,hd),T2]:[xd,hd,T2]);
  const iRE=U.length;U.push([xr,H-.02*Math.min(rd,1.2),T1]);
  const rl=(L-xw)-xr;if(rl>.35&&rd<1.3)U.push([xr+rl*.52,H+.004,0]);
  const iWT=U.length;U.push([L-xw,H-.015,T1]);
  const iCW=U.length;U.push([L-xc,hc,T2]);
  U.push([L-xc+(xc-.16)*.5,hn+(hc-hn)*.5+.016*Math.min(1,xc),0],[L-.16,hn,T1],[L-.005,gc+(hn-gc)*.62,T3],[L,gc+(hn-gc)*.27,T3],[L-.07,yb+.01,T2]);
  const S=kb(U);
  let body='M'+FM(U[0]);for(const g of S)body+='C'+FM(g[1])+' '+FM(g[2])+' '+FM(g[3]);
  const dx=Math.sqrt(Math.max(.001,ra*ra-(r-yb)*(r-yb))),RA=n1(ra),archP=a=>'L'+FM([a+dx,yb])+'A'+RA+','+RA+' 0 1 0 '+FM([a-dx,yb]);
  body+=archP(af)+archP(ar)+'Z';
  // Vitrage : ligne de toit décalée vers l'intérieur, coupée par la ligne de caisse et le montant arrière.
  const GL=smp(S,iRW,iCW+1,10),nR=(iRE-iRW)*10,nT=(iWT-iRE)*10,n=GL.length;
  let D=GL.map((p,i)=>i<nR?.075:i<nR+nT?.078:.064);D=D.map((v,i)=>{let t=0,c=0;for(let k=-4;k<=4;k++){const w=D[i+k];if(w!=null){t+=w;c++}}return t/c});
  const GO=ofs(GL,D),rearX=y=>y<=GL[0][1]?GL[0][0]:crossX(GL,y,0,nR,1)??GL[nR][0];
  const kick=boxy||classic||van||ty==='4x4'||ty==='ludo'?.008:two?.055:.042,xF0=L-xc,m=-kick/Math.max(.5,xF0-xr),belt=x=>hb+m*(x-xF0);
  let [cb,ct]=CP[ty]||CP.com;cb*=1+jj(9)*.25;ct*=1+jj(13)*.25;
  let Rb=[rearX(hb)+cb,hb],Rt=[rearX(H-.12)+ct,H-.12];
  if(van){Rb=[L-xw-.62,hb];Rt=[L-xw-.55,H-.12]}
  let dlo=[[GO[0][0],hb-.6],...GO,[GO[n-1][0],hb-.6]];
  dlo=clip(dlo,-m,1,-hb+m*xF0);
  const vx=Rt[0]-Rb[0],vy=Rt[1]-Rb[1];dlo=clip(dlo,vy,-vx,-vy*Rb[0]+vx*Rb[1]);
  const rp=(Q,rr,th)=>{const N=Q.length,cth=-Math.cos(th);let d='';for(let i=0;i<N;i++){const p=Q[(i+N-1)%N],v=Q[i],w=Q[(i+1)%N],ax=p[0]-v[0],ay=p[1]-v[1],bx=w[0]-v[0],by=w[1]-v[1],la=Math.hypot(ax,ay)||1,lb=Math.hypot(bx,by)||1;
    if((ax*bx+ay*by)/(la*lb)>cth){const k=Math.min(rr,la*.45,lb*.45);d+=(d?'L':'M')+F([v[0]+ax/la*k,v[1]+ay/la*k])+'Q'+F(v)+' '+F([v[0]+bx/lb*k,v[1]+by/lb*k])}else d+=(d?'L':'M')+F(v)}return d+'Z'};
  const win=dlo.length>2?rp(dlo.map(P),.045*s,.4):'';
  const xFb=crossX(GO,hb,n-1,0,-1)??L-xc-.1,xRb=Rb[0],dl=xFb-xRb;
  // Montants : B (4 portes), C/D (breaks, SUV), custode (coupés).
  const pil=[];let bx=null,xC=null;
  if(!two&&!van&&dl>.8){bx=xRb+dl*(pick?.5:.47);pil.push([bx,.088])}
  if(!two&&!van&&!pick&&(TALL[ty]&&ty!=='mini'&&ty!=='mic')&&dl>1.6){xC=Math.max(xRb+.35,ar+ra*.12);if(xC<bx-.5)pil.push([xC,.07]);else xC=null}
  if(two&&ty!=='cab'&&dl>1.25){xC=xRb+dl*.28;pil.push([xC,.04])}
  const pilP=([x,w])=>'M'+FM([x-w/2,hb-.05])+'L'+FM([x+w/2,hb-.05])+'L'+FM([x+w/2-.05,H+.1])+'L'+FM([x-w/2-.05,H+.1])+'Z';
  // Portes : lignes d'ouvrant, avec contournement du passage de roue arrière.
  const R2=ra+.06,doorE=x=>{const ddx=x-ar;if(Math.abs(ddx)<R2){const yA=r+Math.sqrt(R2*R2-ddx*ddx);if(yA>yRk){const xE=ar+Math.sqrt(Math.max(0,R2*R2-(yRk-r)*(yRk-r)));return'M'+FM([x,belt(x)])+'L'+FM([x,yA])+'A'+n1(R2)+','+n1(R2)+' 0 0 1 '+FM([xE,yRk])}}return'M'+FM([x,belt(x)])+'Q'+FM([x+.01,(belt(x)+yRk)/2])+' '+FM([x+.02,yRk])};
  const doorF=x=>{const ddx=x-af;if(Math.abs(ddx)<R2){const yA=r+Math.sqrt(R2*R2-ddx*ddx);if(yA>yRk&&yA<hb-.05){const xE=af-Math.sqrt(Math.max(0,R2*R2-(yRk-r)*(yRk-r)));return'M'+FM([x,hb])+'L'+FM([x,yA])+'A'+n1(R2)+','+n1(R2)+' 0 0 0 '+FM([xE,yRk])}}const xe=Math.min(x,af-R2);return'M'+FM([x,hb])+'Q'+FM([(x+xe)/2+.02,(hb+yRk)/2])+' '+FM([xe,yRk])};
  const doors=[doorF(xFb+.03)];
  const hand=[];
  if(van){const x1=Rb[0]-.04,x2=ar+ra+.25;doors.push(doorE(x1),doorE(x2),'M'+FM([x1,hb-.06])+'L'+FM([x2,hb-.06]),doorE(.07));hand.push(x1,x2)}
  else if(bx!=null){doors.push(doorE(bx));const xr2=xC??xRb+.03;doors.push(doorE(xr2));hand.push(bx,xr2)}
  else{const x2=xC??xRb+dl*.12;doors.push(doorE(x2));hand.push(x2)}
  if(pick){doors.push('M'+FM([xd-.03,ht+.02])+'L'+FM([xd-.03,yRk-.04]),'M'+FM([.07,ht-.02])+'L'+FM([.07,yb+.17]))}
  doors.push('M'+FM([ar+dx+.02,yRk])+'L'+FM([af-dx-.02,yRk]));
  const ys=hb-.075,shoulder='M'+FM([.22,ys+kick*.8])+'L'+FM([L-.5,ys-.004]);
  const crease=bit(3)&&!classic?'M'+FM([ar+ra+.12,yRk+.14])+'L'+FM([af-ra-.12,yRk+.09]):'';
  const mir=rp([[xFb+.03,hb+.005],[xFb-.12,hb+.015],[xFb-.17,hb+.065],[xFb-.14,hb+.12],[xFb+.01,hb+.11]].map(P),.035*s,.3),mirB='M'+FM([xFb+.02,hb-.005])+'L'+FM([xFb-.07,hb+.02]);
  const railsP=()=>{const R=smp(S,iRE,iWT,10).filter(p=>p[0]>xr+.12&&p[0]<L-xw-.28),O=ofs(R,R.map(()=>-.04));if(R.length<2)return'';
    return'M'+O.map(p=>FM(p)).join('L')+'M'+FM(R[0])+'L'+FM(O[0])+'M'+FM(R[R.length-1])+'L'+FM(O[O.length-1])};
  const sparePath=spare?rp([[-.17,hb-.33],[0,hb-.33],[0,hb+.33],[-.17,hb+.33]].map(P),.07*s,.3):'';
  const sh=`<ellipse cx="${X(L/2).toFixed(1)}" cy="${G+1.5}" rx="${(L*s*.56).toFixed(1)}" ry="5.2" fill="url(#s${id})"/>`;
  const rimF=classic?.6:sporty?.72:pick||ty==='4x4'||van||ty==='ludo'?.6:.66,rr=r*rimF;
  const liner=a=>'M'+FM([a+dx,yb])+'A'+RA+','+RA+' 0 1 0 '+FM([a-dx,yb])+'Z';
  if(!lit){
    const wh=a=>{const c=P([a,r]);return`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${n1(r)}" style="fill:var(--silw,#2e343d)"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${n1(rr)}" style="fill:var(--sil,#3a414c)"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${n1(rr*.28)}" style="fill:var(--silw,#2e343d)"/>`};
    return`<svg viewBox="0 0 ${W} 108" aria-hidden="true"><defs><radialGradient id="s${id}"><stop offset="0" stop-color="#000" stop-opacity=".4"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><clipPath id="w${id}"><path d="${win}"/></clipPath></defs>${sh}<path d="${liner(af)+liner(ar)}" fill="#1c2026"/>${spare?`<path d="${sparePath}" style="fill:var(--silw,#2e343d)"/>`:''}${rails?`<path d="${railsP()}" fill="none" style="stroke:var(--sil,#3a414c)" stroke-width="${n1(.035)}" stroke-linecap="round"/>`:''}<path d="${body}" style="fill:var(--sil,#3a414c)"/><path d="${win}" style="fill:var(--silw,#2e343d)"/><g clip-path="url(#w${id})" style="fill:var(--sil,#3a414c)">${pil.map(pilP).map(d=>`<path d="${d}"/>`).join('')}</g><path d="${doors.join('')}" fill="none" style="stroke:var(--silw,#2e343d)" stroke-width=".8" stroke-linecap="round"/><path d="${mir}" style="fill:var(--sil,#3a414c);stroke:var(--silw,#2e343d)" stroke-width=".5"/>${wh(ar)}${wh(af)}</svg>`;
  }
  col=col||[200,204,210];
  const lum=(col[0]*.3+col[1]*.59+col[2]*.11)/255,dark=lum<.22;
  const cHi=rgbs(mixc(col,[255,255,255],dark?.28:.5)),c1=rgbs(mixc(col,[255,255,255],.22)),c2=rgbs(col),c25=rgbs(mixc(col,[0,0,0],.22)),c3=rgbs(mixc(col,[0,0,0],.5)),c4=rgbs(mixc(col,[0,0,0],.32));
  const edge=dark?'#ffffff33':'#00000040',seam=dark?'#00000099':'#0000005c',hl=lum>.8?.6:dark?.3:.4;
  const stop=(y,c)=>`<stop offset="${Math.max(0,Math.min(1,(Y(y)-Y(H+.02))/(Y(yb)-Y(H+.02)))).toFixed(3)}" stop-color="${c}"/>`;
  const grad=`<linearGradient id="b${id}" x1="0" y1="${Y(H+.02).toFixed(1)}" x2="0" y2="${Y(yb).toFixed(1)}" gradientUnits="userSpaceOnUse">${stop(H+.02,c1)}${stop(hb+.02,c2)}${stop(hb-.035,cHi)}${stop(hb-.12,c2)}${stop((hb+yRk)/2-.05,c25)}${stop(yRk,c3)}${stop(yb,c4)}</linearGradient>`;
  // Feux.
  const poly=a=>'M'+a.map(FM).join('L')+'Z';
  let lights='';
  if(classic){const c=P([L-.11,hn-.07]);lights+=`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${n1(.06)}" ry="${n1(.09)}" fill="url(#l${id})" stroke="#c9ced4" stroke-width="${n1(.018)}"/>`}
  else{const lh=(ty==='spt'?.5:.38)+jj(17)*.12,hh=tall||rugged?.15:.1;
    lights+=`<path d="${poly([[L+.1,hn-.03],[L-lh,hn-.035],[L-lh+.07,hn-.03-hh],[L+.1,hn-.04-hh*1.15]])}" fill="url(#l${id})" stroke="#00000055" stroke-width=".5"/><path d="M${FM([L-lh+.05,hn-.055])}L${FM([L-.03,hn-.05])}" stroke="#fff" stroke-width="${n1(.014)}" stroke-linecap="round" opacity=".95"/>`;
    const pc=P([L-.13,hn-.04-hh*.6]);lights+=`<circle cx="${pc[0].toFixed(1)}" cy="${pc[1].toFixed(1)}" r="${n1(.024)}" fill="#dfe6ee" stroke="#00000066" stroke-width=".4"/>`}
  const tlV=tall||pick||van?(pick?[[-.1,ht-.04],[.07,ht-.04],[.07,ht-.34],[-.1,ht-.34]]:[[-.1,hb+.36],[.12,hb+.34],[.12,hb-.08],[-.1,hb-.1]]):[[-.1,ht-.03],[.34,ht-.04],[.29,ht-.135],[-.1,ht-.15]];
  lights+=`<path d="${poly(tlV)}" fill="url(#e${id})" stroke="#00000066" stroke-width=".5"/>`;
  const intake=`<path d="${poly([[L+.1,gc+.07],[L-(ty==='spt'?.32:.22),gc+.07],[L-(ty==='spt'?.28:.18),gc+.2],[L+.1,gc+.22]])}" fill="#0c0d0f" opacity=".85"/><path d="${poly([[-.1,gc+.16],[.13,gc+.16],[.13,gc+.185],[-.1,gc+.185]])}" fill="#8e1018"/>`;
  const skirt=rugged?`<path d="M${FM([-.1,yb])}L${FM([L+.1,yb])}L${FM([L+.1,yb+.11])}L${FM([-.1,yb+.13])}Z" fill="#1a1c1f"/>`:`<path d="M${FM([ar+dx,yb])}L${FM([af-dx,yb])}L${FM([af-dx,yb+.075])}L${FM([ar+dx,yb+.085])}Z" fill="${c3}"/>`;
  const intk=ty==='spt'?`<path d="${poly([[ar+ra+.05,hb-.06],[ar+ra+.62,hb-.13],[ar+ra+.42,yRk+.13],[ar+ra+.07,yRk+.11]])}" fill="#0b0c0e"/>`:'';
  const bump=classic?`<path d="${poly([[L-.3,gc+.13],[L+.1,gc+.13],[L+.1,gc+.2],[L-.3,gc+.2]])}" fill="url(#r${id})"/><path d="${poly([[-.1,gc+.15],[.3,gc+.15],[.3,gc+.22],[-.1,gc+.22]])}" fill="url(#r${id})"/>`:'';
  const hdl=hand.map(x=>{const y=belt(x+.15)-.095;return rp([[x+.06,y],[x+.24,y],[x+.24,y+.032],[x+.06,y+.032]].map(P),.016*s,.3)}).join('');
  const fuel=!van&&!pick&&bit(7)?`<circle cx="${X(ar-ra*.15).toFixed(1)}" cy="${Y(hb-.14).toFixed(1)}" r="${n1(.055)}" fill="none" stroke="${seam}" stroke-width=".6"/>`:'';
  const arcs=[af,ar].map(a=>rugged?`<path d="M${FM([a+ra+.035,yb])}A${n1(ra+.035)},${n1(ra+.035)} 0 1 0 ${FM([a-ra-.035,yb])}" fill="none" stroke="#1a1c1f" stroke-width="${n1(.075)}"/>`:`<path d="M${FM([a+dx,yb])}A${RA},${RA} 0 1 0 ${FM([a-dx,yb])}" fill="none" stroke="${edge}" stroke-width="${n1(.02)}"/><path d="M${FM([a+ra+.03,yb+.12])}A${n1(ra+.03)},${n1(ra+.03)} 0 0 0 ${FM([a-ra-.03,yb+.12])}" fill="none" stroke="#fff" stroke-opacity="${(hl*.35).toFixed(2)}" stroke-width="${n1(.012)}"/>`).join('');
  const seat=(x)=>{const c=P([x,hb+.27]);return`<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${n1(.06)}" ry="${n1(.075)}" fill="#000" opacity=".22"/>`};
  const seats=(bx!=null?seat(bx+.14)+(xC!=null||xRb+.3<bx-.25?seat(Math.max(xRb+.28,bx-.62)):''):seat(xFb-dl*.45));
  const refl=`<path d="${poly([[xFb-.22,H+.1],[xFb-.06,H+.1],[xFb-.9,hb-.1],[xFb-1.06,hb-.1]])}" fill="#fff" opacity=".14"/><path d="${poly([[xFb-.5,H+.1],[xFb-.44,H+.1],[xFb-1.28,hb-.1],[xFb-1.34,hb-.1]])}" fill="#fff" opacity=".08"/>`;
  const trim=classic||ty==='lux'||ty==='ber'&&bit(8)?'#d9dde2':'#0b0c0e';
  const soft=ty==='cab'?`<path d="${rp(clip([[GL[0][0],hb-.6],...GL,[GL[n-1][0],hb-.6]],-m,1,-hb+m*xF0).map(P),.04*s,.4)}" fill="#26272b"/>`:'';
  // Jantes.
  const st=classic?'cap':van||(ty==='ludo'&&bit(10))?'steel':ty==='spt'?'mesh':['5','10','y','aero','5','y'][(hs>>>11)%6];
  const wheel=a=>{const c=P([a,r]),cx=c[0],cy=c[1],R0=r*s,R=rr*s,f=v=>v.toFixed(1),pt=(rad,ang)=>f(cx+Math.cos(ang)*rad)+','+f(cy+Math.sin(ang)*rad);
    let w=`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R0)}" fill="url(#t${id})"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="#1b1e22"/>`;
    const sp=(k,w1,w2,r0,r1,off)=>{let d='';for(let i=0;i<k;i++){const g=off+i*6.2832/k,a1=w1/r0/2,a2=w2/r1/2;d+='M'+pt(r0,g-a1)+'L'+pt(r1,g-a2)+'L'+pt(r1,g+a2)+'L'+pt(r0,g+a1)+'Z'}return d};
    if(st==='cap'){w+=`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.96)}" fill="url(#r${id})"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.62)}" fill="none" stroke="#8b929a" stroke-width="${f(R*.05)}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.3)}" fill="#c7ccd2" stroke="#7d848c" stroke-width="${f(R*.04)}"/>`}
    else if(st==='steel'){let ho='';for(let i=0;i<6;i++){const g=i*1.0472+.3;ho+=`<circle cx="${f(cx+Math.cos(g)*R*.6)}" cy="${f(cy+Math.sin(g)*R*.6)}" r="${f(R*.11)}" fill="#15171a"/>`}w+=`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.97)}" fill="#4b5058"/>${ho}<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.3)}" fill="#9aa1a9"/>`}
    else{w+=`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.8)}" fill="#60666e"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.5)}" fill="#3a3f45"/>`;
      const ca=-.75,cal=sporty?'#c8102e':'#3b4047';w+=`<path d="M${pt(R*.52,ca-.42)}A${f(R*.52)},${f(R*.52)} 0 0 1 ${pt(R*.52,ca+.42)}L${pt(R*.82,ca+.32)}A${f(R*.82)},${f(R*.82)} 0 0 0 ${pt(R*.82,ca-.32)}Z" fill="${cal}"/>`;
      let d='';
      if(st==='5')d=sp(5,R*.24,R*.36,R*.2,R*.93,.3);
      else if(st==='10')d=sp(10,R*.1,R*.15,R*.2,R*.93,.3);
      else if(st==='mesh')d=sp(15,R*.07,R*.09,R*.2,R*.93,.1);
      else if(st==='y'){for(let i=0;i<5;i++){const g=.3+i*1.2566;d+=sp(1,R*.2,R*.18,R*.2,R*.55,g)+sp(1,R*.13,R*.15,R*.45,R*.93,g-.2)+sp(1,R*.13,R*.15,R*.45,R*.93,g+.2)}}
      if(st==='aero'){w+=`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.94)}" fill="url(#r${id})"/>`;let sl='';for(let i=0;i<5;i++){const g=.3+i*1.2566;sl+=sp(1,R*.2,R*.26,R*.42,R*.82,g)}w+=`<path d="${sl}" fill="#2a2e34"/>`}
      else w+=`<path d="${d}" fill="url(#r${id})"/>`;
      let nut='';for(let i=0;i<5;i++){const g=.93+i*1.2566;nut+=`<circle cx="${f(cx+Math.cos(g)*R*.27)}" cy="${f(cy+Math.sin(g)*R*.27)}" r="${f(R*.035)}" fill="#a7aeb6"/>`}
      w+=`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.2)}" fill="#c3c9cf"/>${nut}<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.1)}" fill="#2a2e34"/>`}
    return w+`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*.985)}" fill="none" stroke="#d3d8dd" stroke-width="${f(R*.06)}"/>`};
  const cont=a=>`<ellipse cx="${X(a).toFixed(1)}" cy="${G+.6}" rx="${n1(r*1.05)}" ry="2.2" fill="#000" opacity=".55"/>`;
  return`<svg viewBox="0 0 ${W} 108" aria-hidden="true"><defs><radialGradient id="s${id}"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>${grad}<linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6d80"/><stop offset=".45" stop-color="#1f2833"/><stop offset="1" stop-color="#0a0e13"/></linearGradient><linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3f5f7"/><stop offset=".55" stop-color="#b9c0c8"/><stop offset="1" stop-color="#7a828b"/></linearGradient><radialGradient id="t${id}"><stop offset=".6" stop-color="#2c2f34"/><stop offset=".86" stop-color="#18191c"/><stop offset="1" stop-color="#0b0c0d"/></radialGradient><linearGradient id="l${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#aab3bd"/></linearGradient><linearGradient id="e${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a52"/><stop offset=".5" stop-color="#c4141d"/><stop offset="1" stop-color="#6d0a0f"/></linearGradient><linearGradient id="m${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cHi}"/><stop offset="1" stop-color="${c25}"/></linearGradient><clipPath id="w${id}"><path d="${win}"/></clipPath><clipPath id="k${id}"><path d="${body}"/></clipPath></defs>${sh}${cont(ar)}${cont(af)}<path d="${liner(af)+liner(ar)}" fill="#08090b"/>${spare?`<path d="${sparePath}" fill="#141517" stroke="#2c2f34" stroke-width="1"/>`:''}${rails?`<path d="${railsP()}" fill="none" stroke="#17181b" stroke-width="${n1(.035)}" stroke-linecap="round"/>`:''}<path d="${body}" fill="url(#b${id})"/><g clip-path="url(#k${id})">${skirt}${intk}${soft}<path d="${shoulder}" stroke="#fff" stroke-opacity="${hl}" stroke-width="${n1(.014)}" fill="none"/><path d="${shoulder}" transform="translate(0,${n1(.018)})" stroke="#000" stroke-opacity=".16" stroke-width="${n1(.012)}" fill="none"/>${crease?`<path d="${crease}" stroke="#fff" stroke-opacity="${(hl*.7).toFixed(2)}" stroke-width="${n1(.01)}" fill="none"/>`:''}<path d="${doors.join('')}" fill="none" stroke="${seam}" stroke-width="${n1(.016)}" stroke-linecap="round"/>${fuel}${lights}${intake}${bump}</g>${arcs}<path d="${body}" fill="none" stroke="${edge}" stroke-width=".6"/><path d="${win}" fill="url(#g${id})" stroke="${trim}" stroke-width="${n1(.022)}"/><g clip-path="url(#w${id})">${seats}${refl}${pil.map(pilP).map(d=>`<path d="${d}" fill="#121417"/>`).join('')}</g><path d="${hdl}" fill="${classic||ty==='lux'?'#d9dde2':c25}" stroke="${edge}" stroke-width=".4"/><path d="${mirB}" stroke="#111316" stroke-width="${n1(.03)}" stroke-linecap="round"/><path d="${mir}" fill="url(#m${id})" stroke="${seam}" stroke-width=".5"/>${wheel(ar)}${wheel(af)}</svg>`;
}
