const DIM={car:[1.3,2.4,1.85,4.5],truck:[1.2,2.6,2.1,6.5],bus:[1.1,3.5,2.5,12],motorcycle:[.7,1.7,.8,2.1]};
function geo(t,x,y,w,h,F){
  const P=DIM[t.cls]||DIM.car,a=w/Math.max(1,h),u=Math.min(1,Math.max(0,(a-P[0])/(P[1]-P[0])));
  const Lw=P[2]+(P[3]-P[2])*u,Dd=P[3]+(P[2]-P[3])*u,m=w/Lw,k=Math.min(.6,Math.max(.05,1.4*m/F)),M=.8,yb=y+h;
  const rx=(Lw/2+M)*m,ry=Math.max((Dd/2+M)*m*k,rx*.09,6);
  return{cx:x+w/2,cy:yb+Math.max(M*m*k,5)-ry,rx,ry,t:Math.min(16,Math.max(3,.15*m)),yb};
}
function ring(g,q,col,al,scan,now){
  const{cx,cy,rx,ry,t}=q,s=ry/rx,tv=Math.max(2.6,t*s),R2=6.2832;
  g.save();g.globalAlpha=al;
  g.save();g.translate(cx,cy);g.scale(1,s);
  let gr=g.createRadialGradient(0,rx*.15,0,0,rx*.15,rx*.92);
  gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(.55,'rgba(0,0,0,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.beginPath();g.arc(0,rx*.15,rx*.92,0,R2);g.fill();
  gr=g.createRadialGradient(0,0,rx*.45,0,0,rx);
  gr.addColorStop(0,col+'00');gr.addColorStop(.75,col+'40');gr.addColorStop(1,col+'99');
  g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,R2);g.fill();
  g.restore();
  const ci=cy-tv*.35,mr=cy-tv*.17,mx=rx-t/2,my=Math.max(.5,ry-tv/2);
  g.strokeStyle=col+'33';g.lineWidth=t*2.6;g.beginPath();g.ellipse(cx,mr,mx,my,0,0,R2);g.stroke();g.strokeStyle=col+'55';g.lineWidth=t*1.6;g.stroke();g.fillStyle=col;
  g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,R2);g.moveTo(cx+rx-t,ci);g.ellipse(cx,ci,rx-t,Math.max(.5,ry-tv),0,0,R2);g.fill('evenodd');
  g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=Math.max(1,t*.28);
  g.beginPath();g.ellipse(cx,mr,mx,my,0,0,R2);g.stroke();
  if(scan){
    const a0=(now/1000*2.2)%R2;g.strokeStyle='#fff';g.lineWidth=Math.max(2,t*.7);g.lineCap='round';
    for(let i=0;i<7;i++){g.globalAlpha=al*(1-i/7);g.beginPath();g.ellipse(cx,mr,mx,my,0,a0-(i+1)*.15,a0-i*.15);g.stroke()}
  }
  g.restore();
}
function hide(g,o,cw,ch){
  const yc=o.q.yb-Math.max(2,o.h*.03);
  g.beginPath();g.rect(-9,-9,cw+18,ch+18);g.rect(o.x+o.w*.015,o.y,o.w*.97,Math.max(0,yc-o.y));g.clip('evenodd');
}
