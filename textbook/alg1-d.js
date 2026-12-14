/* Z-Algebra 1 textbook pages: Linear Functions, Systems, Quadratic Functions, EOC topics */
(function () {
const B = "algebra-1", F = ZTB.F, f = ZTB.fr, M = "−";

ZTB.unit(B, "lf", { num: 6, title: "Linear Functions & Graphs", lessons: [
 { n: "1", t: "Slope", goal: "Find the slope of a line from a graph, two points or a table.",
   vocab: ["slope", "rise", "run", "rate of change"],
   defs: [["The slope", "m of a line measures its steepness: the change in y divided by the change in x between any two points."]],
   props: [{ k: "Formula", name: "Slope formula", words: "Rise over run.", sym: `m = ${f("y₂ − y₁", "x₂ − x₁")}`, ex: "(1, 2) and (4, 11)<br>m = 9/3 = 3" }, { k: "Key concept", name: "Four kinds of slope", words: "Positive: rises to the right. Negative: falls. Zero: horizontal. Undefined: vertical.", sym: "y = 3 → m = 0<br>x = 3 → undefined", ex: "" }],
   figs: [{ svg: F.plane({ x: [-1, 7], y: [-1, 9], sx: 1, sy: 1, lab: 1, laby: 1, w: 320, h: 340, fns: [[x => (2 / 3) * (x - 1) + 2, "#1d4e89", "m = 2/3", 0, 5.2]], segs: [[1, 2, 4, 2, "#9b2226", "4 3"], [4, 2, 4, 4, "#2a6f4a", "4 3"]], pts: [[1, 2, "(1, 2)"], [4, 4, "(4, 4)"]] }), cap: "From (1, 2) to (4, 4): run 3 (red), rise 2 (green), so m = 2/3." }],
   why: "The slope is the same between ANY two points of a line; that is what makes it a straight line. In context it is a rate: dollars per hour, miles per gallon.",
   ex: [{ t: "Two points", q: "Find the slope through (−2, 5) and (3, −5).", steps: [["m = (−5 − 5)/(3 − (−2))", "subtract in the same order"], ["= −10/5 = −2", ""]], ans: "m = −2" }],
   warn: ["Keep the order consistent: (y₂ − y₁)/(x₂ − x₁), never (y₂ − y₁)/(x₁ − x₂)."],
   prac: [["Slope through (0, 1) and (2, 7)", "3"], ["Slope through (1, 4) and (5, 2)", "-1/2"], ["Slope through (−3, 2) and (3, 2)", "0"], ["Slope of y = 4x − 9", "4"], ["Slope through (2, −1) and (6, 7)", "2"], ["Slope of x = 5 (type undefined)", "undefined", "text"]] },
 { n: "2", t: "Slope-Intercept Form", goal: "Write and graph y = mx + b.",
   vocab: ["y-intercept", "slope-intercept form", "linear function"],
   props: [{ k: "Key concept", name: "y = mx + b", words: "m is the slope and b is the y-intercept, the point (0, b) where the line crosses the y-axis.", sym: "y = mx + b", ex: "y = −2x + 3: start at (0, 3), down 2, right 1" }],
   figs: [{ svg: F.plane({ x: [-4, 5], y: [-5, 6], sx: 1, sy: 1, lab: 1, laby: 1, w: 320, h: 360, fns: [[x => -2 * x + 3, "#1d4e89", "y = −2x + 3", 0, -1.2]], pts: [[0, 3, "b = 3"], [1, 1, "(1, 1)", "#2a6f4a"], [2, -1, "(2, −1)", "#2a6f4a"]] }), cap: "Graphing with b and m: plot the intercept, then repeat “down 2, right 1.”" }],
   ex: [{ t: "Write the equation", q: "Write the line with slope 3/4 and y-intercept −2.", steps: [["y = (3/4)x − 2", "substitute m and b"]], ans: "y = ¾x − 2" }, { t: "From standard form", q: "Find m and b for 2x + 3y = 12.", steps: [["3y = −2x + 12", ""], ["y = −(2/3)x + 4", ""]], ans: "m = −2/3, b = 4" }],
   prac: [["y-intercept of y = 5x − 7", "-7"], ["Slope of 4x + 2y = 8", "-2"], ["y-intercept of 4x + 2y = 8", "4"], ["Line with m = −1, b = 6 (y = …)", "y=-x+6", "expr"], ["Value of y = 2x + 1 at x = 4", "9"], ["x where y = 3x − 6 crosses the x-axis", "2"]] },
 { n: "3", t: "Point-Slope Form and Lines Through Two Points", goal: "Write the equation of a line from a point and a slope, or from two points.",
   props: [{ k: "Key concept", name: "Point-slope form", words: "A line through (x₁, y₁) with slope m.", sym: "y − y₁ = m(x − x₁)", ex: "through (2, 5), m = 3:<br>y − 5 = 3(x − 2)<br>y = 3x − 1" }],
   ex: [{ t: "Two points", q: "Write the line through (1, −2) and (3, 6).", steps: [["m = (6 + 2)/(3 − 1) = 4", "slope first"], ["y + 2 = 4(x − 1)", "point-slope with (1, −2)"], ["y = 4x − 6", "solve for y"]], ans: "y = 4x − 6", check: "x = 3: 12 − 6 = 6 ✓" }],
   prac: [["Line through (0, 2) with m = 5 (y = …)", "5x+2", "expr"], ["Line through (2, 1), m = 3 (y = …)", "3x-5", "expr"], ["Line through (1, 1) and (3, 5) (y = …)", "2x-1", "expr"], ["Line through (−1, 4) and (1, 0) (y = …)", "-2x+2", "expr"], ["b for the line through (4, 3) with m = ½", "1"], ["Slope through (−2, −3) and (2, 5)", "2"]] },
 { n: "4", t: "Standard Form and Intercepts", goal: "Use Ax + By = C and graph with intercepts.",
   defs: [["Standard form", "of a line is Ax + By = C with integers A, B, C."], ["The x-intercept", "is where y = 0; the y-intercept is where x = 0."]],
   props: [{ k: "Key concept", name: "Cover-up method", words: "Set x = 0 to find the y-intercept and y = 0 to find the x-intercept. Plot both and connect.", sym: "Ax + By = C → (C/A, 0), (0, C/B)", ex: "3x + 2y = 12 → (4, 0), (0, 6)" }],
   figs: [{ svg: F.plane({ x: [-2, 7], y: [-2, 8], sx: 1, sy: 1, lab: 1, laby: 1, w: 320, h: 340, fns: [[x => (12 - 3 * x) / 2, "#1d4e89", "3x + 2y = 12", 0, 4.3]], pts: [[4, 0, "(4, 0)"], [0, 6, "(0, 6)"]] }), cap: "Two intercepts are enough to draw the line." }],
   prac: [["x-intercept of 2x + 5y = 10", "5"], ["y-intercept of 2x + 5y = 10", "2"], ["x-intercept of 4x − 3y = 24", "6"], ["y-intercept of 4x − 3y = 24", "-8"], ["Slope of 2x + 5y = 10", "-2/5"], ["x-intercept of y = 2x − 8", "4"]] },
 { n: "5", t: "Parallel and Perpendicular Lines", goal: "Use slopes to write parallel and perpendicular lines.",
   props: [{ k: "Theorem", name: "Parallel lines", words: "Two non-vertical lines are parallel exactly when their slopes are equal.", sym: "m₁ = m₂", ex: "y = 2x + 1 ∥ y = 2x − 5" }, { k: "Theorem", name: "Perpendicular lines", words: "Slopes are opposite reciprocals: their product is −1.", sym: "m₁ · m₂ = −1", ex: "m = 3/4 ⟂ m = −4/3" }],
   figs: [{ svg: F.plane({ x: [-5, 5], y: [-5, 5], sx: 1, sy: 1, lab: 1, laby: 1, w: 320, h: 320, fns: [[x => .5 * x + 1, "#1d4e89", "m = ½", 0, 2.5], [x => .5 * x - 2, "#1d4e89", "", "5 4"], [x => -2 * x + 1, "#9b2226", "m = −2", 0, -1.6]] }), cap: "Blue lines are parallel (same slope ½); the red line with slope −2 is perpendicular to both." }],
   ex: [{ t: "Perpendicular through a point", q: "Write the line perpendicular to y = 3x − 4 through (6, 1).", steps: [["m = −1/3", "opposite reciprocal of 3"], ["y − 1 = −(1/3)(x − 6)", ""], ["y = −(1/3)x + 3", ""]], ans: "y = −⅓x + 3" }],
   prac: [["Slope parallel to y = −5x + 2", "-5"], ["Slope perpendicular to y = −5x + 2", "1/5"], ["Slope perpendicular to y = (2/3)x", "-3/2"], ["Parallel to y = 2x through (1, 7): b = ?", "5"], ["Perpendicular to y = x through (2, 2): b = ?", "4"], ["Are y = 4x + 1 and y = −¼x perpendicular? (yes/no)", "yes", "text"]] },
 { n: "6", t: "Linear Inequalities in Two Variables", goal: "Graph y > mx + b and decide which half-plane to shade.",
   props: [{ k: "Key concept", name: "Boundary and shading", words: "Draw the boundary line (dashed for < or >, solid for ≤ or ≥). Shade above for y > or y ≥, below for y < or y ≤. Test a point like (0, 0) to check.", sym: "y ≥ mx + b: solid, shade above", ex: "y < 2x − 1: dashed, below" }],
   figs: [{ svg: F.plane({ x: [-5, 5], y: [-5, 5], sx: 1, sy: 1, lab: 1, laby: 1, w: 320, h: 320, shade: [x => -0.5 * x + 1, true], fns: [[x => -0.5 * x + 1, "#1d4e89", "y > −½x + 1", "6 4", -3.8]], pts: [[0, 0, "(0, 0) fails", "#9b2226"]] }), cap: "y > −½x + 1: dashed boundary, shaded above. (0, 0) gives 0 > 1, false, so it is not shaded." }],
   prac: [["Is (2, 5) a solution of y > x + 2? (yes/no)", "yes", "text"], ["Is (0, 0) a solution of y ≥ 3x − 1? (yes/no)", "yes", "text"], ["Dashed or solid for y < 4x?", "dashed", "text"], ["Shade above or below for y ≤ −x + 3?", "below", "text"], ["Is (1, 1) a solution of 2x + y < 3? (yes/no)", "no", "text"]] }
]});

ZTB.unit(B, "sys", { num: 7, title: "Systems of Equations", lessons: [
 { n: "1", t: "Solving Systems by Graphing", goal: "Find where two lines meet.",
   vocab: ["system of equations", "solution of a system"],
   defs: [["A system of linear equations", "is two or more equations with the same variables."], ["A solution of a system", "is an ordered pair that makes every equation true; on a graph it is the intersection point."]],
   figs: [{ svg: F.plane({ x: [-2, 6], y: [-2, 7], sx: 1, sy: 1, lab: 1, laby: 1, w: 320, h: 340, fns: [[x => x + 1, "#1d4e89", "y = x + 1", 0, 4.2], [x => -2 * x + 7, "#b45309", "y = −2x + 7", 0, .4]], pts: [[2, 3, "(2, 3)"]] }), cap: "The lines cross at (2, 3), the only pair that works in both equations." }],
   ex: [{ t: "Check a solution", q: "Is (2, 3) a solution of y = x + 1 and 2x + y = 7?", steps: [["3 = 2 + 1 ✓", "first equation"], ["2(2) + 3 = 7 ✓", "second equation"]], ans: "Yes" }],
   prac: [["Is (1, 2) a solution of y = 2x and x + y = 3? (yes/no)", "yes", "text"], ["Is (0, 4) a solution of y = x + 4 and y = 2x? (yes/no)", "no", "text"], ["x-coordinate where y = x and y = −x + 6 meet", "3"], ["y-coordinate where y = 2x − 1 and y = 5 meet", "5"]] },
 { n: "2", t: "Substitution", goal: "Solve a system by replacing one variable with an expression.",
   props: [{ k: "Key concept", name: "Substitution method", words: "1. Solve one equation for a variable. 2. Substitute into the other. 3. Solve. 4. Back-substitute for the other variable.", sym: "y = 2x − 3 into 3x + y = 12", ex: "3x + 2x − 3 = 12 → x = 3, y = 3" }],
   ex: [{ t: "Substitution", q: "Solve x + y = 10 and y = 3x − 2.", steps: [["x + (3x − 2) = 10", "substitute"], ["4x = 12 → x = 3", ""], ["y = 3(3) − 2 = 7", "back-substitute"]], ans: "(3, 7)" }],
   prac: [["y = x + 2, x + y = 8: x = ?", "3"], ["y = 2x, 3x + y = 15: y = ?", "6"], ["x = y − 1, 2x + y = 7: y = ?", "3"], ["y = −x + 5, y = 2x − 1: x = ?", "2"]] },
 { n: "3", t: "Elimination", goal: "Add or subtract equations to eliminate a variable.",
   props: [{ k: "Key concept", name: "Elimination method", words: "Multiply one or both equations so a variable has opposite coefficients, then add the equations.", sym: "2x + 3y = 7<br>−2x + y = 1", ex: "add: 4y = 8, y = 2, x = ½" }],
   ex: [{ t: "Multiply first", q: "Solve 3x + 2y = 16 and x − y = 2.", steps: [["2x − 2y = 4", "multiply the second by 2"], ["5x = 20 → x = 4", "add to the first"], ["4 − y = 2 → y = 2", ""]], ans: "(4, 2)" }],
   prac: [["x + y = 9, x − y = 3: x = ?", "6"], ["2x + y = 11, x − y = 1: y = ?", "3"], ["3x + 2y = 12, 3x − 2y = 0: x = ?", "2"], ["x + 2y = 7, 2x + 2y = 10: x = ?", "3"]] },
 { n: "4", t: "How Many Solutions?", goal: "Recognize systems with one, none or infinitely many solutions.",
   props: [{ k: "Key concept", name: "Compare slopes and intercepts", words: "Different slopes: one solution. Same slope, different intercepts: parallel, no solution. Same line: infinitely many.", sym: "0 = 5 → none<br>0 = 0 → infinitely many", ex: "y = 2x + 1, y = 2x − 3 → none" }],
   prac: [["y = 3x + 1 and y = 3x − 4 (one/none/infinite)", "none|no solution", "text"], ["y = x + 2 and 2y = 2x + 4", "infinite|infinitely many", "text"], ["y = 2x and y = −2x", "one", "text"], ["x + y = 3 and 2x + 2y = 7", "none|no solution", "text"]] },
 { n: "5", t: "Systems in Word Problems", goal: "Model two unknowns with two equations.",
   ex: [{ t: "Tickets", q: "Adult tickets cost $8 and child tickets $5. 30 tickets earned $195. How many of each?", steps: [["a + c = 30, 8a + 5c = 195", "number and money equations"], ["8a + 5(30 − a) = 195 → 3a = 45", "substitute c = 30 − a"], ["a = 15, c = 15", ""]], ans: "15 adult, 15 child" }],
   prac: [["Two numbers add to 20 and differ by 6. Larger?", "13"], ["Pens $2, notebooks $3; 10 items cost $24. Notebooks?", "4"], ["A plan: $20 + $5/hour vs $10/hour. Hours when equal?", "4"], ["Coins: 12 dimes and quarters worth $2.10. Quarters?", "6"]] }
]});

ZTB.unit(B, "qf", { num: 13, title: "Quadratic Functions & Graphs", lessons: [
 { n: "1", t: "Three Forms of a Quadratic", goal: "Read features from standard, vertex and factored form.",
   props: [{ k: "Key concept", name: "Three forms", words: "Standard y = ax² + bx + c shows the y-intercept c. Vertex y = a(x − h)² + k shows the vertex (h, k). Factored y = a(x − r)(x − s) shows the zeros r and s.", sym: "y = (x − 1)(x − 5)<br>= (x − 3)² − 4<br>= x² − 6x + 5", ex: "zeros 1, 5; vertex (3, −4); y-int 5" }],
   figs: [{ svg: F.plane({ x: [-1, 7], y: [-5, 7], sx: 1, sy: 1, lab: 1, laby: 1, w: 320, h: 360, vlines: [[3, "#999", "5 4"]], fns: [[x => (x - 1) * (x - 5), "#1d4e89", "", 0]], pts: [[1, 0, "1"], [5, 0, "5"], [3, -4, "vertex (3, −4)"], [0, 5, "y-int 5", "#2a6f4a"]] }), cap: "The same parabola, with the feature each form gives you directly." }],
   prac: [["Vertex x of y = 2(x − 4)² + 1", "4"], ["Vertex y of y = 2(x − 4)² + 1", "1"], ["Zeros of y = (x + 2)(x − 6) (both)", "-2,6", "set"], ["Axis of symmetry of y = (x + 2)(x − 6): x =", "2"], ["y-intercept of y = 3x² − x + 8", "8"], ["Minimum value of y = (x − 3)² − 4", "-4"]] },
 { n: "2", t: "Vertex Form by Completing the Square", goal: "Rewrite ax² + bx + c as a(x − h)² + k.",
   ex: [{ t: "Convert", q: "Write y = x² + 8x + 10 in vertex form.", steps: [["y = (x² + 8x + 16) − 16 + 10", "add and subtract (8/2)²"], ["y = (x + 4)² − 6", ""]], ans: "vertex (−4, −6)" }],
   prac: [["y = x² − 2x + 5: vertex y", "4"], ["y = x² + 6x: vertex x", "-3"], ["y = x² + 6x: vertex y", "-9"], ["y = x² − 10x + 30: vertex y", "5"]] },
 { n: "3", t: "Maximum and Minimum Problems", goal: "Use the vertex to answer “largest” and “smallest” questions.",
   props: [{ k: "Key concept", name: "The vertex is the extreme value", words: "If a < 0 the vertex is the maximum; if a > 0 it is the minimum. Its x-coordinate is −b/(2a).", sym: "t = −b/(2a)", ex: "h = −16t² + 48t<br>t = 1.5 s, h = 36 ft" }],
   ex: [{ t: "Fencing", q: "40 m of fence encloses a rectangle. What is the largest area?", steps: [["A = x(20 − x) = −x² + 20x", "width x, length 20 − x"], ["x = −20/(2·−1) = 10", "vertex"], ["A = 10 · 10 = 100", ""]], ans: "100 m² (a 10 × 10 square)" }],
   prac: [["Max of y = −x² + 6x", "9"], ["h = −16t² + 64t: time of max height", "2"], ["h = −16t² + 64t: max height", "64"], ["Min of y = 2x² − 8x + 3", "-5"]] },
 { n: "4", t: "Transformations of y = x²", goal: "Describe how a, h and k move and stretch the parabola.",
   props: [{ k: "Key concept", name: "y = a(x − h)² + k", words: "h shifts right (left if negative), k shifts up, |a| > 1 stretches (narrower), |a| < 1 compresses (wider), a < 0 reflects (opens down).", sym: "y = −2(x − 1)² + 3", ex: "right 1, up 3, narrow, opens down" }],
   figs: [{ svg: F.plane({ x: [-4, 5], y: [-3, 7], sx: 1, sy: 1, lab: 1, laby: 1, w: 320, h: 340, fns: [[x => x * x, "#999", "y = x²", "5 4", 2.4], [x => (x - 2) ** 2 + 1, "#1d4e89", "(x − 2)² + 1", 0, 3.4], [x => .5 * x * x, "#2a6f4a", "½x²", 0, -3.4]] }), cap: "Shifting y = x² right 2 and up 1, and compressing it with a = ½." }],
   prac: [["y = (x + 3)² is shifted left or right?", "left", "text"], ["y = x² − 5 is shifted up or down?", "down", "text"], ["Does y = −3x² open up or down?", "down", "text"], ["Vertex of y = (x − 2)² + 7: y-value", "7"]] }
]});

ZTB.unit(B, "eoc", { num: 14, title: "EOC Topics", lessons: [
 { n: "1", t: "Functions and Function Notation", goal: "Recognize functions and evaluate f(x).",
   vocab: ["function", "domain", "range", "f(x)"],
   defs: [["A function", "assigns exactly one output to each input. f(x) is the output for input x."], ["The domain", "is the set of inputs; the range is the set of outputs."]],
   props: [{ k: "Key concept", name: "Vertical line test", words: "A graph is a function exactly when no vertical line hits it more than once.", sym: "f(x) = 2x + 1 → f(3) = 7", ex: "a circle fails the test" }],
   prac: [["f(x) = 3x − 4. f(2)", "2"], ["g(x) = x² + 1. g(−3)", "10"], ["f(x) = 5 − x. x when f(x) = 1", "4"], ["Is {(1,2), (1,3)} a function? (yes/no)", "no", "text"]] },
 { n: "2", t: "Exponential Growth and Decay", goal: "Model growth and decay with y = a·bˣ and compound interest.",
   props: [{ k: "Formula", name: "Exponential model", words: "a = starting value, b = growth factor. b > 1 grows, 0 < b < 1 decays. A rate r gives b = 1 + r (growth) or 1 − r (decay).", sym: "y = a(1 ± r)ᵗ<br>A = P(1 + r/n)ⁿᵗ", ex: "$1000 at 5% yearly:<br>1000(1.05)³ ≈ $1157.63" }],
   figs: [{ svg: F.plane({ x: [-1, 6], y: [-1, 33], sx: 1, sy: 2, lab: 1, laby: 4, w: 320, h: 300, fns: [[x => Math.pow(2, x), "#1d4e89", "y = 2ˣ", 0, 4.2], [x => 2 * x + 1, "#b45309", "y = 2x + 1", 0, 5.3]] }), cap: "Linear growth adds the same amount each step; exponential growth multiplies. Exponential always wins eventually." }],
   prac: [["Growth factor for 8% growth", "1.08"], ["Decay factor for 15% decay", "0.85"], ["y = 50(2)ᵗ at t = 3", "400"], ["$200 at 10% for 2 years (yearly)", "242"]] },
 { n: "3", t: "Arithmetic and Geometric Sequences", goal: "Find terms with explicit formulas.",
   props: [{ k: "Formula", name: "Arithmetic", words: "Add the common difference d each time.", sym: "aₙ = a₁ + (n − 1)d", ex: "3, 7, 11, … a₁₀ = 39" }, { k: "Formula", name: "Geometric", words: "Multiply by the common ratio r each time.", sym: "aₙ = a₁ · rⁿ⁻¹", ex: "2, 6, 18, … a₅ = 162" }],
   prac: [["Common difference of 5, 12, 19, …", "7"], ["10th term of 5, 12, 19, …", "68"], ["Common ratio of 3, 12, 48, …", "4"], ["5th term of 3, 12, 48, …", "768"]] },
 { n: "4", t: "Statistics: Center and Spread", goal: "Compute mean, median, range and interquartile range.",
   defs: [["The mean", "is the sum divided by the count; the median is the middle value in order."], ["The IQR", "(interquartile range) is Q3 − Q1, the spread of the middle half."]],
   figs: [{ svg: F.numline({ min: 0, max: 20, step: 2, pts: [[2, "min"], [6, "Q1"], [9, "median"], [14, "Q3"], [19, "max"]] }), cap: "The five-number summary that a box plot is drawn from: IQR = 14 − 6 = 8." }],
   prac: [["Mean of 4, 8, 9, 11", "8"], ["Median of 3, 9, 2, 7, 5", "5"], ["Range of 12, 4, 19, 7", "15"], ["IQR if Q1 = 6 and Q3 = 14", "8"]] }
]});
})();
