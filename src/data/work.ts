// Everything shown as a one-line row with a pop-up behind it: projects,
// healthcare work, Claude skills, live pages and recent repositories. All three
// view modes read from here, so a row says the same thing everywhere.
//
// To add a project, add it to data/projects.ts; it appears with its tagline.
// Add an entry to NOTES below for a tighter one-liner and "how it works" steps.
import type { SitePage } from "../lib/github";
import { claudeSkills, projects, HEALTHCARE_PROJECT_IDS, type ClaudeSkill, type GitHubRepo, type Project } from "./projects";

export type LinkKind = "live" | "code" | "article" | "video";

export interface WorkLink {
  kind: LinkKind;
  label: string;
  href: string;
}

export interface WorkItem {
  id: string;
  title: string;
  /** Shorter name for the row. */
  short?: string;
  /** The one line shown in the row. */
  line: string;
  /** Small text at the right of the row: a status, a kind or a date. */
  status?: string;
  /** Green dot: something is running right now that a visitor can open or a client is using. */
  live?: boolean;
  category: string;
  description: string;
  how: string[];
  /** Titled lists, used for the longer story behind a job. */
  groups?: { title: string; items: string[] }[];
  facts: { metric: string; value: string }[];
  tags: string[];
  links: WorkLink[];
  image?: string;
  /** Shown above the links, for example "Password protected". */
  note?: string;
}

const PAGES = "https://chiranjeevbitm.github.io";
const REPO = "https://github.com/chiranjeevbitm";

// ---------- Projects ----------

/** `short` is the row's name where the full title is too long for one line. */
const NOTES: Record<string, { short?: string; line: string; how?: string[] }> = {
  "ap-invoice-hold-resolution": {
    short: "AP Invoice Holds",
    line: "Agents that find out why a supplier invoice is stuck",
    how: [
      "A held invoice comes in with its hold code, and an orchestrator picks the right specialist out of six agents.",
      "That agent compares the purchase order, goods receipt and invoice to find what doesn't match.",
      "The report streams to the analyst section by section, with a source for each finding.",
      "An email agent drafts the message to the supplier, ready for the analyst to send.",
    ],
  },
  "medallion-agentic-pipeline": {
    short: "Medallion Pipeline",
    line: "From a business question to clean data and a report",
    how: [
      "You ask a question about raw retail CSV files.",
      "Agents profile the data and write mapping rules for the Bronze, Silver and Gold layers.",
      "Work stops at three gates where a person edits, approves or rejects the rules.",
      "Approved rules run in DuckDB, and totals are checked against a separate pandas calculation.",
      "A reporter agent writes the summary with KPIs, charts and the SQL behind them.",
    ],
  },
  "doctor-appointment-form": {
    short: "Arogya Rx",
    line: "A printed prescription in about 30 seconds, in English and Hindi",
    how: [
      "The patient gets a token and their vitals are entered, with red flags shown at once.",
      "The doctor taps a diagnosis template or searches 205,507 medicines, including Jan Aushadhi prices.",
      "Allergies and duplicate drugs are checked before anything prints.",
      "It prints on the clinic's own letterhead, and Hindi dose timings go to the patient on WhatsApp.",
    ],
  },
  "arogya-rx-dr-deepak": {
    short: "Arogya Rx, clinic build",
    line: "One system for a clinic's whole day, from booking to billing",
    how: [
      "Patients book online or on WhatsApp and can send photos of old prescriptions and reports.",
      "Reception runs the 14-day appointment book and the token queue.",
      "The doctor writes the prescription by template, search or Hinglish voice, with allergy and interaction checks.",
      "It is printed, saved as PDF or sent on WhatsApp, and joins the patient's timeline and bill.",
    ],
  },
  "itm-hospital-hms": {
    line: "Runs a whole hospital, from OPD to discharge",
    how: [
      "Reception registers the patient and adds them to the doctor's queue.",
      "The doctor records a coded diagnosis by typing or dictation, and admits to a ward when needed.",
      "Ward teams chart vitals with NEWS2 scores, while pharmacy and lab work from the same record.",
      "Discharge papers come out as PDFs. Only the patient's care team can edit clinical notes.",
    ],
  },
  "arogya-ai-pulse-abdm": {
    short: "Arogya AI Pulse",
    line: "Connects hospitals to India's national digital health network",
    how: [
      "A hospital's software calls one gateway instead of building the ABDM integration itself.",
      "The patient creates or signs in to an ABHA with Aadhaar, a mobile number or an ABHA address.",
      "They type the OTP themselves, and it is never stored.",
      "The hospital's records are then linked to that health ID.",
    ],
  },
  "reel-factory": {
    short: "Reel Factory",
    line: "A daily finance topic, turned into a Hindi reel",
    how: [
      "A scheduled task picks a timely finance or consumer-rule topic.",
      "It writes a Hindi script of about 170 words and voices it in one take.",
      "Animated cards are rendered, and a check looks for frozen frames and timing problems.",
      "The finished reel waits until a person says \"post\".",
    ],
  },
  "guardian-observability-sdks": {
    short: "Guardian SDKs",
    line: "Safety checks and tracing for LLM apps, by config",
    how: [
      "The app's call is wrapped in runner.guarded(), with no change to its own logic.",
      "Checks run for toxicity, hallucination, jailbreaks, relevance, schema and more.",
      "Each tenant's policy decides whether to pass, warn or block, and the verdict is saved.",
      "Every request is logged to MLflow with tokens, cost and failures, and personal data masked.",
    ],
  },
  "shalvi-deepak-wedding-invite": {
    short: "Wedding Invitation",
    line: "An invitation that plays like a short film as you scroll",
    how: [
      "Scrolling plays two films frame by frame on a canvas, so they stay smooth on iPhones.",
      "A Three.js journey then moves through a scene for each of the eight functions.",
      "Guests scratch to reveal the date, add events to their calendar and reply on WhatsApp.",
      "Slower phones get lighter effects, and reduced-motion users get a plain fade.",
    ],
  },
  "ascend-agentic-harness": {
    line: "Takes a vague problem to tested, shipped software",
    how: [
      "Orchestrate: the problem becomes a plan, which has to pass a Plan Gate.",
      "Build: one module at a time, with the tests written first.",
      "Validate: results are checked before anything ships.",
      "Every fixed step runs in tested Python; only judgement is left to the model.",
    ],
  },
  "ai-drawing-diff-pipeline": {
    line: "Marks what changed between two engineering drawings",
    how: [
      "Both revisions are rendered and checked for quality.",
      "A planning agent splits each sheet into matching sections.",
      "Text changes and shape changes are found on two parallel paths, using OCR and vision models.",
      "Each finding is verified and given a confidence score, then marked on a PDF for review.",
    ],
  },
  "sitamarhi-health": {
    short: "Sitamarhi Health Portal",
    line: "Maternal and child health for one block, at a glance",
    how: [
      "Staff sign in as a supervisor, ANM or ASHA worker.",
      "The home screen shows the block's key figures next to the district average.",
      "Separate pages cover antenatal care, anaemia cases and deliveries.",
      "Sub-centres that are falling behind are listed first, by severity.",
    ],
  },
  shikshak: {
    short: "Shikshak Sahayak",
    line: "Lesson plans, quizzes and textbooks for Bihar's teachers",
    how: [
      "A teacher picks a class and topic, and gets a lesson plan mapped to SCERT standards.",
      "Quizzes are generated from the same topic.",
      "A chatbot answers questions and drafts school letters in Hindi or English.",
      "Government notices are collected in one feed, next to BSEB textbooks for Class 1 to 8.",
    ],
  },
  crag: {
    line: "Search over documents and images that checks its own results",
    how: [
      "Router: decides where the question should go.",
      "Retriever: finds the closest passages in your files.",
      "Grader: throws out passages that don't answer the question.",
      "Web search: fills the gap when the files fall short.",
      "Generator: writes the answer from what is left.",
    ],
  },
  rdvconet: { short: "RDVCoNet", line: "Reads chest X-rays for COVID-19, published by Elsevier", how: [
      "A chest X-ray goes through three pretrained networks: VGG16, ResNet50 and DenseNet.",
      "What each one learned is combined into a single ensemble.",
      "The ensemble gives the final classification.",
    ] },
  "enhanced-img": { line: "Turns a rough idea into a better prompt for image models" },
  medguardian: {
    line: "An SOS button for doctors facing violence at work",
    how: [
      "In normal use the app shows cases, contacts and a doctors' community.",
      "Holding SOS starts a 3-2-1 countdown, so it can't go off by accident.",
      "The emergency screen shows the response unit's arrival time and a lawyer's contact, updated live.",
      "Afterwards the doctor can fill in an FIR template and follow the legal case.",
    ],
  },
  "resume-builder": { short: "AI Resume Builder", line: "Writes resumes that applicant tracking systems can read" },
  "leadership-insight": {
    line: "Answers and charts from a company's annual filings",
    how: [
      "Filings are read in parallel, with OCR for scanned pages.",
      "The text is split, embedded and stored in a FAISS index.",
      "A question pulls the most relevant passages, and the model answers from those only.",
      "When there are numbers, a second model call turns them into a Plotly chart.",
    ],
  },
  "english-quest": { short: "English Quest", line: "Found savings in 1,050+ purchase lines for one firm" },
  "doctors-profile": {
    short: "Arogya Clinic website",
    line: "A physician's clinic website with booking and WhatsApp",
    how: [
      "Patients read about the doctor and the services on offer.",
      "They fill in a booking form, which reaches the clinic by email.",
      "Or they tap once to message the clinic on WhatsApp.",
    ],
  },
  "copilot-core-sdk": {
    line: "The engine for building AI copilots that many teams can share",
    how: [
      "A team brings its own tools and domain context; the engine does the rest.",
      "Each request runs a loop: observe, plan, execute, validate.",
      "Steps that don't depend on each other run in parallel, about 2x faster.",
      "A step only counts as done when a check confirms it.",
    ],
  },
  "revit-copilot-agent": {
    line: "An AI assistant that works inside Autodesk Revit",
    how: [
      "The chat sits in a panel inside Revit.",
      "The agent looks up Revit's real API live, so it can't invent commands.",
      "It writes a script and runs it on the open model in one step that can be rolled back.",
      "The user reviews the change, then keeps it or undoes it.",
    ],
  },
};

// Cover images that are real screenshots or accurate diagrams. The other covers
// are decorative artwork made for the old cards, so the pop-up leaves them out.
const PICTURES = new Set([
  "ap-invoice-hold-resolution",
  "medallion-agentic-pipeline",
  "doctor-appointment-form",
  "arogya-rx-dr-deepak",
  "guardian-observability-sdks",
  "shalvi-deepak-wedding-invite",
  "ascend-agentic-harness",
  "ai-drawing-diff-pipeline",
  "sitamarhi-health",
]);

const LIVE_STATUS = /live|production|clinic use|running/i;

export function projectItem(p: Project): WorkItem {
  const links: WorkLink[] = [];
  if (p.links.demo) links.push({ kind: "live", label: "Open live site", href: p.links.demo });
  const code = p.githubUrl ?? p.links.github;
  if (code) links.push({ kind: "code", label: "Code on GitHub", href: code });
  if (p.links.article) links.push({ kind: "article", label: "Read the article", href: p.links.article });
  return {
    id: p.id,
    title: p.title,
    short: NOTES[p.id]?.short,
    line: NOTES[p.id]?.line ?? p.tagline,
    status: p.status,
    live: !!p.status && LIVE_STATUS.test(p.status),
    category: p.category,
    description: p.description,
    how: NOTES[p.id]?.how ?? [],
    facts: p.impact,
    tags: p.tags,
    links,
    image: PICTURES.has(p.id) ? p.image : undefined,
  };
}

const byId = (id: string) => projects.find((p) => p.id === id);

/** Healthcare work beyond the four main systems, shown under them. */
const HEALTHCARE_MORE_IDS = ["sitamarhi-health", "doctors-profile", "medguardian", "rdvconet"];

export const healthcareItems: WorkItem[] = HEALTHCARE_PROJECT_IDS.flatMap((id) => {
  const p = byId(id);
  return p ? [{ ...projectItem(p), category: "Healthcare" }] : [];
});

const nikshay: WorkItem = {
  id: "nikshay-automation",
  title: "Nikshay Portal Automation",
  line: "Does the repeat data entry on the government's TB portal",
  category: "Healthcare",
  description:
    "A Playwright and Python tool that automates work on Nikshay, the Indian government's TB portal, with five workers running in parallel.",
  how: [],
  facts: [
    { metric: "Workers", value: "5 in parallel" },
    { metric: "Portal", value: "Nikshay (TB)" },
  ],
  tags: ["Healthcare", "Playwright", "Python", "Automation"],
  links: [],
};

export const healthcareMoreItems: WorkItem[] = [
  ...HEALTHCARE_MORE_IDS.flatMap((id) => {
    const p = byId(id);
    return p ? [{ ...projectItem(p), category: "Healthcare" }] : [];
  }),
  nikshay,
];

const healthcareIds = new Set([...HEALTHCARE_PROJECT_IDS, ...HEALTHCARE_MORE_IDS]);

/** Everything outside healthcare. RDVCoNet is listed here too, as machine learning. */
export const projectItems: WorkItem[] = projects
  .filter((p) => !healthcareIds.has(p.id) || p.id === "rdvconet")
  .map(projectItem);

// ---------- Claude skills ----------

const SKILL_LINES: Record<string, string> = {
  "product-demo-video": "Turns app screenshots into a finished product demo video",
  "work-graph": "A searchable memory of everything done with Claude",
  "interior-walkthrough": "Turns a phone video of a home into an interior-design pack",
  "reel-studio": "Researches, scripts and renders a reel in one command",
  "n8n-mcp-bridge": "Lets Claude run n8n workflows as tools",
};

function skillItem(s: ClaudeSkill): WorkItem {
  const links: WorkLink[] = [];
  if (s.demo) links.push({ kind: "video", label: "Watch a sample", href: s.demo });
  links.push({ kind: "code", label: "Code on GitHub", href: s.github });
  return {
    id: s.name,
    title: s.name,
    line: SKILL_LINES[s.name] ?? s.summary,
    status: s.kind,
    category: `Claude ${s.kind}`,
    description: s.summary,
    how: s.highlights,
    facts: [],
    tags: s.tags,
    links,
    image: s.poster,
  };
}

export const skillItems: WorkItem[] = claudeSkills.map(skillItem);

// ---------- Live pages ----------

/** A page is either a folder of the main Pages site ("" is its front page) or a repository of its own. */
type PageSource = { folder: string } | { repo: string };
/** `updated` orders the list until GitHub answers with the real date. */
type PageItem = WorkItem & { source: PageSource; updated: string };

/** GitHub Pages sites. Shown through `livePages`, latest first. */
export const pageItems: PageItem[] = [
  {
    id: "page-night-shift",
    source: { folder: "" },
    updated: "2026-11-14T05:20:24Z",
    title: "Night Shift",
    line: "A 3D walkthrough for building your own always-on AI agent",
    status: "GitHub Pages",
    live: true,
    category: "GitHub Pages",
    description:
      "An interactive plan for a personal agent that builds, deploys and researches around the clock on top of Claude Code. It says what works today, where the limits are and how to build it, next to a 3D model you can turn.",
    how: [
      "Next, Back or the arrow keys move through the sections.",
      "Each section pairs a short explanation with its own 3D view.",
      "The last part is a step-by-step build plan.",
    ],
    facts: [],
    tags: ["Three.js", "Claude Code", "AI Agents"],
    links: [
      { kind: "live", label: "Open page", href: `${PAGES}/` },
      { kind: "code", label: "Code on GitHub", href: `${REPO}/chiranjeevbitm.github.io` },
    ],
  },
  {
    id: "page-arogya-rx",
    source: { folder: "arogya-rx" },
    updated: "2026-12-23T16:06:54Z",
    title: "Arogya Rx",
    line: "Website and clickable demo of the prescription app",
    status: "GitHub Pages",
    live: true,
    category: "GitHub Pages",
    description:
      "The website for Arogya Rx, in English and Hindi, with a full demo of the clinic app. The demo runs in your browser on sample data, so you can try the whole flow without an account.",
    how: [
      "The site explains the product, the roadmap and pricing.",
      "The demo opens on the day's patient queue.",
      "From there you can write a prescription, take in a patient and set up the letterhead.",
    ],
    facts: [
      { metric: "Languages", value: "English + Hindi" },
      { metric: "Data", value: "Sample only" },
    ],
    tags: ["Healthcare", "Hindi + English", "Product Site"],
    links: [
      { kind: "live", label: "Open website", href: `${PAGES}/arogya-rx/` },
      { kind: "live", label: "Try the demo", href: `${PAGES}/arogya-rx/demo/` },
    ],
  },
  {
    id: "page-itm-blueprint",
    source: { folder: "it-memorial-hospital" },
    updated: "2026-11-24T09:18:01Z",
    title: "Digital Hospital Blueprint",
    line: "A 90-day plan to take I.T. Memorial Hospital digital",
    status: "GitHub Pages",
    live: true,
    category: "GitHub Pages",
    description:
      "The proposal I prepared for I.T. Memorial Hospital, Muzaffarpur, as an interactive page. It covers joining the national digital health network (ABDM), security, reaching patients on WhatsApp and Google, an AI co-pilot for doctors, and the expected return.",
    how: [],
    facts: [
      { metric: "Timeline", value: "90 days" },
      { metric: "Hospital", value: "Muzaffarpur" },
    ],
    tags: ["Healthcare", "ABDM", "Strategy"],
    links: [{ kind: "live", label: "Open page", href: `${PAGES}/it-memorial-hospital/` }],
  },
  {
    id: "page-haaziri",
    source: { repo: "chc-nanpur" },
    updated: "2026-12-23T12:51:58Z",
    title: "Nanpur Haaziri",
    line: "Staff attendance by selfie and location for a health centre",
    status: "GitHub Pages",
    live: true,
    category: "GitHub Pages",
    description:
      "An interactive demo of an attendance system (haaziri means attendance) for the staff of CHC Nanpur, in English and Hindi. All names and records are sample data.",
    how: [
      "The app checks how far the staff member is from the health centre.",
      "They take a selfie, and the time and place are stamped on it.",
      "The day is marked present, late or field duty, and the in-charge can review it.",
      "Leave and correction requests go through the same app.",
    ],
    facts: [
      { metric: "Languages", value: "English + Hindi" },
      { metric: "Data", value: "Sample only" },
    ],
    tags: ["Healthcare", "Attendance", "Mobile-first"],
    links: [
      { kind: "live", label: "Try the demo", href: `${PAGES}/chc-nanpur/` },
      { kind: "code", label: "Code on GitHub", href: `${REPO}/chc-nanpur` },
    ],
  },
  {
    id: "page-itm-hms",
    source: { repo: "itm-hms-demo" },
    updated: "2026-11-30T15:47:11Z",
    title: "ITM Hospital HMS demo",
    line: "Click through the hospital system on made-up patients",
    status: "Password needed",
    live: true,
    category: "GitHub Pages",
    description:
      "A browser demo of the hospital management system running at I.T. Memorial Hospital. Every patient in it is invented.",
    how: [],
    facts: [{ metric: "Data", value: "Synthetic" }],
    tags: ["Healthcare", "HMS", "Demo"],
    note: "This demo is locked. Email me and I'll share the password.",
    links: [
      { kind: "live", label: "Open demo", href: `${PAGES}/itm-hms-demo/` },
      { kind: "code", label: "Code on GitHub", href: `${REPO}/itm-hms-demo` },
    ],
  },
];

/** Apps hosted elsewhere that anyone can open: every project with a live link. */
export const appItems: WorkItem[] = projects
  .filter((p) => p.links.demo && !p.links.demo.startsWith(PAGES))
  .map(projectItem);

// ---------- Recent public repositories ----------

const REPO_NOTES: Record<string, Partial<Pick<WorkItem, "title" | "line" | "description" | "how">>> = {
  "chiranjeev-ai-engineer": { title: "This portfolio", line: "React and Three.js, with minimal, 3D and normal views" },
  "chiranjeevbitm.github.io": { title: "My GitHub Pages", line: "The code behind Night Shift, Arogya Rx and other pages" },
  "chc-nanpur": { title: "Nanpur Haaziri", line: "Staff attendance by selfie and location, as a demo" },
  "itm-hms-demo": { title: "ITM Hospital HMS demo", line: "Hospital system demo on synthetic patients" },
  "agentic-job-search": {
    title: "Agentic Job Search",
    line: "Finds jobs, scores them, and writes the cover letter",
    how: [
      "You upload a resume.",
      "Agents collect matching job posts.",
      "Each job is scored against the resume by an LLM.",
      "It writes a cover letter for the ones worth applying to.",
    ],
  },
  "hindi-english-doc-to-markdown": {
    title: "Hindi + English Doc to Markdown",
    line: "Turns bilingual PDFs, scans and slides into clean text",
    how: [
      "Takes a PDF, a scan, an image or a PowerPoint file.",
      "Reads the text directly, and falls back to OCR when there is none.",
      "Gives the result a quality score, from the command line or a web page.",
    ],
  },
};

const sameRepo = (href: string, repo: GitHubRepo) => href.replace(/\/$/, "").toLowerCase() === repo.url.toLowerCase();

/** A repository as a row. Borrows the full write-up when the project has one here. */
export function repoItem(repo: GitHubRepo, updated: string): WorkItem {
  const known = [...skillItems, ...projects.map(projectItem), ...pageItems.filter((p) => p.id !== "page-night-shift")].find((w) =>
    w.links.some((l) => l.kind === "code" && sameRepo(l.href, repo)),
  );
  const note = REPO_NOTES[repo.name];
  const links: WorkLink[] = known ? [...known.links] : [];
  if (repo.page && !links.some((l) => l.kind === "live")) links.push({ kind: "live", label: "Open live site", href: repo.page });
  if (!links.some((l) => l.kind === "code")) links.push({ kind: "code", label: "Code on GitHub", href: repo.url });
  const facts = [
    ...(known?.facts ?? []),
    ...(repo.language ? [{ metric: "Main language", value: repo.language }] : []),
    ...(repo.stars > 0 ? [{ metric: "Stars", value: String(repo.stars) }] : []),
  ];
  return {
    id: `repo-${repo.name}`,
    title: note?.title ?? known?.title ?? repo.name,
    line: note?.line ?? known?.line ?? (repo.description || "Public repository"),
    status: updated,
    live: links.some((l) => l.kind === "live"),
    category: "Public repository",
    description: note?.description ?? known?.description ?? (repo.description || "This repository has no description yet."),
    how: note?.how ?? known?.how ?? [],
    facts,
    tags: known?.tags ?? [],
    links,
    image: known?.image,
    note: known?.note,
  };
}

/** The folders of the main Pages site that are written up above. */
export const PAGE_FOLDERS = pageItems.flatMap((p) => ("folder" in p.source ? [p.source.folder] : []));

const bare = (href: string) => href.replace(/\/$/, "").toLowerCase();

/**
 * Every GitHub Pages site, the latest update first. With what GitHub reports,
 * new sites and folders join by themselves and retired folders drop out. Until
 * then (`site` null, `repos` empty) the list above stands as written.
 */
export function livePages(repos: GitHubRepo[], site: SitePage[] | null, label: (date: string) => string): WorkItem[] {
  const dated: { item: WorkItem; at: string }[] = [];
  for (const { source, updated, ...item } of pageItems) {
    const found =
      "folder" in source
        ? site?.find((s) => s.folder === source.folder)?.updated
        : repos.find((r) => r.name === source.repo)?.pushedAt;
    if ("folder" in source && site && !found) continue;
    dated.push({ item, at: found ?? updated });
  }
  for (const s of site ?? []) {
    if (PAGE_FOLDERS.includes(s.folder)) continue;
    dated.push({
      at: s.updated,
      item: {
        id: `page-${s.folder}`,
        title: s.title || s.folder,
        line: s.description || "New page",
        live: true,
        category: "GitHub Pages",
        description: s.description || "This page is new and has no description yet.",
        how: [],
        facts: [],
        tags: [],
        links: [{ kind: "live", label: "Open page", href: `${PAGES}/${s.folder}/` }],
      },
    });
  }
  const listed = [...pageItems, ...appItems].flatMap((p) => p.links.map((l) => bare(l.href)));
  for (const r of repos) {
    if (!r.page || listed.includes(bare(r.page)) || r.name === "chiranjeev-ai-engineer") continue;
    dated.push({ at: r.pushedAt, item: { ...repoItem(r, ""), id: `page-${r.name}`, live: true, category: "GitHub Pages" } });
  }
  return dated
    .sort((a, b) => b.at.localeCompare(a.at))
    .map(({ item, at }) => ({ ...item, status: item.note ? item.status : label(at) }));
}
