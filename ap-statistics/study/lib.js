/* Z-AP Statistics study guides: shared math helpers and SVG visuals (Mrs. Zogovic) */
(function(G){
const L={};
L.R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
L.P=a=>a[Math.floor(Math.random()*a.length)];
L.SH=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
L.f=(x,d=2)=>{let s=(+x).toFixed(d);return s.replace(/^-/,"−");};
L.n=(x)=>Math.round(x).toLocaleString("en-US");
L.pct=(x,d=1)=>L.f(100*x,d)+"%";
function erf(x){const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+0.3275911*x);const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return s*y;}
L.Phi=z=>0.5*(1+erf(z/Math.SQRT2));
L.invPhi=p=>{const a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],b=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],c=[-0.007784894002430293,-0.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],d=[0.007784695709041462,0.3224671290700398,2.445134137142996,3.754408661907416],pl=0.02425;let q,r;
 if(p<pl){q=Math.sqrt(-2*Math.log(p));return(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}
 if(p>1-pl){q=Math.sqrt(-2*Math.log(1-p));return-(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}
 q=p-0.5;r=q*q;return(((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);};
function lg(z){const c=[676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];if(z<0.5)return Math.log(Math.PI/Math.sin(Math.PI*z))-lg(1-z);z-=1;let x=0.99999999999980993;for(let i=0;i<8;i++)x+=c[i]/(z+i+1);const t=z+7.5;return 0.5*Math.log(2*Math.PI)+(z+0.5)*Math.log(t)-t+Math.log(x);}
L.tpdf=(x,v)=>Math.exp(lg((v+1)/2)-lg(v/2))/Math.sqrt(v*Math.PI)*Math.pow(1+x*x/v,-(v+1)/2);
L.tsf=(t,v)=>{if(t<0)return 1-L.tsf(-t,v);const a=t,b=t+60,n=6000,h=(b-a)/n;let S=L.tpdf(a,v)+L.tpdf(b,v);for(let i=1;i<n;i++)S+=(i%2?4:2)*L.tpdf(a+i*h,v);return S*h/3;};
L.tstar=(conf,v)=>{const p=(1-conf)/2;let lo=0,hi=20;for(let k=0;k<60;k++){const m=(lo+hi)/2;if(L.tsf(m,v)>p)lo=m;else hi=m;}return (lo+hi)/2;};
L.C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r;};
L.bpdf=(n,p,k)=>L.C(n,k)*Math.pow(p,k)*Math.pow(1-p,n-k);
L.bcdf=(n,p,k)=>{let s=0;for(let i=0;i<=k;i++)s+=L.bpdf(n,p,i);return s;};
L.mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
L.sd=a=>{const m=L.mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)*(x-m),0)/(a.length-1));};
L.quart=a=>{a=a.slice().sort((x,y)=>x-y);const med=v=>{const n=v.length,h=Math.floor(n/2);return n%2?v[h]:(v[h-1]+v[h])/2;};const n=a.length,h=Math.floor(n/2);return{min:a[0],q1:med(a.slice(0,h)),med:med(a),q3:med(a.slice(n%2?h+1:h)),max:a[n-1]};};
L.pfmt=p=>p<0.0001?"< 0.0001":L.f(p,4);

/* ---------- SVG visuals ---------- */
const V={}; const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const svg=(w,h,body,label)=>`<figure class="viz"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label||"graph")}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-size="12">${body}</svg></figure>`;
/* normal curve: shade from lo to hi (use null for open ends) */
V.normal=(mu,sd,lo,hi,opt={})=>{const W=520,H=190,x0=30,x1=W-20,base=150,top=20;const X=v=>x0+(v-(mu-3.6*sd))/(7.2*sd)*(x1-x0);const Y=z=>base-(base-top)*Math.exp(-z*z/2);
 let curve="",shade="";for(let i=0;i<=240;i++){const v=mu-3.6*sd+7.2*sd*i/240,z=(v-mu)/sd;curve+=(i?"L":"M")+X(v).toFixed(1)+" "+Y(z).toFixed(1);}
 const a=lo==null?mu-3.6*sd:Math.max(lo,mu-3.6*sd),b=hi==null?mu+3.6*sd:Math.min(hi,mu+3.6*sd);
 if(b>a){shade=`M${X(a).toFixed(1)} ${base}`;for(let i=0;i<=120;i++){const v=a+(b-a)*i/120;shade+=`L${X(v).toFixed(1)} ${Y((v-mu)/sd).toFixed(1)}`;}shade+=`L${X(b).toFixed(1)} ${base}Z`;}
 let ticks="";for(let k=-3;k<=3;k++){const v=mu+k*sd;ticks+=`<line x1="${X(v)}" y1="${base}" x2="${X(v)}" y2="${base+5}" stroke="#333"/><text x="${X(v)}" y="${base+18}" text-anchor="middle">${opt.fmt?opt.fmt(v):L.f(v,opt.d??0)}</text>`;}
 const marks=[lo,hi].filter(v=>v!=null).map(v=>`<line x1="${X(v)}" y1="${top-4}" x2="${X(v)}" y2="${base}" stroke="#b03a2e" stroke-dasharray="4 3"/><text x="${X(v)}" y="${top-6}" text-anchor="middle" fill="#b03a2e" font-weight="700">${opt.fmt?opt.fmt(v):L.f(v,opt.d??0)}</text>`).join("");
 return svg(W,H+12,`<path d="${shade}" fill="#2a7a46" fill-opacity=".28"/><path d="${curve}" fill="none" stroke="#1d2b44" stroke-width="2"/><line x1="${x0}" y1="${base}" x2="${x1}" y2="${base}" stroke="#333"/>${ticks}${marks}${opt.lab?`<text x="${W/2}" y="${H+10}" text-anchor="middle">${esc(opt.lab)}</text>`:""}${opt.area?`<text x="${W-24}" y="34" text-anchor="end" font-weight="700" fill="#2a7a46">${esc(opt.area)}</text>`:""}`,opt.label||"normal curve");};
/* boxplots: rows [{name,min,q1,med,q3,max,out:[]}] */
V.box=(rows,opt={})=>{const W=520,rh=46,H=rows.length*rh+44;const all=rows.flatMap(r=>[r.min,r.max,...(r.out||[])]);let lo=Math.min(...all),hi=Math.max(...all);const pad=(hi-lo)*0.08||1;lo-=pad;hi+=pad;const x0=95,x1=W-15,X=v=>x0+(v-lo)/(hi-lo)*(x1-x0);
 let b="";rows.forEach((r,i)=>{const y=14+i*rh+rh/2;b+=`<text x="${x0-8}" y="${y+4}" text-anchor="end">${esc(r.name)}</text><line x1="${X(r.min)}" y1="${y}" x2="${X(r.q1)}" y2="${y}" stroke="#1d2b44" stroke-width="1.5"/><line x1="${X(r.q3)}" y1="${y}" x2="${X(r.max)}" y2="${y}" stroke="#1d2b44" stroke-width="1.5"/><line x1="${X(r.min)}" y1="${y-8}" x2="${X(r.min)}" y2="${y+8}" stroke="#1d2b44"/><line x1="${X(r.max)}" y1="${y-8}" x2="${X(r.max)}" y2="${y+8}" stroke="#1d2b44"/><rect x="${X(r.q1)}" y="${y-14}" width="${X(r.q3)-X(r.q1)}" height="28" fill="#dbe8f6" stroke="#1d2b44" stroke-width="1.5"/><line x1="${X(r.med)}" y1="${y-14}" x2="${X(r.med)}" y2="${y+14}" stroke="#b03a2e" stroke-width="2.5"/>`+(r.out||[]).map(o=>`<circle cx="${X(o)}" cy="${y}" r="4" fill="none" stroke="#b03a2e" stroke-width="2"/>`).join("");});
 const yA=rows.length*rh+18;let t="";const step=niceStep((hi-lo)/6);for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step){t+=`<line x1="${X(v)}" y1="${yA}" x2="${X(v)}" y2="${yA+5}" stroke="#333"/><text x="${X(v)}" y="${yA+17}" text-anchor="middle">${L.n(v)}</text>`;}
 return svg(W,H+10,b+`<line x1="${x0}" y1="${yA}" x2="${x1}" y2="${yA}" stroke="#333"/>${t}${opt.lab?`<text x="${(x0+x1)/2}" y="${H+8}" text-anchor="middle">${esc(opt.lab)}</text>`:""}`,"boxplots");};
function niceStep(r){const p=Math.pow(10,Math.floor(Math.log10(r)));const m=r/p;return (m<1.5?1:m<3?2:m<7?5:10)*p;}
/* scatterplot with optional line {a,b}; resid:true draws residual plot instead */
V.scatter=(pts,opt={})=>{const W=520,H=270,x0=50,x1=W-15,y0=225,y1=15;let xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 if(opt.resid){ys=pts.map(p=>p[1]-(opt.line.a+opt.line.b*p[0]));}
 let xl=Math.min(...xs),xh=Math.max(...xs),yl=Math.min(...ys,opt.resid?0:Infinity),yh=Math.max(...ys,opt.resid?0:-Infinity);const px=(xh-xl)*0.08||1,py=(yh-yl)*0.1||1;xl-=px;xh+=px;yl-=py;yh+=py;if(opt.resid){const m=Math.max(Math.abs(yl),Math.abs(yh));yl=-m;yh=m;}
 const X=v=>x0+(v-xl)/(xh-xl)*(x1-x0),Y=v=>y0-(v-yl)/(yh-yl)*(y0-y1);let b="";
 const sx=niceStep((xh-xl)/6),sy=niceStep((yh-yl)/5);for(let v=Math.ceil(xl/sx)*sx;v<=xh;v+=sx)b+=`<line x1="${X(v)}" y1="${y0}" x2="${X(v)}" y2="${y0+5}" stroke="#333"/><text x="${X(v)}" y="${y0+18}" text-anchor="middle">${+v.toFixed(2)}</text>`;
 for(let v=Math.ceil(yl/sy)*sy;v<=yh;v+=sy)b+=`<line x1="${x0-5}" y1="${Y(v)}" x2="${x0}" y2="${Y(v)}" stroke="#333"/><text x="${x0-8}" y="${Y(v)+4}" text-anchor="end">${+v.toFixed(2)}</text>`;
 if(opt.resid)b+=`<line x1="${x0}" y1="${Y(0)}" x2="${x1}" y2="${Y(0)}" stroke="#b03a2e" stroke-dasharray="5 4"/>`;
 else if(opt.line){b+=`<line x1="${X(xl)}" y1="${Y(opt.line.a+opt.line.b*xl)}" x2="${X(xh)}" y2="${Y(opt.line.a+opt.line.b*xh)}" stroke="#b03a2e" stroke-width="2"/>`;}
 xs.forEach((x,i)=>{b+=`<circle cx="${X(x)}" cy="${Y(ys[i])}" r="4" fill="#1d2b44" fill-opacity=".8"/>`;});
 return svg(W,H+20,`<rect x="${x0}" y="${y1}" width="${x1-x0}" height="${y0-y1}" fill="none" stroke="#ccc"/>${b}<text x="${(x0+x1)/2}" y="${H+12}" text-anchor="middle">${esc(opt.xl||"x")}</text><text transform="translate(13 ${(y0+y1)/2}) rotate(-90)" text-anchor="middle">${esc(opt.resid?"Residual":opt.yl||"y")}</text>`,opt.resid?"residual plot":"scatterplot");};
/* two-stage tree: first [[label,p],[label,p]], second [[ [label,p],[label,p] ], ...] */
V.tree=(first,second,opt={})=>{const W=520,H=230;let b="";const ys=[60,170];first.forEach(([lab,p],i)=>{const y=ys[i];b+=`<line x1="20" y1="115" x2="160" y2="${y}" stroke="#1d2b44" stroke-width="1.5"/><text x="${80}" y="${(115+y)/2+(i?16:-6)}" text-anchor="middle" fill="#b03a2e" font-weight="700">${esc(p)}</text><text x="168" y="${y+4}" font-weight="700">${esc(lab)}</text>`;
 second[i].forEach(([l2,p2],j)=>{const y2=y+(j?28:-28);b+=`<line x1="${168+lab.length*7+10}" y1="${y}" x2="330" y2="${y2}" stroke="#1d2b44" stroke-width="1.5"/><text x="${(168+lab.length*7+10+330)/2}" y="${(y+y2)/2+(j?14:-4)}" text-anchor="middle" fill="#b03a2e">${esc(p2)}</text><text x="336" y="${y2+4}">${esc(l2)}</text>`+(opt.ends?`<text x="${W-8}" y="${y2+4}" text-anchor="end" fill="#2a7a46" font-weight="700">${esc(opt.ends[i][j])}</text>`:"");});});
 return svg(W,H,b,"tree diagram");};
/* histogram: counts with bin start and width */
V.hist=(start,w,counts,opt={})=>{const W=520,H=230,x0=45,x1=W-15,y0=190,y1=15,n=counts.length,mx=Math.max(...counts);const top=Math.ceil(mx/ (mx>10?5:1))*(mx>10?5:1);const X=i=>x0+i/n*(x1-x0),Y=v=>y0-v/top*(y0-y1);let b="";
 counts.forEach((c,i)=>{b+=`<rect x="${X(i)}" y="${Y(c)}" width="${X(i+1)-X(i)}" height="${y0-Y(c)}" fill="#dbe8f6" stroke="#1d2b44"/>`;});
 for(let i=0;i<=n;i++)b+=`<text x="${X(i)}" y="${y0+16}" text-anchor="middle">${+(start+i*w).toFixed(2)}</text>`;
 const st=top>10?5:top>5?2:1;for(let v=0;v<=top;v+=st)b+=`<text x="${x0-6}" y="${Y(v)+4}" text-anchor="end">${v}</text><line x1="${x0-3}" y1="${Y(v)}" x2="${x0}" y2="${Y(v)}" stroke="#333"/>`;
 return svg(W,H+14,b+`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="#333"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="#333"/><text x="${(x0+x1)/2}" y="${H+8}" text-anchor="middle">${esc(opt.lab||"")}</text><text transform="translate(12 ${(y0+y1)/2}) rotate(-90)" text-anchor="middle">Frequency</text>`,"histogram");};
/* cumulative relative frequency graph: pts [[x,cum]] */
V.ogive=(pts,opt={})=>{const W=520,H=250,x0=50,x1=W-15,y0=210,y1=15;const xh=pts[pts.length-1][0],xl=pts[0][0];const X=v=>x0+(v-xl)/(xh-xl)*(x1-x0),Y=v=>y0-v*(y0-y1);let b="",d="";
 for(let v=0;v<=1.001;v+=0.2)b+=`<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="#eee"/><text x="${x0-6}" y="${Y(v)+4}" text-anchor="end">${v.toFixed(1)}</text>`;
 pts.forEach(([x,c],i)=>{d+=(i?"L":"M")+X(x)+" "+Y(c);b+=`<circle cx="${X(x)}" cy="${Y(c)}" r="3.5" fill="#1d2b44"/><text x="${X(x)}" y="${y0+16}" text-anchor="middle">${x}</text>`;});
 return svg(W,H,b+`<path d="${d}" fill="none" stroke="#1d2b44" stroke-width="2"/><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="#333"/><text x="${(x0+x1)/2}" y="${H-6}" text-anchor="middle">${esc(opt.lab||"")}</text><text transform="translate(12 ${(y0+y1)/2}) rotate(-90)" text-anchor="middle">Cumulative relative frequency</text>`,"cumulative relative frequency graph");};
/* simple table */
V.table=(rows)=>`<div class="tw"><table class="st">${rows.map((r,i)=>`<tr>${r.map((c,j)=>(i===0||j===0)?`<th>${c}</th>`:`<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
L.V=V; G.ZL=L;
})(typeof window!=="undefined"?window:globalThis);
