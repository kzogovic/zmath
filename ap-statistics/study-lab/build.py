#!/usr/bin/env python3
"""Builds study-lab/unit-N/index.html from unit-N/content.html + META below."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
META = {
 "1": ("I", "Exploring one-variable data: learn it, see it, test yourself", "Variables and graphs, describing distributions (shape, outliers, center, spread), mean, median, SD and IQR, boxplots and outliers, comparing distributions, transforming data, z-scores, percentiles and normal calculations, forward and backward."),
 "2": ("II", "Exploring two-variable data: learn it, see it, test yourself", "Two-way tables and association, scatterplots, correlation, the least-squares regression line, interpreting slope and intercept, residuals and residual plots, r², s, outliers and influential points, and extrapolation."),
 "3": ("III", "Collecting data: learn it, see it, test yourself", "Populations and samples, sampling methods, bias, observational studies vs. experiments, experimental design (random assignment, control, replication, blocking, matched pairs, blinding), confounding and the scope of inference."),
 "5": ("V", "Sampling distributions: learn it, see it, test yourself", "Parameters and statistics, sampling variability, bias and variability, sampling distributions of p̂ and x̄, the Central Limit Theorem, differences of proportions and means, and the conditions that make the formulas work."),
 "6": ("VI", "Inference for proportions: learn it, see it, test yourself", "Confidence intervals for one and two proportions, margin of error and sample size, significance tests (hypotheses, conditions, z, p-value, conclusion), Type I and Type II errors and power."),
 "7": ("VII", "Inference for means: learn it, see it, test yourself", "t distributions and degrees of freedom, one-sample t intervals and tests, paired data, two-sample t procedures, conditions, and how to choose the right procedure."),
 "8": ("VIII", "Chi-square: learn it, see it, test yourself", "Chi-square goodness of fit, homogeneity and independence: hypotheses, expected counts, conditions, the χ² statistic, degrees of freedom, p-values, conclusions and follow-up analysis."),
 "9": ("IX", "Inference for slopes: learn it, see it, test yourself", "The regression model, conditions (LINER), reading computer output, the standard error of the slope, t intervals and t tests for the slope, and interpretation in context."),
}
def build(n):
    roman, h1, intro = META[n]
    d = os.path.join(HERE, "unit-"+n)
    content = open(os.path.join(d, "content.html"), encoding="utf-8").read()
    page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Unit {n} study lab · Z-AP Statistics</title>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,800;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../core.css?v=3">
</head><body>
<header class="hero" id="top"><div class="wrap"><a class="back" href="../../#unit-{n}">← Unit {n} in Z-AP Statistics</a> · <a class="back" href="../../study/">Study guides</a> · <a class="back" href="../../probability-lab/">Unit 4 lab</a>
<p class="kick">Chapter {roman} · Unit {n}</p><h1>{h1[0].upper()+h1[1:]}</h1>
<p>{intro} Every rule has a formula, a picture and a worked example, and the practice problems change every time you click.</p></div></header>
<nav class="nav"><div class="wrap" id="navw"></div></nav>
<main class="wrap"><nav class="toc" id="toc" aria-label="Contents"></nav>
{content}
<section class="box" id="practice" data-g="Review, practice &amp; test" data-s="Practice generator"><h2>Practice generator: new numbers every click</h2>
<p class="lead">Pick a topic and press <b>New problem</b>. Type answers as decimals, fractions or percents; keep at least 3 decimal places for probabilities. <b>Check</b> grades each part; <b>Show solution</b> gives the steps.</p><div class="gen-area"></div></section>
<section class="box" id="test" data-g="Review, practice &amp; test" data-s="Self-test"><h2>Self-test: mixed problems</h2>
<p class="lead">A fresh test each time. Work on paper, type your answers, then press <b>Grade my test</b>. Solutions appear after grading.</p><div class="gen-area"></div></section>
</main>
<div class="float"><a href="../../#unit-{n}">← Unit {n}</a><a href="#practice">Practice</a><button type="button" data-top>↑ Top</button></div>
<footer>Created and maintained by Zogovic · AP Statistics Unit {n}. Practice problems are generated in your browser with invented data and change every time.</footer>
<script src="../core.js?v=3"></script><script src="../math.js?v=2"></script><script src="unit.js?v=4"></script>
</body></html>
'''
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(page)
    print("built unit", n)
for n in (sys.argv[1:] or [k for k in META if os.path.exists(os.path.join(HERE, "unit-"+k, "content.html"))]):
    build(n)
