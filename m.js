const MS={c:null,x:null,w:0,h:0,pc:null,pr:null,lt:0,id:0,vx:0,vy:0,n:0};
const dif=p=>{const g=new Float32Array(p.length-1);for(let i=0;i<g.length;i++)g[i]=p[i+1]-p[i];return g};
const blur=(g,r)=>{const o=new Float32Array(g.length);let s=0;for(let i=0;i<g.length+r;i++){if(i<g.length)s+=g[i];if(i>=2*r+1)s-=g[i-2*r-1];if(i>=r)o[i-r]=s}return o};
function shift(a,b,p,c,R){
  const n=a.length,E={};let bi=c,be=1e18;
  for(let d=c-R;d<=c+R;d++){let s=0,k=0;for(let i=Math.max(0,d);i<Math.min(n,n+d);i++){s+=Math.abs(b[i]-a[i-d]);k++}E[d]=s/Math.max(1,k);const e=E[d]*(1+.06*Math.abs(d-p));if(e<be){be=e;bi=d}}
  const m=E[bi],l=E[bi-1],r=E[bi+1];let f=0;if(l!=null&&r!=null){const q=l-2*m+r;if(q>0)f=Math.max(-.5,Math.min(.5,.5*(l-r)/q))}
  return bi+f;
}
const est=(a,b,p)=>{const c=Math.round(shift(blur(a,3),blur(b,3),p,0,10));return shift(a,b,p,c,2)};
function motion(){
  const vw=v.videoWidth,vh=v.videoHeight;if(!vw||v.readyState<2)return;
  const k=240/Math.max(vw,vh),w=Math.round(vw*k),h=Math.round(vh*k),now=performance.now();
  if(MS.w!==w||MS.h!==h){const C=()=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e};MS.g=C();MS.gc=MS.g.getContext('2d');MS.c=C();MS.x=MS.c.getContext('2d',{willReadFrequently:true});MS.w=w;MS.h=h;MS.pc=null}
  MS.gc.drawImage(v,0,0,w,h);MS.x.drawImage(MS.g,0,0);
  const d=MS.x.getImageData(0,0,w,h).data,col=new Float32Array(w),row=new Float32Array(h);
  for(let y=0,i=0;y<h;y++){let r=0;for(let x=0;x<w;x++,i+=4){const l=d[i]+2*d[i+1]+d[i+2];col[x]+=l;r+=l}row[y]=r}
  const gc=dif(col),gr=dif(row);
  if(MS.pc&&now-MS.lt<250){const dx=est(MS.pc,gc,MS.vx*.6),dy=est(MS.pr,gr,MS.vy*.6);MS.vx=dx;MS.vy=dy;gx+=dx/k;gy+=dy/k}else{MS.vx=MS.vy=0}
  MS.pc=gc;MS.pr=gr;MS.lt=now;
}
function mStart(){
  const id=++MS.id;MS.pc=null;MS.vx=MS.vy=0;
  const f=()=>{if(!running||id!==MS.id)return;MS.n++;try{motion()}catch{}if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(f);else requestAnimationFrame(f)};
  f();
}
function smooth(t,b,now){
  const D=Math.max(v.videoWidth,v.videoHeight)||1000,z=[b[0]+b[2]/2,b[1]+b[3],b[2],b[3]];
  if(!t.f){t.f=z.map(x=>({x,d:0}));t.ft=now}
  else{
    const dt=Math.max(.005,(now-t.ft)/1000),al=c=>1/(1+1/(6.2832*c*dt));t.ft=now;
    z.forEach((x,i)=>{const f=t.f[i],p=i<2,dx=(x-f.x)/dt;f.d+=al(1)*(dx-f.d);f.x+=al((p?.8:.4)+(p?10:4)/D*Math.abs(f.d))*(x-f.x)});
  }
  const[cx,yb,w,h]=t.f.map(f=>f.x);return[cx-w/2,yb-h,w,h];
}
