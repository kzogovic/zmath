/* "Simulations" section for every unit of Z-AP Statistics. The simulations themselves live in unit-sims.js. */
(function(){
const S=(sim,title,try_,attrs)=>({sim,title,try_,attrs:attrs||""});
const L=(u,t)=>`<a href="${u}">${t}</a>`;
const U={
 "unit-1":{lead:"Change the shape, the sample size and the outliers and see what happens to center, spread and the boxplot; then find normal areas with z-scores.",
  sims:[S("shape","Shape, center & spread: mean vs median, boxplots and outliers","Pick “Skewed right” and compare the mean and the median. Then add a high outlier: which measures move?"),
        S("normal","Normal distributions: z-scores, areas and the empirical rule","Set a = μ − 2σ and b = μ + 2σ and turn on the empirical rule. Then change σ: does the area change?")]},
 "unit-2":{lead:"Generate data with any correlation, see the least-squares regression line and the residual plot, and click to add your own (influential) points.",
  sims:[S("regress","Scatterplots, correlation, the LSRL and residuals","Set ρ ≈ 0, then click to add one point far to the right and high up. How much do r and the slope change?")]},
 "unit-3":{lead:"Why the sampling method matters, and why random assignment makes the groups comparable.",
  sims:[S("sampling","Sampling methods: SRS, stratified, cluster and systematic","Take 1,000 samples with each method. Which method has the smallest SD of x̄? Which the largest? Why?"),
        S("assign","Random assignment balances a lurking variable","Do 1,000 random assignments with 20 subjects, then with 80. What happens to the differences between the groups?")]},
 "unit-4":{lead:"Long-run relative frequency and the binomial distribution, simulated and compared with the exact probabilities.",
  sims:[S("lln","The law of large numbers","Press +1 ten times and watch the proportion jump. Then press +1,000 a few times. Where does it settle?"),
        S("binomsim","Binomial distribution: simulation vs binomcdf","With n = 10 and p = 0.3, simulate 1,000 values. Compare the green proportion with binomcdf.")],
  more:[L("probability-lab/","Unit 4 probability lab"),L("quiz2-frqs/cards-simulation/","Cards simulation"),L("quiz2-frqs/airline-simulation/","Airline simulation"),L("quiz2-frqs/jobs-simulation/","Jobs simulation"),L("quiz2-frqs/warranty-simulation/","Warranty simulation")]},
 "unit-5":{lead:"Take thousands of samples and watch the sampling distributions of p̂, x̄ and p̂₁ − p̂₂ appear.",
  sims:[S("phat","Sampling distribution of p̂","Make n small (np &lt; 10) and take 1,000 samples: is the shape normal? Now make n large."),
        S("clt","Sampling distribution of x̄ and the Central Limit Theorem","Pick a strongly skewed population with n = 2, then raise n to 30 and take samples again."),
        S("diff","Sampling distribution of p̂₁ − p̂₂","Change n₁ = n₂ and watch the spread of the differences.")],
  more:[L("units-5-6/","Units 5 + 6 pages"),L("units-5-7/","Units 5 + 7 pages")]},
 "unit-6":{lead:"What “95% confident” really means, and where P-values come from.",
  sims:[S("ci","Confidence intervals for p: make 100 intervals","Make 100 intervals at 95%: about how many miss p? Try 99%. What happens to the width?",'data-kind="p"'),
        S("pval","P-values for a z test","Move the z statistic and switch between one- and two-sided alternatives.",'data-dist="z" data-stat="1.90" data-alt=">"'),
        S("diff","Two proportions: sampling distribution of p̂₁ − p̂₂","Set p₁ = p₂ (the null hypothesis) and take samples: how big are the differences just by chance?")],
  more:[L("units-5-6/","Units 5 + 6 pages")]},
 "unit-7":{lead:"Why we use t instead of z, intervals for μ, and P-values on a t curve.",
  sims:[S("tz","t distributions vs the standard normal","Start with df = 1 and increase it. When is the t curve almost the same as z?"),
        S("ci","Confidence intervals for μ: make 100 intervals","Use a small n: do about 95% of the t intervals still capture μ?",'data-kind="mean"'),
        S("pval","P-values for a t test","Change df with the same t statistic: what happens to the P-value?",'data-dist="t" data-stat="-2.18" data-df="14" data-alt="<"'),
        S("clt","The Central Limit Theorem for x̄","Pick a skewed population and raise n.")],
  more:[L("units-5-7/","Units 5 + 7 pages")]},
 "unit-8":{lead:"Roll a die many times to see the chi-square distribution, then read P-values from χ² curves.",
  sims:[S("gof","Goodness of fit: is the die fair?","Roll a fair die and simulate 1,000 χ² values: about 5% are past 11.07. Then load the die."),
        S("chisq","Chi-square curves and P-values","Change df and watch the shape and the P-value for the same χ².",'data-stat="7.5" data-df="3"')],
  more:[L("unit-8/","Unit 8 pages")]},
 "unit-9":{lead:"Sample from a population with a true regression line and watch the slopes b vary; check how often the t interval for β captures it.",
  sims:[S("slope","Sampling distribution of the slope b and t intervals for β","Take 1,000 samples: is the mean of b close to β? About what percent of the intervals capture β?"),
        S("tz","t distributions (df = n − 2 for slopes)","For a slope with n = 10, df = 8: compare t* with z* = 1.96.")]}
};
const CSS=`.zsim{--bg:#fafbfc;--card:#fff;--line:#c9d1dc;--acc:#1d6b47;--ok:#1f8a4c;--bad:#d9473a;--keyb:#1f6fd1}
.zsim .lead3{font-style:italic;margin:0 0 10px}
.zsim .sbox{border:2px solid #111;border-radius:12px;padding:12px 14px;margin:0 0 16px;background:#fff}
.zsim .sbox h4{margin:0 0 4px;font-size:21px;display:flex;gap:8px;align-items:center}
.zsim .sbox h4 .sn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#c2571a;color:#fff;font-size:14px;flex:none}
.zsim .try{background:#fff6e8;border-left:4px solid #c2571a;padding:5px 10px;margin:4px 0 8px;font-size:16px}
.zsim .sctl{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:end;margin:6px 0}
.zsim .sctl label{display:flex;flex-direction:column;font-size:16px;min-width:180px;flex:1}
.zsim .sctl input[type=range]{accent-color:var(--acc);height:28px}
.zsim .sctl select{font:inherit;font-size:16px;min-height:38px;border-radius:10px;border:2px solid var(--line);background:var(--card);color:#111;padding:0 8px}
.zsim .sctl button{font:inherit;font-weight:700;font-size:16px;min-height:40px;padding:0 14px;border-radius:12px;border:2px solid var(--acc);background:var(--acc);color:#fff;cursor:pointer}
.zsim .steps{display:flex;flex-wrap:wrap;gap:8px;align-items:center;flex-basis:100%}
.zsim .stl{font-weight:800}.zsim .steps button{min-width:64px}
.zsim .steps .clr{background:transparent;color:#111;border-color:var(--line)}
.zsim .sfig{position:relative;background:var(--bg);border:2px solid var(--line);border-radius:12px;margin:6px 0}
.zsim .sfig>svg{position:absolute;inset:0;width:100%;height:100%;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.zsim .sout{font-size:16.5px;margin:4px 0 2px;line-height:1.45}
.zsim .stbl td,.zsim .stbl th{border:1px solid #bbb;padding:2px 10px;text-align:center}
.zsim .fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.15;margin:0 3px;font-size:.95em}
.zsim .fr>span:first-child{border-bottom:1.5px solid currentColor;padding:0 3px 1px}.zsim .fr>span:last-child{padding:1px 3px 0}
.zsim .more{font-size:16px;margin-top:4px}.zsim .more a{margin-right:12px}`;
function css(){if(document.getElementById("zsim-css"))return;const s=document.createElement("style");s.id="zsim-css";s.textContent=CSS;document.head.appendChild(s)}
window.ZSIMPANEL=id=>{const u=U[id];if(!u)return "";css();
  return `<div class="zsim"><p class="lead3">${u.lead} Every simulation runs right here: change the numbers, press the buttons, and read the explanation under the graph.</p>`+
   u.sims.map((s,i)=>`<div class="sbox"><h4><span class="sn">${i+1}</span>${s.title}</h4><div class="try"><b>Try this:</b> ${s.try_}</div><div data-sim="${s.sim}" ${s.attrs}></div></div>`).join("")+
   (u.more?`<p class="more"><b>More simulations:</b> ${u.more.join("")}</p>`:"")+`</div>`};
window.ZSIMCOUNT=id=>U[id]?U[id].sims.length:0;
})();
