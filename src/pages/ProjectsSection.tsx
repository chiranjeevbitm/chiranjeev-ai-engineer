import { useState } from "react";
import { Globe, Puzzle } from "lucide-react";
import { projectItems, skillItems } from "../data/work";
import CaseStudies from "../components/work/CaseStudies";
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
        <header data-scene="projects" className="mb-stack-lg">
          <h1 className="font-headline-xl text-headline-xl text-[var(--on-surface)] mb-stack-sm tracking-tight">Selected work</h1>
          <p className="text-[var(--on-surface-variant)] max-w-2xl font-body-md text-body-md leading-relaxed">
            Three systems in real use, then everything else I've built.
          </p>
        </header>

        <div data-scene="projects" className="work-panel mb-16">
          <CaseStudies />
        </div>

        <h2 className="font-headline-lg text-headline-lg text-[var(--on-surface)] mb-stack-md">All projects</h2>
        <div className="work-panel mb-16">
          <div className="work-filters" role="group" aria-label="Filter projects">
            {categories.map((cat) => (
              <button key={cat} type="button" aria-pressed={filter === cat} onClick={() => setFilter(cat)}>
                {cat}
              </button>
            ))}
          </div>
          <WorkList key={filter} items={visible} label="Projects" limit={9} />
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

        <section data-scene="github">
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
      </main>
    </div>
  );
}
