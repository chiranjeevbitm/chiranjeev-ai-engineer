// The career tree: every branch is a place or a body of work, every flower on
// it something that came out of it. Branches are listed from the ground up, in
// the order they began. It reads the same data as the rest of the site, so a
// project changed there changes here too.
import { education, timeline } from "./experience";
import { certifications } from "./projects";
import { roleItems } from "./roles";
import { healthcareItems, healthcareMoreItems, projectItems, skillItems, type WorkItem, type WorkLink } from "./work";

export type BranchKind = "study" | "company" | "certs" | "health" | "own" | "open" | "latest";

export interface Branch {
  id: string;
  name: string;
  /** Under the name: when, or what kind. */
  when: string;
  /** Year it began, for the counter while the tree grows. */
  from?: number;
  kind: BranchKind;
  item: WorkItem;
  flowers: { name: string; item: WorkItem }[];
}

/** The year the counter ends on, once the tree is grown. */
export const LAST_YEAR = 2027;

/** Flower colours. They stay the same in every theme. */
export const KINDS: Record<BranchKind, { label: string; color: string }> = {
  study: { label: "Studies", color: "#fff3e2" },
  company: { label: "Companies", color: "#ff9dbb" },
  certs: { label: "Certificates", color: "#ffd76a" },
  health: { label: "Healthcare", color: "#ff8468" },
  own: { label: "More projects", color: "#c7a6ff" },
  open: { label: "Open source", color: "#8fc7ff" },
  latest: { label: "Latest work", color: "#55dcc8" },
};

const item = (id: string, title: string, category: string, line: string, more: Partial<WorkItem> = {}): WorkItem => ({
  id: `tree-${id}`,
  title,
  category,
  line,
  description: "",
  how: [],
  facts: [],
  tags: [],
  links: [],
  ...more,
});

const flower = (i: WorkItem, name = i.short ?? i.title) => ({ name, item: i });
const pick = (from: WorkItem[], ...ids: string[]) => ids.flatMap((id) => from.filter((i) => i.id === id)).map((i) => flower(i));

/** One line of a job's story as a flower. Its "Name (state): " opening is dropped, as the title says it. */
const did = (company: string, title: string, line: string) =>
  flower(item(`${company}-${title}`, title, "Experience", line.replace(/^[^:.]{3,48}: (?=\w)/, (m) => (m.includes("(") ? "" : m)).replace(/^./, (c) => c.toUpperCase())));

const job = (company: string) => timeline.find((r) => r.company === company)!;
const role = (company: string) => roleItems.find((r) => r.title === company)!;
const story = (company: string, group: string) => job(company).groups!.find((g) => g.title === group)!.items;

function study(school: string): WorkItem {
  const e = education.find((x) => x.school === school)!;
  const [subject, years, ...rest] = e.detail.split(" • ");
  return item(school, school, "Education", `${e.label}, ${subject}`, {
    status: years,
    facts: rest.map((r) => {
      const [metric, value] = r.includes(": ") ? r.split(": ") : ["Result", r];
      return { metric, value };
    }),
  });
}

const certs = (name: string, orgs: string[]) => {
  const titles = certifications.filter((c) => orgs.some((o) => c.org.startsWith(o))).map((c) => `${c.title} (${c.org}, ${c.year})`);
  return flower(
    item(`certs-${name}`, name, "Certificates", orgs.length > 1 ? "Courses and certificates from other platforms" : `${titles.length} ${titles.length > 1 ? "certificates" : "certificate"}`, {
      groups: [{ title: "Certificates", items: titles }],
    }),
    name,
  );
};

const PAPER: WorkLink = { kind: "article", label: "Read the paper", href: "https://arxiv.org/abs/2506.02153" };

const TCS = job("Tata Consultancy Services").highlights;
const SOROCO = job("Soroco").highlights;
const TREDENCE = job("Tredence Inc.").highlights;
const SYSTEMS = story("Deloitte", "Production systems");
const SHARING = story("Deloitte", "Enablement & recognition");
const health = [...healthcareItems, ...healthcareMoreItems];

export const branches: Branch[] = [
  {
    id: "school",
    name: "School",
    when: "Before 2016",
    kind: "study",
    item: item("school", "School", "Education", "Where it all started, before engineering college in 2016."),
    flowers: [],
  },
  { id: "bit", name: "BIT Mesra", when: "2016 to 2020", from: 2016, kind: "study", item: study("BIT Mesra"), flowers: [] },
  {
    id: "tcs",
    name: "TCS",
    when: "2020 to 2021",
    from: 2020,
    kind: "company",
    item: role("Tata Consultancy Services"),
    flowers: [did("tcs", "Azure services", TCS[0]), did("tcs", "1 TB-a-day pipelines", TCS[1])],
  },
  {
    id: "certs",
    name: "Certificates",
    when: "2020 to 2026",
    from: 2020,
    kind: "certs",
    item: item("certs", "Certificates", "Certificates", `${certifications.length} certificates, from cloud fundamentals to agentic AI.`),
    flowers: [
      certs("Microsoft", ["Microsoft"]),
      certs("Google", ["Google"]),
      certs("NVIDIA", ["NVIDIA"]),
      certs("Anthropic", ["Anthropic"]),
      certs("More courses", ["DeepLearning", "Udemy", "Coursera", "Dataiku", "Tredence", "IIIT"]),
    ],
  },
  {
    id: "soroco",
    name: "Soroco",
    when: "2021 to 2023",
    from: 2021,
    kind: "company",
    item: role("Soroco"),
    flowers: [did("soroco", "Behaviour models", SOROCO[0]), did("soroco", "Process mining", SOROCO[1]), did("soroco", "A/B testing", SOROCO[2])],
  },
  { id: "iiitb", name: "IIIT Bangalore", when: "2021 to 2022", from: 2021, kind: "study", item: study("IIIT Bangalore"), flowers: [] },
  {
    id: "ljmu",
    name: "Liverpool John Moores",
    when: "2022 to 2023",
    from: 2022,
    kind: "study",
    item: study("Liverpool John Moores University"),
    flowers: pick(projectItems, "rdvconet"),
  },
  {
    id: "tredence",
    name: "Tredence",
    when: "2023 to 2024",
    from: 2023,
    kind: "company",
    item: role("Tredence Inc."),
    flowers: [
      did("tredence", "Item matching", TREDENCE[0]),
      did("tredence", "Platform benchmark", TREDENCE[1]),
      did("tredence", "RAG pipelines", TREDENCE[2]),
      did("tredence", "Pat on the Back", TREDENCE[3]),
    ],
  },
  {
    id: "deloitte",
    name: "Deloitte",
    when: "2024 to today",
    from: 2024,
    kind: "company",
    item: role("Deloitte"),
    flowers: [
      ...pick(projectItems, "ap-invoice-hold-resolution"),
      did("deloitte", "RFP Automation", SYSTEMS[1]),
      did("deloitte", "NLQ-to-SQL Agents", SYSTEMS[2]),
      did("deloitte", "AI Tracing", SYSTEMS[4]),
      ...pick(
        projectItems,
        "revit-copilot-agent",
        "copilot-core-sdk",
        "ascend-agentic-harness",
        "medallion-agentic-pipeline",
        "ai-drawing-diff-pipeline",
      ),
      did("deloitte", "1,000+ people trained", SHARING[0]),
      did("deloitte", "Top 20 of 1,000 teams", SHARING[1]),
      did("deloitte", "Awards", SHARING[2].replace("Awards: ", "")),
      flower(
        item("robots", "Physical AI", "Experience", "Robot arms that learn by imitation, still exploring.", {
          groups: [{ title: "So far", items: story("Deloitte", "Physical AI (exploring)") }],
        }),
      ),
    ],
  },
  {
    id: "health",
    name: "Healthcare",
    when: "With my brother, a doctor",
    kind: "health",
    item: item("health", "Healthcare", "Healthcare", "Software for doctors and hospitals in Bihar, built with my brother, Dr. Deepak Kumar."),
    flowers: health.filter((i) => i.id !== "rdvconet").map((i) => flower(i)),
  },
  {
    id: "own",
    name: "More projects",
    when: "AI tools, web and data",
    kind: "own",
    item: item("own", "More projects", "Projects", "AI tools, websites and data work alongside the jobs."),
    flowers: pick(projectItems, "shikshak", "reel-factory", "shalvi-deepak-wedding-invite", "crag", "leadership-insight", "resume-builder", "enhanced-img", "english-quest"),
  },
  {
    id: "open",
    name: "Open source",
    when: "Claude skills and tools",
    kind: "open",
    item: item("open", "Open source", "Open source", "Skills, plugins and an MCP server for Claude, with public code."),
    flowers: skillItems.map((i) => flower(i)),
  },
  {
    id: "latest",
    name: "Latest work",
    when: `2026 to ${LAST_YEAR}`,
    from: 2026,
    kind: "latest",
    item: item("latest", "Latest work", "Latest work", "Observability and guardrails for AI apps on the Azure stack, and research on small language models."),
    flowers: [
      flower(
        item("observability", "Observability on Azure", "Latest work", "Seeing what every AI app on the Azure stack does, request by request.", {
          groups: [{ title: "Built so far", items: [SYSTEMS[4], ...job("Deloitte").groups!.flatMap((g) => g.items).filter((i) => i.includes("Observability SDKs"))] }],
        }),
      ),
      ...pick(projectItems, "guardian-observability-sdks"),
      flower(
        item("slm", "SLM research", "Latest work", "Can small language models do most of the work inside AI agents?", {
          status: "In progress",
          description:
            "A close reading of \"Small Language Models are the Future of Agentic AI\" by NVIDIA Research and Georgia Tech, and of the newer papers that test the same idea. Most of what an agent asks a model is a small job, so the paper argues for small models by default and a large one only for the few calls that need it.",
          groups: [
            {
              title: "My view",
              items: [
                "I agree with the direction, as long as small models are used well: a router, a checker and a test set for each job.",
                "Model choice becomes a decision for each call, not one choice for the whole product.",
                "The paper is thin on evidence. It has no experiments of its own, and its cost case leaves out routers, retries and testing.",
              ],
            },
            {
              title: "The paper's six steps",
              items: ["Log the agent's model calls", "Clean the data and remove anything private", "Group the calls into repeated tasks", "Pick a small model for each task", "Fine-tune it on that task", "Repeat with fresh data"],
            },
          ],
          tags: ["SLMs", "AI agents", "Phi-2", "Fine-tuning"],
          links: [PAPER],
        }),
      ),
      flower(
        item("fine-tuning", "Fine-tuning Phi-2", "Latest work", "Fine-tuning Phi-2, a small language model from Microsoft.", {
          status: "In progress",
          description:
            "Phi-2 has 2.7 billion parameters, small enough for one GPU. The NVIDIA paper cites it as a model that reaches the scores of 30-billion-parameter models on common sense and code while running about 15 times faster, which makes it a good base for tuning to one job.",
          facts: [
            { metric: "Parameters", value: "2.7B" },
            { metric: "Made by", value: "Microsoft" },
          ],
          tags: ["Phi-2", "SLMs", "Fine-tuning"],
          links: [PAPER],
        }),
      ),
    ],
  },
];
