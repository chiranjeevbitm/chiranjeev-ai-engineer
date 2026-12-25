import { useState } from "react";
import { motion } from "framer-motion";
import { Boxes, BrainCircuit, ChevronDown, Cloud, Cpu, Database, ExternalLink, FileText, LockKeyhole, Sparkles, UsersRound, Wrench, type LucideIcon } from "lucide-react";
import { certifications, type Certification } from "../data/projects";
import { allSkills, awards, skillCategories, type SkillCategory } from "../data/skills";
import { Collapsible, ToggleButton } from "../components/Collapsible";
import { inView } from "../lib/reveal";
import "./skills.css";

const rise = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: inView,
  transition: { duration: 0.4, ease: "easeOut" as const },
};

const SKILL_ICONS: Record<SkillCategory, LucideIcon> = {
  genai: Sparkles,
  mlai: BrainCircuit,
  cloud: Cloud,
  data: Database,
  frameworks: Wrench,
  soft: UsersRound,
};

const CERT_GROUPS: { key: Certification["category"]; label: string; icon: LucideIcon }[] = [
  { key: "ai-skills", label: "Anthropic and AI skills", icon: BrainCircuit },
  { key: "nvidia-genai", label: "NVIDIA", icon: Cpu },
  { key: "google-cloud", label: "Google Cloud and AI", icon: Cloud },
  { key: "microsoft-azure", label: "Microsoft Azure", icon: Boxes },
  { key: "platforms", label: "Enterprise platforms", icon: Wrench },
  { key: "specialized", label: "Security and specialised", icon: LockKeyhole },
];

/** One group: its strongest skills first and in bold. */
function SkillRow({ id, label }: { id: SkillCategory; label: string }) {
  const Icon = SKILL_ICONS[id];
  const skills = allSkills.filter((s) => s.category === id).sort((a, b) => b.level - a.level);
  return (
    <div className="skill-row">
      <dt>
        <Icon size={18} aria-hidden /> {label}
      </dt>
      <dd>
        <ul>
          {skills.map((s) => (
            <li key={s.name} data-strong={s.level === 5 || undefined}>
              {s.name}
            </li>
          ))}
        </ul>
      </dd>
    </div>
  );
}

function CertGroup({ label, icon: Icon, items, open, onToggle }: { label: string; icon: LucideIcon; items: Certification[]; open: boolean; onToggle: () => void }) {
  return (
    <div className="cert-group">
      <button type="button" className="cert-head" onClick={onToggle} aria-expanded={open}>
        <Icon size={18} aria-hidden />
        <span>{label}</span>
        <span className="cert-count">{items.length}</span>
        <ChevronDown size={18} aria-hidden data-open={open || undefined} />
      </button>
      <Collapsible open={open}>
        <ul className="cert-list">
          {items.map((c) => (
            <li key={c.title}>
              {c.link ? (
                <a href={c.link} target="_blank" rel="noopener noreferrer">
                  {c.title} <ExternalLink size={13} aria-hidden />
                </a>
              ) : (
                <b>{c.title}</b>
              )}
              <span>
                {c.org}, {c.year}
              </span>
            </li>
          ))}
        </ul>
      </Collapsible>
    </div>
  );
}

const H2 = "font-headline-lg text-headline-lg text-[var(--on-surface)]";

export default function SkillsSection({ onOpenResume }: { onOpenResume: () => void }) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ "ai-skills": true });
  const anyOpen = Object.values(openGroups).some(Boolean);

  return (
    <div className="min-h-screen selection:bg-primary/30 bg-background text-on-background dark:bg-[#131313] text-[var(--on-surface)]">
      <main data-scene="skills" data-scene-rank="0" className="pt-28 pb-stack-lg px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
        <header data-scene="skills" className="skills-head">
          <div>
            <h1 className="font-headline-xl text-headline-xl mb-stack-sm text-[var(--on-surface)]">Skills</h1>
            <p className="font-body-md text-body-md text-[var(--on-surface-variant)] max-w-2xl">
              What I work with across generative AI, machine learning and full-stack systems. The strongest are in bold.
            </p>
          </div>
          <button type="button" className="work-btn" onClick={onOpenResume}>
            <FileText size={17} aria-hidden /> View resume
          </button>
        </header>

        <motion.dl {...rise} data-scene="skills" className="work-panel skill-rows">
          {skillCategories.map((c) => (
            <SkillRow key={c.id} id={c.id} label={c.label} />
          ))}
        </motion.dl>

        <motion.section {...rise} id="certifications" data-scene="certs" className="mt-16">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 mb-stack-md">
            <h2 className={H2}>{certifications.length} certifications</h2>
            <ToggleButton
              open={anyOpen}
              onClick={() => setOpenGroups(Object.fromEntries(CERT_GROUPS.map((g) => [g.key, !anyOpen])))}
              closedLabel="Expand all"
              openLabel="Collapse all"
            />
          </div>
          <div className="work-panel cert-panel">
            {CERT_GROUPS.map((g) => (
              <CertGroup
                key={g.key}
                label={g.label}
                icon={g.icon}
                items={certifications.filter((c) => c.category === g.key)}
                open={!!openGroups[g.key]}
                onToggle={() => setOpenGroups((was) => ({ ...was, [g.key]: !was[g.key] }))}
              />
            ))}
          </div>
        </motion.section>

        <motion.section {...rise} data-scene="awards" className="mt-16">
          <h2 className={`${H2} mb-stack-md`}>Awards</h2>
          <ul className="work-panel award-list">
            {awards.map((a) => (
              <li key={a.title}>
                <b>{a.title}</b>
                <span>{a.desc}</span>
                <em>{a.company}</em>
              </li>
            ))}
          </ul>
        </motion.section>
      </main>
    </div>
  );
}
