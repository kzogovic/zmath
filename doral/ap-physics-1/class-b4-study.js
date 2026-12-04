/* Doral class papers (b4): study guides, decks, extra multiple choice, practice. */
(function(){
"use strict";
const g=9.81, k=8.99e9, e0=8.85e-12, mu0=4*Math.PI*1e-7, qe=1.60e-19, me=9.11e-31, mp=1.67e-27, h=6.63e-34, c=3.00e8, kB=1.38e-23, Rg=8.31;
const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
const R=(a,b,d=2)=>+(a+Math.random()*(b-a)).toFixed(d);
const P=a=>a[Math.floor(Math.random()*a.length)];
const f=(x,n=4)=>{ if(x===0) return "0"; const a=Math.abs(x); if(a>=1e5||a<1e-3){ let e=Math.floor(Math.log10(a)); let m=(x/10**e).toFixed(n-1); if(Math.abs(+m)>=10){e++; m=(x/10**e).toFixed(n-1);} return m.replace("-","−")+" × 10<sup>"+String(e).replace("-","−")+"</sup>"; } return x.toFixed(Math.max(n-1-Math.floor(Math.log10(a)),0)).replace("-","−"); };
const quad=(a,b,c)=>{ const D=b*b-4*a*c; if(D<0) return []; const s=Math.sqrt(D); return [(-b-s)/(2*a),(-b+s)/(2*a)].sort((x,y)=>x-y); };
const S=window.DORAL_STUDY;
Object.assign(S.STUDY,{});
Object.assign(S.DECK,{});
Object.assign(S.MCX,{});
Object.assign(S.G,{

});

})();
