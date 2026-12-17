import { motion } from "framer-motion";
import { Activity, ExternalLink, HeartPulse, Stethoscope } from "lucide-react";
import { projects, HEALTHCARE_PROJECT_IDS } from "../data/projects";
import { ProjectCard } from "./ProjectsSection";

// Cards come from the shared project list, in the order of HEALTHCARE_PROJECT_IDS.
const healthcareProjects = HEALTHCARE_PROJECT_IDS.map((id) => projects.find((p) => p.id === id)).filter(
  (p): p is NonNullable<typeof p> => Boolean(p)
);

const highlights = [
  { value: "In production", label: "Hospital management system at I.T. Memorial Hospital, Muzaffarpur, since 15 Dec 2026" },
  { value: "In clinic use", label: "Arogya Rx prescriptions at Dr. Deepak Kumar's clinic in Muzaffarpur" },
  { value: "294", label: "API, web and browser checks passed before the hospital system went live" },
  { value: "32 of 32", label: "ABDM Milestone 1 test cases built, now in sandbox testing" },
];

const moreWork = [
  {
    title: "Sitamarhi Health Portal",
    text: "A health dashboard for Sitamarhi district, Bihar, with patient, resource and community health views.",
    href: "https://sitamarhi-health-portal.vercel.app/",
  },
  {
    title: "Nikshay portal automation",
    text: "A Playwright and Python tool that automates work on the government's Nikshay TB portal, with five workers running in parallel.",
  },
  {
    title: "RDVCoNet: COVID-19 detection",
    text: "My master's research: an ensemble of VGG16, ResNet50 and DenseNet that reads chest X-rays, published by Elsevier in 2021.",
    href: "https://github.com/chiranjeevbitm/RDVCoNet",
  },
  {
    title: "MedGuardian",
    text: "A privacy-preserving machine learning system for working with medical data safely.",
    href: "https://github.com/chiranjeevbitm/medguardian",
  },
];

export default function HealthcareSection() {
  return (
    <div className="min-h-screen bg-background text-on-background dark:bg-[#131313] text-[var(--on-surface)]">
      <main className="pt-28 pb-stack-lg max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        <header className="mb-stack-lg">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-600/30 px-3 py-1 rounded-full mb-stack-md dark:border-emerald-400/30">
            <HeartPulse className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span className="font-code-sm text-code-sm text-emerald-800 dark:text-emerald-300">Healthcare domain</span>
          </div>
          <h1 className="font-headline-xl text-headline-xl text-[var(--on-surface)] mb-stack-sm tracking-tight">
            My Healthcare Domain Work
          </h1>
          <p className="text-[var(--on-surface-variant)] max-w-3xl font-body-md text-body-md leading-relaxed">
            Alongside my work at Deloitte, I build software for doctors and hospitals in Bihar. It runs on real
            hospital and clinic floors: a full hospital management system, a Hindi-first prescription app, and a
            gateway into India's national digital health stack.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-stack-md mb-stack-lg">
          {highlights.map((h) => (
            <div key={h.value} className="glass-card-light rounded-xl p-5">
              <div className="font-headline-lg text-headline-lg text-[var(--on-surface)] mb-1">{h.value}</div>
              <div className="text-sm leading-snug text-[var(--on-surface-variant)]">{h.label}</div>
            </div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="glass-card-light rounded-xl p-6 md:p-8 mb-stack-lg flex flex-col md:flex-row gap-5 md:items-center"
        >
          <div className="w-12 h-12 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-600/30 flex items-center justify-center dark:border-emerald-400/30">
            <Stethoscope className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div>
            <h2 className="font-headline-lg text-headline-lg text-[var(--on-surface)] mb-2">Built with doctors, not just for them</h2>
            <p className="text-[var(--on-surface-variant)] font-body-md text-body-md leading-relaxed max-w-3xl">
              I co-founded <strong className="text-[var(--on-surface)]">Arogya Sahayak</strong> with my brother,{" "}
              <strong className="text-[var(--on-surface)]">Dr. Deepak Kumar (MBBS, MD)</strong>, a practising physician in
              Bihar. His clinic in Muzaffarpur was the first to run Arogya Rx, and what slowed him down in a busy OPD
              shaped the prescription screen. I reused that screen in the hospital system at I.T. Memorial Hospital,
              and under the name <strong className="text-[var(--on-surface)]">Arogya AI Pulse</strong> I am taking the
              ABDM gateway toward approval.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter items-start mb-stack-lg stage-narrow-1">
          {healthcareProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        <section>
          <div className="flex items-center gap-3 mb-stack-md">
            <Activity className="w-6 h-6 text-primary dark:text-[#d0bcff]" />
            <h2 className="font-headline-lg text-headline-lg text-[var(--on-surface)]">More healthcare work</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
            {moreWork.map((item) => (
              <div
                key={item.title}
                className="flex flex-col bg-white/40 border border-primary/15 p-stack-md rounded-xl dark:bg-white/5 dark:border-[#d0bcff]/15"
              >
                <h3 className="font-semibold text-[var(--on-surface)] mb-1">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--on-surface-variant)] mb-2">{item.text}</p>
                {item.href && (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex items-center gap-2 self-start text-primary dark:text-[#d0bcff] font-label-caps text-label-caps hover:brightness-110"
                  >
                    <ExternalLink className="w-4 h-4" /> Open
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
