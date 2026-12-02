function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)}
function clip(s,max){if(ctx.measureText(s).width<=max)return s;while(s.length>1&&ctx.measureText(s+'…').width>max)s=s.slice(0,-1);return s+'…'}
const F1='700 19px "Barlow Condensed", system-ui, sans-serif',F2='600 14px Barlow, system-ui, sans-serif',F3='700 17px "Barlow Condensed", system-ui, sans-serif';
function draw(){
  requestAnimationFrame(draw);
  const rc=c.getBoundingClientRect(),d=devicePixelRatio||1,cw=rc.width,ch=rc.height;
  if(c.width!==Math.round(cw*d)||c.height!==Math.round(ch*d)){c.width=Math.round(cw*d);c.height=Math.round(ch*d)}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,cw,ch);hits=[];
  if(!running||!v.videoWidth)return;
  const s=Math.max(cw/v.videoWidth,ch/v.videoHeight),ox=(cw-v.videoWidth*s)/2,oy=(ch-v.videoHeight*s)/2;
  const placed=[];
  for(const t of [...tracks].sort((a,b)=>a.box[1]-b.box[1])){
    if(t.miss>4||t.hits<2)continue;
    const x=ox+t.box[0]*s,y=oy+t.box[1]*s,w=t.box[2]*s,h=t.box[3]*s;
    ctx.setLineDash([]);ctx.lineWidth=6;ctx.strokeStyle='rgba(255,255,255,.9)';rr(x,y,w,h,8);ctx.stroke();
    ctx.lineWidth=3;ctx.strokeStyle=t.info?'#1d3fbb':'#7d97ff';if(!t.info)ctx.setLineDash([10,7]);rr(x,y,w,h,8);ctx.stroke();ctx.setLineDash([]);
    const[l1,l2]=lines(t),band=18,pad=10,PH=46,P=t.plate,bt=P?(flag(P.cc)+' '+P.txt).trim()+'  ·  Infos ›':'';
    ctx.font=F1;const w1=ctx.measureText(l1).width;ctx.font=F2;const w2=ctx.measureText(l2).width;
    const PW=Math.min(cw-16,Math.max(110,band+pad*2+Math.max(w1,w2)));
    ctx.font=F3;const BW=P?Math.min(cw-16,ctx.measureText(bt).width+30):0,TW=Math.max(PW,BW),TH=PH+(P?46:0);
    let px=Math.min(Math.max(8,x),cw-TW-8),py=y-TH-8;if(py<70)py=y+8;
    for(let n=0;n<4;n++){const o=placed.find(q=>px<q.x+q.w+4&&q.x<px+TW+4&&py<q.y+q.h+4&&q.y<py+TH+4);if(!o)break;py=o.y-TH-6>=70?o.y-TH-6:o.y+o.h+6}
    placed.push({x:px,y:py,w:TW,h:TH});
    ctx.save();ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=14;ctx.shadowOffsetY=4;ctx.fillStyle='#fff';rr(px,py,PW,PH,8);ctx.fill();ctx.restore();
    ctx.save();rr(px,py,PW,PH,8);ctx.clip();ctx.fillStyle='#1d3fbb';ctx.fillRect(px,py,band,PH);ctx.restore();
    ctx.lineWidth=2;ctx.strokeStyle='#111';rr(px,py,PW,PH,8);ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='700 13px "Barlow Condensed", sans-serif';ctx.textAlign='center';ctx.fillText('F',px+band/2,py+PH/2+5);
    ctx.textAlign='left';const mx=PW-band-pad*2;
    ctx.fillStyle='#111';ctx.font=F1;ctx.fillText(clip(l1,mx),px+band+pad,py+20);
    ctx.fillStyle=t.info?'#b3141a':'#4a525c';ctx.font=F2;ctx.fillText(clip(l2,mx),px+band+pad,py+38);
    if(P){const by=py+PH+6;ctx.save();ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=12;ctx.shadowOffsetY=3;ctx.fillStyle='#d71920';rr(px,by,BW,40,20);ctx.fill();ctx.restore();
      ctx.lineWidth=2;ctx.strokeStyle='#fff';rr(px,by,BW,40,20);ctx.stroke();ctx.fillStyle='#fff';ctx.font=F3;ctx.fillText(clip(bt,BW-30),px+15,by+26)}
    hits.push({x:Math.min(px,x),y:Math.min(py,y),x2:Math.max(px+TW,x+w),y2:Math.max(py+TH,y+h),t});
    if(P){const by=py+PH+6;hits.push({x:px,y:by,x2:px+BW,y2:by+40,t,pv:true})}
  }
}
requestAnimationFrame(draw);
const flag=cc=>cc&&/^[A-Z]{2}$/.test(cc)?String.fromCodePoint(...[...cc].map(ch=>127397+ch.charCodeAt(0))):'';
const PS={FR:['https://iautos.fr/cote-affinee',1],NL:['https://ovi.rdw.nl/default.aspx?kenteken={P}'],GB:['https://totalcarcheck.co.uk/FreeCheck?regno={P}'],
  NO:['https://www.vegvesen.no/kjoretoy/kjop-og-salg/kjoretoyopplysninger/sjekk-kjoretoyopplysninger/?registreringsnummer={P}'],
  SE:['https://minbilkoll.se/fordon/{P}'],US:['https://www.faxvin.com/license-plate-lookup/result?plate={P}&state={R}']};
function plateLink(P){const s=P&&PS[P.cc];return s?{u:s[0].replace('{P}',encodeURIComponent(P.raw)).replace('{R}',encodeURIComponent(P.reg||'')),copy:!!s[1]}:null}
const modelSearch=i=>'https://www.google.com/search?q='+encodeURIComponent([i.marque,i.modele,i.generation,'fiche technique'].filter(Boolean).join(' '));
function openInfo(t){
  const L=plateLink(t.plate);
  if(L?.copy){navigator.clipboard?.writeText(t.plate.txt).catch(()=>{});toast('Plaque '+t.plate.txt+' copiée : colle-la dans le champ de la page.',6000)}
  const u=L?.u||(t.info&&modelSearch(t.info));
  if(u)window.open(u,'_blank','noopener');else showDetail(t);
}
const CCA={UK:'GB',F:'FR',D:'DE',E:'ES',I:'IT',P:'PT',S:'SE',N:'NO',B:'BE',A:'AT',L:'LU',FIN:'FI',IRL:'IE',USA:'US'};
function plateOf(p,cc,reg){
  if(typeof p!=='string')return null;
  const raw=p.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(raw.length<2||raw.length>10)return null;
  let c=String(cc||'').toUpperCase().replace(/[^A-Z]/g,'');c=CCA[c]||c;if(c.length!==2)c='';
  const r=String(reg||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,3)||null;
  if(!c||c==='FR'){
    let m=raw.match(/^([A-Z]{2})([0-9]{3})([A-Z]{2})$/);
    if(m)return{txt:m[1]+'-'+m[2]+'-'+m[3],raw,cc:'FR',reg:null,fr:true};
    m=raw.match(/^([0-9]{1,4})([A-Z]{1,3})([0-9]{2}|2A|2B|97[0-9])$/);
    if(m)return{txt:m[1]+' '+m[2]+' '+m[3],raw,cc:'FR',reg:null,fr:true};
  }
  if(!c&&!(/[0-9]/.test(raw)&&/[A-Z]/.test(raw)&&raw.length>=4))return null;
  const txt=p.toUpperCase().replace(/[^A-Z0-9 -]/g,'').replace(/ +/g,' ').trim().slice(0,12);
  return{txt:txt||raw,raw,cc:c||null,reg:r,fr:false};
}
