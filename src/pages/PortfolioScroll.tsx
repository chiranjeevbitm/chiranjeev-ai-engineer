import { lazy, Suspense, useRef, useEffect, useCallback, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import HomeSection from "./HomeSection";
import ExperienceSection from "./ExperienceSection";
import HealthcareSection from "./HealthcareSection";
import SkillsSection from "./SkillsSection";
import ProjectsSection from "./ProjectsSection";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import { useMode } from "../context/ModeContext";
import { scrollPageTo, scrollToSection } from "../lib/scroll";

const MinimalPage = lazy(() => import("../minimal/MinimalPage"));

const SECTION_NAMES = ["home", "experience", "healthcare", "skills", "projects", "contact"];

export default function PortfolioScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { onOpenResume, onActiveSectionChange } = useOutletContext<{
    onOpenResume: () => void;
    onActiveSectionChange: (section: string) => void;
  }>();
  const [activeSection, setActiveSection] = useState("home");
  const { isMinimal } = useMode();

  // Sync active section to Layout → Navbar
  useEffect(() => {
    onActiveSectionChange(activeSection);
  }, [activeSection, onActiveSectionChange]);

  // Track active section via IntersectionObserver (no scroll interference)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Use passive observer - no scroll interference, just track position
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            // A block can count as part of another section, as in Minimal.
            const id = (entry.target as HTMLElement).dataset.section || entry.target.id;
            if (id && SECTION_NAMES.includes(id)) {
              setActiveSection(id);
              window.history.replaceState(null, "", `#${id}`);
            }
          }
        }
      },
      // A section counts as current while it crosses a line a third of the way
      // down the view, however tall or short it is.
      { root: container, rootMargin: "-33% 0px -66% 0px" }
    );

    const observe = () => container.querySelectorAll<HTMLElement>("[data-section]").forEach((s) => observer.observe(s));
    observe();
    // The Minimal page arrives a moment later, once its code has loaded.
    const content = container.querySelector("[data-scroll-content]")!;
    const mutations = new MutationObserver(observe);
    mutations.observe(content, { childList: true });
    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, [isMinimal]);

  const [scrollTopVisible, setScrollTopVisible] = useState(false);

  // Track scroll position for ScrollToTop button
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    // On a phone the button would lie on the text, so it only comes out when the
    // reader turns back up the page.
    const narrow = window.matchMedia("(max-width: 767px)");
    let last = container.scrollTop;
    const handleScroll = () => {
      const top = container.scrollTop;
      if (Math.abs(top - last) < 6 && top > 400) return;
      setScrollTopVisible(top > 400 && (!narrow.matches || top < last));
      last = top;
    };
    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = useCallback(() => scrollPageTo(0), []);

  const handleSectionNav = (section: string) => {
    if (SECTION_NAMES.includes(section) && scrollToSection(section)) setActiveSection(section);
  };

  return (
    <div
      ref={containerRef}
      data-scroll-root
      className="h-screen overflow-y-auto relative"
    >
      {/* One wrapper around everything that scrolls: the eased scroller and the
          3D scene both measure it. */}
      <div data-scroll-content>
        {isMinimal ? (
          <Suspense fallback={<div className="min-h-screen" />}>
            <MinimalPage onOpenResume={onOpenResume} />
          </Suspense>
        ) : (
          <>
            <div className="snap-start min-h-screen" id="home" data-section="">
              <HomeSection onNavigate={handleSectionNav} onOpenResume={onOpenResume} />
            </div>
            <div className="snap-start min-h-screen" id="experience" data-section="">
              <ExperienceSection />
            </div>
            <div className="snap-start min-h-screen" id="healthcare" data-section="">
              <HealthcareSection />
            </div>
            <div className="snap-start min-h-screen" id="skills" data-section="">
              <SkillsSection onOpenResume={onOpenResume} />
            </div>
            <div className="snap-start min-h-screen" id="projects" data-section="">
              <ProjectsSection />
            </div>
            <div className="snap-start contact-section" id="contact" data-section="" data-scene="contact">
              <div className="contact-inner">
                <Contact onOpenResume={onOpenResume} />
              </div>
            </div>
          </>
        )}
        <Footer />
      </div>

      {/* Scroll to Top Button (^) - inside container so it's visible */}
      <AnimatePresence>
        {scrollTopVisible && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="fixed bottom-4 right-3 md:bottom-6 md:right-6 z-40 w-11 h-11 flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text)] shadow-lg hover:text-[var(--accent)] active:scale-95 transition-colors duration-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}