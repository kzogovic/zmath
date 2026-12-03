/* Doral math typesetting: turns plain-text math in our own content into stacked fractions and radicals.
   a/b → stacked fraction (units like m/s, km/h, kg/m³ stay inline); √(x) → radical with a bar; ½ ¾ → stacked;
   (1000 m / 1 km) conversion factors → stacked inside the parentheses. Slashes inside HTML tags are never touched. */
(function(){
"use strict";
const FR=(n,d)=>`<span class="zf"><span>${n}</span><span>${d}</span></span>`;
const RT=x=>`<span class="drt">√<span>${x}</span></span>`;
const UNITS=new Set(["m","s","h","km","mi","kg","yd","μh","ft","in","cm","mm","nm","Gm","g","min","N","J","W","rad","C","V","A","Ω","T","Wb","F","μF","Pa","K","mol","Hz","eV","L","μC","nC","mA","kΩ","kPa","atm"]);
const strip=s=>s.replace(/<[^>]+>/g,"");
const isUnit=s=>UNITS.has(strip(s).replace(/[.,;:?!]+$/,"").replace(/[²³\d]+$/,""));
const TOK=/[A-Za-z0-9.ΔπθρωμΣ²³⁰¹⁴⁵⁶⁷⁸⁹⁻′εℰΩΦλκτσαβγφℓ₀₁₂₃]/;      // characters that belong to an operand

// index of the matching ")" for "(" at i (or -1)
function closeAt(s,i){ let d=0; for(let k=i;k<s.length;k++){ if(s[k]==="<"){ k=s.indexOf(">",k); if(k<0) return -1; continue; } if(s[k]==="(") d++; else if(s[k]===")"){ d--; if(!d) return k; } } return -1; }
function openAt(s,j){ let d=0; for(let k=j;k>=0;k--){ if(s[k]===">"){ k=s.lastIndexOf("<",k); if(k<0) return -1; continue; } if(s[k]===")") d++; else if(s[k]==="("){ d--; if(!d) return k; } } return -1; }
// is position p inside an HTML tag?
function inTag(s,p){ const lt=s.lastIndexOf("<",p), gt=s.lastIndexOf(">",p); return lt>gt; }
// sub/sup tag group starting at i ("<sub>..</sub>") → end index (exclusive) or -1
function scriptEnd(s,i){ const m=/^<(sub|sup)>/.exec(s.slice(i,i+5)); if(!m) return -1; const e=s.indexOf(`</${m[1]}>`,i); return e<0?-1:e+6; }
function scriptStartBefore(s,j){ // j = index of last char of "</sub>" or "</sup>"
 const m=/<\/(sub|sup)>$/.exec(s.slice(Math.max(0,j-5),j+1)); if(!m) return -1; const o=s.lastIndexOf(`<${m[1]}>`,j-5); return o; }

function rightOperand(s,i){ let k=i; while(s[k]===" ") k++; const st=k; let lastGroup=false;
 for(;;){ if(s[k]==="("){ const c=closeAt(s,k); if(c<0) break; k=c+1; lastGroup=true; continue; }
  if(s[k]==="<"){ const e=scriptEnd(s,k); if(e<0) break; k=e; continue; }
  if(k===st&&s[k]==="−"){ k++; continue; }
  if(k<s.length&&TOK.test(s[k])){ k++; continue; } break; }
 while(k>st&&/[.,]/.test(s[k-1])&&(k>=s.length||/[\s<)]/.test(s[k]))) k--;
 { const mm=/^\s*×\s*10<sup>[^<]*<\/sup>/.exec(s.slice(k)); if(mm&&/^−?\d[\d.,]*$/.test(s.slice(st,k))) k+=mm[0].length; }   // "a/3.6 × 10⁴"
 return [st,k]; }
function leftOperand(s,j){ let k=j; while(s[k]===" ") k--; const en=k;
 for(;;){ if(k<0) break; if(s[k]===")"){ const o=openAt(s,k); if(o<0) break; k=o-1; continue; }
  if(s[k]===">"){ const o=scriptStartBefore(s,k); if(o<0) break; k=o-1; continue; }
  if(TOK.test(s[k])){ k--; continue; } break; }
 if(k>=0&&s[k]==="−"&&(k===0||/[\s(=]/.test(s[k-1]))) k--;
 let st=k+1; if(/^10<sup>/.test(s.slice(st))){ const mm=/(−?\d[\d.,]*)\s*×\s*$/.exec(s.slice(0,st)); if(mm) st-=mm[0].length; }   // keep "3.6 × 10⁴" whole
 return [st,en+1]; }
const unwrap=x=>{ x=x.trim(); if(x[0]==="("&&closeAt(x,0)===x.length-1) return x.slice(1,-1); return x; };

function slashes(s){
 for(let guard=0;guard<200;guard++){ let done=true;
  for(let p=0;p<s.length;p++){ if(s[p]!=="/"||inTag(s,p)) continue;
   const [l0,l1]=leftOperand(s,p-1), [r0,r1]=rightOperand(s,p+1);
   const L=s.slice(l0,l1), Rr=s.slice(r0,r1);
   if(!strip(L).trim()||!strip(Rr).trim()) continue;
   if(isUnit(L)&&isUnit(Rr)) continue;                                   // m/s, km/h …
   if(!/</.test(L+Rr)&&/^[A-Za-z]{2,}$/.test(strip(L))&&/^[A-Za-z]{2,}$/.test(strip(Rr))&&!(isUnit(L)||isUnit(Rr))) continue; // up/right
   s=s.slice(0,l0)+FR(unwrap(L),unwrap(Rr))+s.slice(r1); done=false; break; }
  if(done) break; }
 return s; }

function convFactors(s){ // "(1000 m / 1 km)", "(1 m / 10⁹ nm)", "(12 in/ft)": a number and/or unit on each side
 const NUM=String.raw`(?:\d[\d.,]*(?:\s*×\s*10(?:<sup>[−\-\d]+<\/sup>|[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?|10(?:<sup>[−\-\d]+<\/sup>|[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))`, U=String.raw`[A-Za-zμ]+(?:<sup>\d<\/sup>|[²³])?`;
 const re=new RegExp(String.raw`\((\s*(?:${NUM}\s*)?${U}\s*)\/(\s*(?:${NUM}\s*)?${U}\s*)\)`,"g");
 return s.replace(re,(m,a,b)=>/\d/.test(a+b)?"("+FR(a.trim(),b.trim())+")":m); }

function roots(s){ for(let g=0;g<50;g++){ const i=s.indexOf("√("); if(i<0) break; const c=closeAt(s,i+1); if(c<0) break; s=s.slice(0,i)+RT(slashes(s.slice(i+2,c)))+s.slice(c+1); } return s; }

const BIGP=s=>s.replace(/\((<span class="zf"><span>(?:(?!<span class="zf">)[\s\S])*?<\/span><span>(?:(?!<span class="zf">)[\s\S])*?<\/span><\/span>)\)/g,'<span class="dp">(</span>$1<span class="dp">)</span>');
function M(s){ if(typeof s!=="string"||!s) return s;
 s=s.replace(/½/g,FR("1","2")).replace(/¾/g,FR("3","4"));
 s=convFactors(s); s=roots(s); s=slashes(s); return BIGP(s); }
window.DMATH=M;
const st=document.createElement("style");
st.textContent=`.drt{white-space:nowrap}.drt>span{border-top:1.4px solid currentColor;padding:1px 2px 0;margin-left:1px}.zf{vertical-align:middle}.dp{font-size:1.75em;font-weight:300;vertical-align:middle;line-height:0;position:relative;top:-.06em}.zf span{padding:0 3px}`;
document.head.appendChild(st);
})();
