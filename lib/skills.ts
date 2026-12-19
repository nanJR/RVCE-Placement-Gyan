// The skill vocabulary that resumes and JDs are mapped onto.
// The AI maps free text ("built dashboards in PowerBI") onto these canonical names,
// and plain code does the matching, so every score can be explained.
//
// family: skills in the same family give partial credit for each other
// (a JD asking for "SQL" is partly met by a resume showing "PostgreSQL").

export type Skill = { name: string; family: string; aliases: string[] };

const S = (name: string, family: string, aliases: string[] = []): Skill => ({ name, family, aliases });

export const SKILLS: Skill[] = [
  // Industrial engineering and operations
  S("Lean manufacturing", "lean", ["lean", "lean principles", "muda", "waste reduction"]),
  S("Six Sigma", "lean", ["six sigma", "dmaic", "green belt", "yellow belt", "black belt"]),
  S("Kaizen", "lean", ["kaizen", "continuous improvement"]),
  S("5S", "lean", ["5s", "5-s"]),
  S("Value stream mapping", "lean", ["value stream mapping", "vsm"]),
  S("Time and motion study", "work-study", ["time study", "motion study", "work study", "method study", "time and motion"]),
  S("Line balancing", "work-study", ["line balancing", "assembly line balancing"]),
  S("Ergonomics", "work-study", ["ergonomics", "rula", "reba", "workstation design"]),
  S("Facility layout", "work-study", ["facility layout", "plant layout", "layout design"]),
  S("Production planning", "operations", ["production planning", "ppc", "mrp", "capacity planning", "scheduling"]),
  S("Inventory management", "supply-chain", ["inventory management", "inventory control", "eoq", "safety stock", "abc analysis"]),
  S("Demand forecasting", "supply-chain", ["demand forecasting", "forecasting", "time series forecasting"]),
  S("Supply chain management", "supply-chain", ["supply chain", "scm", "procurement", "sourcing"]),
  S("Logistics", "supply-chain", ["logistics", "warehousing", "distribution", "transportation planning"]),
  S("Quality control", "quality", ["quality control", "spc", "statistical process control", "control charts", "qc"]),
  S("Root cause analysis", "quality", ["root cause analysis", "rca", "fishbone", "ishikawa", "5 whys", "fmea"]),
  S("Operations research", "optimisation", ["operations research", "linear programming", "integer programming", "optimization", "optimisation", "lp model"]),
  S("Simulation modelling", "simulation", ["simulation", "discrete event simulation", "arena", "flexsim", "anylogic", "simio"]),
  S("Project management", "management", ["project management", "pert", "cpm", "gantt", "ms project"]),
  S("Cost estimation", "management", ["cost estimation", "costing", "cost analysis", "engineering economics"]),
  S("ERP (SAP)", "erp", ["sap", "sap mm", "sap pp", "erp", "sap s/4hana"]),

  // Analytics
  S("Excel", "spreadsheets", ["excel", "ms excel", "advanced excel", "pivot tables", "vlookup", "xlookup", "spreadsheets"]),
  S("VBA", "spreadsheets", ["vba", "excel macros", "macros"]),
  S("SQL", "databases", ["sql", "mysql", "postgresql", "postgres", "sqlite", "t-sql", "pl/sql"]),
  S("Power BI", "bi", ["power bi", "powerbi", "dax"]),
  S("Tableau", "bi", ["tableau"]),
  S("Statistics", "statistics", ["statistics", "hypothesis testing", "regression", "anova", "doe", "design of experiments", "minitab"]),
  S("Python", "programming", ["python", "pandas", "numpy"]),
  S("R", "programming", ["r programming", "rstudio", "tidyverse"]),
  S("Machine learning", "ml", ["machine learning", "scikit-learn", "sklearn", "classification model", "random forest", "xgboost"]),
  S("Deep learning", "ml", ["deep learning", "tensorflow", "pytorch", "keras", "cnn", "neural network"]),
  S("Data visualisation", "bi", ["data visualisation", "data visualization", "matplotlib", "seaborn", "dashboards"]),

  // Software
  S("Java", "programming", ["java", "spring boot"]),
  S("C++", "programming", ["c++", "cpp", "stl"]),
  S("JavaScript", "web", ["javascript", "typescript", "js", "node.js", "nodejs", "react", "next.js"]),
  S("Data structures and algorithms", "dsa", ["data structures", "algorithms", "dsa", "leetcode", "competitive programming"]),
  S("Git", "devtools", ["git", "github", "version control"]),
  S("Cloud", "cloud", ["aws", "azure", "gcp", "google cloud", "cloud computing"]),
  S("Docker", "cloud", ["docker", "kubernetes", "containers"]),
  S("C programming", "systems", ["c programming", "c language", "embedded c"]),
  S("Operating systems", "systems", ["operating systems", "linux", "multithreading", "os concepts"]),
  S("Computer networks", "networking", ["computer networks", "networking", "tcp/ip", "ccna", "routing and switching"]),

  // Electronics
  S("Embedded systems", "embedded", ["embedded systems", "microcontrollers", "arduino", "rtos", "firmware"]),
  S("Digital design", "vlsi", ["digital design", "verilog", "vhdl", "vlsi", "rtl design"]),

  // Mechanical and design
  S("AutoCAD", "cad", ["autocad"]),
  S("Structural analysis", "civil", ["structural analysis", "staad", "staad pro", "etabs"]),
  S("SolidWorks", "cad", ["solidworks", "creo", "catia", "fusion 360", "3d modelling", "3d modeling"]),

  // Life sciences
  S("GMP", "pharma", ["gmp", "good manufacturing practice", "glp", "capa"]),

  // Professional
  S("Communication", "soft", ["communication", "presentation skills", "public speaking"]),
  S("Case solving", "consulting", ["case study", "case competition", "case interview", "guesstimates", "market sizing"]),
  S("Business analysis", "consulting", ["business analysis", "requirements gathering", "process mapping", "bpmn"]),
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#/.\s-]/g, " ").replace(/\s+/g, " ").trim();

const byName = new Map(SKILLS.map((s) => [norm(s.name), s]));
const byAlias = new Map<string, Skill>();
for (const s of SKILLS) for (const a of [s.name, ...s.aliases]) byAlias.set(norm(a), s);

/** Map any spelling onto a canonical skill name; unknown skills pass through trimmed. */
export function canonical(raw: string): string {
  const n = norm(raw);
  return byName.get(n)?.name ?? byAlias.get(n)?.name ?? raw.trim();
}

export const familyOf = (name: string) => byName.get(norm(name))?.family ?? null;

export const SKILL_NAMES = SKILLS.map((s) => s.name);

/**
 * Rule-based finder used when the AI is switched off: scans each line for any alias.
 * Word-boundary matching keeps "r" or "js" from matching inside other words.
 */
export function findSkillsInLine(line: string): string[] {
  const text = ` ${norm(line)} `;
  const found = new Set<string>();
  for (const [alias, skill] of byAlias) {
    if (alias.length < 2) continue;
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(^|[^a-z0-9+#])${escaped}([^a-z0-9+#]|$)`).test(text)) found.add(skill.name);
  }
  return [...found];
}
