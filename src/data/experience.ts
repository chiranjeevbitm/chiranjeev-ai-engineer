// Work history, education and articles, shared by every view mode.

export interface Role {
  company: string;
  role: string;
  period: string;
  color: string;
  textColor: string;
  logo: string;
  featured?: string;
  highlights: string[];
  groups?: { title: string; items: string[] }[];
}

export const timeline: Role[] = [
  {
    company: "Deloitte",
    role: "Data Science Consultant",
    period: "Oct 2024 – Present",
    color: "bg-primary",
    textColor: "text-primary",
    logo: "D",
    featured:
      "Client GenAI RFP project contributing to ~$1M initial scope. Delivered production-ready Agentic AI solutions reducing proposal turnaround from 4 weeks to 2 weeks. $5M+ pipeline opportunity forecast across GBUs. Core strength: productionalizing GenAI end to end, from model and prompt versioning to monitoring, guardrails, evaluation, incident escalation and hand-off to the business.",
    highlights: [],
    groups: [
      {
        title: "Production systems",
        items: [
          "Led the GenAI COE Incubator, building 10+ POCs and production pipelines across RAG, multi-agent frameworks, and MCP (server/client) deployments on Azure, NVIDIA DGX, and AWS.",
          "RFP Automation (in production): content extraction → chunking → vector indexing → Azure OpenAI inference → Azure AI Search for enterprise proposal generation. Turnaround cut from about 4 weeks to about 2.",
          "NLQ-to-SQL Multi-Agentic System (in production): business users query enterprise databases in plain English, with automated evaluation of SQL correctness and latency. End-to-end query latency down 45%.",
          "AP Invoice Hold Resolution (live in production): a LangGraph orchestrator with six specialist agents plus an email agent investigates held supplier invoices, streams a cited root-cause report and drafts the supplier email.",
          "AI-Tracing Platform (in production): a single trace_id rides the message bus across gateway, orchestrator and every worker, giving a full MLflow waterfall per request plus a billing-grade usage ledger.",
          "Managed the full production lifecycle: model and prompt versioning, Azure Monitor / App Insights, guardrails, evaluation and incident escalation, improving response stability for GenAI apps at scale.",
        ],
      },
      {
        title: "Platforms & SDKs",
        items: [
          "Built Copilot Core SDK, a production-grade async multi-tenant engine with the OPEV loop, Kahn's-algorithm scheduler, Lossless Context Management, and Agent-as-a-service on a message bus.",
          "Deployed the SDK as a live AI Copilot inside Autodesk Revit for 500+ developers, with an Apply-then-Review safety workflow and a WebSocket bridge.",
          "Built the Guardian and Observability SDKs (one package, v1.6.1): 16 guardian features and 10 observability features for LangChain and Azure OpenAI apps via MLflow, onboarded by configuration and fail-open by design.",
          "Contributed to the Ascend Agentic Harness, a three-phase, nine-skill delivery framework on Claude Code with TDD builds, including a GitHub Copilot path that removes the 3 to 5 day Claude Code access wait.",
          "Built Medallion, an intent-driven agentic pipeline: a Supervisor and six ReAct agents turn a business question about messy retail CSVs into Bronze, Silver and Gold layers with human approval at three gates, DuckDB execution and an executive report. Runs on four LLM providers or offline, backed by 122 tests.",
          "Worked on an AI-assisted change-impact analysis flow for an engineering client, targeting weeks-to-days turnaround (an indicative estimate, not a measured result). People keep the approval decision.",
          "Built the drawing-diff backend for that flow: Azure Document Intelligence OCR plus Azure OpenAI vision, a nine-agent, eight-step pipeline with parallel text and geometric diff paths, ReAct validation with confidence scores, and annotated PDFs served through a FastAPI REST API.",
        ],
      },
      {
        title: "Enablement & recognition",
        items: [
          "Delivered GenAI sessions on multi-agent systems and RAG to 1,000+ practitioners across the organization.",
          "Agentic AI Hackathon: Top 20 prototypes of about 1,000 teams, as part of a two-person team building on the AP invoice platform.",
          "Awards: Applause (2026, and again in October 2026), Outstanding Performance (2025), Best Performer (2025), and 1st prize (team) at the Consultant-Level Bangalore Hackathon.",
        ],
      },
      {
        title: "Physical AI (exploring)",
        items: [
          "Running imitation learning and policy training pipelines with LeRobot (Hugging Face) on physical robotic arms (SO-100, Koch v1.1).",
          "Investigating NVIDIA Isaac Sim for photorealistic sim-to-real transfer and synthetic data generation.",
        ],
      },
    ],
  },
  {
    company: "Tredence Inc.",
    role: "Data Scientist",
    period: "May 2023 – Oct 2024",
    color: "bg-secondary",
    textColor: "text-secondary",
    logo: "T",
    highlights: [
      "Item matching for a supermarket chain using LLM extraction: 95% accuracy across 50K+ SKUs, manual time per item down about 60%.",
      "Benchmarked Dataiku, Databricks and Vertex AI on four metrics, cutting projected infrastructure cost by 20%.",
      "Built RAG pipelines and prompt work that raised retrieval precision by 35%, and tuned cloud GPU inference to cut cloud spend by 15%.",
      "Received 'Pat on the Back' award for Catalog Normalization automation.",
      "Completed GenAI Byte-Sized program with practical application focus.",
    ],
  },
  {
    company: "Soroco",
    role: "ML Software Engineer",
    period: "Dec 2021 – Apr 2023",
    color: "bg-outline",
    textColor: "text-on-surface-variant",
    logo: "S",
    highlights: [
      "Developed ML models and feature pipelines for behavioral data analysis and A/B testing.",
      "Worked on large-scale data analysis for enterprise process mining.",
      "Built A/B testing frameworks that lifted model conversion by 12%.",
    ],
  },
  {
    company: "Tata Consultancy Services",
    role: "Associate Software Developer",
    period: "Nov 2020 – Dec 2021",
    color: "bg-outline",
    textColor: "text-on-surface-variant",
    logo: "T",
    highlights: [
      "Built cloud-native services using Azure App Services and REST APIs.",
      "Built ETL and data validation for enterprise ingest pipelines processing 1 TB+ a day at 99.9% uptime.",
      "Microsoft Azure certified — AI Fundamentals and Azure Fundamentals.",
    ],
  },
];

export const education = [
  { label: "Master's Degree", school: "Liverpool John Moores University", detail: "Machine Learning and AI • 2022–2023 • Thesis: RDVCoNet, COVID-19 detection from chest X-rays (Elsevier, 2021)" },
  { label: "Postgraduate Degree", school: "IIIT Bangalore", detail: "PG Diploma in ML & AI • 2021–2022 • Grade: 3.5/4.0" },
  { label: "Bachelor of Engineering", school: "BIT Mesra", detail: "Computer Science • 2016–2020 • 7.8/10 CGPA" },
];

export const articles = [
  {
    title: "Challenges in Building Production-Grade GenAI Applications And How to Mitigate Them",
    platform: "LinkedIn",
    impressions: "450+",
    date: "~3 months ago",
    link: "https://linkedin.com/in/chiranjeev-kumar-07071997",
  },
  {
    title: "The Future is Here: From Vibe Coding to AI Agents – My $0 OpenClaw Journey",
    platform: "LinkedIn",
    impressions: "789",
    date: "~3 months ago",
    link: "https://linkedin.com/in/chiranjeev-kumar-07071997",
  },
  {
    title: "My Journey into Physical AI and Robotic Arms with LeRobot",
    platform: "LinkedIn",
    impressions: "1,214",
    date: "~9 months ago",
    link: "https://linkedin.com/in/chiranjeev-kumar-07071997",
  },
  {
    title: "My Epic Journey Through the GenAI Exchange Program",
    platform: "Medium",
    impressions: "351",
    date: "2025",
    link: "https://medium.com/@chiranjeevkumar47",
  },
];
