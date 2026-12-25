// The jobs as rows with a pop-up behind them, for the Minimal page and the career tree.
import { timeline } from "./experience";
import type { WorkItem } from "./work";

const ROLE_LINES: Record<string, string> = {
  Deloitte: "Agentic AI, RAG and MCP systems in production",
  "Tredence Inc.": "LLM item matching at 95% accuracy across 50K+ products",
  Soroco: "ML models and A/B testing for process mining",
  "Tata Consultancy Services": "Azure services and 1 TB-a-day data pipelines",
};

export const roleItems: WorkItem[] = timeline.map((r) => ({
  id: `role-${r.company}`,
  title: r.company,
  line: ROLE_LINES[r.company] ?? r.role,
  status: r.period,
  category: "Experience",
  description: r.featured ?? "",
  how: [],
  groups: r.groups ?? [{ title: r.role, items: r.highlights }],
  facts: [],
  tags: [],
  links: [],
}));
