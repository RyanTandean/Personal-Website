import type { ImageMetadata } from "astro";
import uwaterlooLogo from "../assets/logos/uwaterloo_logo.jpg";
import electriumLogo from "../assets/logos/electrium_mobility_logo.jpg";
import kumonLogo from "../assets/logos/kumon_canada_logo.jpg";

/** Month precision is all the timeline needs. `m` is 1–12. */
export interface YearMonth {
  y: number;
  m: number;
}

/** Keys into the `--c-*` org colour tokens in global.css. */
export type OrgColour = "honda" | "uw" | "electrium" | "kumon";

export interface Role {
  title: string;
  org: string;
  colour: OrgColour;
  /** A logo image, or short text shown in a tile when there is no logo yet. */
  logo: { image: ImageMetadata; alt: string } | { text: string };
  start: YearMonth;
  end: YearMonth;
  /** Row label in the timeline (Fig. 1). */
  timelineLabel: string;
  /** Optional handwritten note beside the timeline bar. */
  timelineNote?: string;
  summary: string;
  points: string[];
  tools: string[];
  /** Optional handwritten note on the entry. Only real, shareable facts. */
  note?: string;
}

export interface Term {
  label: string;
  start: YearMonth;
  end: YearMonth;
}

// Newest first.
export const roles: Role[] = [
  {
    title: "Data Science Co-op, AI Team",
    org: "Honda Canada, IT department",
    colour: "honda",
    logo: { text: "HONDA" },
    start: { y: 2026, m: 9 },
    end: { y: 2026, m: 12 },
    timelineLabel: "Honda Canada",
    summary:
      "Worked on an entity resolution model, data governance, and pipeline automation on the AI team.",
    points: [
      "Worked on an entity resolution model (XGBoost, scikit-learn) that decides whether two person records in master data management should be merged.",
      "Planned the model's next phase: refactoring its pipeline, retraining to improve recall, and adding AI governance and monitoring.",
      "Worked on data governance in IBM Knowledge Catalog, including simplifying a metadata comparison report (Python, JavaScript, HTML).",
      "Worked on automating the data pipeline behind a Tableau dashboard that compares team capacity with hours logged in Jira and Tempus.",
    ],
    tools: [
      "Python", "scikit-learn", "XGBoost", "IBM Cloud Pak for Data", "IBM Knowledge Catalog",
      "OpenScale", "Tableau", "Jira", "JavaScript", "HTML",
    ],
  },
  {
    title: "Research Assistant, Transportation Systems",
    org: "University of Waterloo, Systems Design Engineering",
    colour: "uw",
    logo: { image: uwaterlooLogo, alt: "University of Waterloo logo" },
    start: { y: 2026, m: 1 },
    end: { y: 2026, m: 4 },
    timelineLabel: "UW research",
    summary:
      "Analyzed EV charging behaviour using survey data, discrete choice modelling, and high-performance simulation.",
    points: [
      "Processed and validated a 700+ respondent EV charging survey dataset, resolving data quality issues and standardizing variables across subsets for statistical modelling.",
      "Investigated key drivers of EV charging behaviour through statistical analysis to validate and refine model assumptions.",
      "Developed and validated discrete choice models to predict charging decisions, quantifying the effects of price, charger power, and trip characteristics.",
      "Optimized a single-day EV charging simulation from about 25 minutes to under 1 minute, then extended it into a multi-day convergence loop while keeping sub-minute performance.",
    ],
    tools: ["Python", "pandas", "NumPy", "statsmodels"],
    note: "25 min → <1 min!",
  },
  {
    title: "Project Team Member, Relief Buddy",
    org: "WE Accelerate: Microsoft Azure & AI stream",
    colour: "uw",
    logo: { image: uwaterlooLogo, alt: "University of Waterloo logo" },
    start: { y: 2025, m: 5 },
    end: { y: 2025, m: 8 },
    timelineLabel: "WE Accelerate",
    summary:
      "Delivered industry research and designed solutions using Azure cloud and AI services for a client.",
    points: [
      "Identified and analyzed key industry challenges to develop actionable client recommendations, delivered in a final report.",
      "Applied AZ-900 and AI-900 cloud and AI concepts to propose technical solutions that shaped the report.",
      "Led a virtual team presentation of key research findings for the final demonstration.",
    ],
    tools: ["Azure", "Data analysis"],
    note: "led the final demo",
  },
  {
    title: "Firmware Team Member",
    org: "Electrium Mobility",
    colour: "electrium",
    logo: { image: electriumLogo, alt: "Electrium Mobility logo" },
    start: { y: 2024, m: 9 },
    end: { y: 2025, m: 4 },
    timelineLabel: "Electrium",
    timelineNote: "design team, during 1A/1B →",
    summary:
      "Built embedded UI and hardware prototypes for a bike computer, and improved how the firmware team collaborates.",
    points: [
      "Developed a user interface in C with LVGL for a bike computer, implementing button-based screen interactions in ESP-IDF.",
      "Designed, assembled, and troubleshot hardware prototypes using microcontrollers, wiring, and breadboards.",
      "Introduced GitHub-based version control, making collaboration, code management, and documentation easier.",
    ],
    tools: ["C", "ESP-IDF", "LVGL", "Git"],
    note: "got the team on Git",
  },
  {
    title: "Marking Assistant",
    org: "Kumon Canada",
    colour: "kumon",
    logo: { image: kumonLogo, alt: "Kumon Canada logo" },
    start: { y: 2020, m: 12 },
    end: { y: 2024, m: 6 },
    timelineLabel: "Kumon",
    summary:
      "Supported student learning through individual guidance and data-informed feedback to senior staff.",
    points: [
      "Mentored students by balancing guidance with independent work, encouraging problem-solving.",
      "Tracked and analyzed student performance data to identify learning challenges and reported findings to senior staff.",
    ],
    tools: ["Data analysis"],
    note: "3.5 years!",
  },
];

// School, shown as hatched bars so the gaps between roles make sense.
export const terms: Term[] = [
  { label: "high school", start: { y: 2020, m: 9 }, end: { y: 2024, m: 6 } },
  { label: "1A", start: { y: 2024, m: 9 }, end: { y: 2024, m: 12 } },
  { label: "1B", start: { y: 2025, m: 1 }, end: { y: 2025, m: 4 } },
  { label: "2A", start: { y: 2025, m: 9 }, end: { y: 2025, m: 12 } },
  { label: "2B", start: { y: 2026, m: 5 }, end: { y: 2026, m: 8 } },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatRange(start: YearMonth, end: YearMonth): string {
  return `${MONTHS[start.m - 1]} ${start.y} – ${MONTHS[end.m - 1]} ${end.y}`;
}
