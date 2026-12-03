function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)}
function clip(s,max){if(ctx.measureText(s).width<=max)return s;while(s.length>1&&ctx.measureText(s+'…').width>max)s=s.slice(0,-1);return s+'…'}
const F1='700 19px "Barlow Condensed", system-ui, sans-serif',F2='600 14px Barlow, system-ui, sans-serif',F3='700 17px "Barlow Condensed", system-ui, sans-serif';
function draw(){
  requestAnimationFrame(draw);
  const rc=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),cw=rc.width,ch=rc.height,W=Math.round(cw*d),H=Math.round(ch*d);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);hits=[];
  if(!running||!v.videoWidth)return;
  const vw=v.videoWidth,vh=v.videoHeight,s=Math.max(cw/vw,ch/vh),ox=(cw-vw*s)/2,oy=(ch-vh*s)/2,F=.8*Math.max(vw,vh)*s,now=performance.now(),L=[];
  for(const t of tracks){
    const al=Math.min(1,(now-(t.born||0))/350)*Math.max(0,Math.min(1,1-(t.miss-2)/5));
    if(t.hits<2||al<=.01)continue;
    const x=ox+(t.box[0]+gx)*s,y=oy+(t.box[1]+gy)*s,w=t.box[2]*s,h=t.box[3]*s;
    if(x+w<6||x>cw-6||y+h<6||y>ch-6)continue;
    L.push({t,x,y,w,h,al,q:geo(t,x,y,w,h,F)});
  }
  ctx.setTransform(d,0,0,d,0,0);
  for(const o of L){
    const t=o.t;tint(t,now);if(!t.shown)t.shown=now;ctx.save();for(const n of L)if(n.q.yb>=o.q.yb)hide(ctx,n,cw,ch);
    ring(ctx,o.q,t.rgb||WHITE,o.al,!t.info&&!!key&&!keyBad&&t.state!=='none'&&t.state!=='done',now,now-t.shown);ctx.restore();
  }
  const top=$('.top').getBoundingClientRect().bottom-6,bot=$('.bar').getBoundingClientRect().top+4;
  const placed=[],ov=(a,b)=>a.x<b.x+b.w+4&&b.x<a.x+a.w+4&&a.y<b.y+b.h+4&&b.y<a.y+a.h+4;
  for(const o of L.sort((a,b)=>a.y-b.y)){
    const{t,x,y,w,h,al}=o,[l1,l2]=lines(t),P=t.plate,code=P?.cc?(EUS[P.cc]||P.cc):'',pad=10,PH=46,bt=P?(flag(P.cc)+' '+P.txt).trim()+'  ·  Infos ›':'';
    ctx.font='700 13px "Barlow Condensed", sans-serif';const band=code?Math.max(18,ctx.measureText(code).width+10):10;
    ctx.font=F1;const w1=ctx.measureText(l1).width;ctx.font=F2;const w2=ctx.measureText(l2).width;
    const PW=Math.min(cw-16,Math.max(110,band+pad*2+Math.max(w1,w2)));
    ctx.font=F3;const BW=P?Math.min(cw-16,ctx.measureText(bt).width+30):0,TW=Math.max(PW,BW),TH=PH+(P?46:0);
    const cx=x+w/2,px=Math.min(Math.max(8,cx-TW/2),cw-TW-8),fit=v0=>Math.max(top,Math.min(v0,bot-TH)),R=py=>({x:px,y:py,w:TW,h:TH});
    const C=[y-TH-18,y+8,y+h+8],ok=i=>!placed.some(q=>ov(R(fit(C[i])),q));
    let sl=t.slot!=null&&ok(t.slot)?t.slot:[0,1,2].find(ok),py;
    if(sl===undefined){py=fit(C[0]);for(let n=0;n<6;n++){const q=placed.find(q=>ov(R(py),q));if(!q)break;py=fit(q.y+q.h+6)}t.slot=null}
    else{py=fit(C[sl]);t.slot=sl}
    placed.push(R(py));ctx.globalAlpha=al;
    const lx=px+(TW-PW)/2,bx=px+(TW-BW)/2,ax=Math.min(Math.max(cx,px+20),px+TW-20),tip=py+TH+9;
    if(sl===0&&tip<y+4){
      const ey=y+Math.min(h*.2,26);ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax,tip);ctx.lineTo(ax,ey);ctx.stroke();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ax,ey,4.5,0,6.2832);ctx.fill();ctx.fillStyle=t.info?'#3f74ff':'#7d97ff';ctx.beginPath();ctx.arc(ax,ey,2.5,0,6.2832);ctx.fill();
      ctx.fillStyle=P?'#d71920':'#fff';ctx.beginPath();ctx.moveTo(ax-8,py+TH-1);ctx.lineTo(ax+8,py+TH-1);ctx.lineTo(ax,tip);ctx.closePath();ctx.fill();
    }
    ctx.save();ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=14;ctx.shadowOffsetY=4;ctx.fillStyle='#fff';rr(lx,py,PW,PH,8);ctx.fill();ctx.restore();
    ctx.save();rr(lx,py,PW,PH,8);ctx.clip();ctx.fillStyle='#1d3fbb';ctx.fillRect(lx,py,band,PH);ctx.restore();
    ctx.lineWidth=2;ctx.strokeStyle='#111';rr(lx,py,PW,PH,8);ctx.stroke();
    if(code){ctx.fillStyle='#fff';ctx.font='700 13px "Barlow Condensed", sans-serif';ctx.textAlign='center';ctx.fillText(code,lx+band/2,py+PH/2+5)}
    ctx.textAlign='left';const mx=PW-band-pad*2;
    ctx.fillStyle='#111';ctx.font=F1;ctx.fillText(clip(l1,mx),lx+band+pad,py+20);
    ctx.fillStyle=t.info?'#b3141a':'#4a525c';ctx.font=F2;ctx.fillText(clip(l2,mx),lx+band+pad,py+38);
    if(P){const by=py+PH+6;ctx.save();ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=12;ctx.shadowOffsetY=3;ctx.fillStyle='#d71920';rr(bx,by,BW,40,20);ctx.fill();ctx.restore();
      ctx.lineWidth=2;ctx.strokeStyle='#fff';rr(bx,by,BW,40,20);ctx.stroke();ctx.fillStyle='#fff';ctx.font=F3;ctx.fillText(clip(bt,BW-30),bx+15,by+26);
      hits.push({x:bx,y:by,x2:bx+BW,y2:by+40,t,pv:true})}
    ctx.globalAlpha=1;
    hits.push({x:Math.min(px,x),y:Math.min(py,y),x2:Math.max(px+TW,x+w),y2:Math.max(py+TH,y+h),t});
  }
}
requestAnimationFrame(draw);
