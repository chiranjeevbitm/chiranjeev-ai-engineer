import { useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Code2, Globe, Mail, Puzzle } from "lucide-react";
import { projectItems, skillItems } from "../data/work";
import WorkList from "../components/work/WorkList";
import LiveLists from "../components/work/LiveLists";

const ALL = "All";
const categories = [ALL, ...new Set(projectItems.map((p) => p.category))];

export default function ProjectsSection() {
  const [filter, setFilter] = useState(ALL);
  const visible = filter === ALL ? projectItems : projectItems.filter((p) => p.category === filter);

  return (
    <div className="min-h-screen bg-background text-on-background dark:bg-[#131313] text-[var(--on-surface)] selection:bg-primary/30">
      <main data-scene="projects" data-scene-rank="0" className="pt-28 pb-stack-lg max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        <header className="mb-stack-lg">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1 rounded-full mb-stack-md dark:bg-[#d0bcff]/10 dark:border-[#d0bcff]/20">
            <span className="w-2 h-2 rounded-full bg-primary dark:bg-[#d0bcff] animate-pulse shadow-[0_0_8px_#7dd3fc]"></span>
            <span className="font-code-sm text-code-sm text-primary dark:text-[#d0bcff]">Available for AI Consulting</span>
          </div>
          <h1 className="font-headline-xl text-headline-xl text-[var(--on-surface)] mb-stack-sm tracking-tight">Technical Showcase</h1>
          <p className="text-[var(--on-surface-variant)] max-w-2xl font-body-md text-body-md leading-relaxed">
            From weekend hacks to enterprise production systems — end-to-end AI solutions that solve real problems.
          </p>
        </header>

        <div className="work-panel mb-16">
          <div className="work-filters" role="group" aria-label="Filter projects">
            {categories.map((cat) => (
              <button key={cat} type="button" aria-pressed={filter === cat} onClick={() => setFilter(cat)}>
                {cat}
              </button>
            ))}
          </div>
          <WorkList items={visible} label="Projects" />
        </div>

        <section data-scene="github" className="mb-16">
          <div className="flex items-center gap-3 mb-2">
            <Puzzle className="w-6 h-6 text-primary dark:text-[#d0bcff]" />
            <h2 className="font-headline-lg text-headline-lg text-[var(--on-surface)]">Claude Skills &amp; Plugins</h2>
          </div>
          <p className="text-[var(--on-surface-variant)] font-body-md text-body-md max-w-2xl mb-stack-md">
            Open-source skills, Claude Code plugins and an MCP server I built and use every day.
          </p>
          <div className="work-panel">
            <WorkList items={skillItems} label="Claude skills and plugins" />
          </div>
        </section>

        <section data-scene="github" className="mb-16">
          <div className="flex items-center gap-3 mb-2">
            <Globe className="w-6 h-6 text-primary dark:text-[#d0bcff]" />
            <h2 className="font-headline-lg text-headline-lg text-[var(--on-surface)]">Live and latest</h2>
          </div>
          <p className="text-[var(--on-surface-variant)] font-body-md text-body-md max-w-2xl mb-stack-md">
            Pages you can open right now, and the public code I've pushed most recently.
          </p>
          <div className="work-panel">
            <LiveLists />
          </div>
        </section>

        <motion.section
          data-scene="contact"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="glass-card-light p-8 md:p-12 rounded-2xl border-primary/20 text-center relative overflow-hidden dark:border-[#d0bcff]/20"
        >
          <h2 className="font-headline-lg text-headline-lg text-[var(--on-surface)] mb-stack-md tracking-tight">Let's Build Something Together</h2>
          <p className="text-[var(--on-surface-variant)] font-body-md text-body-md max-w-xl mx-auto mb-stack-lg leading-relaxed">
            Currently focusing on Agentic AI, Multi-Agent Systems, and MCP Architectures.
            Open to consulting and collaboration opportunities.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center">
            <a href="mailto:chiranjeevkumar47@gmail.com"
              className="inline-flex justify-center bg-primary dark:bg-[#d0bcff] text-on-primary dark:text-[#3c0091] px-8 py-3.5 rounded-xl font-label-caps text-label-caps items-center gap-2 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
              <Mail className="w-4 h-4" /> Email me
            </a>
            <a href="https://linkedin.com/in/chiranjeev-kumar-07071997" target="_blank" rel="noopener noreferrer"
              className="inline-flex justify-center bg-white/5 border border-white/10 text-[var(--on-surface)] px-8 py-3.5 rounded-xl font-label-caps text-label-caps items-center gap-2 hover:bg-white/10 hover:scale-105 transition-all">
              <ExternalLink className="w-4 h-4" /> LinkedIn
            </a>
            <a href="https://github.com/chiranjeevbitm" target="_blank" rel="noopener noreferrer"
              className="inline-flex justify-center bg-white/5 border border-white/10 text-[var(--on-surface)] px-8 py-3.5 rounded-xl font-label-caps text-label-caps items-center gap-2 hover:bg-white/10 hover:scale-105 transition-all">
              <Code2 className="w-4 h-4" /> GitHub
            </a>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
