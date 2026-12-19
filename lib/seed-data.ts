// Sample data for the demo. Every company and every person here is made up.

import type { Sections } from "./post-sections.ts";

type SeedPost = {
  author: string;
  anonymous?: boolean;
  category: "Placement" | "Internship";
  company: string;
  role: string;
  location: string;
  year: number;
  programme: string;
  cgpa?: number;
  status?: "published" | "pending";
  flags?: { kind: string; section: string; quote: string; suggestion: string }[];
  s: Sections;
};

export const SEED_USERS = [
  { id: "demo-student", email: "demo.student@rvce.edu.in", name: "Demo Student", role: "student", programme_code: "IEM", batch: 2027 },
  { id: "demo-junior", email: "demo.junior@rvce.edu.in", name: "Demo Junior", role: "student", programme_code: "IEM", batch: 2029 },
  { id: "demo-admin", email: "placement.cell@rvce.edu.in", name: "Placement Cell", role: "admin", programme_code: null, batch: null },
] as const;

export const SEED_POSTS: SeedPost[] = [
  {
    author: "Aditi Rao", category: "Internship", company: "Northline Analytics", role: "Supply chain analyst intern", location: "Bengaluru", year: 2025, programme: "IEM", cgpa: 8.6,
    s: {
      selection: "Online test (45 min): aptitude, a short Excel case where you clean a sales sheet and build a pivot, and 10 SQL output questions. Then a group discussion on whether quick commerce is sustainable. One technical interview (mostly about my inventory project) and a short HR round.",
      preparation: "Operations research notes from 5th sem, two Excel case books, and SQL practice on joins and GROUP BY. Did three mock GDs with friends the week before.",
      experience: "Interviewer went deep into my EOQ project, asked why I assumed constant demand and what I would change for seasonal items. Friendly panel, about 35 minutes.",
      advice: "Know every number on your resume. They care more about how you reason about a messy dataset than fancy tools.",
      tips: "Keep a one-page sheet of your projects with the numbers. Read it before every interview.",
    },
  },
  {
    author: "Karthik Menon", category: "Placement", company: "Kestrel Systems", role: "Process engineer", location: "Hosur", year: 2025, programme: "IEM", cgpa: 7.9,
    s: {
      selection: "Resume shortlist, then an online test with aptitude and basic industrial engineering (line balancing, a time study calculation, control chart reading). Technical interview with two engineers from the plant, then HR.",
      preparation: "Revised work study and quality control from the textbook, redid line balancing problems by hand. Read about their product line on the website.",
      experience: "Technical round was about my Kaizen project during the summer internship: what the baseline cycle time was, how I measured it, and what changed. They also asked me to draw a fishbone diagram for a late-delivery problem on the spot.",
      advice: "If you have shop-floor experience, lead with it. They asked nothing about coding.",
      tips: "Carry a printed resume. Two of us were asked to walk through it line by line.",
    },
  },
  {
    author: "Sneha Kulkarni", category: "Placement", company: "Meridian Consulting Group", role: "Associate consultant", location: "Bengaluru", year: 2025, programme: "IEM", cgpa: 8.9,
    s: {
      selection: "CGPA cut-off, then a written case and guesstimate round (60 min). Two case interviews back to back, then a partner fit interview.",
      preparation: "Practised about 40 cases with a partner over six weeks. Guesstimates every day for a month. Kept a log of mistakes and frameworks that didn't fit.",
      experience: "First case was a profitability case for a regional dairy brand. Second was a market entry case for an EV charging company. The partner round was about why consulting and a time I changed someone's mind.",
      advice: "Structure out loud. They stopped me twice to ask why I chose a branch of the issue tree, so be ready to defend it.",
      tips: "Find a case partner early. Solo prep doesn't prepare you for being interrupted.",
    },
  },
  {
    author: "Rahul Shetty", category: "Internship", company: "Tidewater Logistics", role: "Supply chain intern", location: "Chennai", year: 2025, programme: "ME", cgpa: 7.6,
    s: {
      selection: "Online test (aptitude plus 15 logistics basics questions), then one interview with the warehouse operations manager.",
      preparation: "Read up on warehouse KPIs (fill rate, order cycle time, inventory turns). Went through my ME project on conveyor layout again.",
      experience: "Interview was conversational. He gave me a scenario where a warehouse misses same-day dispatch 20% of the time and asked how I would find the cause.",
      advice: "Think in terms of data first: what would you measure before suggesting a fix.",
      tips: "Non-IEM students can get these roles. Show one project with a process improvement angle.",
    },
  },
  {
    author: "Priya Nair", category: "Placement", company: "Harbor Labs", role: "Data analyst", location: "Bengaluru", year: 2026, programme: "IEM", cgpa: 8.3,
    s: {
      selection: "Online test: 20 aptitude, 2 SQL queries to write, and 10 statistics MCQs (p-values, confidence intervals). Then a take-home: a CSV of app sessions and three questions to answer in a short deck. Two interviews: one on the take-home, one with the hiring manager.",
      preparation: "SQL window functions, a statistics refresher from my DOE course, and two Kaggle notebooks to get comfortable with pandas again.",
      experience: "The take-home review was the main round. They pushed on one chart where I had used averages and asked whether the median told a different story. It did.",
      advice: "Write down your assumptions in the take-home. They asked about every one.",
      tips: "IEM statistics and OR courses are enough for analyst roles if you can also write SQL.",
    },
  },
  {
    author: "Varun Hegde", category: "Placement", company: "Quill Software", role: "Software engineer", location: "Bengaluru", year: 2026, programme: "CSE", cgpa: 9.1,
    s: {
      selection: "Online assessment: 3 coding questions in 90 minutes (one array, one graph, one DP). Two technical interviews with live coding, and a hiring manager round on projects and system design basics.",
      preparation: "About 300 problems over the year, mostly medium. Revised OS, DBMS and computer networks from my notes the week before.",
      experience: "Interviews were fair. Second round had a design question for a URL shortener at a basic level: tables, APIs, and how to handle collisions.",
      advice: "Talk while you code. They cared about how I tested edge cases as much as the final solution.",
      tips: "Don't skip DBMS. Two people I know were rejected on normalisation questions.",
    },
  },
  {
    author: "Ananya Iyer", category: "Internship", company: "Copperleaf Foods", role: "Operations excellence intern", location: "Mysuru", year: 2024, programme: "IEM", cgpa: 8.1,
    s: {
      selection: "Shortlist on CGPA and resume, then a single interview with the plant's continuous improvement lead.",
      preparation: "Revised Six Sigma basics (DMAIC, process capability) and my 5S project from the industrial visit.",
      experience: "Two months at the packaging line. I ran a value stream map of the biscuit line and found a changeover step that took 40 minutes, which we cut to about 25 with SMED.",
      advice: "Show you are comfortable on the shop floor. Safety shoes, shifts, early mornings: they asked if I was okay with all of it.",
      tips: "Write the internship result as a number on your resume as soon as you finish. You will forget the details later.",
    },
  },
  {
    author: "Mohammed Faiz", category: "Placement", company: "Ashoka Auto Components", role: "Graduate engineer trainee", location: "Bidadi", year: 2024, programme: "ME", cgpa: 7.2,
    s: {
      selection: "Aptitude and technical test (manufacturing processes, strength of materials, basic quality), then a technical interview and an HR round on the same day.",
      preparation: "Manufacturing processes and metrology notes, plus a few videos on press shop operations since they make sheet metal parts.",
      experience: "Technical interview had a lot of questions about my final-year project on fixture design and a few about OEE.",
      advice: "Know what OEE is and how to calculate it. It came up in both rounds.",
      tips: "Core companies value hands-on projects. Mention any workshop or lab work you actually did.",
    },
  },
  {
    author: "Anonymous", anonymous: true, category: "Placement", company: "Vantage FinServ", role: "Risk analyst", location: "Bengaluru", year: 2025, programme: "IEM", cgpa: 8.4,
    s: {
      selection: "Online test with quant, probability and a short Excel modelling exercise. Then a technical interview on statistics and a final round with the risk team lead.",
      preparation: "Probability from a standard interview book, regression from my statistics course, and Excel shortcuts.",
      experience: "They asked me to explain logistic regression to someone non-technical and then asked how I would check if a model was still working six months later.",
      advice: "Be clear on the basics: variance, correlation versus causation, overfitting. Nothing fancy.",
      tips: "Practise explaining one project in two minutes without jargon.",
    },
  },
  {
    author: "Deepika Gowda", category: "Placement", company: "Deccan Steel Works", role: "Management trainee, planning", location: "Ballari", year: 2025, programme: "IEM", cgpa: 7.4,
    s: {
      selection: "Written test on aptitude, production planning and basic operations research (a transportation problem and an LP formulation). Group discussion, then a panel interview.",
      preparation: "Solved past OR problems from the course, revised MRP and capacity planning.",
      experience: "Panel asked how I would plan production when a blast furnace goes down for maintenance. It was more about thinking than formulas.",
      advice: "Be honest about relocating. The plant is not in a city and they asked directly.",
      tips: "GD: speak early, summarise at the end. Don't fight for airtime.",
    },
  },
  {
    author: "Nikhil Bhat", category: "Internship", company: "Harbor Labs", role: "Data analyst intern", location: "Remote", year: 2025, programme: "ISE", cgpa: 8.7,
    s: {
      selection: "Online test (SQL and Python), then one technical interview with a senior analyst.",
      preparation: "SQL on joins and window functions, pandas groupby and merge, and one dashboard project in Tableau.",
      experience: "Interview was mostly about the Tableau dashboard: who the user was and what decision it helped make.",
      advice: "Have one analysis project where you can explain the business question, not just the code.",
      tips: "Interns who converted to full-time were the ones who wrote clear summaries of their work every week.",
    },
  },
  {
    author: "Shreya Prakash", category: "Placement", company: "Tidewater Logistics", role: "Supply chain analyst", location: "Bengaluru", year: 2026, programme: "IEM", cgpa: 8.0,
    s: {
      selection: "Online test (aptitude, Excel, supply chain basics), a case round on network design, then HR.",
      preparation: "Inventory models, forecasting methods (moving average, exponential smoothing), and Excel Solver.",
      experience: "Case round: where to put a new warehouse to serve three cities. I set it up as a weighted distance problem and they liked that I asked about delivery time targets first.",
      advice: "Ask clarifying questions before solving. They expect it in the case round.",
      tips: "Excel Solver is worth an evening. It showed up in the test and the case.",
    },
  },
  {
    author: "Arjun Patil", category: "Placement", company: "Kestrel Systems", role: "Quality engineer", location: "Hosur", year: 2026, programme: "ME", cgpa: 7.5,
    s: {
      selection: "Online test, technical interview, HR interview.",
      preparation: "Quality control, FMEA, control charts, and my internship report.",
      experience: "Technical round was mostly about root cause analysis. They gave a defect scenario on a welded bracket and asked me to walk through 5 whys.",
      advice: "Revise SPC properly. They asked me what an out-of-control pattern looks like even when all points are inside limits.",
      tips: "Same company as last year's process engineer role, and the test pattern was almost the same.",
    },
  },
  {
    author: "Lakshmi Srinivas", category: "Internship", company: "Meridian Consulting Group", role: "Summer analyst", location: "Bengaluru", year: 2026, programme: "CD", cgpa: 9.0,
    s: {
      selection: "Resume shortlist, a guesstimate round, and two case interviews.",
      preparation: "Case practice with seniors and a case book. Guesstimates daily for three weeks.",
      experience: "Guesstimate was the number of two-wheeler service centres in Bengaluru. Case was a cost reduction case for a hospital chain.",
      advice: "Keep math clean and round numbers. They don't care about precision, they care about the approach.",
      tips: "Data science students can absolutely apply for consulting. Mention analysis projects in business terms.",
    },
  },
  {
    author: "Rohit Joshi", category: "Placement", company: "Northline Analytics", role: "Business analyst", location: "Bengaluru", year: 2026, programme: "IEM", cgpa: 8.2,
    s: {
      selection: "Online test (aptitude, SQL, Excel), a case presentation round, and a final interview with the analytics manager.",
      preparation: "SQL practice, Power BI for one portfolio dashboard, and two business case books.",
      experience: "Case presentation: given a churn dataset summary, recommend three actions. Twenty minutes to prepare, ten to present.",
      advice: "Make your recommendation first, then the reasons. They cut people off who started with methodology.",
      tips: "A clean Power BI dashboard on your resume gets you talked about in interviews.",
    },
  },
  {
    author: "Fathima Zahra", category: "Placement", company: "Copperleaf Foods", role: "Production planning executive", location: "Mysuru", year: 2026, programme: "IEM", cgpa: 7.8, status: "pending",
    flags: [{ kind: "compensation", section: "experience", quote: "6.5 LPA", suggestion: "Stipends and CTC figures are not shared on Gyan. Remove the number." }],
    s: {
      selection: "Shortlist, aptitude test, technical interview on production planning, HR.",
      preparation: "MRP, aggregate planning, and my internship work on changeover reduction.",
      experience: "Offer was 6.5 LPA with a relocation allowance. Interviewers were plant managers and asked practical questions.",
      advice: "Know the difference between MPS and MRP and when you would use each.",
      tips: "Plant roles move fast; offers came the same evening.",
    },
  },
  {
    author: "Siddharth Rao", category: "Internship", company: "Quill Software", role: "SDE intern", location: "Bengaluru", year: 2025, programme: "ISE", cgpa: 8.8, status: "pending",
    flags: [{ kind: "test_questions", section: "selection", quote: "Given an array of n integers and k, return the maximum sum of a subarray of length k where", suggestion: "Describe the topic instead, for example \"one sliding-window array question\"." }],
    s: {
      selection: "OA with 2 questions. Q1: Given an array of n integers and k, return the maximum sum of a subarray of length k where no two chosen elements are adjacent. Q2 was a graph BFS question. Then two interviews.",
      preparation: "Sliding window and graph patterns, about 200 problems.",
      experience: "Interviews were medium difficulty. The interviewer helped when I got stuck.",
      advice: "Practise BFS and DFS variants.",
      tips: "Start DSA in third semester, not fifth.",
    },
  },
  {
    author: "Meghana Reddy", category: "Placement", company: "Ashoka Auto Components", role: "Graduate engineer trainee, IE", location: "Bidadi", year: 2025, programme: "IEM", cgpa: 7.3,
    s: {
      selection: "Aptitude test, technical interview (work study, plant layout), HR.",
      preparation: "Time study, line balancing and plant layout from the IEM syllabus.",
      experience: "They asked me to calculate the standard time for a job given observed time, rating and allowances. Then a question on how I would reduce walking distance in a cell.",
      advice: "IEM basics are enough here. Practise the numericals.",
      tips: "If you did an industrial visit, talk about what you observed there. They liked that.",
    },
  },
  {
    author: "Tejas Murthy", category: "Placement", company: "Harbor Labs", role: "Data analyst", location: "Bengaluru", year: 2024, programme: "ECE", cgpa: 8.0,
    s: {
      selection: "Online test with SQL and aptitude, take-home analysis, two interviews.",
      preparation: "SQL from scratch over a month, then statistics basics.",
      experience: "The take-home was a retail dataset. They asked why I removed outliers and what would happen if I hadn't.",
      advice: "Non-CS branches get through if the SQL is solid.",
      tips: "Do one end-to-end analysis project with a clear question and a recommendation.",
    },
  },
  {
    author: "Kavya Bhandari", category: "Internship", company: "Deccan Steel Works", role: "Planning intern", location: "Ballari", year: 2026, programme: "IEM", cgpa: 7.7,
    s: {
      selection: "Interview only, after a CGPA shortlist.",
      preparation: "Production planning and an LP model I had built in the OR course using Excel Solver.",
      experience: "Eight weeks in the planning office. Built a simple Excel model to sequence rolling mill orders, which the team still uses.",
      advice: "They give real work to interns. Ask for a problem on day one.",
      tips: "Living near the plant is basic. Plan for it.",
    },
  },
];

export const SEED_DRIVES = [
  { company: "Kestrel Systems", role: "Process engineer", category: "Placement", offer_type: "Regular", ctc_band: "6-9 LPA", drive_date: "2027-01-12", min_cgpa: 7.0, max_backlogs: 0, allowed: ["IEM", "ME", "CH"], must: ["Lean manufacturing", "Excel", "Root cause analysis"], nice: ["Simulation modelling", "Six Sigma", "SQL"], summary: "Improve cycle time and quality on an electronics assembly line. Mostly shop-floor work with daily data from the line." },
  { company: "Northline Analytics", role: "Business analyst", category: "Placement", offer_type: "Dream", ctc_band: "10-14 LPA", drive_date: "2027-01-08", min_cgpa: 7.5, max_backlogs: 0, allowed: ["AS", "AIML", "BT", "CH", "CV", "CSE", "CS-AI", "CY", "CD", "EEE", "ECE", "EIE", "ETE", "IEM", "ISE", "ME"], must: ["SQL", "Excel", "Statistics"], nice: ["Python", "Power BI", "Case solving"], summary: "Turn client sales and supply data into weekly recommendations. Heavy on SQL and presenting to non-technical teams." },
  { company: "Tidewater Logistics", role: "Supply chain analyst intern", category: "Internship", offer_type: "Regular", ctc_band: "Stipend 30-50k", drive_date: "2027-01-20", min_cgpa: 7.0, max_backlogs: 0, allowed: ["IEM", "ME", "CV"], must: ["Supply chain management", "Excel", "Inventory management"], nice: ["Demand forecasting", "SQL", "Power BI"], summary: "Six-month internship in network planning. Forecast demand for three regional warehouses and track inventory health." },
  { company: "Ashoka Auto Components", role: "Graduate engineer trainee, operations", category: "Placement", offer_type: "Regular", ctc_band: "4-6 LPA", drive_date: "2027-02-03", min_cgpa: 6.5, max_backlogs: 1, allowed: ["ME", "IEM", "AS"], must: ["Production planning", "Lean manufacturing", "Quality control"], nice: ["AutoCAD", "Time and motion study", "ERP (SAP)"], summary: "Rotational trainee programme across press shop, welding and assembly. Ends in a planning or quality role." },
  { company: "Meridian Consulting Group", role: "Associate consultant", category: "Placement", offer_type: "Open Dream", ctc_band: "14-20 LPA", drive_date: "2026-12-28", min_cgpa: 8.0, max_backlogs: 0, allowed: ["AS", "AIML", "BT", "CH", "CV", "CSE", "CS-AI", "CY", "CD", "EEE", "ECE", "EIE", "ETE", "IEM", "ISE", "ME"], must: ["Case solving", "Excel", "Communication"], nice: ["Statistics", "Business analysis", "Power BI"], summary: "Generalist consulting for manufacturing and retail clients. Case interviews decide the offer." },
  { company: "Harbor Labs", role: "Data analyst", category: "Placement", offer_type: "Dream", ctc_band: "9-12 LPA", drive_date: "2027-01-15", min_cgpa: 7.0, max_backlogs: 0, allowed: ["CSE", "ISE", "CD", "AIML", "CS-AI", "IEM", "ECE"], must: ["SQL", "Python", "Statistics"], nice: ["Tableau", "Machine learning", "Git"], summary: "Product analytics for a consumer app: experiment analysis, dashboards and ad hoc SQL." },
  { company: "Copperleaf Foods", role: "Operations excellence intern", category: "Internship", offer_type: "Regular", ctc_band: "Stipend 20-30k", drive_date: "2027-01-27", min_cgpa: 6.5, max_backlogs: 0, allowed: ["IEM", "ME", "CH", "BT"], must: ["Six Sigma", "Excel", "Root cause analysis"], nice: ["Value stream mapping", "Statistics"], summary: "Two-month plant internship running an improvement project on a packaging line." },
  { company: "Quill Software", role: "Software engineer", category: "Placement", offer_type: "Open Dream", ctc_band: "18-24 LPA", drive_date: "2026-12-30", min_cgpa: 7.5, max_backlogs: 0, allowed: ["CSE", "ISE", "CS-AI", "CY", "CD", "AIML", "ECE"], must: ["Data structures and algorithms", "Java", "SQL"], nice: ["Cloud", "Docker", "Git"], summary: "Backend engineering on a payments platform. Java services, SQL databases, cloud deployment." },
  { company: "Deccan Steel Works", role: "Management trainee, planning", category: "Placement", offer_type: "Regular", ctc_band: "5-7 LPA", drive_date: "2027-02-10", min_cgpa: 6.0, max_backlogs: 0, allowed: ["IEM", "ME", "CH", "EEE"], must: ["Production planning", "Operations research", "Excel"], nice: ["ERP (SAP)", "Cost estimation", "Project management"], summary: "Production planning for rolling mills at an integrated steel plant. Based at the plant." },
  { company: "Vantage FinServ", role: "Risk analyst", category: "Placement", offer_type: "Dream", ctc_band: "10-13 LPA", drive_date: "2027-01-22", min_cgpa: 8.0, max_backlogs: 0, allowed: ["AS", "AIML", "BT", "CH", "CV", "CSE", "CS-AI", "CY", "CD", "EEE", "ECE", "EIE", "ETE", "IEM", "ISE", "ME"], must: ["Statistics", "Excel", "SQL"], nice: ["Python", "R", "Machine learning"], summary: "Credit risk analytics: monitor loan portfolios and build simple scorecards with the modelling team." },
] as const;

/** A sample resume for trying the ranking without uploading anything. Made up. */
export const SAMPLE_RESUME = `Ishaan Verma
ishaan.verma@example.com | +91 98450 12345 | linkedin.com/in/ishaan-example
B.E. Industrial Engineering and Management, RV College of Engineering, 2023-2027
CGPA: 8.12 / 10

SKILLS
Excel (pivot tables, Solver), SQL, Python (pandas), Minitab, Power BI, AutoCAD

EXPERIENCE
Operations intern, Ashwath Precision Parts, Peenya (Jun-Jul 2026)
- Ran a Kaizen project on the CNC cell: cut changeover time from 42 to 27 minutes using SMED
- Built a daily OEE tracker in Excel used by the shift supervisors
- Mapped the bracket line with value stream mapping and found two non-value-adding inspections

PROJECTS
Warehouse slotting optimisation (OR course, 2025)
- Formulated an integer programming model in Python (PuLP) to reduce picker travel by 18%
Demand forecasting for a campus canteen (2025)
- Compared moving average and exponential smoothing on 6 months of sales data; reduced waste estimate by 12%
Ergonomic assessment of lab workstations (2024)
- RULA scores for 12 workstations; proposed two layout changes

CERTIFICATIONS
Six Sigma Yellow Belt
SQL for Data Analysis (online course)

ACHIEVEMENTS
Finalist, inter-college case competition on supply chain resilience (2025)
`;
