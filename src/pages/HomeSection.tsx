import { useState } from "react";
import { motion } from "framer-motion";
import { Award, BookOpen, Gauge, GraduationCap, Layers, Medal, ShoppingCart, Target, Timer, Users } from "lucide-react";
import { Collapsible, ToggleButton } from "../components/Collapsible";
import { useMode } from "../context/ModeContext";
import "./home.css";
import CodeBlock from "../components/CodeBlock";
import AnimatedBlobs from "../components/AnimatedBlobs";
import MagneticButton from "../components/MagneticButton";
import StatGrid, { type Stat } from "../components/StatGrid";
import LiveButton from "../components/work/LiveButton";

interface Props {
  onNavigate: (section: string) => void;
  onOpenResume: () => void;
}

const impactStats: Stat[] = [
  { value: "1,000+", label: "AI practitioners trained", icon: GraduationCap },
  { value: "500+", label: "developers served inside Autodesk Revit", icon: Users },
  { value: "50%", label: "less time to turn a proposal around", icon: Timer },
  { value: "10+", label: "POCs and pipelines built", icon: Layers },
  { value: "-45%", label: "NLQ-to-SQL query latency", icon: Gauge },
  { value: "+35%", label: "retrieval precision in RAG", icon: Target },
  { value: "95%", label: "item-match accuracy across 50K+ SKUs", icon: ShoppingCart },
  { value: "Top 20", label: "of about 1,000 teams, Agentic AI Hackathon", icon: Medal },
];

export default function HomeSection({ onNavigate }: Props) {
  const { is3D } = useMode();
  const [aboutOpen, setAboutOpen] = useState(!is3D && window.innerWidth >= 768);

  return (
    <div className="min-h-screen bg-grid-light selection:bg-primary/20 bg-background text-on-background dark:bg-[#131313] relative">
      {/* In 3D mode the WebGL scene is the backdrop, so the blurred blobs are left out. */}
      {!is3D && <AnimatedBlobs />}
      {/* Hero Section */}
      <section data-scene="hero" className="hero snap-start">
        {/* Parallax glow */}
        {!is3D && (
          <motion.div
            className="absolute inset-0 z-[1] opacity-40 pointer-events-none"
            /* Drawn as a gradient: a blur this wide is slow on phones. */
            style={{ background: "radial-gradient(circle 540px at center, rgb(var(--c-primary) / 0.1), rgb(var(--c-primary) / 0.05) 62%, transparent)" }}
            animate={{ opacity: [0.4, 0.5, 0.4] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
        <div className="hero-text">
          <p className="hero-open">
            <i className="live-dot live-dot-pulse" aria-hidden />
            Available for AI consulting
          </p>
          <h1 className="hero-name">
            Chiranjeev Kumar
            <span>Data Science Consultant at Deloitte</span>
          </h1>
          <p className="hero-lead">
            I build multi-agent systems, RAG pipelines and MCP servers that run in production. Outside Deloitte I build{" "}
            <button type="button" onClick={() => onNavigate("healthcare")}>
              healthcare software for Bihar
            </button>
            , now running at a hospital and a clinic.
          </p>
          <div className="hero-actions">
            <MagneticButton onClick={() => onNavigate("projects")} className="hero-main">
              See my work
            </MagneticButton>
            <MagneticButton onClick={() => onNavigate("contact")} className="hero-second">
              Get in touch
            </MagneticButton>
            <LiveButton label="Live now" className="live-button-hero" />
          </div>
          <ul className="hero-proof">
            <li>Master's in AI/ML</li>
            <li>NVIDIA Certified, Agentic AI</li>
            <li>Claude Certified Developer</li>
            <li>Top 0.5% on Kaggle</li>
          </ul>
        </div>
        {!is3D && (
          <div className="hero-side">
            <CodeBlock />
          </div>
        )}
      </section>

      {/* About Section */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-stack-lg snap-start"
        id="about"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter stage-about">
          <motion.div
            data-scene="agents"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="md:col-span-2 glass-card-light p-10 rounded-xl glow-hover-light transition-all"
          >
            <h2 className="font-headline-lg text-headline-lg text-primary dark:text-[#d0bcff] mb-6">
              About me
            </h2>
            <div className="space-y-4 font-body-md text-body-md text-on-surface-variant leading-relaxed text-[var(--on-surface-variant)]">
              <p>
                I'm a Data Science Consultant at <strong className="text-[var(--on-surface)]">Deloitte</strong> specializing in 
                <strong className="text-[var(--on-surface)]"> Production Generative AI</strong>, <strong className="text-[var(--on-surface)]">Agentic Systems</strong>, 
                and <strong className="text-[var(--on-surface)]">Multi-Agent Architectures</strong>. I build AI systems that ship to production — not just POCs.
              </p>
              <Collapsible open={aboutOpen}>
                <div className="space-y-4 pt-1">
              <p>
                Led the GenAI COE Incubator — shipping production pipelines for RAG, multi-agent frameworks, and MCP (server/client) deployments. 
                Architected an RFP Automation System that cut proposal turnaround from 4 weeks to 2 weeks for a client.
              </p>
              <p>
                Built a <strong className="text-[var(--on-surface)]">Copilot Core SDK</strong> — a production-grade, async, multi-tenant agentic engine featuring the OPEV Loop, verified_by clause, Kahn's Algorithm Scheduler, and lossless context management. 
                Deployed it as a live AI Copilot inside Autodesk Revit serving 500+ developers, and extended the same architecture toward Physical AI & Robotics with LeRobot.
              </p>
              <p>
                Also shipped <strong className="text-[var(--on-surface)]">AP Invoice Hold Resolution</strong> (six specialist agents plus an email agent, live in production), 
                built guardian and observability SDKs for LangChain and Azure OpenAI apps, and contributed to the Ascend Agentic Harness — 
                part of a team that reached the Top 20 in the Agentic AI Hackathon.
              </p>
              <p>
                With a <strong className="text-[var(--on-surface)]">Master's in AI/ML from LJMU</strong> and 
                a <strong className="text-[var(--on-surface)]">PG Diploma from IIIT Bangalore (3.5/4 GPA)</strong>, 
                I combine academic rigor with a builder's mindset — shipping production apps in weekends 
                (like Shikshak Sahayak for 400K+ teachers) while delivering enterprise-grade systems.
              </p>
                </div>
              </Collapsible>
              <ToggleButton open={aboutOpen} onClick={() => setAboutOpen((o) => !o)} closedLabel="Read more" openLabel="Read less" />
              <p className="text-primary dark:text-[#d0bcff] font-medium">
                My mission: Make AI accessible, practical, and impactful — from classroom teachers in Bihar to Fortune 500 enterprises.
              </p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-4 stage-about-side"
          >
            <div data-scene="education" className="glass-card-light p-8 rounded-xl glow-hover-light transition-all">
              <div className="text-sm font-semibold text-secondary dark:text-[#4cd7f6] mb-2 flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Education
              </div>
              <div className="font-headline-lg text-headline-lg text-[var(--on-surface)] mb-1 tracking-tighter">Master's in ML & AI — LJMU</div>
              <div className="font-body-md text-body-md text-[var(--on-surface-variant)] mb-4">Liverpool John Moores University</div>
              <div className="border-t border-white/50 pt-4 dark:border-white/10 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center shadow-sm dark:bg-white/10">
                    <span className="material-symbols-outlined text-primary dark:text-[#d0bcff] text-[20px]">school</span>
                  </div>
                  <div>
                    <div className="font-body-md text-body-md text-[var(--on-surface)] text-sm font-semibold">IIIT Bangalore</div>
                    <div className="text-xs text-[var(--on-surface-variant)]">PG Diploma, 3.5/4.0 GPA</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center shadow-sm dark:bg-white/10">
                    <span className="material-symbols-outlined text-primary dark:text-[#d0bcff] text-[20px]">school</span>
                  </div>
                  <div>
                    <div className="font-body-md text-body-md text-[var(--on-surface)] text-sm font-semibold">BIT Mesra</div>
                    <div className="text-xs text-[var(--on-surface-variant)]">B.E. Computer Science, 7.8/10</div>
                  </div>
                </div>
              </div>
            </div>
            <div data-scene="certs" className="glass-card-light p-8 rounded-xl glow-hover-light transition-all">
              <div className="text-sm font-semibold text-purple-700 dark:text-purple-400 mb-2 flex items-center gap-2">
                <Award className="w-4 h-4" /> Certified
              </div>
              <div className="font-body-md text-body-md text-[var(--on-surface)] font-semibold mb-2">Claude Certified Developer Associate</div>
              <div className="text-sm text-[var(--on-surface-variant)]">Anthropic (Developer Associate, Architect, Foundations) • NVIDIA Certified Professional — Agentic AI</div>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Claude", "Agentic AI", "Multimodal", "LLMs", "DGX"].map((b) => (
                  <span key={b} className="px-2 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-400 text-xs rounded-lg font-code-sm">{b}</span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Skills Summary */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="bg-surface py-20 border-y border-white/50 snap-start dark:bg-[#1c1b1b] dark:border-white/5"
        id="skills-summary"
        data-scene="impact"
      >
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-10"
          >
            <h2 className="font-headline-xl text-headline-xl text-[var(--on-surface)]">Impact by the numbers</h2>
          </motion.div>
          <StatGrid items={impactStats} />
        </div>
      </motion.section>
    </div>
  );
}
