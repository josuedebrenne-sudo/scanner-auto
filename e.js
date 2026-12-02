const EUS={FR:'F',DE:'D',ES:'E',IT:'I',PT:'P',SE:'S',NO:'N',BE:'B',AT:'A',LU:'L',FI:'FIN',IE:'IRL',GB:'UK',PL:'PL',NL:'NL',CH:'CH',US:'USA'};
const flag=cc=>cc&&/^[A-Z]{2}$/.test(cc)?String.fromCodePoint(...[...cc].map(ch=>127397+ch.charCodeAt(0))):'';
const PS={NL:['https://ovi.rdw.nl/default.aspx?kenteken={P}'],GB:['https://totalcarcheck.co.uk/FreeCheck?regno={P}'],
  NO:['https://www.vegvesen.no/kjoretoy/kjop-og-salg/kjoretoyopplysninger/sjekk-kjoretoyopplysninger/?registreringsnummer={P}'],
  SE:['https://minbilkoll.se/fordon/{P}'],US:['https://www.faxvin.com/license-plate-lookup/result?plate={P}&state={R}']};
function plateLink(P){const s=P&&PS[P.cc];return s?{u:s[0].replace('{P}',encodeURIComponent(P.raw)).replace('{R}',encodeURIComponent(P.reg||''))}:null}
const modelSearch=i=>'https://www.google.com/search?q='+encodeURIComponent([i.marque,i.modele,i.generation,'fiche technique'].filter(Boolean).join(' '));
function infoUrl(t){const P=t.plate,i=t.info;if(P?.cc==='FR'||(!P&&i))return pvLinks(i).cote;const L=plateLink(P);return L?L.u:i?modelSearch(i):null}
function openInfo(t){const u=infoUrl(t);if(u)window.open(u,'_blank','noopener');else showDetail(t)}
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
