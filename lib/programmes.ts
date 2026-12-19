export type Programme = { code: string; name: string; degree: string; status: "live" | "coming_soon"; sort: number };

// RVCE's 16 B.E. programmes are live at launch. M.Tech and MCA are listed so the
// placement cell can switch them on later from the admin page, with no code change.
export const PROGRAMMES: Programme[] = [
  ["AS", "Aerospace Engineering"],
  ["AIML", "Artificial Intelligence and Machine Learning"],
  ["BT", "Biotechnology"],
  ["CH", "Chemical Engineering"],
  ["CV", "Civil Engineering"],
  ["CSE", "Computer Science and Engineering"],
  ["CS-AI", "Computer Science and Engineering (AI and ML)"],
  ["CY", "Computer Science and Engineering (Cyber Security)"],
  ["CD", "Computer Science and Engineering (Data Science)"],
  ["EEE", "Electrical and Electronics Engineering"],
  ["ECE", "Electronics and Communication Engineering"],
  ["EIE", "Electronics and Instrumentation Engineering"],
  ["ETE", "Electronics and Telecommunication Engineering"],
  ["IEM", "Industrial Engineering and Management"],
  ["ISE", "Information Science and Engineering"],
  ["ME", "Mechanical Engineering"],
]
  .map(([code, name], i): Programme => ({ code, name, degree: "B.E.", status: "live", sort: i }))
  .concat([
    { code: "MTECH", name: "M.Tech (all specialisations)", degree: "M.Tech", status: "coming_soon" as const, sort: 100 },
    { code: "MCA", name: "Master of Computer Applications", degree: "MCA", status: "coming_soon" as const, sort: 101 },
  ]);

export const programmeName = (code: string | null | undefined) =>
  PROGRAMMES.find((p) => p.code === code)?.name ?? code ?? "";
