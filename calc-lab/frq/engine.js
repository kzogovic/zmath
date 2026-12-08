/* Z-Math calculus FRQ engine: renders the FRQ page (data-page="q") and the simulation page (data-page="s") from window.FRQ_SET. */
(function(){
const PI=Math.PI;
const integ=(f,a,b,n=800)=>{if(a===b)return 0;const h=(b-a)/n;let s=f(a)+f(b);for(let i=1;i<n;i++)s+=(i%2?4:2)*f(a+i*h);return s*h/3};
const der=(f,x,h=1e-4)=>(f(x+h)-f(x-h))/(2*h);
const d2=(f,x,h=1e-3)=>(f(x+h)-2*f(x)+f(x-h))/(h*h);
const roots=(f,a,b,N=800)=>{const r=[];let px=a,pv=f(a);for(let i=1;i<=N;i++){const x=a+(b-a)*i/N,v=f(x);if(isFinite(v)&&isFinite(pv)){if(v===0)r.push(x);else if(pv*v<0){let lo=px,hi=x,fl=pv;for(let j=0;j<60;j++){const m=(lo+hi)/2,fm=f(m);if(fl*fm<=0)hi=m;else{lo=m;fl=fm}}r.push((lo+hi)/2)}}px=x;pv=v}return r.filter((x,i)=>!i||Math.abs(x-r[i-1])>1e-6)};
const fmt=(v,d=3)=>{if(!isFinite(v))return'—';if(Math.abs(v)<5*10**-(d+1))v=0;return v.toFixed(d).replace('-','−')};
const lbl=v=>String(+(+v).toFixed(5)).replace('-','−');
function hermite(xs,ys,ds){return x=>{let i=0;while(i<xs.length-2&&x>xs[i+1])i++;const h=xs[i+1]-xs[i],t=(x-xs[i])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*ds[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*ds[i+1]}}
const fr=(n,d)=>`<span class="fr"><span>${n}</span><span>${d}</span></span>`,ig=(a,b)=>`∫<sub>${a}</sub><sup>${b}</sup>`;
window.CF={PI,integ,der,d2,roots,fmt,lbl,hermite,fr,ig,f3:v=>fmt(v,3)};

const K={ink:'#14161a',mute:'#5a666d',grid:'#edf1f2',line:'#d5dde0',teal:'#1d4e89',acc:'#c2571a',bg:'#ffffff',gold:'#b7791f',blue:'#1f4fd1'};
const nice=r=>{const p=10**Math.floor(Math.log10(r)),m=r/p;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*p};
function prep(cv){const d=Math.min(devicePixelRatio||1,2),W=cv.clientWidth,H=cv.clientHeight,w=Math.round(W*d),h=Math.round(H*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);return{c,W,H}}
function arw(c,x1,y1,x2,y2,cl,w=2.5){const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);if(L<2)return;const hl=Math.min(11,L*.45);c.save();c.strokeStyle=c.fillStyle=cl;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2-Math.cos(a)*hl*.6,y2-Math.sin(a)*hl*.6);c.stroke();c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-hl*Math.cos(a-.4),y2-hl*Math.sin(a-.4));c.lineTo(x2-hl*Math.cos(a+.4),y2-hl*Math.sin(a+.4));c.fill();c.restore()}
function frame(c,box,x0,x1,y0,y1,o={}){
  const[bx,by,bw,bh]=box,pl=46,pb=24,pt=o.title?30:10,pr=14,iw=Math.max(10,bw-pl-pr),ih=Math.max(10,bh-pt-pb);
  if(o.eq){const s=Math.min(iw/(x1-x0),ih/(y1-y0)),cx=(x0+x1)/2,cy=(y0+y1)/2;x0=cx-iw/s/2;x1=cx+iw/s/2;y0=cy-ih/s/2;y1=cy+ih/s/2}
  const L=bx+pl,T=by+pt,X=x=>L+(x-x0)/(x1-x0)*iw,Y=y=>T+ih-(y-y0)/(y1-y0)*ih;
  c.save();c.lineWidth=1;c.font='12px Inter,system-ui,sans-serif';const sx=o.sx||nice((x1-x0)/(iw<420?4:8)),sy=o.sy||nice((y1-y0)/(ih<220?3:6));
  c.strokeStyle=K.grid;c.beginPath();for(let v=Math.ceil(x0/sx)*sx;v<=x1+1e-9;v+=sx){c.moveTo(X(v),T);c.lineTo(X(v),T+ih)}for(let v=Math.ceil(y0/sy)*sy;v<=y1+1e-9;v+=sy){c.moveTo(L,Y(v));c.lineTo(L+iw,Y(v))}c.stroke();
  c.strokeStyle=K.mute;c.beginPath();const ya=Math.min(Math.max(0,y0),y1),xa=Math.min(Math.max(0,x0),x1);c.moveTo(L,Y(ya));c.lineTo(L+iw,Y(ya));c.moveTo(X(xa),T);c.lineTo(X(xa),T+ih);c.stroke();
  c.fillStyle=K.mute;c.textAlign='center';c.textBaseline='top';for(let v=Math.ceil(x0/sx)*sx;v<=x1+1e-9;v+=sx)c.fillText(o.xt?o.xt(v):lbl(v),X(v),T+ih+6);
  c.textAlign='right';c.textBaseline='middle';for(let v=Math.ceil(y0/sy)*sy;v<=y1+1e-9;v+=sy)c.fillText(lbl(v),L-6,Y(v));
  if(o.title){c.fillStyle=K.ink;c.font='600 13px Inter,system-ui,sans-serif';c.textAlign='left';c.textBaseline='top';c.fillText(o.title,L,by+9)}c.restore();
  const F={c,K,X,Y,x0,x1,y0,y1,L,T,iw,ih,
    clip(){c.save();c.beginPath();c.rect(L,T,iw,ih);c.clip()},
    curve(f,a,b,cl=K.ink,w=2.6,dash){F.clip();c.strokeStyle=cl;c.lineWidth=w;c.setLineDash(dash||[]);c.lineJoin='round';c.beginPath();let on=false,py=0;const n=Math.max(240,Math.round(iw*1.2));for(let i=0;i<=n;i++){const x=a+(b-a)*i/n,yv=f(x),q=Y(yv);if(!isFinite(yv)||Math.abs(q-T)>ih*30){on=false;continue}if(on&&Math.abs(q-py)>ih*2)on=false;on?c.lineTo(X(x),q):c.moveTo(X(x),q);on=true;py=q}c.stroke();c.restore()},
    poly(pts,cl=K.ink,w=2.6,dash){F.clip();c.strokeStyle=cl;c.lineWidth=w;c.setLineDash(dash||[]);c.lineJoin='round';c.beginPath();let on=false;for(const[x,y]of pts){if(!isFinite(x)||!isFinite(y)){on=false;continue}on?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y));on=true}c.stroke();c.restore()},
    fill(pts,cl=K.teal,al=.28){F.clip();c.globalAlpha=al;c.fillStyle=cl;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.closePath();c.fill('evenodd');c.restore()},
    between(f,g,a,b,cl=K.teal,al=.28){if(a===b)return;const n=200,p=[];for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;p.push([x,f(x)])}for(let i=n;i>=0;i--){const x=a+(b-a)*i/n;p.push([x,g(x)])}F.fill(p,cl,al)},
    signed(f,a,b){if(a===b)return;const pts=[[a,0]];for(let i=0;i<=200;i++){const x=a+(b-a)*i/200;pts.push([x,f(x)])}pts.push([b,0]);const z=Math.min(T+ih,Math.max(T,Y(0)));
      c.save();c.beginPath();c.rect(L,T,iw,z-T);c.clip();F.fill(pts,K.teal,.3);c.restore();c.save();c.beginPath();c.rect(L,z,iw,T+ih-z);c.clip();F.fill(pts,K.acc,.3);c.restore()},
    dot(x,y,cl=K.acc,r=6){if(!isFinite(y)||!isFinite(x))return;c.save();c.fillStyle=cl;c.strokeStyle=K.bg;c.lineWidth=2;c.beginPath();c.arc(X(x),Y(y),r,0,7);c.fill();c.stroke();c.restore()},
    ring(x,y,cl=K.acc){if(!isFinite(y))return;c.save();c.fillStyle=K.bg;c.strokeStyle=cl;c.lineWidth=2.5;c.beginPath();c.arc(X(x),Y(y),6,0,7);c.fill();c.stroke();c.restore()},
    vline(x,cl=K.acc){F.clip();c.strokeStyle=cl;c.lineWidth=1.5;c.setLineDash([5,4]);c.beginPath();c.moveTo(X(x),T);c.lineTo(X(x),T+ih);c.stroke();c.restore()},
    hline(y,cl=K.mute){F.clip();c.strokeStyle=cl;c.lineWidth=1.5;c.setLineDash([5,4]);c.beginPath();c.moveTo(L,Y(y));c.lineTo(L+iw,Y(y));c.stroke();c.restore()},
    seg(x1,y1,x2,y2,cl=K.acc,w=2.6,dash){F.poly([[x1,y1],[x2,y2]],cl,w,dash)},
    arrow(x,y,dx,dy,cl=K.teal){F.clip();arw(c,X(x),Y(y),X(x+dx),Y(y+dy),cl,2.8);c.restore()},
    text(s,x,y,cl=K.ink,al='left',dy=-8){c.save();c.font='600 13px Inter,system-ui,sans-serif';c.fillStyle=cl;c.textAlign=al;c.textBaseline='bottom';c.fillText(s,X(x)+(al==='left'?8:al==='right'?-8:0),Y(y)+dy);c.restore()},
    field(fn,cl=K.mute){const cols=Math.max(8,Math.round(iw/34)),rows=Math.max(6,Math.round(ih/34)),kx=iw/(x1-x0),ky=ih/(y1-y0);c.save();c.strokeStyle=cl;c.lineWidth=1.5;c.beginPath();
      for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){const x=x0+(x1-x0)*i/cols,y=y0+(y1-y0)*j/rows,m=fn(x,y);let dx=kx,dy=-m*ky;if(!isFinite(m)){dx=0;dy=1}const Ln=Math.hypot(dx,dy)||1,s=Math.min(iw/cols,ih/rows)*.36;c.moveTo(X(x)-dx/Ln*s,Y(y)-dy/Ln*s);c.lineTo(X(x)+dx/Ln*s,Y(y)+dy/Ln*s)}c.stroke();c.restore()}};
  return F}

/* ---------- 3D solids ---------- */
function build3(o,D,reset){const T3=THREE,w=o.world;while(w.children.length){const m=w.children.pop();if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()}
  const cT=new T3.Color(K.teal),cA=new T3.Color(K.acc),cI=new T3.Color(K.mute),mat=(cl,op=1)=>new T3.MeshPhongMaterial({color:cl,transparent:op<1,opacity:op,side:T3.DoubleSide,shininess:35,depthWrite:op>=.99}),add=(g,m)=>{const x=new T3.Mesh(g,m);w.add(x);return x};
  const line=(pts,cl,dash)=>{const g=new T3.BufferGeometry().setFromPoints(pts.map(p=>new T3.Vector3(p[0],p[1],p[2])));const L=new T3.Line(g,dash?new T3.LineDashedMaterial({color:cl,dashSize:.18,gapSize:.12}):new T3.LineBasicMaterial({color:cl}));if(dash)L.computeLineDistances();w.add(L)};
  const{f,g,a,b,mode}=D,xs=Array.from({length:161},(_,i)=>a+(b-a)*i/160),x0=D.x0??(a+b)/2,ylo=Math.min(0,...xs.map(g)),yhi=Math.max(0,...xs.map(f)),P=(x,y)=>new T3.Vector2(x,y);
  line([[Math.min(a,0)-1,0,0],[Math.max(b,0)+1,0,0]],cI);line([[0,ylo-1,0],[0,yhi+1,0]],cI);
  const sh=new T3.Shape();xs.forEach((x,i)=>i?sh.lineTo(x,f(x)):sh.moveTo(x,f(x)));[...xs].reverse().forEach(x=>sh.lineTo(x,g(x)));add(new T3.ShapeGeometry(sh),mat(cT,.42)).position.z=.003;
  line(xs.map(x=>[x,f(x),.006]),cT);line(xs.map(x=>[x,g(x),.006]),cT);let ext=Math.max(b-a,yhi-ylo),tg=[(a+b)/2,(ylo+yhi)/2,0];
  if(mode==='rev'){const k=D.k||0,sweep=D.sweep??360,dx=(b-a)/48,xa=Math.min(Math.max(x0,a),b-dx);let prof,M,ph0,slice;
    if(D.ax!=='v'){const Rr=x=>{const p=f(x)-k,q=g(x)-k,A=Math.abs(p),B=Math.abs(q);return p*q<0?[Math.max(A,B),0]:[Math.max(A,B),Math.min(A,B)]};
      prof=xs.map(x=>P(Rr(x)[0],x)).concat([...xs].reverse().map(x=>P(Rr(x)[1],x)));M=new T3.Matrix4().set(0,1,0,0,0,0,1,k,1,0,0,0,0,0,0,1);ph0=(f(x0)+g(x0))/2>=k?0:PI;
      const[R0,r0]=Rr(xa+dx/2);slice=[P(r0,xa),P(R0,xa),P(R0,xa+dx),P(r0,xa+dx)];line([[a-1,k,0],[b+1,k,0]],cA,true);ext=Math.max(b-a,2*Math.max(...xs.map(x=>Rr(x)[0])));tg=[(a+b)/2,k,0]}
    else{const dd=x=>Math.abs(x-k);prof=xs.map(x=>P(dd(x),f(x))).concat([...xs].reverse().map(x=>P(dd(x),g(x))));M=new T3.Matrix4().set(0,0,1,k,0,1,0,0,1,0,0,0,0,0,0,1);ph0=(a+b)/2>=k?0:PI;
      const d0=dd(xa),xm=xa+dx/2;slice=[P(d0,g(xm)),P(d0,f(xm)),P(d0+dx,f(xm)),P(d0+dx,g(xm))];line([[k,ylo-1,0],[k,yhi+1,0]],cA,true);ext=Math.max(yhi-ylo,2*Math.max(dd(a),dd(b)));tg=[k,(ylo+yhi)/2,0]}
    prof.push(prof[0].clone());slice.push(slice[0].clone());if(sweep>.5){const lg=new T3.LatheGeometry(prof,Math.max(6,Math.round(sweep/3)),ph0,sweep*PI/180);lg.applyMatrix4(M);add(lg,mat(cA,.6))}
    if(D.slice!==false){const sg=new T3.LatheGeometry(slice,72,0,2*PI);sg.applyMatrix4(M);add(sg,mat(cT,1))}}
  else{const n=D.n||24,dx=(b-a)/n,perm=new T3.Matrix4().set(0,0,1,0,1,0,0,0,0,1,0,0,0,0,0,1);let hz=0;
    for(let i=0;i<n;i++){const xm=a+(i+.5)*dx,s=f(xm)-g(xm);if(!(s>1e-6))continue;const u=s/2,S=new T3.Shape();
      if(D.shape==='sq'){S.moveTo(-u,0);S.lineTo(u,0);S.lineTo(u,s);S.lineTo(-u,s)}else if(D.shape==='semi'){S.moveTo(u,0);S.absarc(0,0,u,0,PI,false)}else if(D.shape==='eq'){S.moveTo(-u,0);S.lineTo(u,0);S.lineTo(0,s*Math.sqrt(3)/2)}else{S.moveTo(-u,0);S.lineTo(u,0);S.lineTo(-u,s)}
      const eg=new T3.ExtrudeGeometry(S,{depth:dx*.92,bevelEnabled:false,curveSegments:20});eg.applyMatrix4(perm);eg.translate(a+i*dx+dx*.04,(f(xm)+g(xm))/2,0);const hit=x0>=a+i*dx&&x0<a+(i+1)*dx;add(eg,mat(hit?cT:cA,hit?1:.82));hz=Math.max(hz,s)}
    ext=Math.max(ext,hz);tg[2]=hz/4}
  if(reset){o.tg.set(...tg);o.d=o.d0=Math.max(4,ext*(mode==='rev'?1.8:1.7)/Math.min(1,o.cam.aspect*1.1));o.th=-1.2;o.ph=1.05}o.place()}
const R3=[];
function init3(fig){if(!window.THREE)return null;const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));fig.prepend(r.domElement);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.05,2000);cam.up.set(0,0,1);sc.add(new THREE.AmbientLight(0xffffff,.6));const l1=new THREE.DirectionalLight(0xffffff,.75);l1.position.set(4,-6,9);sc.add(l1);const l2=new THREE.DirectionalLight(0xffffff,.4);l2.position.set(-5,5,-6);sc.add(l2);
  const world=new THREE.Group();sc.add(world);const o={r,sc,cam,world,th:-1.2,ph:1.05,d:12,d0:12,tg:new THREE.Vector3()};
  o.place=()=>{const{th,ph,d,tg}=o;cam.position.set(tg.x+d*Math.sin(ph)*Math.cos(th),tg.y+d*Math.sin(ph)*Math.sin(th),tg.z+d*Math.cos(ph));cam.lookAt(tg);r.render(sc,cam)};
  const el=r.domElement;el.style.touchAction='none';el.style.cursor='grab';let dr=null;el.addEventListener('pointerdown',e=>{dr=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!dr)return;o.th-=(e.clientX-dr[0])*.009;o.ph=Math.min(3.04,Math.max(.1,o.ph-(e.clientY-dr[1])*.009));dr=[e.clientX,e.clientY];o.place()});const up=()=>{dr=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  fig.querySelectorAll('[data-z]').forEach(b=>b.addEventListener('click',()=>{const z=+b.dataset.z;if(z)o.d=Math.min(o.d0*4,Math.max(o.d0*.2,o.d*z));else{o.d=o.d0;o.th=-1.2;o.ph=1.05}o.place()}));
  const w0=fig.clientWidth,h0=fig.clientHeight;if(w0){r.setSize(w0,h0,false);cam.aspect=w0/h0;cam.updateProjectionMatrix()}
  o.ro=new ResizeObserver(()=>{const w=fig.clientWidth,h=fig.clientHeight;if(!w)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();o.place()});o.ro.observe(fig);R3.push(o);return o}

/* ---------- page shell ---------- */
let S;const page=document.body.dataset.page,up=page==='s'?'../':'',esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const unitTxt=u=>u.map(x=>'Unit '+x.slice(1)).join(', ');
let fs=17;try{fs=+localStorage.getItem('zfrq-fs')||17}catch(e){}const setFs=d=>{fs=Math.min(24,Math.max(14,fs+d));document.documentElement.style.setProperty('--fs',fs+'px');try{localStorage.setItem('zfrq-fs',fs)}catch(e){}};setFs(0);
const sel=cur=>`<label class="jmp"><span>Go to</span><select id="jmp">${S.items.map(q=>`<option value="${q.n}"${q.n===cur?' selected':''}>FRQ ${q.n}: ${esc(q.title)}</option>`).join('')}</select></label>`;
const sizeBtns=`<span class="sz"><button type="button" data-fs="-1" aria-label="Smaller text">A−</button><button type="button" data-fs="1" aria-label="Larger text">A+</button></span>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-fs]');if(b)setFs(+b.dataset.fs)});
const toTop=`<button type="button" class="toTop" onclick="scrollTo({top:0,behavior:'smooth'})">↑ Top</button>`;

function solHTML(q){return q.parts.map(p=>`<div class="sp"><h4>Part (${p.l}) <span>${p.pts} point${p.pts>1?'s':''}</span></h4><div class="ans"><b class="pt">Perfect answer</b>${p.ans}</div><div class="earn"><b>What earns the points</b><ul>${p.score.map(s=>`<li>${s}</li>`).join('')}</ul></div>${p.why?`<details class="why"><summary>Step by step</summary><div>${p.why}</div></details>`:''}</div>`).join('')+
  `<table class="guide"><thead><tr><th>Part</th><th>Points</th><th>Earned for</th></tr></thead><tbody>${q.parts.map(p=>`<tr><td>(${p.l})</td><td>${p.pts}</td><td>${p.score.map(s=>s.replace(/<[^>]+>/g,'').split(':')[0]).join(' · ')}</td></tr>`).join('')}<tr><td><b>Total</b></td><td><b>${q.parts.reduce((s,p)=>s+p.pts,0)}</b></td><td></td></tr></tbody></table>`}
function head(q){return`<div class="fh"><span class="num">FRQ ${q.n}</span><h2>${esc(q.title)}</h2></div><p class="tags"><span class="tag ${q.calc?'c':'nc'}">${q.calc?'Calculator allowed':'No calculator'}</span><span class="tag">${unitTxt(q.units)}</span><span class="tag">${q.parts.reduce((s,p)=>s+p.pts,0)} points</span><span class="tag">${q.level}</span></p>`}

function qPage(){const root=document.getElementById('app');
  root.innerHTML=`<nav class="bar"><div class="wrap"><a class="pill" href="../">← Exam prep</a><a class="pill" href="${S.book}">${esc(S.bookName)}</a><a class="pill" href="${S.lab}">Simulation Lab</a>${sel(0)}${sizeBtns}</div></nav>
  <header class="hero"><div class="wrap"><p class="kick">${esc(S.bookName)} · Exam prep</p><h1>15 FRQs with simulations</h1><p>${S.intro}</p>
  <div class="acts"><button type="button" id="all">Show all solutions</button><button type="button" id="pq">Print questions only</button><button type="button" id="pa">Print with solutions</button></div></div></header>
  <main class="wrap">${S.items.map(q=>`<article class="frq" id="frq-${q.n}">${head(q)}<div class="stem">${q.stem}</div><ol class="parts">${q.parts.map(p=>`<li><span class="pl">(${p.l})</span><div>${p.q}</div><div class="space"></div></li>`).join('')}</ol>
   <div class="tools"><a class="see" href="sims/#frq-${q.n}">▶ See it: a simulation for every part</a><button type="button" class="tog">Show solutions</button></div><div class="sol" hidden>${solHTML(q)}</div></article>`).join('')}</main><footer>Original questions written for Z-Math in the style of the AP Calculus ${S.course} exam. Every number was checked by computation.</footer>${toTop}`;
  root.querySelectorAll('.tog').forEach(b=>b.onclick=()=>{const s=b.parentElement.nextElementSibling;s.hidden=!s.hidden;b.textContent=s.hidden?'Show solutions':'Hide solutions'});
  const all=document.getElementById('all');all.onclick=()=>{const open=all.textContent.startsWith('Show');root.querySelectorAll('.sol').forEach(s=>s.hidden=!open);root.querySelectorAll('.tog').forEach(b=>b.textContent=open?'Hide solutions':'Show solutions');all.textContent=open?'Hide all solutions':'Show all solutions'};
  document.getElementById('pq').onclick=()=>{document.body.classList.add('pq');print();setTimeout(()=>document.body.classList.remove('pq'),500)};
  document.getElementById('pa').onclick=()=>{root.querySelectorAll('.sol').forEach(s=>s.hidden=false);root.querySelectorAll('details.why').forEach(d=>d.open=true);print()};
  document.getElementById('jmp').onchange=e=>{location.hash='frq-'+e.target.value};
  const go=()=>{const m=/^#frq-(\d+)$/.exec(location.hash);if(m){const el=document.getElementById('frq-'+m[1]);if(el)el.scrollIntoView();document.getElementById('jmp').value=m[1]}};addEventListener('hashchange',go);setTimeout(go,50)}


const msg=m=>{const t=document.getElementById('msg');if(!t)return;t.textContent=m;clearTimeout(msg.t);msg.t=setTimeout(()=>t.textContent='',4000)};
let hideA=false;try{hideA=localStorage.getItem('zfrq-hide')==='1'}catch(e){}
function tools(){const h=document.getElementById('hideA'),pr=document.getElementById('pres'),cl=document.getElementById('cpl');const set=()=>{document.body.classList.toggle('noans',hideA);h.textContent=hideA?'Show answers':'Hide answers';h.classList.toggle('on',hideA)};set();
  h.onclick=()=>{hideA=!hideA;try{localStorage.setItem('zfrq-hide',hideA?'1':'0')}catch(e){}set()};
  pr.onclick=()=>{const on=!document.body.classList.contains('present');document.body.classList.toggle('present',on);pr.textContent=on?'Exit present':'Present';if(on&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});else if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
  cl.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);msg('Link copied.')}catch(e){msg(location.href)}}}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('present')){document.body.classList.remove('present');const b=document.getElementById('pres');if(b)b.textContent='Present'}});
function sPage(){const root=document.getElementById('app');
  const render=()=>{R3.splice(0).forEach(o=>{o.ro.disconnect();o.r.dispose();o.r.forceContextLoss&&o.r.forceContextLoss()});
    const m=/^#frq-(\d+)$/.exec(location.hash),n=m?+m[1]:1,q=S.items.find(x=>x.n===n)||S.items[0],i=S.items.indexOf(q),pv=S.items[i-1],nx=S.items[i+1];
    document.title=`FRQ ${q.n} simulations · ${q.title} · ${S.bookName}`;
    root.innerHTML=`<nav class="bar"><div class="wrap"><a class="pill pri" href="../#frq-${q.n}">← Back to FRQ ${q.n}</a><a class="pill" href="../">All 15 FRQs</a><a class="pill" href="${up}${S.book}">${esc(S.bookName)}</a>${sel(q.n)}<span class="pn">${pv?`<a class="pill" href="#frq-${pv.n}" aria-label="Previous FRQ">‹ FRQ ${pv.n}</a>`:''}${nx?`<a class="pill" href="#frq-${nx.n}" aria-label="Next FRQ">FRQ ${nx.n} ›</a>`:''}</span>${sizeBtns}</div><div class="wrap tbar"><button type="button" class="pill" id="hideA">Hide answers</button><button type="button" class="pill" id="pres">Present</button><button type="button" class="pill" id="cpl">Copy link</button>${q.cy?`<a class="pill" href="${up}${S.lab}&${q.cy.map((y,i)=>'y'+(i+1)+'='+encodeURIComponent(y)).join('&')}&w=${q.cw}#calculator">Graphing calculator</a>`:''}<span class="msg" id="msg" aria-live="polite"></span></div></nav>
    <header class="hero"><div class="wrap">${head(q)}<div class="stem">${q.stem}</div><p class="small">Every part has its own simulation. Drag the slider, tap − and + to step it, or press Play. The yellow note reads the simulation; the green box is the perfect answer.</p></div></header>
    <main class="wrap">${q.parts.map((p,k)=>`<section class="part" id="p-${p.l}"><h3>Part (${p.l}) <span>${p.pts} point${p.pts>1?'s':''}</span></h3><div class="q">${p.q}</div>
      <div class="viz"><div class="fig" id="fg${k}" style="height:${p.sim.h||420}px">${p.sim.three?'<div class="zoom"><button type="button" data-z="0.8" aria-label="Zoom in">+</button><button type="button" data-z="1.25" aria-label="Zoom out">−</button><button type="button" data-z="0">Reset</button></div>':'<canvas></canvas>'}</div>
      <div class="ctl"><span class="sl"><span class="sv" id="sv${k}"></span><span class="stp"><button type="button" class="m" aria-label="Step down">−</button><input type="range" id="rg${k}" aria-label="${esc(p.sim.s.name)}"><button type="button" class="p" aria-label="Step up">+</button></span></span><button type="button" class="play">Play</button><button type="button" class="rst">Reset</button><button type="button" class="pic">Copy picture</button><button type="button" class="dl">Download</button></div>
      <div class="live" id="lv${k}"></div></div>
      <div class="ans"><b class="pt">Perfect answer</b>${p.ans}</div><details class="why"><summary>What earns the points${p.why?' · step by step':''}</summary><ul>${p.score.map(s=>`<li>${s}</li>`).join('')}</ul>${p.why||''}</details></section>`).join('')}
      <div class="pnb">${pv?`<a class="pill" href="#frq-${pv.n}">‹ FRQ ${pv.n}: ${esc(pv.title)}</a>`:'<span></span>'}${nx?`<a class="pill" href="#frq-${nx.n}">FRQ ${nx.n}: ${esc(nx.title)} ›</a>`:''}</div></main>${toTop}`;
    document.getElementById('jmp').onchange=e=>{location.hash='frq-'+e.target.value};
    q.parts.forEach((p,k)=>mount(p.sim,k,q.n,p.l));tools();scrollTo(0,0)};
  addEventListener('hashchange',render);render()}

function mount(sim,k,qn,pl){const fig=document.getElementById('fg'+k),rg=document.getElementById('rg'+k),sv=document.getElementById('sv'+k),lv=document.getElementById('lv'+k),s=sim.s,box=fig.closest('.part');
  rg.min=s.min;rg.max=s.max;rg.step=s.step||(s.max-s.min)/1000;rg.value=s.v??s.min;let o=null,key='';
  if(sim.three){o=init3(fig);if(!o)fig.insertAdjacentHTML('beforeend','<p class="small" style="padding:12px">The 3D view needs a connection to load. The numbers below still work.</p>')}
  const draw=()=>{const v=+rg.value;sv.innerHTML=s.f?s.f(v):`${s.name} = <b>${fmt(v,2)}</b>`;
    if(sim.three){if(o){const cfg=sim.three(v),kk=[cfg.mode,cfg.ax,cfg.k,cfg.a,cfg.b,cfg.shape].join();build3(o,cfg,kk!==key||!!cfg.reset);key=kk}}
    else{const cv=fig.querySelector('canvas'),{c,W,H}=prep(cv);if(!W)return;(sim.panels||[]).forEach(pn=>{const[t0,t1]=pn.at||[0,1],xr=typeof pn.x==='function'?pn.x(v):pn.x,yr=typeof pn.y==='function'?pn.y(v):pn.y;
      const F=frame(c,[0,H*t0,W,H*(t1-t0)],xr[0],xr[1],yr[0],yr[1],{title:typeof pn.title==='function'?pn.title(v):pn.title,eq:pn.eq,sx:pn.sx,sy:pn.sy,xt:pn.xt});try{pn.draw(F,v)}catch(e){console.error(e)}})}
    lv.innerHTML=sim.note?sim.note(v):''};
  const st=Math.max(+rg.step,(s.max-s.min)/(s.steps||40)),go=d=>{rg.value=Math.min(s.max,Math.max(s.min,+rg.value+d*st));draw()};
  let tm=0;const stop=()=>clearTimeout(tm);[['.m',-1],['.p',1]].forEach(([c,d])=>{const b=box.querySelector(c);b.addEventListener('pointerdown',e=>{e.preventDefault();go(d);tm=setTimeout(function rep(){go(d);tm=setTimeout(rep,90)},450)});['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,stop));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(d)}})});
  const shot=async mode=>{if(o)o.place();const cv=fig.querySelector('canvas');if(!cv)return;const out=document.createElement('canvas');out.width=cv.width;out.height=cv.height;const x=out.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,out.width,out.height);x.drawImage(cv,0,0);x.fillStyle='#555';x.font=Math.round(out.width/60)+'px Georgia, serif';x.textAlign='right';x.fillText(`Z-Math · ${S.bookName} · FRQ ${qn} (${pl})`,out.width-12,out.height-10);
    const blob=await new Promise(r=>out.toBlob(r,'image/png'));if(mode==='dl'){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`zmath-${S.course.toLowerCase()}-frq${qn}${pl}.png`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg('Picture downloaded.')}
    else{try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);msg('Picture copied.')}catch(e){msg('This browser blocked copying a picture. Use Download instead.')}}};
  box.querySelector('.pic').onclick=()=>shot('pic');box.querySelector('.dl').onclick=()=>shot('dl');
  rg.addEventListener('input',draw);box.querySelector('.rst').onclick=()=>{rg.value=s.v??s.min;draw()};
  let an=0;const pb=box.querySelector('.play');pb.onclick=()=>{if(an){cancelAnimationFrame(an);an=0;pb.textContent='Play';return}if(matchMedia('(prefers-reduced-motion: reduce)').matches){rg.value=s.max;draw();return}
    const t0=performance.now(),ms=sim.play||5000;pb.textContent='Pause';const stp=now=>{const pr=Math.min(1,(now-t0)/ms);rg.value=s.min+(s.max-s.min)*pr;draw();if(pr<1)an=requestAnimationFrame(stp);else{an=0;pb.textContent='Play'}};an=requestAnimationFrame(stp)};
  if(!sim.three){const ro=new ResizeObserver(draw);ro.observe(fig.querySelector('canvas'))}else draw()}

const start=()=>{S=window.FRQ_SET;if(!S)return;page==='q'?qPage():sPage()};document.readyState==='loading'?addEventListener('DOMContentLoaded',start):start();
})();
