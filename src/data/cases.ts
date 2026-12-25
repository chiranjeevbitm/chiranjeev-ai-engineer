// The three pieces of work shown first: what was hard, what was built, how it
// turned out. The full story opens in the shared pop-up.
import { healthcareItems, projectItems, type WorkItem } from "./work";

export interface CaseStudy {
  item: WorkItem;
  title: string;
  problem: string;
  approach: string;
  result: string;
}

const STORIES: (Omit<CaseStudy, "item"> & { id: string })[] = [
  {
    id: "ap-invoice-hold-resolution",
    title: "Finding out why an invoice is stuck",
    problem: "Analysts had to cross-check purchase orders, goods receipts and invoices by hand for every held invoice.",
    approach: "An orchestrator sends each hold code to one of six specialist agents, and the report streams in section by section.",
    result: "Live in production. Analysts get a root cause with sources, and a supplier email ready to send.",
  },
  {
    id: "itm-hospital-hms",
    title: "Running a whole hospital on one record",
    problem: "OPD, wards, pharmacy, lab and discharge all have to work from the same patient record, each with its own access.",
    approach: "A React and FastAPI system on Azure with coded diagnoses, voice dictation, NEWS2 vital charts and role-based editing.",
    result: "In production at I.T. Memorial Hospital since 15 Dec 2026, after 294 API, web and browser checks.",
  },
  {
    id: "revit-copilot-agent",
    title: "An assistant that can't invent commands",
    problem: "An agent that guesses at an API can damage a live building model.",
    approach: "It looks up Revit's real API as it works and runs each script as one step that can be rolled back.",
    result: "A copilot inside Autodesk Revit for 500+ developers, who keep or undo every change.",
  },
];

const all = [...projectItems, ...healthcareItems];
export const caseStudies: CaseStudy[] = STORIES.flatMap(({ id, ...story }) => {
  const item = all.find((i) => i.id === id);
  return item ? [{ item, ...story }] : [];
});
