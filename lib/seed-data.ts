// Sample data for the demo.
// Company names are real recruiters at RVCE and similar Indian engineering colleges, so the demo
// looks like a real placement season. Everything else is made up: the seniors, their posts, the
// drive dates, cut-offs and skill lists. Round details are kept generic on purpose, so nothing
// reads as a real person's account or a company's actual test. Every row is stored with
// is_sample = true and the portal labels it "Sample".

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
  { id: "demo-student", email: "demo.finalyear@rvce.edu.in", name: "Demo Final Year", role: "student", programme_code: "CSE", batch: 2027 },
  { id: "demo-junior", email: "demo.junior@rvce.edu.in", name: "Demo Junior", role: "student", programme_code: "ECE", batch: 2029 },
  { id: "demo-admin", email: "demo.placementcell@rvce.edu.in", name: "Placement Cell (demo)", role: "admin", programme_code: null, batch: null },
] as const;

const ALL = ["AS", "AIML", "BT", "CH", "CV", "CSE", "CS-AI", "CY", "CD", "EEE", "ECE", "EIE", "ETE", "IEM", "ISE", "ME"];
const CS_CLUSTER = ["CSE", "ISE", "CS-AI", "CY", "CD", "AIML"];

export const SEED_POSTS: SeedPost[] = [
  {
    author: "Aditi Rao", category: "Internship", company: "L&T Construction", role: "Site engineering intern", location: "Bengaluru", year: 2025, programme: "CV", cgpa: 8.6,
    s: {
      selection: "Shortlist on CGPA, a written test on civil engineering basics (concrete technology, surveying, a little structural analysis), then a technical interview and a short HR conversation.",
      preparation: "Revised concrete technology and surveying from my 5th sem notes, and went through my mini project on a two-storey frame in STAAD again.",
      experience: "The interviewer asked me to explain how I would check the quality of concrete arriving at site, then moved to my project and asked why I picked those load combinations.",
      advice: "Know site basics, not just design: slump test, curing, reading a drawing. Be honest about what you haven't done. Carry a printed copy of your project summary. It helps you answer with numbers.",
      tips: "The season is long. I set fixed study hours and kept weekends for rest, which stopped me burning out by November.",
    },
  },
  {
    author: "Karthik Menon", category: "Placement", company: "Cisco", role: "Software engineer, networking", location: "Bengaluru", year: 2025, programme: "EIE", cgpa: 7.9,
    s: {
      selection: "Online test with aptitude, networking and OS MCQs, and coding questions. Then two technical interviews and a managerial round.",
      preparation: "Computer networks from a standard textbook (TCP/IP, subnetting, routing basics), C and data structures practice, and OS concepts like processes and threads.",
      experience: "The first interview was mostly networking: what happens when you type a URL, and how a switch differs from a router. The second had one coding question and questions on my embedded project.",
      advice: "Networking fundamentals matter as much as coding here. Practise subnetting by hand. Non-CS branches get through if the basics are solid. Lead with any hardware or embedded project you built yourself.",
      tips: "Rejections in the first two weeks felt personal. They aren't. Most of my friends got placed in the second half of the season.",
    },
  },
  {
    author: "Sneha Kulkarni", category: "Placement", company: "Biocon", role: "Quality trainee", location: "Bengaluru", year: 2025, programme: "BT", cgpa: 8.9,
    s: {
      selection: "Shortlist on CGPA, a written test on biotechnology and quality basics, a technical interview with the quality team, then HR.",
      preparation: "Revised bioprocess engineering, analytical techniques (HPLC, spectroscopy) and the basics of GMP and documentation. Went through my internship lab work again.",
      experience: "They asked what GMP means in practice and how I would handle a deviation found during a batch record review. Then questions on my fermentation project.",
      advice: "Learn the language of quality: deviation, CAPA, SOP, audit trail. Be ready to talk about lab work you actually did, step by step.",
      tips: "Don't compare offers in the class group every evening. Talk to one or two friends you trust and ignore the rest.",
    },
  },
  {
    author: "Rahul Shetty", category: "Internship", company: "Bosch", role: "Manufacturing engineering intern", location: "Bengaluru", year: 2025, programme: "ME", cgpa: 7.6,
    s: {
      selection: "Resume shortlist, an online test (aptitude plus manufacturing basics), then one technical interview.",
      preparation: "Manufacturing processes, metrology and quality basics. Went through my project on fixture design and read up on lean basics like 5S and OEE.",
      experience: "The interview was conversational. He gave me a scenario where a line keeps missing its output target and asked how I would find the cause.",
      advice: "Think in terms of data first: what would you measure before suggesting a fix. Show one project with a process improvement angle.",
      tips: "Sleep before test days matters more than one extra mock. I did worse on the one test I stayed up for.",
    },
  },
  {
    author: "Priya Nair", category: "Placement", company: "NVIDIA", role: "System software engineer", location: "Bengaluru", year: 2026, programme: "AIML", cgpa: 8.3,
    s: {
      selection: "Online test with C/C++ MCQs, aptitude and coding questions. Then technical interviews on C, operating systems and computer architecture, and a final round with the hiring manager.",
      preparation: "C pointers and memory, OS (scheduling, memory management, synchronisation), basic computer architecture, and medium-level DSA problems.",
      experience: "They went deep on fundamentals: what a race condition is and how to fix one, and how caches affect performance. My deep learning project came up, but mostly to ask how I sped up training.",
      advice: "Don't rely on ML buzzwords for systems roles. C and OS basics decide it. Be ready to write code without an IDE and explain each line.",
      tips: "Keep one thing outside placements going, like the gym or a weekly game. It kept my head clear between rounds.",
    },
  },
  {
    author: "Varun Hegde", category: "Placement", company: "Oracle", role: "Member of technical staff", location: "Bengaluru", year: 2026, programme: "CSE", cgpa: 9.1,
    s: {
      selection: "Online assessment with coding questions and CS fundamentals MCQs. Two technical interviews with live coding, and a final round on projects and basic system design.",
      preparation: "About 300 problems over the year, mostly medium. Revised OS, DBMS and computer networks from my notes the week before.",
      experience: "Interviews were fair. One round had a design question at a basic level: tables, APIs and how the pieces talk to each other. DBMS questions on indexing and normalisation came up twice.",
      advice: "Talk while you code. They cared about how I tested edge cases as much as the final solution. Don't skip DBMS for a database-heavy company.",
      tips: "Tell your family how the process works early, so every rejection doesn't become a long phone call.",
    },
  },
  {
    author: "Ananya Iyer", category: "Internship", company: "Hindustan Unilever", role: "Supply chain intern", location: "Bengaluru", year: 2024, programme: "CH", cgpa: 8.1,
    s: {
      selection: "Shortlist on CGPA and resume, an online test, a group discussion, then an interview with the supply chain team.",
      preparation: "Revised mass transfer and process control basics, read up on Six Sigma (DMAIC) and my plant visit notes.",
      experience: "Eight weeks at a factory. My project was mapping a packing line and suggesting ways to cut changeover time, which meant a lot of time on the shop floor with the operators.",
      advice: "Show you are comfortable on the shop floor: shifts, safety rules, early mornings. Write the internship result as a number on your resume as soon as you finish. You will forget the details later.",
      tips: "After a bad interview, write down what went wrong the same day, then let it go. Carrying it into the next one hurts more.",
    },
  },
  {
    author: "Mohammed Faiz", category: "Placement", company: "Boeing", role: "Associate engineer", location: "Bengaluru", year: 2024, programme: "AS", cgpa: 7.2,
    s: {
      selection: "Online test (aptitude, aerospace and mechanical basics), a technical interview and an HR round.",
      preparation: "Aerodynamics, aircraft structures and strength of materials notes, plus my final-year project on wing rib analysis in a CAD/FEA tool.",
      experience: "The technical interview was mostly about my project: why I chose that mesh, how I checked the results, what I would change. A few questions on materials used in aircraft.",
      advice: "Know your project end to end, including its limits. Basic CAD and FEA experience helps. Mention any workshop or lab work you actually did.",
      tips: "If you get shortlisted and rejected repeatedly, ask a senior to do a mock interview. Outside feedback found my blind spot fast.",
    },
  },
  {
    author: "Anonymous", anonymous: true, category: "Placement", company: "InMobi", role: "Software development engineer", location: "Bengaluru", year: 2025, programme: "CY", cgpa: 8.4,
    s: {
      selection: "Online coding test, two technical interviews with DSA and a little low-level design, and a final round with an engineering manager.",
      preparation: "DSA practice for about a year, revision of OS and networks, and one backend project I could explain in depth.",
      experience: "Interviewers wanted clean, working code and clear reasoning about complexity. The manager round was about a time a project went wrong and what I learnt.",
      advice: "Practise explaining one project in two minutes without jargon. Security projects are welcome, but be ready for the same DSA bar as everyone else.",
      tips: "Eat properly on test days. Back-to-back rounds can run past lunch and you won't think clearly on an empty stomach.",
    },
  },
  {
    author: "Deepika Gowda", category: "Placement", company: "Bosch", role: "Graduate engineer trainee", location: "Bengaluru", year: 2025, programme: "EEE", cgpa: 7.4,
    s: {
      selection: "Written test on aptitude and electrical basics, a technical interview, then HR.",
      preparation: "Electrical machines, power electronics and control systems from my notes, plus basic C for embedded questions.",
      experience: "The panel asked me to explain how a motor drive works and then asked about my project on battery monitoring. More about thinking than formulas.",
      advice: "Be honest about relocating. Trainee roles can be at any plant and they asked directly. Revise core subjects. Many of us had forgotten 3rd sem basics.",
      tips: "Your first offer doesn't have to be your dream job. It takes the pressure off and you interview better afterwards.",
    },
  },
  {
    author: "Nikhil Bhat", category: "Internship", company: "Hewlett Packard Enterprise", role: "Software engineering intern", location: "Bengaluru", year: 2025, programme: "ISE", cgpa: 8.7,
    s: {
      selection: "Online test (coding and CS fundamentals), then two technical interviews.",
      preparation: "DSA, OS and networking basics, and a small Python project using REST APIs.",
      experience: "Interviews were mostly about my project and fundamentals: how HTTP works, what a process is, and a medium coding question.",
      advice: "Have one project you can explain end to end. Interns who converted to full-time were the ones who wrote clear updates on their work every week.",
      tips: "Group discussions and HR rounds are where nerves show most. Practise speaking out loud, not just in your head.",
    },
  },
  {
    author: "Shreya Prakash", category: "Placement", company: "Skyworks", role: "Operations analyst", location: "Bengaluru", year: 2026, programme: "IEM", cgpa: 8.0,
    s: {
      selection: "Online test (aptitude, Excel, operations basics), a technical interview on supply chain and quality, then HR.",
      preparation: "Inventory models, forecasting methods (moving average, exponential smoothing), SPC and Excel Solver.",
      experience: "They gave me a small case on a supplier with frequent late deliveries and asked how I would decide what to do. I asked about the data first, which they liked.",
      advice: "Ask clarifying questions before solving. Excel Solver and pivot tables are worth an evening each.",
      tips: "Mute placement chat groups during exams. You'll see the important notices from the placement cell anyway.",
    },
  },
  {
    author: "Arjun Patil", category: "Placement", company: "Boeing", role: "Manufacturing engineer", location: "Bengaluru", year: 2026, programme: "ME", cgpa: 7.5,
    s: {
      selection: "Online test, technical interview, HR interview.",
      preparation: "Manufacturing processes, quality control, FMEA, GD&T basics and my internship report.",
      experience: "The technical round was mostly about root cause analysis. They gave a defect scenario and asked me to walk through 5 whys, then asked how I would stop it coming back.",
      advice: "Revise SPC and GD&T properly. Talk about any time you worked with your hands, even a college club project.",
      tips: "Celebrate friends' offers honestly. You'll want the same from them, and the season goes better as a group.",
    },
  },
  {
    author: "Lakshmi Srinivas", category: "Internship", company: "ZS Associates", role: "Business technology intern", location: "Pune", year: 2026, programme: "CD", cgpa: 9.0,
    s: {
      selection: "Online test (aptitude, logical reasoning and a little SQL), a case discussion and a technical interview.",
      preparation: "Case practice with seniors, guesstimates daily for three weeks, and SQL revision.",
      experience: "The case was about why sales of a product dropped in one region. The technical round was on my data project and a couple of SQL queries.",
      advice: "Keep math clean and round numbers. They care about the approach, not precision. Data science students should talk about projects in business terms.",
      tips: "It's normal to feel lost after a dream company rejects you. Take a day off, then pick the next three companies to target.",
    },
  },
  {
    author: "Rohit Joshi", category: "Placement", company: "Cisco", role: "Network engineer", location: "Bengaluru", year: 2026, programme: "ETE", cgpa: 8.2,
    s: {
      selection: "Online test (aptitude, networking, digital electronics), two technical interviews, and a managerial round.",
      preparation: "Computer networks in depth, a CCNA-level course I took in 6th sem, and basic Python scripting.",
      experience: "One interviewer drew a small network and asked how a packet gets from one host to another, step by step. Another asked about my project on network monitoring.",
      advice: "Lab work with real routers or simulators shows on your resume. Make your answer first, then the reasons. They cut people off who rambled.",
      tips: "Keep a simple tracker of every company: date, round, result. It stops the season from turning into a blur.",
    },
  },
  {
    author: "Fathima Zahra", category: "Placement", company: "Bosch", role: "Production planning trainee", location: "Bengaluru", year: 2026, programme: "IEM", cgpa: 7.8, status: "pending",
    flags: [{ kind: "compensation", section: "experience", quote: "6.5 LPA", suggestion: "Stipends and CTC figures are not shared on Gyan. Remove the number." }],
    s: {
      selection: "Shortlist, aptitude test, technical interview on production planning, HR.",
      preparation: "MRP, aggregate planning, and my internship work on changeover reduction.",
      experience: "Offer was 6.5 LPA with a relocation allowance. Interviewers asked practical questions about planning when a machine breaks down.",
      advice: "Know the difference between MPS and MRP and when you would use each.",
      tips: "If you're anxious, talk to someone: a friend, a senior, or the college counsellor. Many people quietly struggle in this season.",
    },
  },
  {
    author: "Siddharth Rao", category: "Internship", company: "InMobi", role: "SDE intern", location: "Bengaluru", year: 2025, programme: "CS-AI", cgpa: 8.8, status: "pending",
    flags: [{ kind: "test_questions", section: "selection", quote: "Given an array of n integers and k, return the maximum sum of a subarray of length k where", suggestion: "Describe the topic instead, for example \"one sliding-window array question\"." }],
    s: {
      selection: "OA with 2 questions. Q1: Given an array of n integers and k, return the maximum sum of a subarray of length k where no two chosen elements are adjacent. Q2 was a graph BFS question. Then two interviews.",
      preparation: "Sliding window and graph patterns, about 200 problems.",
      experience: "Interviews were medium difficulty. The interviewer helped when I got stuck.",
      advice: "Practise BFS and DFS variants. Start DSA in third semester, not fifth.",
      tips: "Prepare your introduction and two project stories once, properly. Repeating a practised story calms nerves in every interview.",
    },
  },
  {
    author: "Meghana Reddy", category: "Placement", company: "Hindustan Unilever", role: "Manufacturing trainee", location: "Bengaluru", year: 2025, programme: "ME", cgpa: 7.3,
    s: {
      selection: "Online test, group discussion, a technical interview, then a final interview with senior managers.",
      preparation: "Time study, line balancing and plant layout basics, plus my manufacturing processes notes.",
      experience: "They asked how I would reduce walking distance in a packing cell and how I would get operators on board with a change. The final round was about leadership in college activities.",
      advice: "Core engineering basics are enough. If you did an industrial visit, talk about what you observed there. GD: speak early, summarise at the end.",
      tips: "Don't chase every company. Applying to roles you don't want wastes energy you'll need later.",
    },
  },
  {
    author: "Tejas Murthy", category: "Placement", company: "NVIDIA", role: "ASIC verification engineer", location: "Bengaluru", year: 2024, programme: "ECE", cgpa: 8.0,
    s: {
      selection: "Online test on digital electronics, Verilog and aptitude, then technical interviews and a hiring manager round.",
      preparation: "Digital design (FSMs, timing, flip-flops), Verilog, and basics of verification. Revised my VLSI lab work.",
      experience: "They asked me to design a small FSM on paper and then asked how I would test it. Questions on setup and hold time came up in both rounds.",
      advice: "Digital design fundamentals decide it. Do one Verilog project properly instead of three shallow ones.",
      tips: "Results sometimes come late at night. Decide in advance that you'll check in the morning and get some sleep.",
    },
  },
  {
    author: "Kavya Bhandari", category: "Internship", company: "L&T Construction", role: "Planning intern", location: "Bengaluru", year: 2026, programme: "CV", cgpa: 7.7,
    s: {
      selection: "Interview only, after a CGPA shortlist.",
      preparation: "Construction planning (CPM/PERT), quantity estimation and MS Project basics from my course.",
      experience: "Eight weeks in a project planning office. I updated a schedule in MS Project and tracked material quantities against progress.",
      advice: "Interns get real work. Ask for a problem on day one. Site visits are part of the job, so plan for travel.",
      tips: "Remember that placements are one step, not the whole career. Plenty of seniors switched roles within two years.",
    },
  },
];

// Drives. Pay bands are left out because these are real companies and any figure here would be made up.
export const SEED_DRIVES = [
  { company: "InMobi", role: "Software development engineer", category: "Placement", offer_type: "Open Dream", ctc_band: null, drive_date: "2027-01-06", min_cgpa: 7.5, max_backlogs: 0, allowed: CS_CLUSTER, must: ["Data structures and algorithms", "Java", "SQL"], nice: ["Cloud", "Docker", "Git"], summary: "Backend engineering on high-traffic ad and consumer platforms. Strong DSA and one well-understood backend project." },
  { company: "Oracle", role: "Member of technical staff", category: "Placement", offer_type: "Dream", ctc_band: null, drive_date: "2027-01-08", min_cgpa: 7.5, max_backlogs: 0, allowed: [...CS_CLUSTER, "ECE"], must: ["Data structures and algorithms", "Java", "SQL"], nice: ["Operating systems", "Cloud", "Git"], summary: "Product development on database and cloud services. Interviews lean on DSA, DBMS and operating systems." },
  { company: "Hewlett Packard Enterprise", role: "Software engineering intern", category: "Internship", offer_type: "Regular", ctc_band: null, drive_date: "2027-01-13", min_cgpa: 7.0, max_backlogs: 0, allowed: [...CS_CLUSTER, "ECE", "EEE", "ETE"], must: ["Data structures and algorithms", "Python", "Computer networks"], nice: ["Cloud", "Docker", "Git"], summary: "Six-month internship on infrastructure and cloud software, with a chance of a full-time offer." },
  { company: "NVIDIA", role: "System software engineer", category: "Placement", offer_type: "Open Dream", ctc_band: null, drive_date: "2027-01-15", min_cgpa: 8.0, max_backlogs: 0, allowed: ["CSE", "ISE", "CS-AI", "AIML", "ECE", "ETE", "EIE", "EEE"], must: ["C++", "Operating systems", "Data structures and algorithms"], nice: ["Embedded systems", "Deep learning", "Python"], summary: "Low-level software for GPUs: drivers, performance and tooling. C/C++, operating systems and computer architecture." },
  { company: "Cisco", role: "Software engineer, networking", category: "Placement", offer_type: "Dream", ctc_band: null, drive_date: "2027-01-20", min_cgpa: 7.5, max_backlogs: 0, allowed: ["ECE", "ETE", "EIE", "EEE", "CSE", "ISE"], must: ["Computer networks", "C programming", "Data structures and algorithms"], nice: ["Python", "Operating systems", "Embedded systems"], summary: "Software for routers and switches. Networking fundamentals, C and problem solving." },
  { company: "Bosch", role: "Graduate engineer trainee, manufacturing", category: "Placement", offer_type: "Regular", ctc_band: null, drive_date: "2027-01-27", min_cgpa: 7.0, max_backlogs: 0, allowed: ["IEM", "ME", "AS", "EEE"], must: ["Lean manufacturing", "Quality control", "Production planning"], nice: ["Root cause analysis", "ERP (SAP)", "AutoCAD"], summary: "Rotational trainee programme across production, quality and planning in an automotive components plant." },
  { company: "Skyworks", role: "Operations and supply chain analyst", category: "Placement", offer_type: "Regular", ctc_band: null, drive_date: "2027-02-02", min_cgpa: 7.0, max_backlogs: 0, allowed: ["IEM", "ECE", "ME"], must: ["Supply chain management", "Excel", "Statistics"], nice: ["SQL", "Power BI", "Six Sigma"], summary: "Planning and supplier performance analysis for semiconductor operations. Data-heavy, works with global teams." },
  { company: "Boeing", role: "Associate engineer", category: "Placement", offer_type: "Dream", ctc_band: null, drive_date: "2027-02-05", min_cgpa: 7.5, max_backlogs: 0, allowed: ["ME", "AS", "IEM"], must: ["SolidWorks", "Root cause analysis", "Quality control"], nice: ["Lean manufacturing", "Python", "Project management"], summary: "Design and manufacturing engineering support for aircraft structures and systems." },
  { company: "Biocon", role: "Quality trainee", category: "Placement", offer_type: "Regular", ctc_band: null, drive_date: "2027-02-09", min_cgpa: 7.0, max_backlogs: 0, allowed: ["BT", "CH"], must: ["GMP", "Quality control", "Statistics"], nice: ["Root cause analysis", "Excel"], summary: "Quality control and assurance in biologics manufacturing: documentation, deviations and lab testing." },
  { company: "Hindustan Unilever", role: "Supply chain management trainee", category: "Placement", offer_type: "Dream", ctc_band: null, drive_date: "2027-01-11", min_cgpa: 7.5, max_backlogs: 0, allowed: ["CH", "IEM", "ME", "BT"], must: ["Supply chain management", "Communication", "Excel"], nice: ["Six Sigma", "Production planning", "Statistics"], summary: "Factory and supply chain rotations leading to a line management role. Group discussion and leadership rounds." },
  { company: "L&T Construction", role: "Graduate engineer trainee, civil", category: "Placement", offer_type: "Regular", ctc_band: null, drive_date: "2027-01-18", min_cgpa: 6.5, max_backlogs: 0, allowed: ["CV"], must: ["Structural analysis", "AutoCAD", "Project management"], nice: ["Cost estimation", "Excel"], summary: "Site execution and planning on infrastructure and building projects. Transferable across sites." },
  { company: "ZS Associates", role: "Business technology analyst", category: "Placement", offer_type: "Dream", ctc_band: null, drive_date: "2026-12-29", min_cgpa: 7.5, max_backlogs: 0, allowed: ALL, must: ["SQL", "Case solving", "Excel"], nice: ["Python", "Power BI", "Statistics"], summary: "Data and technology work for consulting clients, many in pharma. Aptitude, case and technical rounds." },
] as const;

/** A sample resume for trying the ranking without uploading anything. Made up. */
export const SAMPLE_RESUME = `Ishaan Verma
ishaan.verma@example.com | +91 98450 12345 | linkedin.com/in/ishaan-example
B.E. Computer Science and Engineering, RV College of Engineering, 2023-2027
CGPA: 8.12 / 10

SKILLS
Java, Python, SQL, Git, Docker, Excel, Power BI, Statistics, Data structures and algorithms

EXPERIENCE
Software engineering intern, Lumen Retail Tech, Bengaluru (Jun-Jul 2026)
- Built two REST endpoints in Java for the order service and wrote their tests
- Cut a slow report query from 9 s to 1.2 s by adding an index and rewriting a join in SQL
- Containerised a batch job with Docker and moved it onto the team's scheduler

PROJECTS
Campus event booking app (2025)
- Python and SQL back end with Git-based team workflow; 600 students used it for fest registrations
Placement trend dashboard (2025)
- Cleaned five years of anonymised offer data in Python (pandas) and built a Power BI dashboard with statistics on branch-wise trends
Movie recommendation model (2024)
- Machine learning course project: collaborative filtering in Python on a public ratings dataset

CERTIFICATIONS
AWS Cloud Practitioner
Competitive programming: 300+ problems on data structures and algorithms

ACHIEVEMENTS
Finalist, inter-college hackathon on campus logistics (2025)
`;
