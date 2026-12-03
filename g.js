const DIM={car:[1.3,2.4,1.85,4.5],truck:[1.2,2.6,2.1,6.5],bus:[1.1,3.5,2.5,12],motorcycle:[.7,1.7,.8,2.1]};
const WHITE=[255,251,243];
function geo(t,x,y,w,h,F){
  const P=DIM[t.cls]||DIM.car,a=w/Math.max(1,h),u=Math.min(1,Math.max(0,(a-P[0])/(P[1]-P[0])));
  const Lw=P[2]+(P[3]-P[2])*u,Dd=P[3]+(P[2]-P[3])*u,m=w/Lw,k=Math.min(.6,Math.max(.05,1.4*m/F)),Mx=.08+.6*u,M=.42,yb=y+h;
  const rx=(Lw/2+Mx)*m,ry=Math.max((Dd/2+M)*m*k,rx*.09,6);
  return{cx:x+w/2,cy:yb+Math.max(M*m*k,5)-ry,rx,ry,m,yb};
}
function viv(r,g,b){
  const mx=Math.max(r,g,b,1);return[r,g,b].map(x=>Math.max(0,Math.min(255,255-(255-x*255/mx)*1.25)));
}
function tint(t,now){
  if((t.ct&&now-t.ct<1200)||!MS.x||!MS.w||!v.videoWidth)return;t.ct=now;
  const k=MS.w/v.videoWidth,[bx,by,w,h]=t.box,x=bx+gx,y=by+gy;
  const X=Math.max(0,Math.round((x+w*.18)*k)),Y=Math.max(0,Math.round((y+h*.25)*k)),X2=Math.min(MS.w,Math.round((x+w*.82)*k)),Y2=Math.min(MS.h,Math.round((y+h*.8)*k));
  if(X2-X<3||Y2-Y<3)return;
  let d;try{d=MS.x.getImageData(X,Y,X2-X,Y2-Y).data}catch{return}
  const B=new Float32Array(12),S=new Float32Array(36);let n=0,N=0;
  for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2],mx=Math.max(r,g,b),c=mx-Math.min(r,g,b);N++;
    if(mx<60||c<.38*mx)continue;
    let q=mx===r?(g-b)/c:mx===g?2+(b-r)/c:4+(r-g)/c;q=((q/6)%1+1)%1;
    const j=Math.floor(q*12)%12;B[j]+=c;S[j*3]+=r*c;S[j*3+1]+=g*c;S[j*3+2]+=b*c;n++;
  }
  let rgb=WHITE;
  if(n>N*.16){
    let bj=0,bv=-1;for(let j=0;j<12;j++){const s=B[(j+11)%12]+B[j]+B[(j+1)%12];if(s>bv){bv=s;bj=j}}
    let r=0,g=0,b=0,W=0;for(const j of[(bj+11)%12,bj,(bj+1)%12]){r+=S[j*3];g+=S[j*3+1];b+=S[j*3+2];W+=B[j]}
    if(W>0)rgb=viv(r/W,g/W,b/W);
  }
  t.rgb=t.rgb?t.rgb.map((x,i)=>x+(rgb[i]-x)*.5):rgb.slice();
}
function ring(g,q,rgb,al,scan,now,age){
  const{cx,cy,rx,ry,m}=q,R2=6.2832,PI=3.1416,N=20,P=R2/N,du=.62,e=Math.min(1,age/700),z=.8+.2*(1-Math.pow(1-e,3)),RX=rx*z,RY=ry*z;
  const[r,gg,b]=rgb.map(Math.round),C=a=>'rgba('+r+','+gg+','+b+','+a+')',LT='rgb('+[r,gg,b].map(x=>Math.round(x+(255-x)*.62))+')';
  const tc=Math.min(8,Math.max(1.8,.03*m)),sp=(now/1000*2.4)%R2;
  g.save();g.lineCap='round';
  const D=[];
  for(let i=0;i<N;i++){
    const c=PI/2+i*P,sn=(1+Math.sin(c))/2,hl=P*du*(.36+.14*sn);
    let df=Math.abs(((c-PI/2)%R2+R2)%R2);if(df>PI)df=R2-df;
    let br=Math.max(0,Math.min(1,(e*4.2-df)/.7));
    if(scan){let dd=Math.abs(((c-sp)%R2+R2)%R2);if(dd>PI)dd=R2-dd;br*=.42+.58*Math.exp(-dd*dd/.5)}
    if(br>.02)D.push([c-hl,c+hl,.6+.4*sn,br*(.75+.25*sn)]);
  }
  for(const[wm,am,k]of[[4.4,.06,0],[3.3,.09,0],[2.4,.15,0],[1.75,.32,1],[1.2,.8,1],[.6,1,2]]){
    g.strokeStyle=k===0?C(1):k===1?LT:'#fff';
    for(const[a0,a1,f,br]of D){g.globalAlpha=al*am*br;g.lineWidth=tc*f*wm;g.beginPath();g.ellipse(cx,cy,RX,RY,0,a0,a1);g.stroke()}
  }
  g.restore();
}
function hide(g,o,cw,ch){
  const yc=o.q.yb-Math.max(2,o.h*.03),x0=o.x+o.w*.015,x1=o.x+o.w*.985,y0=o.y,r=Math.min(o.h*.22,Math.max(0,yc-y0)),r2=o.w*.14;
  g.beginPath();g.rect(-9,-9,cw+18,ch+18);
  g.moveTo(x0,y0);g.lineTo(x0,yc-r);g.quadraticCurveTo(x0,yc,x0+r2,yc);g.lineTo(x1-r2,yc);g.quadraticCurveTo(x1,yc,x1,yc-r);g.lineTo(x1,y0);g.closePath();
  g.clip('evenodd');
}
