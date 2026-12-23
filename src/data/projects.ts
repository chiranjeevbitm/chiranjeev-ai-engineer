export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  tags: string[];
  githubUrl?: string;
  caseStudyUrl?: string;
  image?: string;
  featured: boolean;
  status?: string;
  impact: { metric: string; value: string }[];
  links: { demo?: string; github?: string; article?: string };
}

export interface GitHubRepo {
  name: string;
  description: string;
  language: string;
  url: string;
  stars: number;
  pushedAt: string; // ISO date of the last push
  /** Address of its GitHub Pages site, when it has one. */
  page?: string;
}

/** Shown in the "My Healthcare Domain Work" section instead of the general project grid. */
export const HEALTHCARE_PROJECT_IDS = [
  "itm-hospital-hms",
  "arogya-rx-dr-deepak",
  "doctor-appointment-form",
  "arogya-ai-pulse-abdm",
];

export const projects: Project[] = [
  {
    id: "ap-invoice-hold-resolution",
    title: "AP Invoice Hold Resolution",
    tagline: "Multi-Agent Investigation of Held Supplier Invoices",
    description:
      "An AI multi-agent system that investigates held supplier invoices and hands AP analysts a cited root-cause report and a ready-to-send supplier email, replacing manual cross-checking of POs, goods receipts and invoices. A LangGraph orchestrator routes each hold code to one of six specialist agents, which reason over PO, GR and invoice data with GPT-4o and stream a structured report section by section over Server-Sent Events. An Email Agent drafts the supplier resolution email. Includes a dashboard with aging buckets and SLA status, a priority queue, comment threads with @mentions, and prompt-template versioning with thumbs feedback.",
    category: "GenAI",
    tags: ["LangGraph", "LangChain", "GPT-4o", "FastAPI", "React 19", "SSE", "Multi-Agent"],
    image: "/images/opt/ap-invoice-hold-resolution.jpg",
    featured: true,
    status: "Live in production",
    impact: [
      { metric: "Agents", value: "6 + 1 Email" },
      { metric: "API", value: "29 REST + SSE" },
      { metric: "Streaming", value: "Cited root cause" },
      { metric: "Test Coverage", value: "80%+ target" }
    ],
    links: {}
  },
  {
    id: "medallion-agentic-pipeline",
    title: "Medallion: Intent-Driven Agentic Pipeline",
    tagline: "Business Question to Bronze, Silver, Gold and an Executive Report",
    description:
      "Ask a business question about messy retail CSVs and a Supervisor drives six ReAct agents (Profiler, STTM, Bronze, Silver, Gold, Reporter) to profile the data, draft Source-to-Target Mapping rules for each medallion layer, and pause for human approval at three gates before anything is built. At each gate you edit the rules, regenerate with feedback such as \"also split by payment method\", approve, or stop; approved rules run in DuckDB and Parquet. The Reporter writes an executive report with KPIs, charts, a narrative and the SQL behind it, downloadable as standalone HTML. Gold tables are reconciled against an independent pandas calculation, every agent call leaves a trace file and an audit log, and a failed model call falls back to a scripted policy with the reason recorded. Runs on OpenAI, Anthropic, Grok or Gemini, or fully offline.",
    category: "GenAI",
    tags: ["LangChain", "ReAct Agents", "Supervisor", "DuckDB", "Parquet", "FastAPI", "React", "Human-in-the-Loop"],
    image: "/images/opt/medallion-agentic-pipeline.jpg",
    featured: true,
    status: "Built",
    impact: [
      { metric: "Agents", value: "6 + Supervisor" },
      { metric: "Approval Gates", value: "3 (human)" },
      { metric: "LLM Providers", value: "4 + offline" },
      { metric: "Tests", value: "122" }
    ],
    links: {}
  },
  {
    id: "doctor-appointment-form",
    title: "Arogya Rx — Clinic Prescription Platform",
    tagline: "30-second bilingual prescriptions for clinics",
    description:
      "Clinic software for busy OPDs in Bihar and UP that produces a prescription on the doctor's own letterhead in about 30 seconds, prints generic names in capitals as NMC asks, and sends Hindi dose timings to the patient on WhatsApp. Built with a working clinic in Muzaffarpur: the print view is rebuilt pixel for pixel from the paper parchi, with a 205,507-medicine search that includes Jan Aushadhi prices, allergy and duplicate-drug checks, vitals with instant red flags, eight chronic-disease profiles, one-tap diagnosis templates, token queue and a patient timeline with HbA1c and BP trends. The core runs live at Arogya Clinic (React 19, FastAPI, PostgreSQL). The new build adds Hinglish voice-to-prescription and photo intake of old prescriptions, with the doctor confirming every line before anything prints. The public demo is a fully clickable app and landing site that runs in the browser on sample data.",
    category: "Data Engineering",
    tags: ["Healthcare", "Hindi + English", "WhatsApp", "Voice-to-Rx", "Jan Aushadhi", "React", "FastAPI", "PostgreSQL"],
    githubUrl: "https://github.com/chiranjeevbitm/arogya-rx-demo",
    image: "/images/opt/arogya-rx.jpg",
    featured: true,
    status: "Live demo",
    impact: [
      { metric: "Medicines searchable", value: "205,507" },
      { metric: "Parchi target", value: "< 30 seconds" },
      { metric: "Languages on every parchi", value: "English + हिंदी" },
      { metric: "Live clinic", value: "Muzaffarpur" }
    ],
    links: {
      demo: "https://arogya-rx-demo.vercel.app/",
      github: "https://github.com/chiranjeevbitm/arogya-rx-demo",
      article: "https://medium.com/@chiranjeevkumar47/arogya-rx-a-hindi-first-prescription-app-for-indian-clinics-ed10e1e482f8"
    }
  },
  {
    id: "arogya-rx-dr-deepak",
    title: "Arogya Rx for Dr. Deepak Kumar's Clinic",
    tagline: "Full clinic OPD system running at Arogya Clinic, Muzaffarpur",
    description:
      "The production build of Arogya Rx for Dr. Deepak Kumar (MBBS, MD General Medicine) at Arogya Clinic, Muzaffarpur. One system covers the day: a 14-day appointment book with WhatsApp reminders, online and WhatsApp bookings with photo intake of old prescriptions and lab reports, a token queue with one-tap templates and Hinglish voice-to-prescription, medicine search with Jan Aushadhi prices and allergy, duplicate and interaction checks, Hindi dose lines, and print, PDF or WhatsApp delivery on the doctor's own letterhead, with patient details laid out like the ITM Hospital OPD parchi and a free-text instruction that can replace the structured dose line when a doctor needs it. It also keeps a patient timeline with HbA1c, BP and sugar trends, billing with UPI receipts and CSV export, and a public booking page. \"Ask Arogya\" answers plain-language questions over the clinic's own records. Role-based logins for doctor, reception and admin, an activity log, and a letterhead studio for layout, logo and signature.",
    category: "Data Engineering",
    tags: ["Healthcare", "Hindi + English", "Voice-to-Rx", "WhatsApp", "React", "TypeScript", "Hono", "Supabase", "Vercel"],
    image: "/images/opt/arogya-rx-dr-deepak.jpg",
    featured: true,
    status: "In clinic use",
    impact: [
      { metric: "Medicines searchable", value: "9,924" },
      { metric: "Staff roles", value: "Doctor, reception, admin" },
      { metric: "API checks", value: "56 end to end" },
      { metric: "Clinic", value: "Muzaffarpur" }
    ],
    links: {
      article: "https://medium.com/@chiranjeevkumar47/arogya-rx-a-hindi-first-prescription-app-for-indian-clinics-ed10e1e482f8"
    }
  },
  {
    id: "itm-hospital-hms",
    title: "ITM Hospital HMS",
    tagline: "Hospital management system for I.T. Memorial Hospital, Muzaffarpur",
    description:
      "A hospital management system built with and for I.T. Memorial Hospital in Muzaffarpur, Bihar, now running in production. It covers OPD registration and an appointments queue, coded diagnoses, IPD with ward categories, ward and care teams and NEWS2 vital charts, pharmacy, lab and discharge PDFs, document scanning, voice dictation for doctors and selfie-plus-location staff check-in. Access is role based: any doctor can look up a registered patient, but only the care team edits clinical work. Safety checks sit in each role: admitting a patient to a ward of the other sex asks for confirmation, pharmacy refuses a sale above the batch MRP, and lab and X-ray results lock once released, with critical X-ray findings alerting the doctor, ward and owner. The v2 stack is React + Vite and FastAPI on Azure (Static Web App, App Service, PostgreSQL, Blob Storage), shipped through GitHub Actions with a separate UAT environment. Before release it passed 132 API, 54 web and 108 browser checks, a load test and a role-by-role evaluation of a full hospital day.",
    category: "Data Engineering",
    tags: ["Healthcare", "React", "FastAPI", "PostgreSQL", "Azure", "GitHub Actions", "Voice Dictation"],
    featured: true,
    status: "In production",
    impact: [
      { metric: "Live since", value: "15 Dec 2026" },
      { metric: "UAT checks", value: "294 passing" },
      { metric: "Cloud", value: "Azure" },
      { metric: "Hospital", value: "Muzaffarpur" }
    ],
    links: {
      github: "https://github.com/chiranjeevbitm/itm-hms-demo",
      article: "https://medium.com/@chiranjeevkumar47/three-weeks-to-production-building-a-hospital-management-system-for-a-hospital-in-bihar-7b93a32e66cb"
    }
  },
  {
    id: "arogya-ai-pulse-abdm",
    title: "Arogya AI Pulse: ABDM Integration Gateway",
    tagline: "ABHA and Ayushman Bharat Digital Mission integration for hospitals",
    description:
      "A gateway that lets hospitals and clinics plug into India's Ayushman Bharat Digital Mission (ABDM) without building the integration themselves. Milestone 1 covers ABHA creation and login by Aadhaar, mobile or ABHA address, finding a patient by mobile, and linking records, with every OTP typed by the user and never stored. All 32 mandatory M1 test cases are built, the staging gateway runs on Google Cloud Run in Mumbai against the live ABDM Sandbox, and 23 of 31 cases passed in the first live run. Functional testing and the security audit come next on the way to ABDM approval.",
    category: "Data Engineering",
    tags: ["Healthcare", "ABDM", "ABHA", "FastAPI", "Cloud Run", "Supabase", "Integration API"],
    featured: true,
    status: "In ABDM Sandbox testing",
    impact: [
      { metric: "M1 cases built", value: "32 of 32" },
      { metric: "Passed live", value: "23 of 31" },
      { metric: "Hosting", value: "Cloud Run, Mumbai" },
      { metric: "Company", value: "Arogya AI Pulse" }
    ],
    links: {
      article: "https://medium.com/@chiranjeevkumar47/building-an-abdm-m1-gateway-what-it-takes-to-connect-a-hospital-to-indias-digital-health-stack-e6923c87b165"
    }
  },
  {
    id: "reel-factory",
    title: "Reel Factory: Automated Hindi Finance Reels",
    tagline: "Daily topic to finished 50-second Instagram reel, with approval before posting",
    description:
      "A daily pipeline for the @chikonomadic Instagram account that finds a timely money or consumer-rule topic, writes a Hindi script of about 170 words, voices it in one take with Sarvam, renders animated cards with HyperFrames and runs a QA pass that flags frozen frames and timing problems. Each reel is packaged and waits for a human \"post\" before it goes out. It runs on Claude Code with scheduled tasks, plus a weekly scout that tracks new tools and versions. It replaced the earlier open-source Reel Studio pipeline.",
    category: "GenAI",
    tags: ["Claude Code", "Agents", "Sarvam TTS", "HyperFrames", "Hindi", "Automation"],
    featured: true,
    status: "Running daily",
    impact: [
      { metric: "Cadence", value: "Daily" },
      { metric: "Reel length", value: "~50 seconds" },
      { metric: "Language", value: "हिंदी" },
      { metric: "Posting", value: "Human approved" }
    ],
    links: {}
  },
  {
    id: "guardian-observability-sdks",
    title: "Guardian & Observability SDKs",
    tagline: "Guardrails and Tracing for Any LangChain / Azure OpenAI App",
    description:
      "One Python package (v1.6.1) that adds guardrails and observability to LangChain and Azure OpenAI applications through MLflow, switched on by configuration rather than code changes. runner.guarded() extracts a value, runs the check, applies per-tenant policy, then passes, warns or blocks and persists the verdict. Checks include LLM-judge toxicity, hallucination, jailbreak and relevancy, plus schema, tool-call safety, rate limit and ground truth. Observability records one MLflow run per request with tokens, cost and failures, L1 PII masking with Presidio and detect-secrets, and hourly p95, burn-rate and error-pattern rollups. Azure target design: private-VNet MLflow on Container Apps, PostgreSQL, Key Vault, keyless Entra ID auth and Microsoft Foundry judge models.",
    category: "GenAI",
    tags: ["MLflow", "Guardrails", "LLM-as-Judge", "Azure", "Presidio", "Observability"],
    image: "/images/opt/guardian-observability-sdks.jpg",
    featured: true,
    status: "Built",
    impact: [
      { metric: "Guardian Features", value: "16" },
      { metric: "Observability Features", value: "10" },
      { metric: "Payload Tiers", value: "L1 / L2" },
      { metric: "Failure Mode", value: "Fail-open" }
    ],
    links: {}
  },
  {
    id: "shalvi-deepak-wedding-invite",
    title: "Cinematic Wedding Invitation: Dr. Shalvi & Dr. Deepak",
    tagline: "Scroll-driven film and 3D journey for a Bihari wedding in Muzaffarpur",
    description:
      "A mobile-first wedding invitation that plays like a short film as the guest scrolls. A golden palace gate dissolves into the invitation film, then a walk down a Shahi litchi orchard; both are WebP frame sequences painted to a canvas and scrubbed by scroll, so they run forward and backward smoothly even on iPhones, where scrubbing a video element stutters. A Three.js journey then moves through procedural Bihar wedding scenes for each of the eight functions from 7 to 13 December, blending sky, lighting and venue between dates. It has a Hindi / English toggle with typography tuned separately for each script, a scratch-to-reveal date with a live countdown, dated event cards with directions and add-to-calendar, and RSVP and sharing over WhatsApp. Built for real phones: lighter bloom on weaker devices, a capped adaptive pixel ratio and a plain fade for reduced-motion users. Deploys to Vercel on every push to main.",
    category: "Interactive Web",
    tags: ["Three.js", "Scroll Storytelling", "Canvas Frame Sequences", "Hindi + English", "Vite", "Mobile-first", "Vercel"],
    image: "/images/opt/shalvi-deepak-wedding-invite.jpg",
    featured: true,
    status: "Live",
    impact: [
      { metric: "Scroll films", value: "2 (133 frames)" },
      { metric: "3D scenes", value: "8 functions" },
      { metric: "Languages", value: "Hindi + English" },
      { metric: "Target", value: "Phones first" }
    ],
    links: {
      demo: "https://shalvi-deepak-wedding.vercel.app"
    }
  },
  {
    id: "slm-research",
    title: "SLM Research: Small Language Models for Agentic AI",
    tagline: "NVIDIA's paper as an interactive 3D route map, every claim linked to its source",
    description:
      "A single long page that walks through NVIDIA's paper Small Language Models are the Future of Agentic AI as a route map: steps on the left and a small 3D scene for each section on the right, on phones too. It covers the claim, the seven arguments, the models cited, the objections, the six-step method and the case studies, then my own view of when small models win. Every claim taken from the paper has an (i): pointing at it shows the paragraph it comes from with a thumbnail of the page, and clicking opens the PDF in a window at that spot with the key phrase highlighted. A timeline tracks the paper's versions and the research and industry moves around it, swipeable card decks and practice questions help it stick, and papers and websites open in a window over the page. If WebGL fails, the 3D falls back to text.",
    category: "Interactive Web",
    tags: ["Three.js", "pdf.js", "Small Language Models", "Agentic AI", "Research", "GitHub Pages"],
    featured: true,
    status: "Live",
    impact: [
      { metric: "Paper", value: "arXiv 2506.02153v3" },
      { metric: "Claims", value: "Linked to the PDF" },
      { metric: "Study cards", value: "90 + 30 + 50" },
      { metric: "3D", value: "Text fallback" }
    ],
    links: {
      demo: "https://chiranjeevbitm.github.io/slm-research/",
      github: "https://github.com/chiranjeevbitm/chiranjeevbitm.github.io"
    }
  },
  {
    id: "ascend-agentic-harness",
    title: "Ascend Agentic Harness",
    tagline: "AI-Assisted Delivery Framework on Claude Code",
    description:
      "Contributed to a delivery framework that turns an ambiguous problem into shipped, tested software through three phases (orchestrate, build, validate) and nine skills, with a Plan Gate and one-module-at-a-time TDD. Judgement lives in the model while every deterministic step runs in tested Python. Added a GitHub Copilot path that maps the same skills, agents, MCP servers and rules onto Copilot, removing the 3 to 5 day wait for Claude Code access; guards move to a pre-commit hook and CI where Copilot cannot block mid-chat. Reached the Top 20 prototypes in the Agentic AI Hackathon (about 1,000 teams, as reported) with a two-person team building on the AP invoice platform.",
    category: "GenAI",
    tags: ["Claude Code", "Subagents", "TDD", "MCP", "GitHub Copilot"],
    image: "/images/opt/ascend-agentic-harness.jpg",
    featured: false,
    status: "Contributed",
    impact: [
      { metric: "Phases", value: "3 (OBV)" },
      { metric: "Skills", value: "9" },
      { metric: "Method", value: "TDD per module" },
      { metric: "Hackathon", value: "Top 20" }
    ],
    links: {}
  },
  {
    id: "ai-drawing-diff-pipeline",
    title: "AI Drawing Diff Pipeline",
    tagline: "Revision Comparison for Engineering Drawings (P&IDs, Vendor Prints, GA)",
    description:
      "A Python backend that detects and categorises changes between two revisions of an engineering drawing and returns annotated PDFs and review-ready results through a REST API. It pairs Azure Document Intelligence OCR with Azure OpenAI vision models to find both textual and geometric changes. Eight steps run end to end: render and preprocess with quality gates, Foreman-agent section planning (Rev B seeded with Rev A's section names), coarse crop and boundary refinement, a hybrid descriptor, parallel text and geometric diff paths, ReAct-loop validation of each candidate with a confidence score, highlighting, and PDF annotation. FastAPI exposes async comparisons (HTTP 202), per-step progress, reviews, approval and report download. Hybrid OCR plus vision, capped ReAct tool loops, and retry with backoff keep it resilient. It is the \"see what changed\" step of an AI change-impact analysis flow. Job state is currently held in memory, and one observed page with 8 sections took about 49 minutes.",
    category: "GenAI",
    tags: ["Azure Document Intelligence", "Azure OpenAI", "Vision", "ReAct Agents", "FastAPI", "OpenCV"],
    image: "/images/opt/ai-drawing-diff-pipeline.jpg",
    featured: false,
    status: "Worked on",
    impact: [
      { metric: "Pipeline", value: "8 steps, 9 agents" },
      { metric: "Diff Paths", value: "Text + Geometric" },
      { metric: "Validation", value: "ReAct, confidence-scored" },
      { metric: "API", value: "Async FastAPI" }
    ],
    links: {}
  },
  {
    id: "sitamarhi-health",
    title: "Sitamarhi Health Portal",
    tagline: "Maternal and child health dashboard for CHC Nanpur",
    description:
      "A prototype dashboard for tracking maternal and child health at CHC Nanpur in Sitamarhi district, Bihar. It shows how the block compares with the district on antenatal care, anaemia and institutional deliveries, and which health sub-centres need attention first. It works in English and Hindi and runs on demo data.",
    category: "Healthcare",
    tags: ["Healthcare", "Dashboard", "Hindi + English", "React", "TypeScript", "Recharts"],
    githubUrl: "https://github.com/chiranjeevbitm/sitamarhi-health--portal",
    image: "/images/opt/medical-dashboard.jpg",
    featured: true,
    status: "Live demo",
    impact: [
      { metric: "Block", value: "CHC Nanpur" },
      { metric: "Tracks", value: "ANC, anaemia, delivery" },
      { metric: "Languages", value: "English + Hindi" },
      { metric: "Data", value: "Demo only" }
    ],
    links: {
      demo: "https://sitamarhi-health-portal.vercel.app/",
      github: "https://github.com/chiranjeevbitm/sitamarhi-health--portal"
    }
  },
  {
    id: "shikshak",
    title: "Shikshak Sahayak (शिक्षक सहायक)",
    tagline: "Hindi-first assistant for Bihar Board teachers",
    description:
      "An AI platform for Bihar Board (BSEB) teachers, first built in one weekend. It puts lesson plans, quizzes, textbooks and government notices in one Hindi-first app, so teachers spend less of the evening on preparation. The board has roughly 4 lakh teachers.",
    category: "GenAI",
    tags: ["Education", "Hindi + English", "LLM", "React", "FastAPI", "Supabase"],
    githubUrl: "https://github.com/chiranjeevbitm/shikshak-Sahayak",
    image: "/images/opt/sikshak-sahayak.jpg",
    featured: true,
    impact: [
      { metric: "Teachers in scope", value: "~4 lakh" },
      { metric: "First build", value: "1 weekend" },
      { metric: "Engagement", value: "642 views" },
      { metric: "Textbooks", value: "Class 1 to 8" },
      { metric: "Languages", value: "Hindi + English" }
    ],
    links: {
      github: "https://github.com/chiranjeevbitm/shikshak-Sahayak",
      article: "https://linkedin.com/in/chiranjeev-kumar-07071997"
    }
  },
  {
    id: "crag",
    title: "Multimodal CRAG",
    tagline: "Five agents that check their own search results before answering",
    description:
      "A corrective RAG system for documents and images. Instead of trusting whatever the search returns, it grades each result, and goes to the web when the documents don't hold the answer. You can watch every agent's step live while it works.",
    category: "RAG",
    tags: ["RAG", "Multi-Agent", "Azure OpenAI", "LangChain", "Tavily", "FastAPI", "React"],
    githubUrl: "https://github.com/chiranjeevbitm/multimodal_crag",
    image: "/images/opt/multimodal-crag.jpg",
    featured: true,
    status: "Built",
    impact: [
      { metric: "Agents", value: "5" },
      { metric: "Files", value: "PDF, DOCX, XLSX, TXT, images" },
      { metric: "Fallback", value: "Web search" },
      { metric: "Logs", value: "Live over WebSocket" }
    ],
    links: {
      github: "https://github.com/chiranjeevbitm/multimodal_crag"
    }
  },
  {
    id: "rdvconet",
    title: "RDVCoNet: COVID-19 Detection",
    tagline: "Master's research: reading chest X-rays with three combined networks",
    description:
      "Developed an innovative deep learning model combining VGG16, ResNet50, and DenseNet for COVID-19 detection from chest X-rays. Achieved state-of-the-art accuracy. Published research with open-source implementation.",
    category: "Machine Learning",
    tags: ["Deep Learning", "Research", "Medical Imaging", "Transfer Learning", "TensorFlow"],
    githubUrl: "https://github.com/chiranjeevbitm/RDVCoNet",
    image: "/images/opt/rdvconet.jpg",
    featured: true,
    status: "Published",
    impact: [
      { metric: "Venue", value: "Elsevier (2021)" },
      { metric: "Performance", value: "SOTA" },
      { metric: "Status", value: "Published" },
      { metric: "Area", value: "Healthcare AI" }
    ],
    links: {
      github: "https://github.com/chiranjeevbitm/RDVCoNet",
      article: "https://linkedin.com/in/chiranjeev-kumar-07071997"
    }
  },
  {
    id: "enhanced-img",
    title: "Enhanced Image Prompting",
    tagline: "Turns a rough idea into a better image prompt",
    description:
      "A small tool that refines and expands text prompts for image models such as Midjourney, DALL-E and Stable Diffusion. It works on the wording only: the pictures themselves come from the image model you use.",
    category: "GenAI",
    tags: ["Prompt Engineering", "LLMs", "Python"],
    githubUrl: "https://github.com/chiranjeevbitm/Enhanced_image_prompting",
    image: "/images/opt/enhanced-image.jpg",
    featured: false,
    status: "Utility",
    impact: [
      { metric: "Input", value: "Rough idea" },
      { metric: "Output", value: "Refined prompt" },
      { metric: "Works with", value: "Midjourney, DALL-E, SD" },
      { metric: "Language", value: "Python" }
    ],
    links: {
      github: "https://github.com/chiranjeevbitm/Enhanced_image_prompting"
    }
  },
  {
    id: "medguardian",
    title: "MedGuardian",
    tagline: "Emergency help and legal support app for doctors",
    description:
      "A safety app for doctors who face violence or legal threats at work. Holding the SOS button starts a 3-2-1 countdown, then opens an emergency screen that shows the response unit on its way, a lawyer to call and live updates. It also gives the doctor an FIR template, a place to follow legal cases and a community of other doctors. This is a working prototype that runs on sample data held in memory.",
    category: "Mobile & Web",
    tags: ["Healthcare", "Doctor Safety", "FastAPI", "Expo", "React Native", "WebSockets"],
    githubUrl: "https://github.com/chiranjeevbitm/medguardian",
    image: "/images/opt/medguardian.jpg",
    featured: false,
    status: "Prototype",
    impact: [
      { metric: "Trigger", value: "Hold to SOS" },
      { metric: "Updates", value: "Live over WebSocket" },
      { metric: "App", value: "iOS, Android, web" },
      { metric: "Data", value: "Sample only" }
    ],
    links: {
      github: "https://github.com/chiranjeevbitm/medguardian"
    }
  },
  {
    id: "resume-builder",
    title: "ATS-Friendly AI Resume Builder",
    tagline: "Resume builder tuned for applicant tracking systems",
    description:
      "AI-powered resume builder that generates ATS-optimized resumes with intelligent content suggestions, formatting, and keyword optimization for better recruiter visibility.",
    category: "GenAI",
    tags: ["AI", "NLP", "React", "ATS", "Content Gen"],
    image: "/images/opt/ats-friendly-ai-resume.jpg",
    featured: false,
    impact: [
      { metric: "Type", value: "AI-Powered" },
      { metric: "Format", value: "ATS-Optimized" },
      { metric: "Features", value: "Smart Suggestions" },
      { metric: "Target", value: "Job Seekers" }
    ],
    links: {}
  },
  {
    id: "leadership-insight",
    title: "Leadership Insight Agent",
    tagline: "Ask questions of a company's annual filings and get charts back",
    description:
      "A retrieval agent that answers leadership questions from company filings, set up on Apple's FY2024 and FY2025 reports. Every answer comes from the documents, and when numbers are involved a second model call turns them into a chart. Files are read in parallel, with OCR for scanned pages.",
    category: "RAG",
    tags: ["RAG", "Azure OpenAI", "LangChain", "FAISS", "Streamlit", "Plotly"],
    githubUrl: "https://github.com/chiranjeevbitm/Leadership-Insight-Agent",
    image: "/images/opt/ledership-insight.jpg",
    featured: false,
    status: "Built",
    impact: [
      { metric: "Source", value: "Apple FY2024–25 filings" },
      { metric: "Index", value: "FAISS" },
      { metric: "Models", value: "Azure OpenAI" },
      { metric: "Output", value: "Text + charts" }
    ],
    links: {
      github: "https://github.com/chiranjeevbitm/Leadership-Insight-Agent"
    }
  },
  {
    id: "english-quest",
    title: "English Quest — Spend Analysis",
    tagline: "AI-Powered Spend Analysis & Cost Optimisation",
    description:
      "Processed 1,050+ PO line items across 5 indirect procurement categories for a 400-person professional services firm. Identified top savings opportunities with ranged estimates using AI-driven analytics.",
    category: "Data Engineering",
    tags: ["Spend Analysis", "Data Cleaning", "Cost Optimisation", "Excel", "Python"],
    image: "/images/opt/english-quest.jpg",
    featured: false,
    impact: [
      { metric: "Items Processed", value: "1,050+" },
      { metric: "Categories", value: "5" },
      { metric: "Firm Size", value: "400 People" },
      { metric: "Focus", value: "Cost Savings" }
    ],
    links: {}
  },
  {
    id: "doctors-profile",
    title: "Doctor's Website: Arogya Clinic",
    tagline: "Website and booking for a physician in Muzaffarpur",
    description:
      "The public website of Dr. Deepak Kumar (MBBS, MD) and Arogya Clinic, Muzaffarpur. Patients can read about the doctor and the services, book an appointment, or message the clinic on WhatsApp.",
    category: "Healthcare",
    tags: ["Healthcare", "React", "Vite", "Tailwind CSS", "FastAPI"],
    githubUrl: "https://github.com/chiranjeevbitm/Doctors-Profile",
    image: "/images/opt/docto-profile.jpg",
    featured: false,
    status: "Live",
    impact: [
      { metric: "Frontend", value: "React 19 on Vercel" },
      { metric: "Backend", value: "FastAPI on Render" },
      { metric: "Booking", value: "Email + WhatsApp" },
      { metric: "Clinic", value: "Muzaffarpur" }
    ],
    links: {
      demo: "https://doctors-profile-chi.vercel.app/",
      github: "https://github.com/chiranjeevbitm/Doctors-Profile"
    }
  },
  {
    id: "copilot-core-sdk",
    title: "Copilot Core SDK",
    tagline: "Production-Grade Async Multi-Tenant AI Copilot Engine",
    description:
      "A production-grade, async, multi-tenant engine for building AI copilots. You bring tools + domain context; it provides the reasoning loop, orchestration, and serving fabric. Features the OPEV loop of typed decisions (Observe→Plan→Execute→Validate), verified_by clause eliminating hallucinated 'done' verdicts, Kahn's-algorithm scheduler for safe parallel execution (~2x faster), Lossless Context Management with append-only immutable log, and Agent-as-a-service with stateless workers on a message bus. Deployed as process roles — gateway / orchestrator / worker. Built with Postgres, Redis, RabbitMQ/Azure Service Bus with hexagonal ports for zero-code Azure migration.",
    category: "GenAI",
    tags: ["Agentic AI", "Multi-Tenant", "OPEV Loop", "Kahn's Algorithm", "Azure", "Redis", "Postgres", "RabbitMQ"],
    image: "/images/opt/custom-built-copilot.jpg",
    featured: true,
    impact: [
      { metric: "Architecture", value: "OPEV Loop" },
      { metric: "Scheduler", value: "Kahn's Algorithm" },
      { metric: "Context", value: "Lossless LM" },
      { metric: "Deployment", value: "Gateway/Orch/Worker" }
    ],
    links: {}
  },
  {
    id: "revit-copilot-agent",
    title: "Revit Copilot Agent",
    tagline: "AI Copilot Inside Autodesk Revit — First Production Use Case",
    description:
      "The Copilot platform inside Autodesk Revit — the same chat UI docked in a pyRevit pane, plus an agent whose tools execute real IronPython on the live model. Features two universal primitives: revit_search_api (live .NET reflection = ground truth, no hallucinated members) and revit_run_script (agent-authored IronPython in one transaction with rollback). Includes Apply-then-Review (Keep/Undo) workflow with change ledger, WebSocket bridge (port 9100) with command_id correlation, identity end-to-end via gateway JWT, and deterministic trace engine for high-stakes fabrication tracing. Supports 500 developers via Redis presence registry.",
    category: "GenAI",
    tags: ["Revit", "Agentic AI", "IronPython", "WebSocket", "pyRevit", "BIM", "Autodesk"],
    image: "/images/opt/revit-copilot-agent.jpg",
    featured: true,
    impact: [
      { metric: "Platform", value: "Autodesk Revit" },
      { metric: "Safety", value: "Apply-then-Review" },
      { metric: "Scale", value: "500 Developers" },
      { metric: "Bridge", value: "WebSocket Port 9100" }
    ],
    links: {}
  },
];

// Shown only when GitHub can't be reached and nothing is cached in the
// browser; normally the list is loaded live (see src/lib/github.ts).
// Snapshot taken 23 Dec 2026.
export const githubRepos: GitHubRepo[] = [
  {
    name: "chc-nanpur",
    description: "",
    language: "",
    url: "https://github.com/chiranjeevbitm/chc-nanpur",
    stars: 0,
    pushedAt: "2026-12-23T12:51:58Z",
    page: "https://chiranjeevbitm.github.io/chc-nanpur/",
  },
  {
    name: "chiranjeevbitm.github.io",
    description: "My Projects and Blogs",
    language: "HTML",
    url: "https://github.com/chiranjeevbitm/chiranjeevbitm.github.io",
    stars: 1,
    pushedAt: "2026-12-22T13:54:08Z",
    page: "https://chiranjeevbitm.github.io/",
  },
  {
    name: "chiranjeev-ai-engineer",
    description: "AI Portfolio: Production GenAI Specialist @ Deloitte | React + TypeScript + Tailwind CSS | NVIDIA Certified | Dual Master's in AI/ML",
    language: "TypeScript",
    url: "https://github.com/chiranjeevbitm/chiranjeev-ai-engineer",
    stars: 0,
    pushedAt: "2026-12-20T17:14:55Z",
  },
  {
    name: "product-demo-video-skill",
    description: "",
    language: "",
    url: "https://github.com/chiranjeevbitm/product-demo-video-skill",
    stars: 0,
    pushedAt: "2026-12-20T05:19:58Z",
  },
  {
    name: "work-graph-skill",
    description: "",
    language: "",
    url: "https://github.com/chiranjeevbitm/work-graph-skill",
    stars: 0,
    pushedAt: "2026-12-15T06:30:43Z",
  },
  {
    name: "interior-walkthrough-skill",
    description: "",
    language: "",
    url: "https://github.com/chiranjeevbitm/interior-walkthrough-skill",
    stars: 0,
    pushedAt: "2026-12-14T06:13:56Z",
  },
  {
    name: "itm-hms-demo",
    description: "",
    language: "",
    url: "https://github.com/chiranjeevbitm/itm-hms-demo",
    stars: 0,
    pushedAt: "2026-11-30T15:47:11Z",
    page: "https://chiranjeevbitm.github.io/itm-hms-demo/",
  },
  {
    name: "n8n-mcp-bridge",
    description: "",
    language: "",
    url: "https://github.com/chiranjeevbitm/n8n-mcp-bridge",
    stars: 0,
    pushedAt: "2026-11-20T06:12:40Z",
  },
  {
    name: "agentic-job-search",
    description: "Multi-agent job search: LangGraph + FastAPI + React. Scrape jobs, score them against your resume with Azure OpenAI, generate cover letters.",
    language: "JavaScript",
    url: "https://github.com/chiranjeevbitm/agentic-job-search",
    stars: 0,
    pushedAt: "2026-11-13T11:33:02Z",
  },
  {
    name: "hindi-english-doc-to-markdown",
    description: "Bilingual (Hindi + English) PDF / scanned-PDF / image / PPTX to Markdown pipeline with OCR fallback, quality scoring, CLI and web UI",
    language: "Python",
    url: "https://github.com/chiranjeevbitm/hindi-english-doc-to-markdown",
    stars: 0,
    pushedAt: "2026-11-09T08:21:40Z",
  },
];

export interface Certification {
  initial: string;
  title: string;
  org: string;
  year: string;
  cls: string;
  category: string;
  link?: string;
}

export const certifications: Certification[] = [
  // Anthropic - Claude Certifications
  { initial: "C", title: "Claude Certified Developer Associate", org: "Anthropic", year: "2026", cls: "bg-orange-500/10 text-orange-400 border-orange-500/20", category: "ai-skills" },
  { initial: "C", title: "Claude Certified Architect – Foundations", org: "Anthropic", year: "2026", cls: "bg-orange-500/10 text-orange-400 border-orange-500/20", category: "ai-skills", link: "https://lnkd.in/dz7HWYDb" },
  { initial: "C", title: "Claude Certified Associate – Foundations", org: "Anthropic", year: "2026", cls: "bg-orange-500/10 text-orange-400 border-orange-500/20", category: "ai-skills", link: "https://lnkd.in/dHEyJaUe" },

  // NVIDIA - Enterprise GPU & AI
  { initial: "N", title: "NVIDIA Certified Professional — Agentic AI", org: "NVIDIA", year: "2025", cls: "bg-purple-500/10 text-purple-400 border-purple-500/20", category: "nvidia-genai", link: "https://www.linkedin.com/in/chiranjeev-kumar-07071997/overlay/Certifications/44238080/treasury?profileId=ACoAACQphUUB5mPzUPWuC613M212Ym5BXWG3qV8" },
  { initial: "N", title: "NVIDIA Certified Associate — GenAI Multimodal", org: "NVIDIA", year: "2025", cls: "bg-purple-500/10 text-purple-400 border-purple-500/20", category: "nvidia-genai", link: "https://www.credly.com/badges/963eff76-3eba-4a9e-8be4-449651f12efe" },
  { initial: "N", title: "NVIDIA Certified Associate — GenAI LLMs", org: "NVIDIA", year: "2025", cls: "bg-purple-500/10 text-purple-400 border-purple-500/20", category: "nvidia-genai", link: "https://www.credly.com/badges/c0bf9eca-9f56-4167-8b94-2a6b206cb1f3/public_url" },
  { initial: "N", title: "Nemo Toolkit & DGX", org: "NVIDIA", year: "2025", cls: "bg-purple-500/10 text-purple-400 border-purple-500/20", category: "nvidia-genai" },

  // Google & Cloud AI
  { initial: "G", title: "Generative AI For Leaders", org: "Google", year: "2026", cls: "bg-blue-500/10 text-blue-400 border-blue-500/20", category: "google-cloud", link: "https://www.credly.com/badges/5973a15c-9d5a-457b-9d46-7c7efb07399b/public_url" },
  { initial: "G", title: "Advanced Data Analytics", org: "Google", year: "2024", cls: "bg-blue-500/10 text-blue-400 border-blue-500/20", category: "google-cloud", link: "http://coursera.org/account/accomplishments/professional-cert/ZYA1DUAYC112" },
  { initial: "G", title: "Conversational AI (Dialogflow CX)", org: "Google", year: "2024", cls: "bg-blue-500/10 text-blue-400 border-blue-500/20", category: "google-cloud" },
  { initial: "D", title: "GenAI Exchange Skill Badge", org: "Google Cloud", year: "2024", cls: "bg-blue-500/10 text-blue-400 border-blue-500/20", category: "google-cloud" },

  // Microsoft Azure
  { initial: "M", title: "Azure Data Scientist Associate", org: "Microsoft", year: "2024", cls: "bg-sky-500/10 text-sky-400 border-sky-500/20", category: "microsoft-azure", link: "https://learn.microsoft.com/en-us/users/chiranjeevkumar-7726/credentials/18a7a3339787584b?ref=https%3A%2F%2Fwww.linkedin.com%2F" },
  { initial: "M", title: "Azure AI Fundamentals", org: "Microsoft", year: "2020", cls: "bg-sky-500/10 text-sky-400 border-sky-500/20", category: "microsoft-azure" },
  { initial: "M", title: "Azure Fundamentals", org: "Microsoft", year: "2020", cls: "bg-sky-500/10 text-sky-400 border-sky-500/20", category: "microsoft-azure" },
  { initial: "A", title: "Career Essentials: GenAI", org: "Microsoft & LinkedIn", year: "2024", cls: "bg-sky-500/10 text-sky-400 border-sky-500/20", category: "microsoft-azure", link: "https://www.linkedin.com/learning/certificates/2bc49a3408f09842c3a1d1da81c24b76547a9c3c48829bfd0f5399deced5faaa?trk=share_certificate&lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_certifications_details%3BTPNFi3YyS16%2BrT1xAtNThA%3D%3D" },

  // DeepLearning.AI & AI Skills
  { initial: "A", title: "Agent Skills with Anthropic", org: "DeepLearning.AI x Anthropic", year: "2026", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", category: "ai-skills" },
  { initial: "A", title: "Pair Programming with LLM", org: "DeepLearning.AI", year: "2024", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", category: "ai-skills" },
  { initial: "D", title: "Building Portable AI Agent Skills", org: "Udemy", year: "2026", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", category: "ai-skills" },
  { initial: "C", title: "Prompt Engineering Specialization", org: "Coursera", year: "2024", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", category: "ai-skills", link: "https://www.coursera.org/account/accomplishments/specialization/MZHEWFWPKB9M" },

  // Dataiku & Enterprise Platforms
  { initial: "D", title: "GenAI Practitioner", org: "Dataiku", year: "2024", cls: "bg-orange-500/10 text-orange-400 border-orange-500/20", category: "platforms" },
  { initial: "G", title: "GenAI Byte-Sized Program", org: "Tredence Inc.", year: "2023", cls: "bg-orange-500/10 text-orange-400 border-orange-500/20", category: "platforms" },
  { initial: "D", title: "Azure Databricks & Spark", org: "Udemy", year: "2023", cls: "bg-orange-500/10 text-orange-400 border-orange-500/20", category: "platforms" },

  // Security & Specialized
  { initial: "U", title: "GenAI Risk & Cyber Security", org: "Udemy", year: "2024", cls: "bg-rose-500/10 text-rose-400 border-rose-500/20", category: "specialized" },
  { initial: "S", title: "The Complete SQL Bootcamp", org: "Udemy", year: "2023", cls: "bg-rose-500/10 text-rose-400 border-rose-500/20", category: "specialized", link: "https://www.linkedin.com/in/chiranjeev-kumar-07071997/overlay/Certifications/1095455859/treasury?profileId=ACoAACQphUUB5mPzUPWuC613M212Ym5BXWG3qV8" },
  { initial: "I", title: "PG Diploma in ML & AI", org: "IIIT Bangalore", year: "2022", cls: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20", category: "specialized" },
];

export interface ClaudeSkill {
  name: string;
  kind: "Skill" | "Plugin" | "MCP server";
  summary: string;
  highlights: string[];
  tags: string[];
  github: string;
  /** Optional sample output (for example a video), shown as a "Watch sample" link. */
  demo?: string;
  /** Optional still from the sample, shown as a thumbnail that opens the demo. */
  poster?: string;
}

/** Claude skills, plugins and MCP tools published on GitHub. Shown in their own collapsible section. */
export const claudeSkills: ClaudeSkill[] = [
  {
    name: "product-demo-video",
    kind: "Skill",
    summary:
      "Turns an app's screenshots into a motion-designed sales demo video in Remotion: camera moves and deep zooms into real UI, highlights, a moving cursor and original music on the beat.",
    highlights: [
      "Landscape long and short cuts plus a new 9:16 cut for Reels and Shorts",
      "Original beat-synced music made from code, so no copyright claims",
      "Personal data blurred and zooms kept sharp; sample is the ITM HMS demo",
    ],
    tags: ["Remotion", "Video", "Motion Design", "Claude Code Plugin"],
    github: "https://github.com/chiranjeevbitm/product-demo-video-skill",
    demo: "https://github.com/chiranjeevbitm/product-demo-video-skill/blob/main/assets/sample-vertical-90s-720p.mp4",
    poster: "/skills/product-demo-video.jpg",
  },
  {
    name: "work-graph",
    kind: "Skill",
    summary:
      "A token-cheap Markdown knowledge graph of everything done with Claude (chats, Projects, Cowork, Claude Code) plus git history, so Claude can answer \"what did I do\" and \"how did I fix X\".",
    highlights: [
      "Project hubs, a day-by-day timeline and an error-to-fix log",
      "One-time backfill, then a nightly update",
      "Every summary links back to the original source",
    ],
    tags: ["Knowledge Graph", "Markdown", "Memory", "Python"],
    github: "https://github.com/chiranjeevbitm/work-graph-skill",
  },
  {
    name: "interior-walkthrough",
    kind: "Skill",
    summary:
      "Turns a phone walkthrough video of an unfinished home into a full interior-design pack that keeps the real walls, windows, doors and plumbing where they are.",
    highlights: [
      "Best stills of every room and a spec sheet with real dimensions",
      "Strict copy-paste prompts for ChatGPT or Gemini",
      "Captioned walkthrough video with the original voice-over",
    ],
    tags: ["Video", "ffmpeg", "Image Generation", "Pipeline"],
    github: "https://github.com/chiranjeevbitm/interior-walkthrough-skill",
  },
  {
    name: "reel-studio",
    kind: "Plugin",
    summary:
      "A Claude Code plugin with /reel, /story-reel and /queue-reels: research a topic, script it, draw SVG scenes and render a finished 9:16 Instagram reel.",
    highlights: [
      "Installable from the repo as a plugin marketplace",
      "Hindi or English narration with a free or cloned voice",
      "Renders 1080x1920 video with HyperFrames",
    ],
    tags: ["Claude Code", "Slash Commands", "HyperFrames", "TTS"],
    github: "https://github.com/chiranjeevbitm/reel-studio",
  },
  {
    name: "n8n-mcp-bridge",
    kind: "MCP server",
    summary:
      "Two small MCP servers that let Claude, Cline or any MCP client trigger n8n workflows and a few handy APIs as tools.",
    highlights: [
      "Any n8n webhook becomes a tool call",
      "Telegram, Azure OpenAI, Gemini and ImgBB tools included",
      "Every webhook path is set by environment variable",
    ],
    tags: ["MCP", "n8n", "Node.js", "Automation"],
    github: "https://github.com/chiranjeevbitm/n8n-mcp-bridge",
  },
];
