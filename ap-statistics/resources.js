const BN = s => "https://www.barnesandnoble.com/s/" + encodeURIComponent(s);
const RESOURCES = {
  books: {
    callout: `<b>Heads up:</b> AP Statistics was revised for 2026–27 (first new exam May 2027): nine units became five, and the old Question 6 investigative task is gone. When you buy a prep book, get the <b>2027 edition or newer</b>. Free textbooks below still cover all the content.`,
    groups: [
      {title:"Main textbooks", items:[
        {t:"The Practice of Statistics for the AP® Course", by:"Starnes & Tabor · 7th ed. · BFW", u:"https://www.bfwpub.com/high-school/us/product/The-Practice-of-Statistics-for-the-AP-Course/p/1319409342", p:"paid", d:"The best-selling AP Stats text (\"TPS\"). Written by AP Readers in exam language; publisher has resources for the revised 2026–27 CED."},
        {t:"Stats: Modeling the World, AP® Edition", by:"Bock, Bullard, Velleman & De Veaux · 6th ed. · Savvas", u:"https://www.savvas.com/solutions/ap-honors-electives/ap-programs/math/stats/stats-modeling-the-world-ap-edition", p:"paid", d:"Very readable, uses the Think–Show–Tell method that matches how FRQs are graded."},
        {t:"Statistics and Probability with Applications", by:"Starnes, Tabor & Wilcox · 5th ed.", u:"https://store.macmillanlearning.com/us/product/Statistics-and-Probability-with-Applications-High-School/p/1319535798", p:"paid", d:"Gentler on-level version of TPS; good for students who need a slower first pass."}
      ]},
      {title:"Free & open textbooks", items:[
        {t:"Advanced High School Statistics (OpenIntro)", by:"Dorazio, Diez, Barr & Çetinkaya-Rundel · 4th ed. 2026", u:"https://www.openintro.org/book/ahss/", p:"free", d:"Free PDF written for AP Stats, with videos, an inference guide and a CED alignment chart."},
        {t:"AHSS: interactive online version", by:"Runestone Academy", u:"https://runestone.academy/ns/books/published/ahss3rd/preface.html", p:"free", d:"The same OpenIntro book as a web page with inline exercises; works well on phones."},
        {t:"Online Statistics Education (Rice University)", by:"David Lane et al. · public domain", u:"https://onlinestatbook.com/2/", p:"free", d:"Free online book with short videos, 30+ simulations and real case studies. The CI and sampling-distribution demos are excellent."},
        {t:"Introductory Statistics 2e (OpenStax)", by:"OpenStax · Rice University", u:"https://openstax.org/details/books/introductory-statistics-2e", p:"free", d:"Free college intro-stats text. Good for extra worked examples and practice problems."}
      ]},
      {title:"Exam-prep books", items:[
        {t:"Barron's AP Statistics Premium", by:"Martin Sternstein", u:BN("Barron's AP Statistics Premium"), p:"paid", d:"Deepest content review and the largest question bank; 9 practice tests. Dense, so use it as a reference."},
        {t:"Princeton Review AP Statistics Premium Prep", by:"The Princeton Review", u:BN("Princeton Review AP Statistics Premium Prep"), p:"paid", d:"The most readable prep book, with clear templates for writing FRQ answers."},
        {t:"5 Steps to a 5: AP Statistics", by:"McGraw Hill", u:BN("5 Steps to a 5 AP Statistics"), p:"paid", d:"Built around study calendars; great for structured review in the final months."},
        {t:"Strive for a 5: Preparing for the AP® Statistics Exam", by:"Starnes & Tabor · BFW", u:"https://store.macmillanlearning.com/Us/product/Strive-for-a-5-Preparing-for-the-AP-Statistics-Exam/p/1319209904", p:"paid", d:"Workbook companion to The Practice of Statistics."}
      ]},
      {title:"Reading for fun (and for real life)", items:[
        {t:"Naked Statistics", by:"Charles Wheelan", u:BN("Naked Statistics Wheelan"), p:"paid", d:"Funny, plain-English tour of the big ideas: the CLT, regression, inference, and polling."},
        {t:"The Art of Statistics", by:"David Spiegelhalter", u:BN("The Art of Statistics Spiegelhalter"), p:"paid", d:"How statisticians actually learn from data, told through real cases."},
        {t:"How to Lie with Statistics", by:"Darrell Huff", u:BN("How to Lie with Statistics Huff"), p:"paid", d:"Short classic on misleading graphs, biased samples, and sneaky averages. Pairs with Units 1 and 3."},
        {t:"The Data Detective", by:"Tim Harford", u:BN("The Data Detective Harford"), p:"paid", d:"Ten rules for making sense of statistics in the news."},
        {t:"The Signal and the Noise", by:"Nate Silver", u:BN("The Signal and the Noise Silver"), p:"paid", d:"Why most predictions fail, from weather to elections to baseball."},
        {t:"The Lady Tasting Tea", by:"David Salsburg", u:BN("The Lady Tasting Tea Salsburg"), p:"paid", d:"History of the people who invented the methods you use in Units 6–9."},
        {t:"Spurious Correlations", by:"Tyler Vigen", u:BN("Spurious Correlations Tyler Vigen"), p:"paid", d:"Hilarious graphs of things that correlate but obviously aren't related. Perfect for correlation vs causation."},
        {t:"How Not to Be Wrong", by:"Jordan Ellenberg", u:BN("How Not to Be Wrong Ellenberg"), p:"paid", d:"Math and statistical thinking in everyday life: regression to the mean, the lottery, and more."},
        {t:"The Cartoon Guide to Statistics", by:"Larry Gonick & Woollcott Smith", u:BN("Cartoon Guide to Statistics"), p:"paid", d:"The whole course in comic form. Surprisingly good for a quick visual review."}
      ]}
    ]
  },
  calc: {
    callout: `<b>Exam rule:</b> the digital AP Stats exam has Desmos built into Bluebook, and you may also bring an approved handheld graphing calculator. On free-response questions, never write calculator syntax alone (e.g. <i>normalcdf(…)</i>): name the distribution, label the parameters, and state the answer in context.`,
    groups: [
      {title:"Desmos (built into the exam)", items:[
        {t:"Math Medic Ultimate Desmos Guide for AP Stats", by:"Math Medic · PDF + video", u:"https://mathmedic.com/?p=9614", p:"free", d:"Only the Desmos functions you need for the exam, each with how to show work for full credit."},
        {t:"Desmos Help: Statistics", by:"Desmos official", u:"https://help.desmos.com/hc/en-us/articles/4405633253389-Statistics", p:"free", d:"Official guide to stats in Desmos: lists, boxplots, regression, distributions, inference tests and simulations."},
        {t:"Desmos is coming to the AP Stats exam", by:"Bob Lochel on Math Medic", u:"https://mathmedic.com/blog/desmos-is-coming-to-the-2026-ap-statistics-exam/", p:"free", d:"Four ways to use Desmos day to day, unit by unit."},
        {t:"Calculator policy for digital AP exams", by:"AP Central", u:"https://apcentral.collegeboard.org/help-center/what-calculator-policy-digital-ap-exams", p:"free", d:"The official rule on Desmos in Bluebook and handheld calculators."}
      ]},
      {title:"TI-84 / TI-Nspire", items:[
        {t:"Calculator Functions for the AP Stats Exam", by:"Math Medic · Word/PDF + video", u:"https://mathmedic.com/blog/calculator-functions-for-the-ap-stats-exam/", p:"free", d:"One-page list of every TI-84 command in the course and what to write for each. Includes a NumWorks version."},
        {t:"Top 6 TI-84 Functions for AP Statistics", by:"Texas Instruments", u:"https://education.ti.com/en/bulletinboard/2024/top-6-calculator-functions-ap-statistics", p:"free", d:"Regression, normal and binomial probabilities, random variables, checking conditions, inference: keystroke by keystroke."},
        {t:"6 Must-Know Functions on the TI-Nspire CX", by:"Texas Instruments", u:"https://www.education.ti.com/en/bulletinboard/categories/math", p:"free", d:"The same list for TI-Nspire users (scroll to the 2021 AP Statistics post)."},
        {t:"TI-84 Plus CE eGuide", by:"Texas Instruments · official manual", u:"https://education.ti.com/html/eguides/graphing/84plusce/en/content/home_84plusce_v6.0.HTML", p:"free", d:"Searchable official manual. See \"Working with Statistics\" for lists, plots and tests."},
        {t:"TI-84 Activity Central: Statistics", by:"Texas Instruments", u:"https://education.ti.com/en/84activitycentral/us/statistics", p:"free", d:"Free classroom activities with student worksheets in seven statistics topics."}
      ]},
      {title:"Other calculators & phone apps", items:[
        {t:"NumWorks Online Simulator", by:"NumWorks · web, iOS, Android", u:"https://www.numworks.com/simulator/", p:"free", d:"Free full version of the NumWorks graphing calculator in your browser; approved for the AP exam as a handheld."},
        {t:"GeoGebra Probability Calculator", by:"GeoGebra · web page (also in the free Calculator Suite app)", u:"https://www.geogebra.org/m/N1WBkTzz", p:"free", d:"Draws any distribution and shades the area as you set the bounds, plus a Statistics tab for z/t tests and intervals."},
        {t:"Probability Distributions app", by:"Matt Bognar · iOS", u:"https://apps.apple.com/us/app/id889106396", p:"free", d:"Shaded-area graphs and probabilities for normal, t, χ², binomial, geometric and more. Great for checking homework."},
        {t:"Probability Distributions app", by:"Matt Bognar · Android", u:"https://play.google.com/store/apps/details?id=com.mbognar.probdist", p:"free", d:"The Android version: 500k+ installs, highly rated."},
        {t:"Desmos Graphing Calculator app", by:"iOS · Android", u:"https://www.desmos.com/calculator", p:"free", d:"Same calculator as on the exam. Practice on your phone, test on Bluebook."}
      ]}
    ]
  },
  apps: {
    callout: `<b>On the exam:</b> the Desmos graphing calculator is built into the Bluebook testing app, so practice with Desmos all year even if you own a TI-84.`,
    groups: [
      {title:"Official College Board", items:[
        {t:"AP Classroom", by:"College Board", u:"https://myap.collegeboard.org", p:"free", d:"AP Daily videos for every topic, plus the progress checks your teacher assigns. Sign in with your College Board account."},
        {t:"AP Statistics: student page", by:"AP Students", u:"https://apstudents.collegeboard.org/courses/ap-statistics", p:"free", d:"Course overview, exam format, formula sheet, and exam-day info."},
        {t:"AP Statistics: course page & revised CED", by:"AP Central", u:"https://apcentral.collegeboard.org/courses/ap-statistics", p:"free", d:"The official Course and Exam Description for the revised 2026–27 course."},
        {t:"Past exam questions", by:"AP Central", u:"https://apcentral.collegeboard.org/courses/ap-statistics/exam/past-exam-questions", p:"free", d:"Released FRQs with scoring guidelines and sample responses. Appendix C sorts them by unit."},
        {t:"Bluebook", by:"College Board · Windows, Mac, iPad, Chromebook", u:"https://bluebook.collegeboard.org", p:"free", d:"The app the exam is given in. Install it early and take the practice test so nothing is new on test day."},
        {t:"Desmos Graphing Calculator", by:"Web · iOS · Android", u:"https://www.desmos.com/calculator", p:"free", d:"The calculator built into the exam. It does stats summaries, regression, normal/t/χ²/binomial distributions, and tests."}
      ]},
      {title:"Free lessons & videos", items:[
        {t:"Khan Academy: AP Statistics", by:"Web · iOS · Android", u:"https://www.khanacademy.org/math/ap-statistics", p:"free", d:"Short videos and auto-graded practice for every topic, with unit tests and mastery tracking."},
        {t:"Math Medic (Stats Medic): AP Statistics", by:"Luke Wilcox & team", u:"https://mathmedic.com/blog/category/ap-statistics/", p:"free", d:"Ultimate Inference and Interpretations guides, flash cards, review circuits, and exam predictions. Aligned to the new CED."},
        {t:"What's changing in AP Stats for 2026–27", by:"Math Medic", u:"https://mathmedic.com/blog/whats-changing-in-ap-statistics-for-the-26-27-school-year/", p:"free", d:"Short breakdown of the new 5-unit course and exam format."},
        {t:"Skew The Script", by:"Nonprofit · free AP Stats curriculum", u:"https://skewthescript.org", p:"free", d:"Lessons on real questions (Is college worth it? Are EVs greener?), with slides, videos and data."},
        {t:"Flipped Math: AP Statistics", by:"flippedmath.com", u:"https://www.flippedmath.com", p:"free", d:"Lesson-by-lesson videos with guided notes and practice."},
      ]},
      {title:"YouTube & podcasts", items:[
        {t:"Crash Course Statistics", by:"YouTube · 44 episodes", u:"https://www.youtube.com/playlist?list=PL8dPuuaLjXtNM_Y-bUAhblSAdWRnmBUcr", p:"free", d:"Fast, fun ~12-minute episodes. Great for seeing the big picture before a unit."},
        {t:"StatQuest with Josh Starmer", by:"YouTube", u:"https://www.youtube.com/@statquest", p:"free", d:"Famously clear (and silly) explanations of histograms, the normal distribution, p-values, R² and more. Look for the Statistics Fundamentals playlist."},
        {t:"More or Less", by:"BBC podcast · Tim Harford", u:"https://podcasts.apple.com/podcast/id267300884", p:"free", d:"Short episodes that check the numbers in the news. Great for spotting bias and bad statistics."},
        {t:"Stats + Stories", by:"Podcast · Miami University", u:"https://statsandstories.net", p:"free", d:"Conversations about the statistics behind news stories, sports, health and more."}
      ]},
      {title:"Blogs & fun extras", items:[
        {t:"Math Coach Blog: Statistics", by:"Bob Lochel · AP Reader & Desmos Fellow", u:"https://mathcoachblog.com/category/statistics-2/", p:"free", d:"Classroom-tested AP Stats activities, Desmos ideas and notes from the AP Reading."},
        {t:"Math Medic Blog", by:"Math Medic", u:"https://mathmedic.com/blog/category/ap-statistics/", p:"free", d:"New posts every month: exam tips, FRQ strategy, early solutions to each year's FRQs."},
        {t:"Spurious Correlations", by:"Tyler Vigen", u:"https://www.tylervigen.com/spurious-correlations", p:"free", d:"Ridiculous real correlations (cheese eaten vs. bedsheet deaths). The best warm-up for \"correlation isn't causation.\""},
        {t:"CAUSEweb Fun Collection", by:"CAUSE · ASA", u:"https://www.causeweb.org/fun", p:"free", d:"Hundreds of statistics cartoons, songs, jokes and quotes, sorted by topic. Great for slides and warm-ups."},
        {t:"CAUSEweb Resources", by:"Consortium for the Advancement of Undergraduate Statistics Education", u:"https://www.causeweb.org/cause/", p:"free", d:"Searchable library of activities, data sets and webinars for teaching intro stats."},
        {t:"FlowingData", by:"Nathan Yau", u:"https://flowingdata.com", p:"free", d:"Beautiful data visualizations and how they were made. Good for \"describe what you see\" practice."}
      ]},
      {title:"Applets & simulations", items:[
        {t:"StapPlet", by:"Josh Tabor (TPS co-author)", u:"https://www.stapplet.com", p:"free", d:"Applets for graphs, distributions, simulations and inference, made to match AP notation. A full calculator replacement."},
        {t:"Rossman/Chance Applets", by:"Cal Poly", u:"https://www.rossmanchance.com/applets/", p:"free", d:"Classic simulations: sampling distributions, CI coverage, randomization tests, power."},
        {t:"StatKey", by:"Lock⁵", u:"https://www.lock5stat.com/StatKey/", p:"free", d:"Bootstrap intervals and randomization tests. Shows why inference works."},
        {t:"Art of Stat Web Apps", by:"Agresti, Franklin & Klingenberg", u:"https://artofstat.com/web-apps", p:"free", d:"Clean apps for every procedure in the course: explore, then check your hand calculations."},
        {t:"Seeing Theory", by:"Brown University", u:"https://seeing-theory.brown.edu", p:"free", d:"Beautiful interactive visuals of probability, distributions and the CLT."},
        {t:"Matt Bognar's Probability Applets", by:"University of Iowa", u:"https://homepage.divms.uiowa.edu/~mbognar/", p:"free", d:"Simple applets for every distribution plus inference. Also links to his free phone app (see Calculators)."},
        {t:"Guess the Correlation", by:"Game", u:"https://www.guessthecorrelation.com", p:"free", d:"Retro arcade game: estimate r from a scatterplot. Builds Unit 2 intuition fast."}
      ]},
      {title:"Real data for projects", items:[
        {t:"Gapminder Tools", by:"Gapminder Foundation", u:"https://www.gapminder.org/tools/", p:"free", d:"Animated world data on health, income and population. Perfect for describing scatterplots."},
        {t:"CODAP", by:"Concord Consortium", u:"https://codap.concord.org", p:"free", d:"Free drag-and-drop data analysis in the browser, with built-in sample data sets."},
        {t:"What's Going On in This Graph?", by:"New York Times Learning Network", u:"https://www.nytimes.com/column/whats-going-on-in-this-graph", p:"free", d:"Weekly real graph from the news with discussion prompts."},
        {t:"Census at School", by:"American Statistical Association", u:"https://ww2.amstat.org/censusatschool/", p:"free", d:"Students answer a survey, then sample real responses from students nationwide."},
        {t:"Our World in Data", by:"Oxford / Global Change Data Lab", u:"https://ourworldindata.org", p:"free", d:"Downloadable charts and data sets on almost any topic."}
      ]},
      {title:"Extra practice (paid)", items:[
        {t:"Albert: AP Statistics", by:"albert.io", u:"https://www.albert.io/ap-statistics", p:"paid", d:"Large bank of AP-style questions with explanations; many schools have licenses."},
        {t:"Fiveable: AP Stats", by:"fiveable.me", u:"https://library.fiveable.me/ap-stats", p:"paid", d:"Unit study guides and key-term reviews (some free), plus paid practice and cram sessions."}
      ]}
    ]
  }
};

// New style FRQs (Start here): Mrs. Zogovic's practice FRQs in the 2026–27 exam format
RESOURCES.newfrq = {
  callout: `<b>New exam format:</b> each FRQ has lettered parts with sub-parts (i), (ii), (iii) and 10 one-point scoring criteria, like the sample questions in College Board's revised course framework. Every FRQ includes scoring guidelines that show what earns each point and what does not. <a href="frqs-up-to-unit-4/">Open all 12 FRQs up to Unit 4 →</a>`,
  groups: [
    {title:"Study guides", items:[
      {t:"Study Guides for Every FRQ Topic", by:"Mrs. Zogovic · 22 topics", u:"study/", p:"study", d:"Definitions, step-by-step methods, solved examples with graphs, posters, study cards, and Easy · Medium · Advanced practice with new problems every time."}
    ]},
    {title:"AP Final Review · 15 New-Style FRQs (Units 1–5)", note:"New (12/11/26) · Final exam review", tone:"blue", fold:"closed", items:[
      {t:"All 15 FRQs on one interactive page", by:"Units 1–5 · all four new FRQ types · solutions, scoring and a simulation for each", u:"ap-final-review/", p:"page", d:"Final review for the 2026–27 AP Statistics exam. Show/Hide solution for every part, Back to FRQ and Back to top buttons, print with or without solutions."},
      {t:"FRQ 1: Headphones and Reading Scores", by:"Type 1 · Collect data · Investigative question, Observational study vs. experiment, Explanatory and response variables", u:"ap-final-review/#frq-1", p:"frq", d:"Investigative question, Observational study vs. experiment, Explanatory and response variables, Confounding, Completely randomized design, Control, Scope of inference, Parameter vs. statistic."},
      {t:"FRQ 1 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-1", p:"sim", d:"Does random assignment balance strong readers?."},
      {t:"FRQ 2: Help Desk Response Times", by:"Type 2 · Analyze data · Describing a distribution, 1.5 × IQR rule, Choosing center and variability", u:"ap-final-review/#frq-2", p:"frq", d:"Describing a distribution, 1.5 × IQR rule, Choosing center and variability, Comparing distributions, z-score, Parameter vs. statistic, Simulation."},
      {t:"FRQ 2 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-2", p:"sim", d:"One random request to each desk."},
      {t:"FRQ 3: Filling Coffee Pods", by:"Type 4 · Mixed · Binomial conditions, “At least one”, Normal probability", u:"ap-final-review/#frq-3", p:"frq", d:"Binomial conditions, “At least one”, Normal probability, Sampling distribution of x̄, Shape of x̄, Central limit theorem, Using probability as evidence, Parameter vs. statistic, Interpreting σx̄."},
      {t:"FRQ 3 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-3", p:"sim", d:"Samples of 16 pods."},
      {t:"FRQ 4: Swim Training and 100-Meter Times", by:"Type 2 · Analyze data · Regression equation, Slope, Residual", u:"ap-final-review/#frq-4", p:"frq", d:"Regression equation, Slope, Residual, Correlation from r², Interpreting r², Interpreting s, Association vs. causation, Extrapolation, Parameter vs. statistic."},
      {t:"FRQ 4 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-4", p:"sim", d:"How large a slope could chance produce?."},
      {t:"FRQ 5: College Plans of Seniors", by:"Type 3 · Inference · Investigative question, Hypotheses, Conditions", u:"ap-final-review/#frq-5", p:"frq", d:"Investigative question, Hypotheses, Conditions, One-proportion z test, Conclusion, One-proportion z interval, Interpreting the interval, Confidence level, Type I error, Sample size and p-value."},
      {t:"FRQ 5 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-5", p:"sim", d:"Samples of 400 seniors if p = 0.55."},
      {t:"FRQ 6: Text Reminders and Library Books", by:"Type 3 · Inference · Investigative question, Hypotheses, Conditions", u:"ap-final-review/#frq-6", p:"frq", d:"Investigative question, Hypotheses, Conditions, Two-proportion z test, Interpreting a p-value, Conclusion, Causation, Scope of inference, Type II error, Two-proportion z interval."},
      {t:"FRQ 6 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-6", p:"sim", d:"Re-randomize the 300 students."},
      {t:"FRQ 7: Caffeine in Energy Drinks", by:"Type 3 · Inference · Investigative question, s vs. σ, Conditions for t procedures", u:"ap-final-review/#frq-7", p:"frq", d:"Investigative question, s vs. σ, Conditions for t procedures, One-sample t interval, Interpreting the interval, Using an interval to judge a claim, Confidence level, Standard error, Sample size and width."},
      {t:"FRQ 7 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-7", p:"sim", d:"How often does a 95% interval capture the truth?."},
      {t:"FRQ 8: Typing Speed Before and After Training", by:"Type 3 · Inference · Investigative question, Paired data, Hypotheses", u:"ap-final-review/#frq-8", p:"frq", d:"Investigative question, Paired data, Hypotheses, Conditions, Paired t test, Conclusion, Interpreting x̄d and sd, Type I error, Causation without a control group."},
      {t:"FRQ 8 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-8", p:"sim", d:"If the program had no effect."},
      {t:"FRQ 9: Battery Life of Two Brands", by:"Type 3 · Inference · Investigative question, Hypotheses, Conditions", u:"ap-final-review/#frq-9", p:"frq", d:"Investigative question, Hypotheses, Conditions, Two-sample t test, Conclusion, Two-sample t interval, Connecting tests and intervals, Type II error, Power."},
      {t:"FRQ 9 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-9", p:"sim", d:"Shuffle the supplier labels."},
      {t:"FRQ 10: Birth Months of Youth Soccer Players", by:"Type 3 · Inference · Investigative question, Hypotheses, Expected counts", u:"ap-final-review/#frq-10", p:"frq", d:"Investigative question, Hypotheses, Expected counts, Conditions, Chi-square goodness of fit, Conclusion, Contributions, Association vs. causation, Parameter vs. statistic."},
      {t:"FRQ 10 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-10", p:"sim", d:"If birth quarters matched the national pattern."},
      {t:"FRQ 11: Study Methods of Freshmen and Seniors", by:"Type 3 · Inference · Investigative question, Homogeneity vs. independence, Hypotheses", u:"ap-final-review/#frq-11", p:"frq", d:"Investigative question, Homogeneity vs. independence, Hypotheses, Expected counts, Conditions, Chi-square test, Conclusion, Conditional proportions, Segmented bar chart."},
      {t:"FRQ 11 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-11", p:"sim", d:"If the two classes had the same distribution."},
      {t:"FRQ 12: Inspecting LED Bulbs", by:"Type 4 · Mixed · Hypotheses, Parameter vs. statistic, Type I error", u:"ap-final-review/#frq-12", p:"frq", d:"Hypotheses, Parameter vs. statistic, Type I error, Binomial probability, Type II error, Power, Increasing power, Consequences of errors."},
      {t:"FRQ 12 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-12", p:"sim", d:"Inspect a shipment with 6% defective bulbs."},
      {t:"FRQ 13: A Free-Throw Shooter", by:"Type 4 · Mixed · Sampling distribution of p̂, Large counts, Normal approximation", u:"ap-final-review/#frq-13", p:"frq", d:"Sampling distribution of p̂, Large counts, Normal approximation, Binomial probability, Independence, “At least” probability, Using probability as evidence, Parameter vs. statistic."},
      {t:"FRQ 13 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-13", p:"sim", d:"Practice sessions of 50 shots."},
      {t:"FRQ 14: Surveying Parents About Later Start Times", by:"Type 1 · Collect data · Investigative question, Stratified vs. cluster sampling, Response bias", u:"ap-final-review/#frq-14", p:"frq", d:"Investigative question, Stratified vs. cluster sampling, Response bias, Nonresponse bias, Margin of error, Confidence interval, Sample size, Parameter vs. statistic."},
      {t:"FRQ 14 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-14", p:"sim", d:"How far is p̂ from p?."},
      {t:"FRQ 15: A Math App: From Question to Conclusion", by:"Type 4 · Mixed · Investigative question, Experimental design, Blocking", u:"ap-final-review/#frq-15", p:"frq", d:"Investigative question, Experimental design, Blocking, Placebo and blinding, Two-sample t interval, Interpreting an interval, Causation and scope, Type I and Type II errors, Parameter vs. statistic."},
      {t:"FRQ 15 · Simulation", by:"Run the simulation for this FRQ", u:"ap-final-review/#sim-15", p:"sim", d:"Random assignment when the app has no effect."}
    ]},
    {title:"Five Datasets, Whole Course · FRQs 1–20", note:"New (12/9/26) · All five units", tone:"red", items:[
      {t:"Five Datasets, Whole Course: 20 New-Style FRQs", by:"5 school datasets · 4 FRQs each · every topic in all five units", u:"five-datasets/", p:"page", d:"Read each data card (graphs, summary tables and a CSV), then answer its four FRQs, one of each new exam type. Every part has a full-credit answer, steps and tips, and what earns each point. Includes a topic map."},
      {t:"Topic map: which FRQ covers which topic", by:"Every topic in Units 1–5, linked to its FRQs", u:"five-datasets/#coverage", p:"map", d:"Click an FRQ number to jump straight to it."}
    ]},
    {title:"Up to Unit 3 · Set 1: FRQs 1–6", fold:"closed", items:[
      {t:"AP Statistics Practice FRQs (Set 1): FRQs 1–6", by:"Sampling, design, and data analysis", u:"https://claude.ai/artifact/Hrxwtuq27VuUja7xnipTHP", p:"set 1", d:"Six practice FRQs on sampling, study design, and data analysis, with full solutions."}
    ]},
    {title:"Up to Unit 3 · Set 2: FRQs 7–12", fold:"closed", items:[
      {t:"AP Statistics Practice FRQs (Set 2): FRQs 7–12", by:"Units 1 and 2, then later units", u:"https://claude.ai/artifact/8iWeyMwqLFvnWK7ptmxSsc", p:"set 2", d:"Six more practice FRQs, starting with Units 1 and 2 and adding later units, with full solutions."}
    ]},
    {title:"Probability study lab · Learn it, see it, test yourself", note:"New (12/7/26) · Start here for Unit 4", tone:"red", fold:"closed", items:[
      {t:"Open the whole Probability study lab", by:"Lessons, diagrams, formulas, explorers, generator and self-test on one page", u:"probability-lab/", p:"page", d:"Start here. Every Unit 4 probability rule with a formula, a picture, a worked example and practice that changes every time."},
      {t:"Which rule do I use?", by:"Key words in the question → the right rule", u:"probability-lab/#map", p:"lesson", d:"Not, and, or, given, independent, mutually exclusive, at least one, without replacement, expected value, binomial, geometric."},
      {t:"Symbols and the complement", by:"P(A), Aᶜ, A ∩ B, A ∪ B, A | B · 1 − P(A)", u:"probability-lab/#notation", p:"lesson", d:"What each symbol means, the basic rules, the complement rule and the law of large numbers."},
      {t:"And, or, not: Venn diagrams", by:"Addition rule with six shaded diagrams and a Venn calculator", u:"probability-lab/#venn", p:"interactive", d:"Type P(A), P(B) and P(A and B); the diagram fills every region and lists every probability."},
      {t:"Mutually exclusive vs. independent", by:"Definitions, tests and a side-by-side comparison", u:"probability-lab/#me", p:"lesson", d:"Why mutually exclusive events (with positive probabilities) are always dependent."},
      {t:"Two-way tables", by:"Joint, marginal and conditional: click a question to see numerator and denominator", u:"probability-lab/#table", p:"interactive", d:"Uses the senior / plays-a-sport table from class. The given decides the denominator."},
      {t:"Conditional probability", by:"P(A | B) = P(A and B) / P(B)", u:"probability-lab/#cond", p:"lesson", d:"“Given” shrinks the world to B. Worked examples and the most common mix-up."},
      {t:"Independence", by:"Three tests, why the product rule works, an area model you can drag", u:"probability-lab/#indep", p:"interactive", d:"Move the sliders to see when the shading lines up and the events become independent. Includes a write-up template."},
      {t:"Multiplication rule", by:"With and without replacement, with a tree", u:"probability-lab/#mult", p:"lesson", d:"P(A and B) = P(A)·P(B | A); the 10% condition."},
      {t:"Tree diagrams and reverse conditional", by:"Bayes from a tree; medical-test explorer with 10,000 people", u:"probability-lab/#tree", p:"interactive", d:"Multiply along branches, add the branches you need, divide for “given”."},
      {t:"At least one", by:"1 − P(none), with all 16 outcomes of 4 trials", u:"probability-lab/#atleast", p:"lesson", d:"Why adding the probabilities is wrong."},
      {t:"Random variables", by:"Expected value, SD, transforming and combining", u:"probability-lab/#rv", p:"lesson", d:"Formulas, interpretations, and why variances add."},
      {t:"Binomial and geometric", by:"BINS, formulas, calculator commands, full-credit write-ups", u:"probability-lab/#binom", p:"lesson", d:"Binomial vs. geometric and the k − 1 rule for “at least”."},
      {t:"Top 12 mistakes", by:"And the fix for each one", u:"probability-lab/#mistakes", p:"lesson", d:"The errors that cost the most points on Unit 4 FRQs."},
      {t:"All Unit 4 formulas", by:"One printable table", u:"probability-lab/#formulas", p:"formulas", d:"Every formula with when to use it."},
      {t:"Practice generator", by:"10 topics · new numbers every click · instant check", u:"probability-lab/#practice", p:"practice", d:"Two-way tables, Venn, conditional/independent, trees, at least one, without replacement, expected value, combining, binomial, geometric. Step-by-step solutions with diagrams."},
      {t:"Self-test", by:"8 mixed problems, graded with solutions", u:"probability-lab/#test", p:"test", d:"A fresh test every time: probability rules only, or all of Unit 4."}
    ]},
    {title:"Up to Unit 4 · Easy 1–4", note:"Extra credit (December)", tone:"gold", fold:"closed", items:[
      {t:"FRQ 1: Cafeteria survey and pizza taste test", by:"Easy · Unit 3 (collecting data)", u:"frqs-up-to-unit-4/#frq-1", p:"easy", d:"Practices 1 and 2. Sampling methods, Convenience, wording, and nonresponse bias, Completely randomized design, Control group, Blinding, Scope of inference."},
      {t:"FRQ 1 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-1/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."},
      {t:"FRQ 2: Study hours and test scores", by:"Easy · Unit 2 (two-variable data) with Unit 1", u:"frqs-up-to-unit-4/#frq-2", p:"easy", d:"Practices 3 and 4. Describing association, Slope and intercept, Residual, r², s, Residual plot."},
      {t:"FRQ 2 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-2/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."},
      {t:"FRQ 3: Phones in bed and sleep (two-way table)", by:"Easy · Unit 2 (two-way tables) with Units 3 and 4", u:"frqs-up-to-unit-4/#frq-3", p:"easy", d:"Two-way table, conditional proportions, association, statistic vs. parameter, probability rules, independence, confounding, generalization, investigative question."},
      {t:"FRQ 3 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-3/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."},
      {t:"FRQ 4: Sports survey and the carnival wheel", by:"Easy · Unit 4 (probability and random variables) with Unit 2", u:"frqs-up-to-unit-4/#frq-4", p:"easy", d:"Practices 2, 3, and 4. Two-way table, Addition rule, Conditional probability, Independence, Expected value, SD of a random variable."},
      {t:"FRQ 4 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-4/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."}
    ]},
    {title:"Up to Unit 4 · Medium 5–8", note:"Extra credit (December)", tone:"gold", fold:"closed", items:[
      {t:"FRQ 5: Sleep app experiment", by:"Medium · Unit 3 (collecting data) with Unit 1", u:"frqs-up-to-unit-4/#frq-5", p:"medium", d:"Practices 1 and 2. Experimental units, treatments, response, Randomized block design, Matched pairs design, Blinding, Extraneous vs. confounding variables, Distribution of differences."},
      {t:"FRQ 5 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-5/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."},
      {t:"FRQ 6: Smartwatches and daily steps", by:"Medium · Unit 1 (one-variable data and the normal model) with Unit 3", u:"frqs-up-to-unit-4/#frq-6", p:"medium", d:"Practices 3 and 4. Comparing boxplots, 1.5 × IQR outliers, Choice of center, Observational study and confounding, z-scores, Normal model forward and backward."},
      {t:"FRQ 6 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-6/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."},
      {t:"FRQ 7: Typing methods experiment", by:"Medium · Unit 3 (experiments) with Unit 1", u:"frqs-up-to-unit-4/#frq-7", p:"medium", d:"Random assignment, comparing boxplots, statistic vs. parameter, normal calculation, z-scores, extraneous vs. confounding, blocking, scope, investigative question."},
      {t:"FRQ 7 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-7/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."},
      {t:"FRQ 8: Factory quality control", by:"Medium · Unit 4 (probability) with Unit 1 (normal model)", u:"frqs-up-to-unit-4/#frq-8", p:"medium", d:"Practices 2, 3, and 4. Tree diagram, Reverse conditional probability, Binomial, Backwards 'at least one', Expected value, Normal model."},
      {t:"FRQ 8 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-8/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."}
    ]},
    {title:"Up to Unit 4 · Advanced 9–12", note:"Extra credit (December)", tone:"gold", fold:"closed", items:[
      {t:"FRQ 9: Mindfulness program for teachers", by:"Hard · Unit 3 (collecting data)", u:"frqs-up-to-unit-4/#frq-9", p:"hard", d:"Practices 1 and 2. Self-selection and confounding, Leading questions, Stratified vs. cluster sampling, Randomized block design, Limits of blinding, Active control (placebo)."},
      {t:"FRQ 9 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-9/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."},
      {t:"FRQ 10: Changing units, reading graphs, and regression reasoning", by:"Hard · Units 1 and 2", u:"frqs-up-to-unit-4/#frq-10", p:"hard", d:"Practices 3 and 4. Linear transformations, Why z-scores don't change, Comparing z-scores, Finding μ and σ from two percentiles, Outlier rules that disagree, Histogram vs. boxplot."},
      {t:"FRQ 10 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-10/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."},
      {t:"FRQ 11: Flu shot reminders: design, two-way tables, and probability", by:"Hard · Unit 3 (experiments) with Units 2 and 4", u:"frqs-up-to-unit-4/#frq-11", p:"hard", d:"Experimental units and treatments, conditional proportions with notation, conditional probability, independence, binomial, extraneous vs. confounding, scope, block design, investigative question."},
      {t:"FRQ 11 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-11/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."},
      {t:"FRQ 12: Medical screening and a card game", by:"Hard · Unit 4 (probability and simulation)", u:"frqs-up-to-unit-4/#frq-12", p:"hard", d:"Practices 2, 3, and 4. Reverse conditional (Bayes), Repeated independent tests, Independent vs. mutually exclusive, Drawing without replacement, Fair price, SD of a random variable."},
      {t:"FRQ 12 · See it: simulations and visuals", by:"Run the simulations; every part answered with a picture", u:"frqs-up-to-unit-4/sims/frq-12/", p:"sim", d:"Interactive simulations for this FRQ, with the full-credit answer and a picture for every part."}
    ]},
    {title:"Probability & random variables · FRQs 1–15 (with simulations)", note:"For additional practice – optional at this moment (12/5/26)", tone:"green", fold:"closed", items:[
      {t:"FRQ 1: Rideshare tips", by:"Easy · Discrete random variable, Expected value and SD, Binomial", u:"frqs-probability/paper/frq-1/", p:"easy", d:"Investigative question, Discrete random variable, Expected value and SD, Binomial, Mean vs. median (Unit 1), Voluntary response bias (Unit 3)."},
      {t:"FRQ 1 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-1/#sol-1", p:"solutions", d:"Full solutions for FRQ 1: Rideshare tips."},
      {t:"FRQ 2: Free throws and the hot hand", by:"Easy · Designing a simulation, Binomial, Independence", u:"frqs-probability/paper/frq-2/", p:"easy", d:"Investigative question, Designing a simulation, Binomial, Independence, Regression slope (Unit 2), Observational study (Unit 3)."},
      {t:"FRQ 2 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-2/#sol-2", p:"solutions", d:"Full solutions for FRQ 2: Free throws and the hot hand."},
      {t:"FRQ 3: Getting to school and being late", by:"Easy · Two-way table, Conditional probability, Independence", u:"frqs-probability/paper/frq-3/", p:"easy", d:"Investigative question, Two-way table, Conditional probability, Independence, Confounding (Unit 3), Scope of inference (Unit 3)."},
      {t:"FRQ 3 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-3/#sol-3", p:"solutions", d:"Full solutions for FRQ 3: Getting to school and being late."},
      {t:"FRQ 4: Lightning and soccer practice", by:"Easy · \"At least one\", Binomial distribution, Independence in context", u:"frqs-probability/paper/frq-4/", p:"easy", d:"Investigative question, \"At least one\", Binomial distribution, Independence in context, z-score (Unit 1), Misleading graph (Unit 1)."},
      {t:"FRQ 4 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-4/#sol-4", p:"solutions", d:"Full solutions for FRQ 4: Lightning and soccer practice."},
      {t:"FRQ 5: Scratch-off tickets", by:"Easy · Probability of winning, Expected value, Binomial: at least one", u:"frqs-probability/paper/frq-5/", p:"easy", d:"Investigative question, Probability of winning, Expected value, Binomial: at least one, Law of large numbers, Misleading ad, Shape of a distribution (Unit 1), Convenience sample (Unit 3)."},
      {t:"FRQ 5 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-5/#sol-5", p:"solutions", d:"Full solutions for FRQ 5: Scratch-off tickets."},
      {t:"FRQ 6: The spam filter", by:"Medium · Tree diagram, Conditional probability (Bayes), Independence", u:"frqs-probability/paper/frq-6/", p:"medium", d:"Investigative question, Tree diagram, Conditional probability (Bayes), Independence, Binomial, Residual (Unit 2), Generalizing (Unit 3)."},
      {t:"FRQ 6 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-6/#sol-6", p:"solutions", d:"Full solutions for FRQ 6: The spam filter."},
      {t:"FRQ 7: Drone deliveries", by:"Medium · Binomial, Mean and SD, Comparing models", u:"frqs-probability/paper/frq-7/", p:"medium", d:"Investigative question, Binomial, Mean and SD, Comparing models, Same p condition, Slope and residual (Unit 2)."},
      {t:"FRQ 7 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-7/#sol-7", p:"solutions", d:"Full solutions for FRQ 7: Drone deliveries."},
      {t:"FRQ 8: Birthday months in a study group", by:"Medium · Designing a simulation, Estimating from a simulation, Exact probability", u:"frqs-probability/paper/frq-8/", p:"medium", d:"Investigative question, Designing a simulation, Estimating from a simulation, Exact probability, Assumptions, Interpreting SD (Unit 1)."},
      {t:"FRQ 8 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-8/#sol-8", p:"solutions", d:"Full solutions for FRQ 8: Birthday months in a study group."},
      {t:"FRQ 9: Cars per household", by:"Medium · Discrete random variable, Conditional probability, Mean and SD", u:"frqs-probability/paper/frq-9/", p:"medium", d:"Investigative question, Discrete random variable, Conditional probability, Mean and SD, Binomial with the 10% condition, Nonresponse bias (Unit 3), Stratified sample (Unit 3)."},
      {t:"FRQ 9 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-9/#sol-9", p:"solutions", d:"Full solutions for FRQ 9: Cars per household."},
      {t:"FRQ 10: The food truck", by:"Medium · Expected value with a loss, SD and risk, Binomial", u:"frqs-probability/paper/frq-10/", p:"medium", d:"Investigative question, Expected value with a loss, SD and risk, Binomial, Comparing boxplots (Unit 1), Confounding (Unit 3)."},
      {t:"FRQ 10 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-10/#sol-10", p:"solutions", d:"Full solutions for FRQ 10: The food truck."},
      {t:"FRQ 11: Best of three in esports", by:"Hard · Probability of winning a series, Distribution of games played, Best of 5 vs. best of 3", u:"frqs-probability/paper/frq-11/", p:"hard", d:"Investigative question, Probability of winning a series, Distribution of games played, Best of 5 vs. best of 3, Simulation design, Binomial, Independence, Generalizing (Unit 3)."},
      {t:"FRQ 11 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-11/#sol-11", p:"solutions", d:"Full solutions for FRQ 11: Best of three in esports."},
      {t:"FRQ 12: Avocado weights", by:"Hard · Normal probability, Percentile (backward), Binomial from a normal", u:"frqs-probability/paper/frq-12/", p:"hard", d:"Investigative question, Normal probability, Percentile (backward), Binomial from a normal, Sampling bias (Unit 3), Slope and r² (Unit 2)."},
      {t:"FRQ 12 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-12/#sol-12", p:"solutions", d:"Full solutions for FRQ 12: Avocado weights."},
      {t:"FRQ 13: Phone brands and cracked screens", by:"Hard · Three-branch tree, Bayes: P(brand | crack), Independence", u:"frqs-probability/paper/frq-13/", p:"hard", d:"Investigative question, Three-branch tree, Bayes: P(brand | crack), Independence, Binomial, Confounding and experiments (Unit 3), Voluntary response (Unit 3)."},
      {t:"FRQ 13 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-13/#sol-13", p:"solutions", d:"Full solutions for FRQ 13: Phone brands and cracked screens."},
      {t:"FRQ 14: Mystery bags fundraiser", by:"Hard · Expected profit, SD and risk, P(loss)", u:"frqs-probability/paper/frq-14/", p:"hard", d:"Investigative question, Expected profit, SD and risk, P(loss), Binomial, Slope and extrapolation (Unit 2), Law of large numbers."},
      {t:"FRQ 14 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-14/#sol-14", p:"solutions", d:"Full solutions for FRQ 14: Mystery bags fundraiser."},
      {t:"FRQ 15: Do 30% of teens sleep 8 hours?", by:"Hard · Binomial probability as evidence, Simulation estimate, Using probability to judge a claim", u:"frqs-probability/paper/frq-15/", p:"hard", d:"Investigative question, Binomial probability as evidence, Simulation estimate, Using probability to judge a claim, Convenience sample (Unit 3), Response bias (Unit 3), z-score (Unit 1)."},
      {t:"FRQ 15 · Solutions", by:"Perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/paper/frq-15/#sol-15", p:"solutions", d:"Full solutions for FRQ 15: Do 30% of teens sleep 8 hours?."},
      {t:"FRQ 1 · Simulation: Rideshare tips", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-1/", p:"sim", d:"Interactive simulations for FRQ 1, with the full-credit answer and a picture for every part."},
      {t:"FRQ 2 · Simulation: Free throws and the hot hand", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-2/", p:"sim", d:"Interactive simulations for FRQ 2, with the full-credit answer and a picture for every part."},
      {t:"FRQ 3 · Simulation: Getting to school and being late", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-3/", p:"sim", d:"Interactive simulations for FRQ 3, with the full-credit answer and a picture for every part."},
      {t:"FRQ 4 · Simulation: Lightning and soccer practice", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-4/", p:"sim", d:"Interactive simulations for FRQ 4, with the full-credit answer and a picture for every part."},
      {t:"FRQ 5 · Simulation: Scratch-off tickets", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-5/", p:"sim", d:"Interactive simulations for FRQ 5, with the full-credit answer and a picture for every part."},
      {t:"FRQ 6 · Simulation: The spam filter", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-6/", p:"sim", d:"Interactive simulations for FRQ 6, with the full-credit answer and a picture for every part."},
      {t:"FRQ 7 · Simulation: Drone deliveries", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-7/", p:"sim", d:"Interactive simulations for FRQ 7, with the full-credit answer and a picture for every part."},
      {t:"FRQ 8 · Simulation: Birthday months in a study group", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-8/", p:"sim", d:"Interactive simulations for FRQ 8, with the full-credit answer and a picture for every part."},
      {t:"FRQ 9 · Simulation: Cars per household", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-9/", p:"sim", d:"Interactive simulations for FRQ 9, with the full-credit answer and a picture for every part."},
      {t:"FRQ 10 · Simulation: The food truck", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-10/", p:"sim", d:"Interactive simulations for FRQ 10, with the full-credit answer and a picture for every part."},
      {t:"FRQ 11 · Simulation: Best of three in esports", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-11/", p:"sim", d:"Interactive simulations for FRQ 11, with the full-credit answer and a picture for every part."},
      {t:"FRQ 12 · Simulation: Avocado weights", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-12/", p:"sim", d:"Interactive simulations for FRQ 12, with the full-credit answer and a picture for every part."},
      {t:"FRQ 13 · Simulation: Phone brands and cracked screens", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-13/", p:"sim", d:"Interactive simulations for FRQ 13, with the full-credit answer and a picture for every part."},
      {t:"FRQ 14 · Simulation: Mystery bags fundraiser", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-14/", p:"sim", d:"Interactive simulations for FRQ 14, with the full-credit answer and a picture for every part."},
      {t:"FRQ 15 · Simulation: Do 30% of teens sleep 8 hours?", by:"Run the simulations; every part answered with a picture", u:"frqs-probability/sims/frq-15/", p:"sim", d:"Interactive simulations for FRQ 15, with the full-credit answer and a picture for every part."},
      {t:"All 15 FRQs on one interactive page", by:"Show-solution button for each part, scoring guide, print button", u:"frqs-probability/", p:"page", d:"15 new-style FRQs, 10 points each: an investigative question (2 points), probability and random variables, and points from Units 1–3."},
      {t:"Simulations and visuals for all 15", by:"Run them in class; every part answered with a picture", u:"frqs-probability/sims/", p:"sim", d:"All 15 simulation pages in one list."},
      {t:"Printable FRQs 1–15: questions only (PDF)", by:"Each FRQ with work space on one double-sided sheet", u:"frqs-probability/pdf/FRQs-1-15-Questions.pdf", p:"pdf", d:"30 pages: print double-sided for 15 sheets."},
      {t:"Printable FRQs 1–15: full solutions (PDF)", by:"Each question, then perfect answers, what earns each point, steps and the scoring guide", u:"frqs-probability/pdf/FRQs-1-15-Full-Solutions.pdf", p:"pdf", d:"Teacher copy with every point explained."},
      {t:"Printable FRQs 1–15: short solutions (PDF)", by:"Question on the front, solution on the back", u:"frqs-probability/pdf/FRQs-1-15-Short-Solutions.pdf", p:"pdf", d:"30 pages: print double-sided for 15 sheets."}
    ]},
    {title:"Probability and Statistical Investigation · FRQs 16–30 (with simulations)", note:"New (12/9/26)", tone:"green", fold:"closed", items:[
      {t:"All 15 FRQs (16–30) on one interactive page", by:"Show/Hide solution for each part, scoring, a simulation for every FRQ, print button", u:"frqs-probability-2/", p:"page", d:"15 new-style FRQs, 10 points each. Investigative questions, parameters and statistics, confounding, z-scores, causation and generalization, combined with probability."},
      {t:"FRQ 16: Study App Use and Tutoring", by:"Easy · Investigative question, Parameter vs. statistic, s vs. σ", u:"frqs-probability-2/#frq-16", p:"easy", d:"Investigative question, Parameter vs. statistic, s vs. σ, Interpreting SD, z-score, 1.5 × IQR rule, Conditional probability, Independence, Confounding, Scope of inference."},
      {t:"FRQ 16 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-16", p:"sim", d:"Could the tutoring difference be due to chance?."},
      {t:"FRQ 17: Coffee Shop Wait Times", by:"Easy · Parameter vs. statistic, μ vs. x̄, σ vs. s, Investigative question", u:"frqs-probability-2/#frq-17", p:"easy", d:"Parameter vs. statistic, μ vs. x̄, σ vs. s, Investigative question, Normal model, Percentile, Interpreting SD, z-score, Independent events, “At least one”, Sampling bias."},
      {t:"FRQ 17 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-17", p:"sim", d:"Three random orders: at least one over 6 minutes?."},
      {t:"FRQ 18: Standing Desks and Focus", by:"Easy · Investigative question, Explanatory and response variables, Extraneous variable", u:"frqs-probability-2/#frq-18", p:"easy", d:"Investigative question, Explanatory and response variables, Extraneous variable, Confounding, Comparing distributions, Interpreting SD, Randomization simulation, Causation, Scope of inference, Parameter vs. statistic."},
      {t:"FRQ 18 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-18", p:"sim", d:"Re-randomize the 40 scores."},
      {t:"FRQ 19: Late Online Orders", by:"Easy · Investigative question, p vs. p̂, Binomial conditions", u:"frqs-probability-2/#frq-19", p:"easy", d:"Investigative question, p vs. p̂, Binomial conditions, Binomial probability, Mean and SD of a random variable, Interpreting SD, Conditional probability, Using probability as evidence, Association vs. causation."},
      {t:"FRQ 19 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-19", p:"sim", d:"Track 20 orders."},
      {t:"FRQ 20: Test Scores in Two Classes", by:"Easy · Parameter vs. statistic, μ, σ vs. x̄, s, z-scores", u:"frqs-probability-2/#frq-20", p:"easy", d:"Parameter vs. statistic, μ, σ vs. x̄, s, z-scores, Interpreting z, Linear transformations, Normal model, Assessing normality, Probability without replacement."},
      {t:"FRQ 20 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-20", p:"sim", d:"Choose two presenters."},
      {t:"FRQ 21: Screen Time and Sleep", by:"Medium · Investigative question (association), Statistic vs. parameter, Describing a scatterplot", u:"frqs-probability-2/#frq-21", p:"medium", d:"Investigative question (association), Statistic vs. parameter, Describing a scatterplot, Slope, Residual, Confounding, Association vs. causation, Scope of inference, Conditional probability, Probability without replacement."},
      {t:"FRQ 21 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-21", p:"sim", d:"Is the low-sleep count among heavy users unusual?."},
      {t:"FRQ 22: Collecting Cereal Box Prizes", by:"Medium · Investigative question, Designing a simulation, Estimating from a simulation", u:"frqs-probability-2/#frq-22", p:"medium", d:"Investigative question, Designing a simulation, Estimating from a simulation, Statistic vs. parameter, Interpreting SD, Multiplication rule, Complement, “At least one”, Unusual results."},
      {t:"FRQ 22 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-22", p:"sim", d:"Buy boxes until all 5 prizes."},
      {t:"FRQ 23: Screening Athletes for a Banned Substance", by:"Medium · Investigative question, p vs. p̂, Tree diagram", u:"frqs-probability-2/#frq-23", p:"medium", d:"Investigative question, p vs. p̂, Tree diagram, Conditional probability, Reversing a conditional, Interpreting probability, Independent tests, Expected count, Independence."},
      {t:"FRQ 23 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-23", p:"sim", d:"Test 500 athletes."},
      {t:"FRQ 24: Bike Lane Survey", by:"Medium · Investigative question, p vs. p̂, Stratified random sample", u:"frqs-probability-2/#frq-24", p:"medium", d:"Investigative question, p vs. p̂, Stratified random sample, Response bias, Nonresponse bias, Conditional probability, Addition rule, Simulation, Interpreting SD, Scope of inference."},
      {t:"FRQ 24 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-24", p:"sim", d:"If the city is evenly split."},
      {t:"FRQ 25: Fertilizer Experiment in a Greenhouse", by:"Medium · Investigative question, Experimental units, treatments, response, Blocking", u:"frqs-probability-2/#frq-25", p:"medium", d:"Investigative question, Experimental units, treatments, response, Blocking, Random assignment, Confounding, Extraneous variable, Interpreting SD, z-score, Probability in random assignment, Causation and scope."},
      {t:"FRQ 25 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-25", p:"sim", d:"Random assignment without blocking."},
      {t:"FRQ 26: Apartment Rents", by:"Hard · Investigative question, Parameter vs. statistic, 1.5 × IQR rule", u:"frqs-probability-2/#frq-26", p:"hard", d:"Investigative question, Parameter vs. statistic, 1.5 × IQR rule, Mean vs. median, Resistant measures, Interpreting SD, z-score, Undercoverage, Association vs. causation, Probability without replacement."},
      {t:"FRQ 26 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-26", p:"sim", d:"Two listings: at least one with parking."},
      {t:"FRQ 27: A Game at the School Fair", by:"Hard · Investigative question, Probability distribution, Expected value", u:"frqs-probability-2/#frq-27", p:"hard", d:"Investigative question, Probability distribution, Expected value, SD of a random variable, Conditional probability, “At least one”, μ vs. x̄, Independence, Binomial."},
      {t:"FRQ 27 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-27", p:"sim", d:"30 plays: how many $20 prizes?."},
      {t:"FRQ 28: Tutoring and Passing Rates", by:"Hard · Investigative question, Conditional probability, Simpson’s paradox", u:"frqs-probability-2/#frq-28", p:"hard", d:"Investigative question, Conditional probability, Simpson’s paradox, Confounding, Independence, Parameter vs. statistic (census), Association vs. causation, Designing an experiment, Probability without replacement."},
      {t:"FRQ 28 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-28", p:"sim", d:"Regular sections: could the higher pass rate be chance?."},
      {t:"FRQ 29: Filling Water Bottles", by:"Hard · Investigative question, μ, σ vs. x̄, s, Normal probability", u:"frqs-probability-2/#frq-29", p:"hard", d:"Investigative question, μ, σ vs. x̄, s, Normal probability, “At least one”, Binomial, Backward normal, Interpreting SD, z-score, Sampling bias."},
      {t:"FRQ 29 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-29", p:"sim", d:"Packs of 6 bottles."},
      {t:"FRQ 30: Exercise and Memory: A Complete Study", by:"Hard · Investigative question, p₁ − p₂ vs. p̂₁ − p̂₂, Extraneous variable", u:"frqs-probability-2/#frq-30", p:"hard", d:"Investigative question, p₁ − p₂ vs. p̂₁ − p̂₂, Extraneous variable, Confounding, Randomization simulation, Interpreting SD, Causation, Generalizing, Conditional probability."},
      {t:"FRQ 30 · Simulation", by:"Run the simulation for this FRQ", u:"frqs-probability-2/#sim-30", p:"sim", d:"Re-randomize the 120 students."}
    ]},
    {title:"Up to Unit 4 · Additional practice with simulations", note:"FRQs 1 & 3 were on the test (12/2/26) · FRQs 2 & 4 are for extra credit · New: Midterm review FRQs 1–4 (12/11/26)", tone:"blue", fold:"closed", items:[
      {t:"FRQ 1: Collect the Cards", by:"Simulation and probability", u:"quiz2-frqs/#frq-1", p:"frq", d:"Investigative question, designing a simulation with random numbers, estimating and interpreting a probability, the multiplication rule, law of large numbers. Full solutions."},
      {t:"FRQ 2: Part-Time Jobs by Grade", by:"Two-way tables and probability rules", u:"quiz2-frqs/#frq-2", p:"frq", d:"Probability from a two-way table, conditional probability, independence, the addition rule, two students without replacement, variable types. Full solutions."},
      {t:"FRQ 3: Airline Overbooking", by:"Units 1–4", u:"quiz2-frqs/#frq-3", p:"frq", d:"Investigative question, stratified random sample, z-score, binomial mean and SD, independence condition, binomial probabilities, backwards binomial problem, slope and causation. Full solutions."},
      {t:"FRQ 4: Phone Warranty", by:"Units 1–4", u:"quiz2-frqs/#frq-4", p:"frq", d:"Stemplot, boxplots and histogram, outliers by two rules, comparing distributions, expected value, binomial, backwards problem, simulation estimate, randomized experiment. Full solutions."},
      {t:"Cereal Cards Simulation", by:"Interactive · for FRQ 1", u:"quiz2-frqs/cards-simulation/", p:"simulation", d:"Open cereal boxes, collect the 5 cards, run thousands of trials, and see every part of FRQ 1 answered from your trials."},
      {t:"Part-Time Jobs Simulation", by:"Interactive · for FRQ 2", u:"quiz2-frqs/jobs-simulation/", p:"simulation", d:"All 500 students as dots: light up P(job), P(job | 12th), job and 12th, job or 12th, see why the events are not independent, and pick pairs of students."},
      {t:"Airline Overbooking Simulation", by:"Interactive · for FRQ 3", u:"quiz2-frqs/airline-simulation/", p:"simulation", d:"Fly flights with 160 tickets for 150 seats, the stratified sample, the z-score, groups breaking independence, and how many tickets meet the 5% policy."},
      {t:"Phone Warranty Simulation", by:"Interactive · for FRQ 4", u:"quiz2-frqs/warranty-simulation/", p:"simulation", d:"Run months of 10 warranties against the $1,200 line, see outliers and resistance, the $60 long-run average, the binomial and the backwards problem, and random assignment."},
      {t:"Printable FRQs 1–4: full solutions (PDF)", by:"Each question page, then perfect answers, steps, reasons and common mistakes", u:"quiz2-frqs/FRQs-1-4-Full-Solutions.pdf", p:"pdf", d:"Also as pairs on the page: FRQs 1 and 3, FRQs 2 and 4."},
      {t:"Printable FRQs 1–4: short solutions (PDF)", by:"Question on the front, solution on the back", u:"quiz2-frqs/FRQs-1-4-Short-Solutions.pdf", p:"pdf", d:"8 pages: print double-sided for 4 sheets."},
      {t:"Midterm review: all 4 FRQs on one page", by:"New-style FRQs · solutions, scoring and a simulation for each", u:"midterm-frqs/", p:"page", d:"Study design, describing data, probability and sampling distributions, and regression. Show/Hide solution for every part, Back buttons, print with or without solutions."},
      {t:"Midterm FRQ 1: Headphones and Reading Scores", by:"Type 1 · Collect data", u:"midterm-frqs/#frq-1", p:"frq", d:"Investigative question, Observational study vs. experiment, Explanatory and response variables, Confounding, Completely randomized design, Control, Scope of inference, Parameter vs. statistic."},
      {t:"Midterm FRQ 1 · Simulation", by:"Interactive · for Midterm FRQ 1", u:"midterm-frqs/#sim-1", p:"simulation", d:"Does random assignment balance strong readers?."},
      {t:"Midterm FRQ 2: Help Desk Response Times", by:"Type 2 · Analyze data", u:"midterm-frqs/#frq-2", p:"frq", d:"Describing a distribution, 1.5 × IQR rule, Choosing center and variability, Comparing distributions, z-score, Parameter vs. statistic, Simulation."},
      {t:"Midterm FRQ 2 · Simulation", by:"Interactive · for Midterm FRQ 2", u:"midterm-frqs/#sim-2", p:"simulation", d:"One random request to each desk."},
      {t:"Midterm FRQ 3: Filling Coffee Pods", by:"Type 4 · Mixed", u:"midterm-frqs/#frq-3", p:"frq", d:"Binomial conditions, “At least one”, Normal probability, Sampling distribution of x̄, Shape of x̄, Central limit theorem, Using probability as evidence, Parameter vs. statistic, Interpreting σx̄."},
      {t:"Midterm FRQ 3 · Simulation", by:"Interactive · for Midterm FRQ 3", u:"midterm-frqs/#sim-3", p:"simulation", d:"Samples of 16 pods."},
      {t:"Midterm FRQ 4: Swim Training and 100-Meter Times", by:"Type 2 · Analyze data", u:"midterm-frqs/#frq-4", p:"frq", d:"Regression equation, Slope, Residual, Correlation from r², Interpreting r², Interpreting s, Association vs. causation, Extrapolation, Parameter vs. statistic."},
      {t:"Midterm FRQ 4 · Simulation", by:"Interactive · for Midterm FRQ 4", u:"midterm-frqs/#sim-4", p:"simulation", d:"How large a slope could chance produce?."}
    ]}
  ]
};

const resCount = id => RESOURCES[id].groups.reduce((n,g)=>n+g.items.length,0);
function resSection(id, term){
  const R = RESOURCES[id];
  const hit = it => !term || (it.t+" "+it.by+" "+it.d).toLowerCase().includes(term);
  const groups = R.groups.map(g=>({...g, items:g.items.filter(hit)})).filter(g=>g.items.length);
  if(!groups.length) return "";
  const plain = it=>`<li><a href="${it.u}" target="_blank" rel="noopener">${esc(it.t)}</a><span class="price ${it.p}">${it.p}</span><br><span class="by">${esc(it.by)}</span><p>${esc(it.d)}</p></li>`;
  const folded = it=>`<li class="fi"><details><summary><span class="chev" aria-hidden="true"></span><span class="ft"><a href="${it.u}" target="_blank" rel="noopener">${esc(it.t)}</a><span class="price ${it.p}">${it.p}</span></span></summary><span class="by">${esc(it.by)}</span><p>${esc(it.d)}</p></details></li>`;
  const cards = groups.map(g=>{
    if(!g.fold) return `<div class="rescard"><h3>${esc(g.title)}</h3><ul>${g.items.map(plain).join("")}</ul></div>`;
    const open = (g.fold==="open"||term) ? " open" : "";
    return `<div class="rescard${g.tone?" tone-"+g.tone:""}"><details class="resfold"${open}><summary><h3>${esc(g.title)}${g.note?`<span class="gnote">${esc(g.note)}</span>`:""}</h3><span class="cnt">${g.items.length} ${g.items.length===1?"item":"items"} · click to show or hide</span></summary><ul>${g.items.map(folded).join("")}</ul></details></div>`;
  }).join("");
  return (term?"":`<div class="callout">${R.callout}</div>`) + `<div class="resgrid">${cards}</div>`;
}


// Units 5–7 class materials, shown in the Unit 5, 6, 7 tabs and the Inference Folder
RESOURCES._u56 = {callout:`Each topic opens with the <b>key formulas and conditions</b>, then a <b>simulation</b>, then <b>practice examples with perfect answers</b>. Each folder ends with its class handout and the study guide pages for that topic.`, groups:[{title:"Study lab · Units 5 + 6 · Proportions", note:"Learn it, see it, test yourself", tone:"red", fold:"closed", items:[
      {t:"Class notes: Proportions unit (PDF)", by:"Notes, worked examples, practice with solutions, review and AP Exam guide · 73 pages", u:"study-lab/Proportions-Unit-Class-Notes.pdf", p:"pdf", d:"Topics 1–4: sampling distributions of p̂ and p̂₁ − p̂₂, confidence intervals, significance tests with errors and power, and two proportions. Calculator steps for TI-84, TI-Nspire and Desmos."},
      {t:"Cheat sheet: Units 5–7 inference (PDF)", by:"2 pages · sampling distributions, proportions, means, conditions, templates", u:"study-lab/AP-Stats-Units-5-7-Cheat-Sheet.pdf", p:"pdf", d:"Formulas, conditions, the four-step process, errors and power, interpretation templates and TI-84 commands on two printable pages."},
      {t:"Open the whole Unit 5 study lab", by:"Lessons, diagrams, formulas, explorers, generator and self-test on one page", u:"study-lab/unit-5/", p:"page", d:"Start here. Every idea with a formula, a picture, a worked example and practice that changes every time."},
      {t:"Unit 5: Which tool do I use?", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-5/#map", p:"lesson", d:""},
      {t:"Unit 5: Parameters, statistics, variability", by:"Parameters, statistics and sampling variability", u:"study-lab/unit-5/#params", p:"lesson", d:""},
      {t:"Unit 5: Bias and variability", by:"Unbiased estimators and variability", u:"study-lab/unit-5/#biasvar", p:"lesson", d:""},
      {t:"Unit 5: Sampling distribution of p̂", by:"Sampling distribution of a sample proportion p̂", u:"study-lab/unit-5/#phat", p:"lesson", d:""},
      {t:"Unit 5: p̂ simulator", by:"Sample proportion simulator", u:"study-lab/unit-5/#phatex", p:"interactive", d:""},
      {t:"Unit 5: Differences", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-5/#diff", p:"lesson", d:""},
      {t:"Unit 5: Top mistakes", by:"Top 10 mistakes (and the fix)", u:"study-lab/unit-5/#mistakes", p:"lesson", d:""},
      {t:"Unit 5: All formulas", by:"All Unit 5 formulas on one page", u:"study-lab/unit-5/#formulas", p:"formulas", d:""},
      {t:"Unit 5: Practice generator", by:"New numbers every click · instant check · step-by-step solutions", u:"study-lab/unit-5/#practice", p:"practice", d:""},
      {t:"Unit 5: Self-test", by:"Mixed problems, graded with solutions", u:"study-lab/unit-5/#test", p:"test", d:""},
      {t:"Open the whole Unit 6 study lab", by:"Lessons, diagrams, formulas, explorers, generator and self-test on one page", u:"study-lab/unit-6/", p:"page", d:"Start here. Every idea with a formula, a picture, a worked example and practice that changes every time."},
      {t:"Unit 6: Which procedure?", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-6/#map", p:"lesson", d:""},
      {t:"Unit 6: Confidence intervals", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-6/#ci", p:"lesson", d:""},
      {t:"Unit 6: One-proportion z interval", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-6/#oneci", p:"lesson", d:""},
      {t:"Unit 6: Confidence interval simulator", by:"What does 95% confidence mean? Build 100 intervals", u:"study-lab/unit-6/#ciex", p:"interactive", d:""},
      {t:"Unit 6: Confidence interval simulation", by:"Draw one sample at a time and watch about 95% of intervals capture p", u:"units-5-6/ci-simulation/", p:"interactive", d:""},
      {t:"Unit 6: Significance tests", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-6/#test", p:"lesson", d:""},
      {t:"Unit 6: p-value picture", by:"Interactive explorer", u:"study-lab/unit-6/#pvex", p:"interactive", d:""},
      {t:"Unit 6: Errors and power", by:"Type I and Type II errors, and power", u:"study-lab/unit-6/#errors", p:"lesson", d:""},
      {t:"Unit 6: Power Explorer", by:"Drag α and watch β and power change", u:"units-5-6/power-explorer/", p:"interactive", d:""},
      {t:"Unit 6: Two proportions", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-6/#two", p:"lesson", d:""},
      {t:"Unit 6: Top mistakes", by:"Top 10 mistakes (and the fix)", u:"study-lab/unit-6/#mistakes", p:"lesson", d:""},
      {t:"Unit 6: All formulas", by:"All Unit 6 formulas on one page", u:"study-lab/unit-6/#formulas", p:"formulas", d:""},
      {t:"Unit 6: Practice generator", by:"New numbers every click · instant check · step-by-step solutions", u:"study-lab/unit-6/#practice", p:"practice", d:""},
      {t:"Unit 6: Significance tests", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-6/#test", p:"lesson", d:""}
    ]},{title:"Folder 1 · Units 5 + 6 · Proportions", fold:"open", items:[
      {t:"Study guide: Sampling distributions of p̂ and x̄", by:"Definitions, step-by-step method, solved examples, study cards", u:"study/#sampdist", p:"study", d:"Center, spread and shape, the 10% condition and large counts."},
      {t:"1 · Sampling distribution of p̂", by:"Key ideas · simulation · 3 practice examples", u:"units-5-6/#t1", p:"topic", d:"Mean and SD of p̂, the 10% and large counts conditions, and probabilities about p̂."},
      {t:"1b · Sampling distribution of p̂₁ − p̂₂", by:"Book lesson · why variances add · 5 worked examples · exercises", u:"units-5-6/difference-of-proportions/", p:"topic", d:"Center, spread and shape of the difference of two sample proportions, and probabilities about it: the bridge to Topic 4."},
      {t:"Study guide: Confidence intervals for a proportion", by:"Definitions, step-by-step method, solved examples, study cards", u:"study/#ciprop", p:"study", d:"Construct, interpret and use a one-proportion z interval."},
      {t:"2 · Confidence interval for p", by:"Key ideas · 100-interval simulation · 3 examples", u:"units-5-6/#t2", p:"topic", d:"One-proportion z interval, interpreting the interval and the confidence level, margin of error and sample size."},
      {t:"2b · Confidence interval simulation", by:"One sample at a time · p̂, SE, ME worked out · 80–99%", u:"units-5-6/ci-simulation/", p:"interactive", d:"What “95% confident” means: build interval after interval from samples of a known p and count how many capture it."},
      {t:"Study guide: Significance tests for proportions", by:"Definitions, step-by-step method, solved examples, study cards", u:"study/#testprop", p:"study", d:"One- and two-sample z tests from hypotheses to conclusion."},
      {t:"3 · Significance test for p", by:"Key ideas · P-value simulation · 3 examples", u:"units-5-6/#t3", p:"topic", d:"Hypotheses, conditions with p₀, the z statistic, P-values, conclusions, Type I and II errors and power."},
      {t:"Study guide: Type I & II errors and power", by:"Definitions, step-by-step method, solved examples, study cards", u:"study/#errors", p:"study", d:"Errors in context, α, and what increases power."},
      {t:"3b · Power Explorer: α, β and power", by:"Drag α and watch β and power change on the graph and in a table", u:"units-5-6/power-explorer/", p:"interactive", d:"Two sampling distributions, one critical value: see the Type I / Type II trade-off and how n and the true p change power."},
      {t:"4 · Two proportions", by:"Key ideas · simulation · 2 examples", u:"units-5-6/#t4", p:"topic", d:"Sampling distribution of p̂₁ − p̂₂, two-proportion intervals and tests with pooling, and scope of inference."},
      {t:"Class handout: Units 5 + 6 (PDF)", by:"Key ideas and practice problems for all 4 topics, answer key at the end", u:"units-5-6/Units-5-and-6-Proportions-Handout.pdf", p:"pdf", d:"11 pages: print for class."}
    ]}]};
RESOURCES._u57 = {callout:`Each topic opens with the <b>key formulas and conditions</b>, then a <b>simulation</b>, then <b>practice examples with perfect answers</b>. Each folder ends with its class handout and the study guide pages for that topic.`, groups:[{title:"Study lab · Units 5 + 7 · Means", note:"Learn it, see it, test yourself", tone:"red", fold:"closed", items:[
      {t:"Class notes: Means unit (PDF)", by:"Notes, worked examples, practice with solutions, review and AP Exam guide · 73 pages", u:"study-lab/Means-Unit-Class-Notes.pdf", p:"pdf", d:"Topics 1–4: Normal review, sampling distributions of x̄ and the CLT, t intervals and tests (including paired data), and two-sample t. Calculator steps for TI-84, TI-Nspire and Desmos."},
      {t:"Cheat sheet: Units 5–7 inference (PDF)", by:"2 pages · sampling distributions, proportions, means, conditions, templates", u:"study-lab/AP-Stats-Units-5-7-Cheat-Sheet.pdf", p:"pdf", d:"Formulas, conditions, the four-step process, errors and power, interpretation templates and TI-84 commands on two printable pages."},
      {t:"Open the whole Unit 5 study lab", by:"Lessons, diagrams, formulas, explorers, generator and self-test on one page", u:"study-lab/unit-5/", p:"page", d:"Start here. Every idea with a formula, a picture, a worked example and practice that changes every time."},
      {t:"Unit 5: Which tool do I use?", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-5/#map", p:"lesson", d:""},
      {t:"Unit 5: Parameters, statistics, variability", by:"Parameters, statistics and sampling variability", u:"study-lab/unit-5/#params", p:"lesson", d:""},
      {t:"Unit 5: Bias and variability", by:"Unbiased estimators and variability", u:"study-lab/unit-5/#biasvar", p:"lesson", d:""},
      {t:"Unit 5: Sampling distribution of x̄ and the CLT", by:"Sampling distribution of a sample mean x̄ and the Central Limit Theorem", u:"study-lab/unit-5/#xbar", p:"lesson", d:""},
      {t:"Unit 5: CLT simulator", by:"Central Limit Theorem simulator", u:"study-lab/unit-5/#cltex", p:"interactive", d:""},
      {t:"Unit 5: Differences", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-5/#diff", p:"lesson", d:""},
      {t:"Unit 5: Top mistakes", by:"Top 10 mistakes (and the fix)", u:"study-lab/unit-5/#mistakes", p:"lesson", d:""},
      {t:"Unit 5: All formulas", by:"All Unit 5 formulas on one page", u:"study-lab/unit-5/#formulas", p:"formulas", d:""},
      {t:"Unit 5: Practice generator", by:"New numbers every click · instant check · step-by-step solutions", u:"study-lab/unit-5/#practice", p:"practice", d:""},
      {t:"Unit 5: Self-test", by:"Mixed problems, graded with solutions", u:"study-lab/unit-5/#test", p:"test", d:""},
      {t:"Open the whole Unit 7 study lab", by:"Lessons, diagrams, formulas, explorers, generator and self-test on one page", u:"study-lab/unit-7/", p:"page", d:"Start here. Every idea with a formula, a picture, a worked example and practice that changes every time."},
      {t:"Unit 7: Which procedure?", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-7/#map", p:"lesson", d:""},
      {t:"Unit 7: t distributions", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-7/#tdist", p:"lesson", d:""},
      {t:"Unit 7: t vs. z explorer", by:"t vs. z: see the heavier tails", u:"study-lab/unit-7/#tex", p:"interactive", d:""},
      {t:"Unit 7: One-sample t interval and test", by:"One-sample t interval and t test for μ", u:"study-lab/unit-7/#onet", p:"lesson", d:""},
      {t:"Unit 7: t calculator from data", by:"One-sample t calculator: paste data", u:"study-lab/unit-7/#tcalc", p:"interactive", d:""},
      {t:"Unit 7: Paired data", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-7/#paired", p:"lesson", d:""},
      {t:"Unit 7: Two-sample t", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-7/#twot", p:"lesson", d:""},
      {t:"Unit 7: Top mistakes", by:"Top 10 mistakes (and the fix)", u:"study-lab/unit-7/#mistakes", p:"lesson", d:""},
      {t:"Unit 7: All formulas", by:"All Unit 7 formulas on one page", u:"study-lab/unit-7/#formulas", p:"formulas", d:""},
      {t:"Unit 7: Practice generator", by:"New numbers every click · instant check · step-by-step solutions", u:"study-lab/unit-7/#practice", p:"practice", d:""},
      {t:"Unit 7: Self-test", by:"Mixed problems, graded with solutions", u:"study-lab/unit-7/#test", p:"test", d:""}
    ]},{title:"Folder 2 · Units 5 + 7 · Means", fold:"open", items:[
      {t:"Study guide: Sampling distributions of p̂ and x̄", by:"Definitions, step-by-step method, solved examples, study cards", u:"study/#sampdist", p:"study", d:"The Central Limit Theorem and when the sampling distribution of x̄ is approximately normal."},
      {t:"1 · Sampling distribution of x̄ and the CLT", by:"Key ideas · CLT simulation · 3 examples", u:"units-5-7/#t1", p:"topic", d:"Mean and SD of x̄, the Central Limit Theorem, and when a normal model is (and is not) appropriate."},
      {t:"Study guide: t intervals & t tests", by:"Definitions, step-by-step method, solved examples, study cards", u:"study/#tproc", p:"study", d:"One-sample, paired and two-sample t procedures."},
      {t:"2 · Confidence interval for μ (t interval)", by:"Key ideas · t vs. z and 100-interval simulations · 2 examples", u:"units-5-7/#t2", p:"topic", d:"Why t, finding t*, conditions, one-sample and paired t intervals, interpretation."},
      {t:"3 · Significance test for μ (t test)", by:"Key ideas · P-value on a t curve · 2 examples", u:"units-5-7/#t3", p:"topic", d:"One-sample and paired t tests: hypotheses, t statistic, df, P-value and conclusion."},
      {t:"4 · Two means (two-sample t)", by:"Key ideas · simulation · 3 examples", u:"units-5-7/#t4", p:"topic", d:"Two-sample t intervals and tests, calculator vs. conservative df, and paired vs. two-sample."},
      {t:"Study guide: Choosing the right procedure", by:"Definitions, step-by-step method, solved examples, study cards", u:"study/#choose", p:"study", d:"Interval or test, proportion or mean, one sample, two samples or paired."},
      {t:"Class handout: Units 5 + 7 (PDF)", by:"Key ideas and practice problems for all 4 topics, answer key at the end", u:"units-5-7/Units-5-and-7-Means-Handout.pdf", p:"pdf", d:"10 pages: print for class."}
    ]}]};
RESOURCES._u8 = {callout:RESOURCES._u56.callout, groups:[{title:"Study lab · Unit 8 · Chi-square", note:"Learn it, see it, test yourself", tone:"red", fold:"closed", items:[
      {t:"Class notes: Unit 8 chi-square (PDF)", by:"Notes, worked examples, practice with solutions, review and AP Exam guide · 66 pages", u:"study-lab/Unit-8-Chi-Square-Class-Notes.pdf", p:"pdf", d:"Topics 1–4: the χ² statistic and distributions, goodness of fit, expected counts and homogeneity, and independence with choosing the right test. Calculator steps for TI-84, TI-Nspire and Desmos."},
      {t:"Open the whole Unit 8 study lab", by:"Lessons, diagrams, formulas, explorers, generator and self-test on one page", u:"study-lab/unit-8/", p:"page", d:"Start here. Every idea with a formula, a picture, a worked example and practice that changes every time."},
      {t:"Unit 8: Which chi-square test?", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-8/#map", p:"lesson", d:""},
      {t:"Unit 8: χ² statistic and distribution", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-8/#chidist", p:"lesson", d:""},
      {t:"Unit 8: Goodness of fit", by:"Chi-square goodness-of-fit test", u:"study-lab/unit-8/#gof", p:"lesson", d:""},
      {t:"Unit 8: Goodness-of-fit calculator", by:"Interactive explorer", u:"study-lab/unit-8/#gofex", p:"interactive", d:""},
      {t:"Unit 8: Homogeneity and independence", by:"Lesson with formulas, diagrams and worked examples", u:"study-lab/unit-8/#twoway", p:"lesson", d:""},
      {t:"Unit 8: Two-way table calculator", by:"Interactive explorer", u:"study-lab/unit-8/#tabex", p:"interactive", d:""},
      {t:"Unit 8: Top mistakes", by:"Top 10 mistakes (and the fix)", u:"study-lab/unit-8/#mistakes", p:"lesson", d:""},
      {t:"Unit 8: All formulas", by:"All Unit 8 formulas on one page", u:"study-lab/unit-8/#formulas", p:"formulas", d:""},
      {t:"Unit 8: Practice generator", by:"New numbers every click · instant check · step-by-step solutions", u:"study-lab/unit-8/#practice", p:"practice", d:""},
      {t:"Unit 8: Self-test", by:"Mixed problems, graded with solutions", u:"study-lab/unit-8/#test", p:"test", d:""}
    ]},{title:"Folder 3 · Unit 8 · Chi-square tests", fold:"open", items:[
      {t:"1 · Goodness of fit (GOF) test", by:"Key ideas · fair-die simulation · χ² curve · 3 examples", u:"unit-8/#t1", p:"topic", d:"One sample, one categorical variable: expected counts, df = categories − 1, right-tail P-value and the follow-up."},
      {t:"2 · Test for homogeneity", by:"Key ideas · P-value on the χ² curve · 2 examples", u:"unit-8/#t2", p:"topic", d:"Several samples or treatments, one variable: expected = (row total)(column total)/table total, df = (r − 1)(c − 1)."},
      {t:"3 · Test for independence", by:"Key ideas · P-value on the χ² curve · 2 examples", u:"unit-8/#t3", p:"topic", d:"One sample, two variables: association, not cause and effect; independence vs. homogeneity."},
      {t:"4 · Which chi-square test?", by:"Key ideas · 2 examples", u:"unit-8/#t4", p:"topic", d:"Choosing GOF, homogeneity or independence from how the data were collected, and finding df."},
      {t:"Class handout: Unit 8 (PDF)", by:"Key ideas and practice problems for all 4 topics, answer key with perfect answers", u:"unit-8/Unit-8-Chi-Square-Handout.pdf", p:"pdf", d:"11 pages: print for class."}
    ]}]};
function kitHTML(keys){ const R={callout:RESOURCES._u56.callout, groups:keys.flatMap(k=>RESOURCES[k].groups)}; RESOURCES._kit=R; return resSection("_kit",""); }

// Beyond AP: college-level probability & statistics (Mrs. Zogovic)
RESOURCES._beyond = {
  callout: `<b>Going further:</b> these are free, college-level resources for students who want more probability and statistics than the AP course covers. Most need algebra; some (MIT, Harvard, Penn State) use calculus.`,
  groups: [
    {title:"Free college courses", items:[
      {t:"MIT 18.05: Introduction to Probability and Statistics", by:"Jeremy Orloff · MIT OpenCourseWare (Spring 2022)", u:"https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/", p:"free", d:"Full course: readings, problem sets with solutions and exams. Counting, Bayes, distributions, CLT, Bayesian and frequentist inference, regression."},
      {t:"Harvard Stat 110: Probability", by:"Joe Blitzstein · Harvard", u:"https://stat110.hsites.harvard.edu/", p:"free", d:"One of the most famous probability courses: lecture videos, handouts, practice exams and a free online version of the textbook."},
      {t:"Penn State STAT 414: Introduction to Probability Theory", by:"Penn State Eberly College of Science", u:"https://online.stat.psu.edu/stat414/", p:"free", d:"Complete online course notes with worked examples: counting, discrete and continuous distributions, joint distributions, moment-generating functions."}
    ]},
    {title:"Free textbooks", items:[
      {t:"Introduction to Probability, Statistics, and Random Processes", by:"Hossein Pishro-Nik · probabilitycourse.com", u:"https://www.probabilitycourse.com/", p:"free", d:"A complete college textbook online, with solved problems and videos. Great for Poisson, exponential, joint distributions and Bayesian statistics."},
      {t:"Introduction to Modern Statistics (OpenIntro)", by:"Çetinkaya-Rundel & Hardin · 2nd ed.", u:"https://openintro-ims.netlify.app/", p:"free", d:"College intro stats with a modern twist: multiple and logistic regression and lots of simulation-based inference (bootstrap and randomization tests)."},
      {t:"An Introduction to Statistical Learning", by:"James, Witten, Hastie & Tibshirani", u:"https://www.statlearning.com/", p:"free", d:"The classic gentle introduction to machine learning: regression, classification, resampling, trees. Free PDF, R and Python editions."},
      {t:"Think Stats", by:"Allen B. Downey · Green Tea Press", u:"https://greenteapress.com/thinkstats/", p:"free", d:"Probability and statistics learned by writing Python code on real data. Free to read online."},
      {t:"Think Bayes", by:"Allen B. Downey", u:"https://github.com/AllenDowney/ThinkBayes2", p:"free", d:"An introduction to Bayesian statistics using simple Python programs instead of heavy math."}
    ]},
    {title:"See it, play with it", items:[
      {t:"Seeing Theory", by:"Brown University", u:"https://seeing-theory.brown.edu/", p:"free", d:"Beautiful interactive visualizations: basic and compound probability, distributions, frequentist and Bayesian inference, regression."},
      {t:"StatKey", by:"Lock family · lock5stat.com", u:"https://www.lock5stat.com/StatKey/", p:"free", d:"Free web apps for bootstrap confidence intervals and randomization tests, plus theoretical distributions (normal, t, χ², F)."},
      {t:"Rossman/Chance Applet Collection", by:"Beth Chance & Allan Rossman · Cal Poly", u:"https://www.rossmanchance.com/applets/index2021.html", p:"free", d:"Applets for simulation, sampling distributions, Monty Hall and more."},
      {t:"3Blue1Brown: Bayes' theorem", by:"Grant Sanderson", u:"https://www.3blue1brown.com/lessons/bayes-theorem-quick", p:"free", d:"Visual lessons on Bayes' theorem and the medical-test paradox; follow the links to the full Bayes series."}
    ]},
    {title:"Free statistics software", items:[
      {t:"JASP", by:"University of Amsterdam", u:"https://jasp-stats.org/", p:"free", d:"Free, point-and-click statistics program (like SPSS): t-tests, ANOVA, regression, contingency tables, plus Bayesian versions of each."},
      {t:"R", by:"The R Project", u:"https://www.r-project.org/", p:"free", d:"The free programming language most statisticians use. Pair it with the free textbooks above."}
    ]}
  ]
};
