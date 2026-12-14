/* Z-AP Statistics textbook pages. Started with Unit 7: comparing two means. All numbers were computed
   exactly (Welch–Satterthwaite df, t-distribution tail areas) and rounded only at the end. */
(function () {
const B = "ap-statistics", F = ZTB.F, f = ZTB.fr;
ZTB.U[B] = ZTB.U[B] || {}; ZTB.U[B].bookName = "Z-AP Statistics";

/* normal-curve helper for figures */
const curve = (mu, sd, x0, x1, X, Y, H) => { let d = ""; for (let i = 0; i <= 120; i++) { const x = x0 + (x1 - x0) * i / 120, y = Math.exp(-0.5 * ((x - mu) / sd) ** 2); d += (i ? "L" : "M") + X(x).toFixed(1) + " " + (Y - H * y).toFixed(1); } return d; };

const twoGroups = () => { const W = 520, Hh = 230, x0 = 45, x1 = 100, X = x => 30 + (x - x0) / (x1 - x0) * (W - 60), Y = 185;
  let g = `<rect width="${W}" height="${Hh}" fill="#fffdf8"/><path d="M30 ${Y}H${W - 30}" stroke="#333" stroke-width="1.3"/>`;
  for (let t = 50; t <= 95; t += 5) g += `<path d="M${X(t)} ${Y}v5" stroke="#333"/><text x="${X(t)}" y="${Y + 20}" font-size="12" text-anchor="middle">${t}</text>`;
  g += `<path d="${curve(69.5, 8.4, x0, x1, X, Y, 120)}" fill="none" stroke="#a8326e" stroke-width="2.4"/><path d="${curve(74.2, 6.1, x0, x1, X, Y, 150)}" fill="none" stroke="#1d4e89" stroke-width="2.4"/>`;
  g += `<path d="M${X(74.2)} ${Y}V${Y - 158}" stroke="#1d4e89" stroke-dasharray="4 3"/><path d="M${X(69.5)} ${Y}V${Y - 128}" stroke="#a8326e" stroke-dasharray="4 3"/>`;
  g += `<text x="${X(74.2) + 6}" y="${Y - 160}" font-size="13" fill="#1d4e89" font-weight="700">Retrieval: x̄₁ = 74.2, s₁ = 6.1, n₁ = 15</text><text x="${X(69.5) - 6}" y="${Y - 132}" font-size="13" fill="#a8326e" font-weight="700" text-anchor="end">Rereading: x̄₂ = 69.5, s₂ = 8.4, n₂ = 18</text>`;
  g += `<path d="M${X(69.5)} ${Y - 60}H${X(74.2)}" stroke="#333" stroke-width="1.6" marker-end="url(#ar)" marker-start="url(#ar)"/><text x="${(X(69.5) + X(74.2)) / 2}" y="${Y - 66}" font-size="12.5" text-anchor="middle">difference 4.7</text>`;
  g += `<defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#333"/></marker></defs><text x="${W / 2}" y="${Hh - 4}" font-size="12.5" text-anchor="middle" font-style="italic">quiz score</text>`;
  return `<svg viewBox="0 0 ${W} ${Hh}" class="tb-svg" style="max-width:${W}px">${g}</svg>`; };

const tTail = (t, label, two) => { const W = 460, Hh = 210, X = x => W / 2 + x * 58, Y = 165, H = 130; const tpdf = x => Math.exp(-0.5 * x * x);
  let g = `<rect width="${W}" height="${Hh}" fill="#fffdf8"/>`; const sh = (a, b) => { let d = `M${X(a).toFixed(1)} ${Y}`; for (let i = 0; i <= 40; i++) { const x = a + (b - a) * i / 40; d += `L${X(x).toFixed(1)} ${(Y - H * tpdf(x)).toFixed(1)}`; } return d + `L${X(b).toFixed(1)} ${Y}Z`; };
  g += `<path d="${sh(t, 3.7)}" fill="rgba(155,34,38,.35)"/>` + (two ? `<path d="${sh(-3.7, -t)}" fill="rgba(155,34,38,.35)"/>` : "");
  let d = ""; for (let i = 0; i <= 160; i++) { const x = -3.7 + 7.4 * i / 160; d += (i ? "L" : "M") + X(x).toFixed(1) + " " + (Y - H * tpdf(x)).toFixed(1); }
  g += `<path d="${d}" fill="none" stroke="#1d2b44" stroke-width="2.2"/><path d="M14 ${Y}H${W - 14}" stroke="#333" stroke-width="1.3"/>`;
  [-3, -2, -1, 0, 1, 2, 3].forEach(k => g += `<path d="M${X(k)} ${Y}v5" stroke="#333"/><text x="${X(k)}" y="${Y + 19}" font-size="12" text-anchor="middle">${k}</text>`);
  g += `<path d="M${X(t)} ${Y}V${Y - 60}" stroke="#9b2226" stroke-width="1.8"/><text x="${X(t) + 4}" y="${Y - 64}" font-size="13" fill="#9b2226" font-weight="700">t = ${t}</text>` + (two ? `<path d="M${X(-t)} ${Y}V${Y - 60}" stroke="#9b2226" stroke-width="1.8"/><text x="${X(-t) - 4}" y="${Y - 64}" font-size="13" fill="#9b2226" font-weight="700" text-anchor="end">−${t}</text>` : "");
  g += `<text x="${W / 2}" y="${Hh - 4}" font-size="13" text-anchor="middle">${label}</text>`;
  return `<svg viewBox="0 0 ${W} ${Hh}" class="tb-svg" style="max-width:${W}px">${g}</svg>`; };

const pairsFig = () => { const before = [412, 385, 440, 398, 427, 401, 455, 390], after = [395, 380, 421, 399, 410, 388, 437, 381]; const W = 460, Hh = 250, Y = v => 220 - (v - 370) * 2;
  let g = `<rect width="${W}" height="${Hh}" fill="#fffdf8"/><path d="M60 20V225M60 225H${W - 20}" stroke="#333" stroke-width="1.3"/>`;
  [380, 400, 420, 440, 460].forEach(v => g += `<path d="M55 ${Y(v)}h5" stroke="#333"/><text x="50" y="${Y(v) + 4}" font-size="11.5" text-anchor="end">${v}</text>`);
  before.forEach((b, i) => { const x = 95 + i * 45; g += `<path d="M${x - 12} ${Y(b)}L${x + 12} ${Y(after[i])}" stroke="${b > after[i] ? "#2a6f4a" : "#9b2226"}" stroke-width="2"/><circle cx="${x - 12}" cy="${Y(b)}" r="4.5" fill="#1d4e89"/><circle cx="${x + 12}" cy="${Y(after[i])}" r="4.5" fill="#a8326e"/><text x="${x}" y="242" font-size="11" text-anchor="middle">P${i + 1}</text>`; });
  g += `<circle cx="300" cy="18" r="4.5" fill="#1d4e89"/><text x="309" y="22" font-size="12">before</text><circle cx="370" cy="18" r="4.5" fill="#a8326e"/><text x="379" y="22" font-size="12">after</text><text x="14" y="122" font-size="12" transform="rotate(-90 14 122)" text-anchor="middle">reaction time (ms)</text>`;
  return `<svg viewBox="0 0 ${W} ${Hh}" class="tb-svg" style="max-width:${W}px">${g}</svg>`; };

const which = F.table(["The data", "Procedure", "Standard error", "Degrees of freedom"], [
  ["Two <b>independent</b> random samples or groups from a randomized experiment, σ’s unknown and not assumed equal", "<b>Two-sample t</b> (Welch, unpooled): the AP default", "√(s₁²/n₁ + s₂²/n₂)", "technology (Welch), or conservative min(n₁, n₂) − 1"],
  ["Two independent groups and a good reason to believe σ₁ = σ₂", "<b>Pooled</b> two-sample t", "s<sub>p</sub>√(1/n₁ + 1/n₂)", "n₁ + n₂ − 2"],
  ["Two measurements on the <b>same</b> individual, or matched pairs (twins, before/after, left/right)", "<b>Paired t</b>: a one-sample t on the differences", "s<sub>d</sub>/√n", "n − 1 (n = number of pairs)"],
  ["One sample compared with a fixed number", "<b>One-sample t</b>", "s/√n", "n − 1"]]);

ZTB.unit(B, "u7", { num: 7, title: "Inference for Quantitative Data: Means", lessons: [
 { n: "7.8", t: "Comparing Two Means: the Two-Sample t Procedures", goal: "Build a confidence interval and carry out a significance test for μ₁ − μ₂, the difference between two population means.",
   vocab: ["independent samples", "μ₁ − μ₂", "standard error", "Welch df", "conservative df", "two-sample t statistic"],
   recall: "<span>t = (statistic − parameter)/SE</span><span>SE of x̄ = s/√n</span><span>Var(X − Y) = Var X + Var Y when X, Y are independent</span>",
   intro: "Do students who practice by quizzing themselves score higher than students who reread their notes? Each group gives its own mean, and the two means will differ just by chance. The two-sample t procedures tell us whether the difference we saw is bigger than chance alone would usually produce, and how big the true difference plausibly is.",
   defs: [["The parameter", "is μ₁ − μ₂, the difference between the true mean of population (or treatment) 1 and population (or treatment) 2. Its point estimate is x̄₁ − x̄₂."],
     ["Independent samples", "means that which individuals are in one sample tells us nothing about which are in the other. Two random samples, or two groups formed by random assignment, are independent. Pairs of measurements on the same people are <i>not</i>."]],
   props: [{ k: "Key concept", name: "Standard error of x̄₁ − x̄₂", words: "Variances of independent quantities add, even when we subtract the quantities. Replace each σ with its sample s.", sym: `SE = √(${f("s₁²", "n₁")} + ${f("s₂²", "n₂")})`, ex: "s₁ = 6.1, n₁ = 15, s₂ = 8.4, n₂ = 18 ⇒ SE ≈ 2.530" },
     { k: "Formula", name: "Two-sample t statistic and interval", words: "Under H₀: μ₁ − μ₂ = 0, the statistic has (approximately) a t distribution. The interval is estimate ± t*·SE.", sym: `t = ${f("(x̄₁ − x̄₂) − 0", "SE")} &nbsp;&nbsp;&nbsp; (x̄₁ − x̄₂) ± t*·SE`, ex: "df from technology (Welch), or the conservative choice df = min(n₁, n₂) − 1" },
     { k: "Rule", name: "Conditions (check all three, for each group)", words: "<b>Random:</b> two independent random samples or a randomized experiment. <b>10%:</b> when sampling without replacement, n ≤ 10% of each population. <b>Normal/large:</b> each n ≥ 30, or the population is approximately normal, or a graph of the sample shows no strong skew or outliers." }],
   figs: [{ svg: twoGroups(), cap: "The two groups in Example 1. The curves overlap a lot, so a 4.7-point difference in sample means might or might not be more than chance. The t test measures this gap in standard errors." },
     { svg: tTail(1.86, "one-sided P-value: area to the right of t = 1.86 under t with df ≈ 30.5"), cap: "The P-value in Example 1 is the shaded right tail, about 0.036." }],
   why: "Each sample mean wobbles from sample to sample with variance σ²/n. The difference x̄₁ − x̄₂ inherits BOTH wobbles, so the variances add, which is why there is a plus sign under the square root even though the means are subtracted. Because we estimate both σ’s with s’s, the statistic follows a t distribution rather than the normal; the Welch formula for df finds the t distribution that fits best.",
   ex: [{ t: "A one-sided significance test", q: "Students were randomly assigned to study by self-quizzing (group 1) or by rereading (group 2). Quiz scores: x̄₁ = 74.2, s₁ = 6.1, n₁ = 15; x̄₂ = 69.5, s₂ = 8.4, n₂ = 18. Neither group’s dotplot shows strong skew or outliers. Is there convincing evidence at α = 0.05 that self-quizzing gives a higher mean score?",
       steps: [["H₀: μ₁ − μ₂ = 0, &nbsp; H<sub>a</sub>: μ₁ − μ₂ > 0", "State: μ is the true mean score for each method"],
         ["Random assignment ✓ · small samples, but no strong skew or outliers ✓", "Plan: two-sample t test for μ₁ − μ₂"],
         [`SE = √(6.1²/15 + 8.4²/18) = √(2.4807 + 3.92) ≈ 2.530`, "variances add"],
         [`t = (74.2 − 69.5)/2.530 ≈ 1.858`, "Do: how many SEs apart"],
         ["df ≈ 30.5 (technology), P-value = P(t > 1.858) ≈ 0.036", "conservative df = 14 gives P ≈ 0.042"],
         ["0.036 &lt; 0.05: reject H₀", "Conclude in context"]],
       ans: "Convincing evidence that self-quizzing produces a higher mean score than rereading.", check: "Same decision with the conservative df = 14 (P ≈ 0.042)." },
     { t: "A 95% confidence interval", q: "A random sample of 20 commuters who bike had mean commute 31.8 min (s = 4.2). An independent random sample of 25 commuters who drive had mean 28.1 min (s = 5.6). Construct and interpret a 95% confidence interval for μ<sub>bike</sub> − μ<sub>drive</sub>.",
       steps: [["Two independent random samples ✓; n’s are less than 10% of all commuters ✓; dotplots show no strong skew ✓", "conditions"],
         ["SE = √(4.2²/20 + 5.6²/25) = √(0.882 + 1.2544) ≈ 1.4616", ""],
         ["df ≈ 42.9, t* ≈ 2.017", "technology; conservative df = 19 gives t* = 2.093"],
         ["3.7 ± 2.017(1.4616) = 3.7 ± 2.95", "estimate ± margin of error"],
         ["(0.75, 6.65) minutes", ""]],
       ans: "We are 95% confident that bikers’ true mean commute is between about 0.75 and 6.65 minutes longer than drivers’.", check: "0 is not in the interval, so a two-sided test at α = 0.05 would also find a difference (P ≈ 0.015)." },
     { t: "Interval that contains 0", q: "A 90% interval for μ<sub>A</sub> − μ<sub>B</sub> is (−1.3, 4.1). Is there convincing evidence that the means differ?",
       steps: [["0 is inside the interval", "0 is a plausible value of the difference"], ["A two-sided test at α = 0.10 would fail to reject H₀", "interval and test agree"]],
       ans: "No: the data are consistent with no difference.", check: "“Fail to reject” does not prove the means are equal." }],
   warn: ["Do not use a two-sample t on paired data (before/after on the same people). Use paired t.", "Subtract in the same order in H₀, H<sub>a</sub>, the statistic and the interval.", "Don’t pool unless you have a good reason to believe the population SDs are equal; AP expects unpooled.", "Interpret the interval about the TRUE difference of means, in context, with units.", "A large P-value is not evidence that the means are equal."],
   prac: [["SE of x̄₁ − x̄₂ for s₁ = 2.1, n₁ = 10, s₂ = 2.6, n₂ = 12 (2 decimals)", "1.00~0.01", "approx"],
     ["t statistic for x̄₁ = 12.4 and x̄₂ = 10.9 with the SE above", "1.50~0.02", "approx"],
     ["Conservative df for n₁ = 10 and n₂ = 12", "9", "num"],
     ["t for x̄₁ = 88, s₁ = 9, n₁ = 16 vs x̄₂ = 82, s₂ = 12, n₂ = 16", "1.6~0.01", "approx"],
     ["Margin of error when t* = 2.131 and SE = 1.8", "3.836~0.01", "approx"],
     ["One-sided P-value for t = 1.86 with df = 30 (3 decimals)", "0.036~0.003", "approx"],
     ["A 95% interval for μ₁ − μ₂ is (−0.8, 5.2). Convincing evidence of a difference? (yes/no)", "no|no.", "text"],
     ["A 95% interval for μ₁ − μ₂ is (1.4, 6.0). Which mean is larger, μ₁ or μ₂?", "μ1|μ₁|mu1|u1", "text"]] },

 { n: "7.10", t: "Choosing a Procedure: Paired, Two-Sample or Pooled", goal: "Decide which t procedure fits a study design, and carry out a paired t test.",
   vocab: ["matched pairs", "differences d", "pooled SD s<sub>p</sub>", "study design"],
   recall: "<span>One sample: t = (x̄ − μ₀)/(s/√n)</span><span>df = n − 1</span>",
   intro: "The arithmetic of every t procedure is the same idea: estimate, minus the hypothesized value, divided by a standard error. What changes is the standard error, and that depends entirely on HOW the data were collected. The question to ask first is: are the two sets of numbers linked in pairs, or are they two separate groups?",
   defs: [["Paired data", "are two measurements linked to the same individual or to a matched pair. Analyze the differences d = (first) − (second) with a one-sample t procedure: the parameter is μ<sub>d</sub>."],
     ["Pooled two-sample t", "assumes σ₁ = σ₂ and combines the two sample variances into one estimate s<sub>p</sub>² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²]/(n₁ + n₂ − 2), with df = n₁ + n₂ − 2."]],
   props: [{ k: "Key concept", name: "Which t procedure?", words: "Choose by the design of the study, never by which answer you like better." },
     { k: "Formula", name: "Paired t statistic", words: "Find the difference for each pair, then work only with the list of differences.", sym: `t = ${f("x̄<sub>d</sub> − 0", "s<sub>d</sub>/√n")}, &nbsp; df = n − 1`, ex: "8 pairs, x̄<sub>d</sub> = 12.125, s<sub>d</sub> = 7.200 ⇒ t ≈ 4.76" }],
   figs: [{ svg: which, cap: "Choosing a t procedure. Pooling gives slightly more df, but if σ₁ ≠ σ₂ it can give wrong P-values; the unpooled (Welch) test is safe either way." },
     { svg: pairsFig(), cap: "Example 1’s data: each line joins one person’s two times. Almost every line goes down (green), which the paired test detects even though the two groups of dots overlap a lot." }],
   why: "People differ from each other far more than one person differs from themselves on two days. Pairing subtracts out the person-to-person variation, so s<sub>d</sub> is small and the test is much more powerful. Treating paired data as two independent groups throws that advantage away and uses the wrong standard error.",
   ex: [{ t: "A paired t test", q: "Eight people’s reaction times (ms) were measured before and after a week of a reaction-training game: before 412, 385, 440, 398, 427, 401, 455, 390; after 395, 380, 421, 399, 410, 388, 437, 381. Assume the 8 are a random sample of players. Is there evidence that training lowers mean reaction time? Use α = 0.05.",
       steps: [["d = before − after: 17, 5, 19, −1, 17, 13, 18, 9", "paired: same person twice"],
         ["H₀: μ<sub>d</sub> = 0, &nbsp; H<sub>a</sub>: μ<sub>d</sub> > 0", "μ<sub>d</sub> = true mean improvement"],
         ["Random ✓; dotplot of the 8 differences shows no outliers or strong skew ✓", "conditions on the differences"],
         ["x̄<sub>d</sub> = 12.125, s<sub>d</sub> ≈ 7.200", ""],
         ["t = 12.125/(7.200/√8) ≈ 4.76, df = 7", ""],
         ["P-value = P(t > 4.76) ≈ 0.001 &lt; 0.05: reject H₀", ""]],
       ans: "Convincing evidence that the training lowers mean reaction time for players like these.", check: "No control group: another explanation (practice with the test itself) cannot be ruled out." },
     { t: "Same numbers, wrong method", q: "What if the reaction times in Example 1 were (wrongly) analyzed as two independent samples?",
       steps: [["x̄<sub>before</sub> = 413.5, s ≈ 25.0; x̄<sub>after</sub> = 401.4, s ≈ 20.1", ""], ["SE = √(25.0²/8 + 20.1²/8) ≈ 11.3, t ≈ 1.07", ""], ["P-value ≈ 0.15", "not significant"]],
       ans: "The wrong method misses a real effect: the SE (11.3) is more than four times the paired SE (2.55).", check: "Design decides the method." },
     { t: "Pooled versus unpooled", q: "For the study-method data of Lesson 7.8 (x̄₁ = 74.2, s₁ = 6.1, n₁ = 15; x̄₂ = 69.5, s₂ = 8.4, n₂ = 18), compare the pooled and unpooled one-sided tests.",
       steps: [["s<sub>p</sub> = √[(14·6.1² + 17·8.4²)/31] ≈ 7.45", "pooled SD"], ["pooled: t ≈ 1.80, df = 31, P ≈ 0.040", ""], ["unpooled: t ≈ 1.86, df ≈ 30.5, P ≈ 0.036", ""]],
       ans: "Both reject H₀ at α = 0.05. With s₁ and s₂ this different, the unpooled test is the safer choice." }],
   warn: ["Before/after on the same subjects, twins, or left hand vs right hand: paired.", "Two separate groups (even of equal size): two-sample, not paired.", "For paired data the conditions are checked on the DIFFERENCES.", "df for paired t is (number of pairs) − 1, not 2n − 2."],
   prac: [["Twenty sets of twins: one twin uses app A, the other app B. Which procedure? (paired / two-sample)", "paired|paired t|matched pairs", "text"],
     ["40 volunteers are randomly split into two groups of 20 for two diets. Which procedure? (paired / two-sample)", "two-sample|two sample|2-sample|two-sample t", "text"],
     ["Differences 3, 5, −1, 4, 6, 2: mean x̄<sub>d</sub>", "3.167~0.005", "approx"],
     ["Standard deviation s<sub>d</sub> of those differences", "2.483~0.005", "approx"],
     ["Paired t statistic for those differences", "3.12~0.02", "approx"],
     ["Degrees of freedom for a paired t with 12 pairs", "11", "num"],
     ["df for a pooled t with n₁ = 14 and n₂ = 17", "29", "num"],
     ["Pooled SD for s₁ = 4, n₁ = 11 and s₂ = 6, n₂ = 11", "5.099~0.005", "approx"]] }
]});
})();
