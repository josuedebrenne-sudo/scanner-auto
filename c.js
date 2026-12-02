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
  const top=$('.top').getBoundingClientRect().bottom-6,bot=$('.bar').getBoundingClientRect().top+4;
  const placed=[],ov=(a,b)=>a.x<b.x+b.w+4&&b.x<a.x+a.w+4&&a.y<b.y+b.h+4&&b.y<a.y+a.h+4;
  for(const t of [...tracks].sort((a,b)=>a.box[1]-b.box[1])){
    if(t.miss>4||t.hits<2)continue;
    const x=ox+t.box[0]*s,y=oy+t.box[1]*s,w=t.box[2]*s,h=t.box[3]*s;
    if(x+w<6||x>cw-6||y+h<6||y>ch-6)continue;
    ctx.setLineDash([]);ctx.lineWidth=6;ctx.strokeStyle='rgba(255,255,255,.9)';rr(x,y,w,h,8);ctx.stroke();
    ctx.lineWidth=3;ctx.strokeStyle=t.info?'#1d3fbb':'#7d97ff';if(!t.info)ctx.setLineDash([10,7]);rr(x,y,w,h,8);ctx.stroke();ctx.setLineDash([]);
    const[l1,l2]=lines(t),P=t.plate,code=P?.cc?(EUS[P.cc]||P.cc):'',pad=10,PH=46,bt=P?(flag(P.cc)+' '+P.txt).trim()+'  ·  Infos ›':'';
    ctx.font='700 13px "Barlow Condensed", sans-serif';const band=code?Math.max(18,ctx.measureText(code).width+10):10;
    ctx.font=F1;const w1=ctx.measureText(l1).width;ctx.font=F2;const w2=ctx.measureText(l2).width;
    const PW=Math.min(cw-16,Math.max(110,band+pad*2+Math.max(w1,w2)));
    ctx.font=F3;const BW=P?Math.min(cw-16,ctx.measureText(bt).width+30):0,TW=Math.max(PW,BW),TH=PH+(P?46:0);
    const px=Math.min(Math.max(8,x),cw-TW-8),fit=v0=>Math.max(top,Math.min(v0,bot-TH)),R=py=>({x:px,y:py,w:TW,h:TH});
    let py=null;
    for(const v0 of [y-TH-8,y+8,y+h+8]){const v1=fit(v0);if(!placed.some(q=>ov(R(v1),q))){py=v1;break}}
    if(py===null){py=fit(y-TH-8);for(let n=0;n<6;n++){const o=placed.find(q=>ov(R(py),q));if(!o)break;py=fit(o.y+o.h+6)}}
    placed.push(R(py));
    ctx.save();ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=14;ctx.shadowOffsetY=4;ctx.fillStyle='#fff';rr(px,py,PW,PH,8);ctx.fill();ctx.restore();
    ctx.save();rr(px,py,PW,PH,8);ctx.clip();ctx.fillStyle='#1d3fbb';ctx.fillRect(px,py,band,PH);ctx.restore();
    ctx.lineWidth=2;ctx.strokeStyle='#111';rr(px,py,PW,PH,8);ctx.stroke();
    if(code){ctx.fillStyle='#fff';ctx.font='700 13px "Barlow Condensed", sans-serif';ctx.textAlign='center';ctx.fillText(code,px+band/2,py+PH/2+5)}
    ctx.textAlign='left';const mx=PW-band-pad*2;
    ctx.fillStyle='#111';ctx.font=F1;ctx.fillText(clip(l1,mx),px+band+pad,py+20);
    ctx.fillStyle=t.info?'#b3141a':'#4a525c';ctx.font=F2;ctx.fillText(clip(l2,mx),px+band+pad,py+38);
    if(P){const by=py+PH+6;ctx.save();ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=12;ctx.shadowOffsetY=3;ctx.fillStyle='#d71920';rr(px,by,BW,40,20);ctx.fill();ctx.restore();
      ctx.lineWidth=2;ctx.strokeStyle='#fff';rr(px,by,BW,40,20);ctx.stroke();ctx.fillStyle='#fff';ctx.font=F3;ctx.fillText(clip(bt,BW-30),px+15,by+26);
      hits.push({x:px,y:by,x2:px+BW,y2:by+40,t,pv:true})}
    hits.push({x:Math.min(px,x),y:Math.min(py,y),x2:Math.max(px+TW,x+w),y2:Math.max(py+TH,y+h),t});
  }
}
requestAnimationFrame(draw);
