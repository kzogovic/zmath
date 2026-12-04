/* FRQ 2 · Study hours and test scores */
(function(){
const ZL=window.ZL={labs:{},viz:{}};
const X=[.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,6.5,7,8],Y0=[66,50,64,63,66,70,65,75,75,94,85,85,88,89,92];
function fit(x,y){const n=x.length,mx=Z.mean(x),my=Z.mean(y);let sxy=0,sxx=0,syy=0;for(let i=0;i<n;i++){sxy+=(x[i]-mx)*(y[i]-my);sxx+=(x[i]-mx)**2;syy+=(y[i]-my)**2}
  const b=sxy/sxx,a=my-b*mx,r=sxy/Math.sqrt(sxx*syy),res=y.map((v,i)=>v-(a+b*x[i])),sse=res.reduce((s,v)=>s+v*v,0),s=Math.sqrt(sse/(n-2));return {a,b,r,s,res,sse,sst:syy,my}}
const pts=(y)=>X.map((x,i)=>[x,y[i]]);
ZL.labs.reg=function(el){
  const c=Z.ctl(el,`<label>Score of the student who studied 5 hours = <b data-v="y5">94</b><input type="range" min="50" max="100" step="1" value="94" data-i="y5"></label><label>Predict for x = <b data-v="px">5</b> hours<input type="range" min="0" max="20" step="0.5" value="5" data-i="px"></label><button data-b="reset" class="ghost">Reset to the real data</button>`);
  Z.lab(el,'Scatterplot with the least-squares line. Click any point to see its residual (green line).');
  const s1=Z.fig(el,300);Z.lab(el,'Residual plot (residual = actual − predicted)');const s2=Z.fig(el,190);const o=Z.out(el,'note');let sel=9;
  const g=k=>+Z.$(c,`[data-i=${k}]`).value;
  function draw(){const Y=Y0.slice();Y[9]=g('y5');const F=fit(X,Y),px=g('px'),pred=F.a+F.b*px,ext=px<0.5||px>8;
    Z.scatter(s1,pts(Y),{xlo:0,xhi:Math.max(9,px+1),ylo:40,yhi:Math.max(110,pred+8),xstep:Math.max(9,px+1)>12?2:1,ystep:10,line:[F.a,F.b],sel,showRes:true,click:true,xl:'hours studied',yl:'test score',
      extra:(xs,ys)=>`<line x1="${xs(px)}" x2="${xs(px)}" y1="${ys(40)}" y2="${ys(pred)}" stroke="${ext?'var(--bad)':'var(--acc)'}" stroke-dasharray="5 4" stroke-width="2"/><circle cx="${xs(px)}" cy="${ys(pred)}" r="7" fill="none" stroke="${ext?'var(--bad)':'var(--acc)'}" stroke-width="3"/><text x="${xs(px)+10}" y="${ys(pred)+20}" font-size="13" font-weight="800" fill="${ext?'var(--bad)':'var(--acc)'}">ŷ = ${Z.f(pred,1)}${ext?' (extrapolation!)':''}</text><rect x="${xs(.5)}" y="${ys(Math.max(110,pred+8))}" width="${xs(8)-xs(.5)}" height="6" fill="var(--ok)" opacity=".5"/><text x="${xs(.5)}" y="${ys(Math.max(110,pred+8))+18}" font-size="11" fill="var(--ok)" font-weight="800">data range 0.5–8 h</text>`});
    Z.scatter(s2,X.map((x,i)=>[x,F.res[i]]),{xlo:0,xhi:9,ylo:-20,yhi:20,xstep:1,ystep:10,zero:true,sel,xl:'hours studied',yl:'residual'});
    s1.querySelectorAll('[data-i]').forEach(cc=>cc.onclick=()=>{sel=+cc.dataset.i;draw()});
    const yh=F.a+F.b*X[sel],rs=Y[sel]-yh;
    o.innerHTML=`ŷ = <b>${Z.f(F.a,2)} + ${Z.f(F.b,2)}x</b> · r = <b>${Z.f(F.r,2)}</b> · r² = <b>${Z.f(F.r*F.r,2)}</b> · s = <b>${Z.f(F.s,2)}</b> points.<br>Selected student: studied ${X[sel]} h, scored ${Y[sel]}, predicted ${Z.f(yh,1)} → residual = ${Y[sel]} − ${Z.f(yh,1)} = <b>${Z.f(rs,1)}</b> (${rs>0?'scored higher than predicted':'scored lower than predicted'}).${g('y5')!==94?' <b>You changed one score: watch how the slope, r and s change.</b>':''}${ext?` <b style="color:var(--bad)">x = ${px} is outside 0.5–8 hours: the line may not continue, and ${pred>100?'a score above 100 is impossible':'the prediction is not trustworthy'}.</b>`:''}`;
    Z.live('slope',`the line rises <b>${Z.f(F.b,2)}</b> points for every 1 hour to the right.`);
    Z.live('res',sel===9&&g('y5')===94?`the green segment for the 5-hour student is 94 − ${Z.f(yh,1)} = <b>${Z.f(rs,1)}</b> points above the line.`:`selected student residual = <b>${Z.f(rs,1)}</b>. Click the 5-hour student and reset to see 13.9.`);
    Z.live('ext',`prediction at ${px} h = <b>${Z.f(pred,1)}</b>${ext?' (outside the data: extrapolation)':' (inside the data range)'}. Move the slider to 20 to see 157.`)}
  c.oninput=e=>{const i=e.target.dataset.i;if(i){Z.$(c,`[data-v=${i}]`).textContent=e.target.value;draw()}};
  c.onclick=e=>{if(e.target.dataset.b){Z.$(c,'[data-i=y5]').value=94;Z.$(c,'[data-v=y5]').textContent=94;Z.$(c,'[data-i=px]').value=5;Z.$(c,'[data-v=px]').textContent=5;sel=9;draw()}};
  Z.watch(s1,draw);Z.watch(s2,draw)};
/* r² = explained variation */
ZL.labs.r2=function(el){
  const c=Z.ctl(el,`<button data-m="mean" class="on">Errors using only the mean ȳ</button><button data-m="line">Errors using the line</button>`);
  const svg=Z.fig(el,280),o=Z.out(el,'note');let m='mean';const F=fit(X,Y0);
  function draw(){Z.scatter(svg,pts(Y0),{xlo:0,xhi:9,ylo:40,yhi:100,xstep:1,ystep:10,line:m==='line'?[F.a,F.b]:[F.my,0],xl:'hours studied',yl:'test score',
     extra:(xs,ys)=>X.map((x,i)=>{const yh=m==='line'?F.a+F.b*x:F.my,d=Y0[i]-yh;return `<rect x="${xs(x)}" y="${ys(Math.max(Y0[i],yh))}" width="${Math.abs(ys(Y0[i])-ys(yh))}" height="${Math.abs(ys(Y0[i])-ys(yh))}" fill="${m==='line'?'var(--ok)':'var(--amb)'}" opacity=".25"/>`}).join('')});
    o.innerHTML=`Squares show squared errors. Total with the mean: SST = <b>${Z.f(F.sst,0)}</b>. Total with the line: SSE = <b>${Z.f(F.sse,0)}</b>. r² = 1 − ${Z.f(F.sse,0)}/${Z.f(F.sst,0)} = <b>${Z.f(1-F.sse/F.sst,3)}</b>: the line removes about <b>${Z.f(100*(1-F.sse/F.sst),0)}%</b> of the variation in test scores. s = √(SSE/(n − 2)) = √(${Z.f(F.sse,0)}/13) = <b>${Z.f(F.s,2)}</b> points, the typical size of a residual.`}
  c.onclick=e=>{if(e.target.dataset.m){m=e.target.dataset.m;c.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.target));draw()}};Z.watch(svg,draw)};
/* confounding */
ZL.labs.conf=function(el){
  const c=Z.ctl(el,`<label>How strongly motivation drives study time AND scores <b data-v="m">strong</b><input type="range" min="0" max="2" step="1" value="2" data-i="m"></label><button data-g="1">Make 15 new students</button>`);
  const svg=Z.fig(el,260),o=Z.out(el,'note');let P=[];
  function gen(){const m=+Z.$(c,'[data-i=m]').value;P=Array.from({length:15},()=>{const mot=Z.randn();const h=Math.max(.5,Math.min(8,4+m*1.2*mot+Z.randn()*(2.2-m*.6)));const sc=Math.max(40,Math.min(100,75+m*6*mot+Z.randn()*6));return [h,sc,mot]})}
  function draw(){const F=fit(P.map(p=>p[0]),P.map(p=>p[1]));Z.scatter(svg,P.map(p=>[p[0],p[1]]),{xlo:0,xhi:9,ylo:40,yhi:100,xstep:1,ystep:10,line:[F.a,F.b],xl:'hours studied',yl:'test score',color:(q,i)=>{const mt=P[i][2];return mt>0.3?'#e4573d':mt<-0.3?'#2f6fde':'var(--soft)'}});
    o.innerHTML=`In this made-up world, <b>studying has no effect at all</b> on the score: only motivation does (red = motivated, blue = unmotivated). Still r = <b>${Z.f(F.r,2)}</b>. Motivated students study more AND score higher, so a confounding variable can create the association by itself. That is why an observational study cannot prove cause and effect.`}
  c.oninput=e=>{const v=+e.target.value;Z.$(c,'[data-v=m]').textContent=['none','some','strong'][v];gen();draw()};c.onclick=e=>{if(e.target.dataset.g){gen();draw()}};gen();Z.watch(svg,draw)};
ZL.viz.form=function(el){const svg=Z.fig(el,220);Z.watch(svg,()=>Z.scatter(svg,pts(Y0),{xlo:0,xhi:9,ylo:40,yhi:100,xstep:1,ystep:10,line:[54.46,5.13],xl:'hours studied',yl:'test score',
  extra:(xs,ys)=>`<text x="${xs(.3)}" y="${ys(97)}" font-size="13" font-weight="800" fill="var(--acc)">Direction: positive · Form: linear · Strength: strong (r = 0.90)</text>`}))};
ZL.viz.int=function(el){const svg=Z.fig(el,200);Z.watch(svg,()=>Z.scatter(svg,pts(Y0),{xlo:-0.5,xhi:9,ylo:40,yhi:100,xstep:1,ystep:10,line:[54.46,5.13],lx0:0,xl:'hours studied',yl:'test score',extra:(xs,ys)=>`<circle cx="${xs(0)}" cy="${ys(54.46)}" r="7" fill="none" stroke="var(--bad)" stroke-width="3"/><text x="${xs(0)+10}" y="${ys(54.46)+18}" font-size="13" font-weight="800" fill="var(--bad)">x = 0 → ŷ = 54.5 (just below the smallest x, 0.5)</text>`}))};
ZL.viz.resplot=function(el){const svg=Z.fig(el,180),F=fit(X,Y0);Z.watch(svg,()=>Z.scatter(svg,X.map((x,i)=>[x,F.res[i]]),{xlo:0,xhi:9,ylo:-20,yhi:20,xstep:1,ystep:10,zero:true,xl:'hours studied',yl:'residual',extra:(xs,ys)=>`<text x="${xs(.3)}" y="${ys(17)}" font-size="13" font-weight="800" fill="var(--ok)">Random scatter above and below 0: no curve, no fan → linear model is appropriate</text>`}))};
ZL.viz.iq=el=>Z.iq(el,[['Variables','hours studied and test score','var(--acc)'],['Population','ALL students in this teacher\'s five classes','var(--ok)']]);
ZL.viz.conf=el=>{el.innerHTML='<div class="legend"><span style="border:2px solid var(--bad);border-radius:10px;padding:4px 10px"><b>Motivation</b> → studies more</span><span style="border:2px solid var(--bad);border-radius:10px;padding:4px 10px"><b>Motivation</b> → pays attention, scores higher</span><span>So motivation is linked to BOTH variables. See simulation 3.</span></div>'};
})();
