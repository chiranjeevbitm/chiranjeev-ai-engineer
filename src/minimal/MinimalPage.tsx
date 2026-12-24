// Minimal mode: every piece of work on one quiet page. One line each, details in
// the shared pop-up, and a single 3D picture at the top.
import { lazy, Suspense, useState, type ReactNode } from "react";
import "@fontsource-variable/host-grotesk";
import WorkList from "../components/work/WorkList";
import LiveLists from "../components/work/LiveLists";
import LiveButton from "../components/work/LiveButton";
import { articles, education, timeline } from "../data/experience";
import { certifications } from "../data/projects";
import { allSkills, awards, profiles, skillCategories } from "../data/skills";
import { healthcareItems, healthcareMoreItems, projectItems, skillItems, type WorkItem } from "../data/work";
import { useMode } from "../context/ModeContext";
import { useTheme } from "../context/ThemeContext";
import SceneBoundary from "./SceneBoundary";
import "./minimal.css";

const HeroCanvas = lazy(() => import("../three/desk/HeroCanvas"));

const EMAIL = "mailto:chiranjeevkumar47@gmail.com";

const numbers = [
  { value: "1,000+", label: "practitioners trained in GenAI" },
  { value: "500+", label: "developers served inside Autodesk Revit" },
  { value: "4 to 2 weeks", label: "proposal turnaround after automation" },
  { value: "Top 0.5%", label: "on Kaggle, rank 1029 of 225K" },
];

const ROLE_LINES: Record<string, string> = {
  Deloitte: "Agentic AI, RAG and MCP systems in production",
  "Tredence Inc.": "LLM item matching at 95% accuracy across 50K+ products",
  Soroco: "ML models and A/B testing for process mining",
  "Tata Consultancy Services": "Azure services and 1 TB-a-day data pipelines",
};

const roleItems: WorkItem[] = timeline.map((r) => ({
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

const minimalProjects = projectItems.filter((p) => p.id !== "rdvconet");
const certOrgs = [...new Set(certifications.map((c) => c.org))].map((org) => ({ org, items: certifications.filter((c) => c.org === org) }));

function Section({ id, scroll, title, intro, children }: { id?: string; scroll?: boolean; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} {...(scroll ? { "data-section": "" } : {})} className="min-section">
      <div className="min-side">
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      <div className="min-main">{children}</div>
    </section>
  );
}

function Hero({ onOpenResume }: { onOpenResume: () => void }) {
  const { webglOk } = useMode();
  const { isDark } = useTheme();
  const [ready, setReady] = useState(false);
  return (
    <section id="home" data-section="" className="min-hero">
      <div className="min-hero-text">
        <h1>Chiranjeev Kumar</h1>
        <p className="min-lead">I build AI agents for enterprises at Deloitte, and software for doctors and hospitals in Bihar.</p>
        <p className="min-role">Data Science Consultant, Deloitte. Master's in AI/ML. NVIDIA and Claude certified.</p>
        <div className="min-actions">
          <LiveButton label="See live work" />
          <button type="button" className="min-link" onClick={onOpenResume}>
            Resume
          </button>
          <a className="min-link" href={EMAIL}>
            Email me
          </a>
        </div>
      </div>
      {webglOk && (
        <div className="min-hero-scene" data-ready={ready || undefined} role="img" aria-label="A developer typing on a laptop at a desk, with a Deloitte office building behind">
          <SceneBoundary>
            <Suspense fallback={null}>
              <HeroCanvas dark={isDark} onReady={() => setReady(true)} />
            </Suspense>
          </SceneBoundary>
          {ready && <p className="min-hint" aria-hidden="true">Try the cup, notebook or lamp</p>}
        </div>
      )}
    </section>
  );
}

export default function MinimalPage({ onOpenResume }: { onOpenResume: () => void }) {
  return (
    <div className="minimal">
      <Hero onOpenResume={onOpenResume} />

      <dl className="min-numbers">
        {numbers.map((n) => (
          <div key={n.label}>
            <dt>{n.label}</dt>
            <dd>{n.value}</dd>
          </div>
        ))}
      </dl>

      <Section id="projects" scroll title="Projects" intro="Pick a line to see what it is and how it works.">
        <WorkList items={minimalProjects} label="Projects" />
      </Section>

      <Section id="healthcare" scroll title="Healthcare" intro="Software for doctors and hospitals in Bihar, built with my brother, Dr. Deepak Kumar.">
        <WorkList items={[...healthcareItems, ...healthcareMoreItems]} label="Healthcare work" />
      </Section>

      <Section id="live" title="Live and latest" intro="Pages you can open now, and my most recent public code.">
        <LiveLists />
      </Section>

      <Section title="Claude skills" intro="Open-source skills, plugins and an MCP server I use every day.">
        <WorkList items={skillItems} label="Claude skills" />
      </Section>

      <Section id="experience" scroll title="Experience">
        <WorkList items={roleItems} label="Experience" />
        <h3>Education</h3>
        <ul className="min-lines">
          {education.map((e) => (
            <li key={e.school}>
              <b>{e.school}</b>
              <span>{e.detail.replaceAll(" • ", ", ")}</span>
            </li>
          ))}
        </ul>
        <h3>Writing</h3>
        <ul className="min-lines">
          {articles.map((a) => (
            <li key={a.title}>
              <a href={a.link} target="_blank" rel="noopener noreferrer">
                {a.title}
              </a>
              <span>
                {a.platform}, {a.impressions} impressions
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="skills" scroll title="Skills">
        <dl className="min-skills">
          {skillCategories.map((c) => (
            <div key={c.id}>
              <dt>{c.label}</dt>
              <dd>
                {allSkills
                  .filter((s) => s.category === c.id)
                  .map((s) => s.name)
                  .join(", ")}
              </dd>
            </div>
          ))}
        </dl>
        <h3>Certifications</h3>
        <dl className="min-skills">
          {certOrgs.map((o) => (
            <div key={o.org}>
              <dt>{o.org}</dt>
              <dd>
                {o.items.map((c, i) => (
                  <span key={c.title}>
                    {i > 0 && ", "}
                    {c.link ? (
                      <a href={c.link} target="_blank" rel="noopener noreferrer">
                        {c.title}
                      </a>
                    ) : (
                      c.title
                    )}{" "}
                    {c.year}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <h3>Awards</h3>
        <ul className="min-lines">
          {awards.map((a) => (
            <li key={a.title}>
              <b>{a.title}</b>
              <span>
                {a.company}. {a.desc}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <section className="min-contact" data-section="">
        <h2>Have something that needs to work in production?</h2>
        <p>I'm open to consulting and collaboration on agents, multi-agent systems and MCP.</p>
        <div className="min-actions">
          <a className="min-mail" href={EMAIL}>
            Email me
          </a>
          {profiles
            .filter((p) => p.platform !== "LinkedIn Articles")
            .map((p) => (
              <a key={p.platform} className="min-link" href={p.href} target="_blank" rel="noopener noreferrer">
                {p.platform}
              </a>
            ))}
          <a className="min-link" href="https://medium.com/@chiranjeevkumar47" target="_blank" rel="noopener noreferrer">
            Medium
          </a>
        </div>
      </section>
    </div>
  );
}
