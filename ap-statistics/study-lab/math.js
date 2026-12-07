/* Typesets plain-text formulas in the study labs (Mrs. Zogovic):
   p̂ → hat, ₁₂ → subscripts, √(…) → radical with a bar, a/b inside roots and σ/√n → stacked fractions.
   Runs on the page and on anything added later (generated problems, explorer readouts). */
(function(){
"use strict";
const SUBS="₀₁₂₃₄₅₆₇₈₉";
const NEED=/√(?!<\/span>)|[pqyPQ]̂|[₀-₉]/;
const FORBID="input,select,textarea,button,svg,canvas,script,style,option";
const fr=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
function skipTag(s,i){ const j=s.indexOf(">",i); return j<0?s.length:j+1; }
function matchParen(s,i){ let d=0; for(let k=i;k<s.length;){ const c=s[k]; if(c==="<"){ k=skipTag(s,k); continue; } if(c==="(") d++; else if(c===")"){ d--; if(d===0) return k; } k++; } return -1; }
function stripOuter(t){ t=t.trim(); if(t[0]==="("){ const k=matchParen(t,0); if(k===t.length-1) return t.slice(1,-1).trim(); } return t; }
// split at top level (outside parentheses and tags) on " + " and " − "
function splitTerms(s){ const out=[]; let d=0, last=0;
  for(let k=0;k<s.length;){ const c=s[k]; if(c==="<"){ k=skipTag(s,k); continue; } if(c==="(") d++; else if(c===")") d--;
    else if(d===0&&(s.startsWith(" + ",k)||s.startsWith(" − ",k)||s.startsWith(" - ",k))){ out.push(s.slice(last,k), s.slice(k,k+3)); k+=3; last=k; continue; } k++; }
  out.push(s.slice(last)); return out; }
function lastSlash(s){ let d=0, pos=-1; for(let k=0;k<s.length;){ const c=s[k]; if(c==="<"){ k=skipTag(s,k); continue; } if(c==="(") d++; else if(c===")") d--; else if(c==="/"&&d===0) pos=k; k++; } return pos; }
function fracify(s){ return splitTerms(s).map(t=>{ if(/^ [+−-] $/.test(t)) return t; const p=lastSlash(t); if(p>0&&p<t.length-1){ const a=t.slice(0,p).trim(), b=t.slice(p+1).trim(); if(a&&b) return fr(stripOuter(a),stripOuter(b)); } return t; }).join(""); }
const TOKEN=/^(?:[A-Za-z0-9.σμ]|<sub>[^<]*<\/sub>|<sup>[^<]*<\/sup>)+/;
const NUMER=/((?:[A-Za-z0-9.σμ|]|<sub>[^<]*<\/sub>|<sup>[^<]*<\/sup>)+)\/$/;
function radicals(s){ let out="", i=0;
  while(i<s.length){ const c=s[i];
    if(c==="<"){ const j=skipTag(s,i); out+=s.slice(i,j); i=j; continue; }
    if(c==="√"&&!s.startsWith("</span>",i+1)){
      let inner=null, j=i+1;
      if(s[j]==="("){ const k=matchParen(s,j); if(k>0){ inner=fracify(radicals(s.slice(j+1,k))); j=k+1; } }
      else { const m=s.slice(j).match(TOKEN); if(m){ inner=m[0]; j+=m[0].length; } }
      if(inner===null){ out+=c; i++; continue; }
      const rad=`<span class="rad"><span class="rs" aria-hidden="true"><svg viewBox="0 0 12 24" preserveAspectRatio="none"><path d="M0.5 14.5 L3.5 12.5 L6.8 23.2 L11.6 0.7" fill="none" stroke="currentColor" stroke-width="1.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg></span><span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">square root of</span><span class="rc">${inner}</span></span>`;
      const nm=out.match(NUMER);
      if(nm&&!/[|]/.test(nm[1])){ out=out.slice(0,out.length-nm[0].length)+fr(nm[1],rad); } else out+=rad;
      i=j; continue; }
    out+=c; i++; }
  return out; }
function mathHTML(s){
  s=s.replace(/([A-Za-z])̂/g,'<span class="hat">$1</span>');
  s=s.replace(/[₀-₉]+/g,m=>"<sub>"+[...m].map(ch=>SUBS.indexOf(ch)).join("")+"</sub>");
  return radicals(s); }
function visit(el){ if(!el||el.nodeType!==1||el.closest("svg")) return; if(!NEED.test(el.innerHTML)) return;
  if(el.matches(FORBID)) return;
  if(el.querySelector(FORBID)){ [...el.children].forEach(visit); if([...el.childNodes].some(n=>n.nodeType===3&&NEED.test(n.textContent))) fixText(el); return; }
  el.innerHTML=mathHTML(el.innerHTML); }
// text nodes that sit next to inputs: replace only that text node
function fixText(el){ [...el.childNodes].forEach(n=>{ if(n.nodeType===3&&NEED.test(n.textContent)){ const sp=document.createElement("span"); sp.innerHTML=mathHTML(n.textContent.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))); n.replaceWith(sp); } }); }
const css=`.hat{display:inline-block;position:relative;line-height:1}.hat::after{content:"ˆ";position:absolute;left:50%;top:-.42em;transform:translateX(-50%);font-size:.95em;line-height:1}
.rad{display:inline-flex;align-items:stretch;vertical-align:middle;white-space:nowrap;position:relative;margin:0 1px}.rad .rs{display:inline-block;width:.62em;min-height:1.15em;flex:none}.rad .rs svg{display:block;width:100%;height:100%;overflow:visible}.rad .rc{border-top:1.4px solid currentColor;padding:3px 3px 0 1px;display:inline-flex;align-items:center;gap:2px}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.2;margin:0 2px}.fr>span:first-child{border-bottom:1.3px solid currentColor;padding:0 3px 1px}.fr>span:last-child{padding:1px 3px 0}
.rad .fr{font-size:.95em}`;
function start(){ const st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
  visit(document.body);
  let q=new Set(), sched=false;
  new MutationObserver(ms=>{ ms.forEach(m=>{ m.addedNodes.forEach(n=>q.add(n.nodeType===1?n:n.parentElement)); if(m.type==="childList"&&m.target.nodeType===1) q.add(m.target); });
    if(!sched){ sched=true; requestAnimationFrame(()=>{ sched=false; const items=[...q]; q=new Set(); items.forEach(visit); }); } }).observe(document.body,{childList:true,subtree:true});
}
window.ZMATH={mathHTML};
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else start();
})();
