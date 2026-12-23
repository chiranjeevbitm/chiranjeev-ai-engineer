import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import ModeToggle from "./ModeToggle";
import LiveButton from "./work/LiveButton";
import { useWork } from "./work/WorkContext";
import { PALETTES, useTheme } from "../context/ThemeContext";
import { useMode } from "../context/ModeContext";
import { scrollToSection as scrollPageToSection } from "../lib/scroll";
import "./navbar.css";

interface NavbarProps {
  onOpenResume: () => void;
  activeSection?: string;
}

const LINKS = [
  { section: "home", label: "Home" },
  { section: "experience", label: "Experience" },
  { section: "healthcare", label: "Healthcare" },
  { section: "skills", label: "Skills" },
  { section: "projects", label: "Projects" },
];

// The Minimal page leads with the work.
const MINIMAL_LINKS = ["home", "projects", "healthcare", "experience", "skills"].map((s) => LINKS.find((l) => l.section === s)!);

export default function Navbar({ onOpenResume, activeSection }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isMinimal } = useMode();
  const { openLive } = useWork();
  const { palette, setPalette } = useTheme();
  const menuButton = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLElement>(null);
  const links = isMinimal ? MINIMAL_LINKS : LINKS;

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  const goTo = (section: string) => {
    if (!scrollPageToSection(section)) window.location.hash = section;
    setMenuOpen(false);
  };

  return (
    <header ref={bar} className="site-nav">
      <div className="site-nav-row">
        <button type="button" className="nav-name" onClick={() => goTo("home")} aria-label="Chiranjeev Kumar, back to top">
          <span className="nav-name-full">Chiranjeev Kumar</span>
          <span className="nav-name-short" aria-hidden>
            CK
          </span>
        </button>

        <nav className="nav-links" aria-label="Sections">
          {links.map((l) => (
            <button
              key={l.section}
              type="button"
              className="nav-link"
              aria-current={activeSection === l.section ? "true" : undefined}
              onClick={() => goTo(l.section)}
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="nav-tools">
          <LiveButton className="nav-live" />
          <button type="button" className="nav-live-icon" onClick={openLive} aria-label="Live work: pages and recent projects" aria-haspopup="dialog">
            <i className="live-dot live-dot-pulse" aria-hidden />
            Live
          </button>
          <ModeToggle />
          <div className="nav-theme">
            <ThemeToggle />
          </div>
          <button type="button" className="nav-resume" onClick={onOpenResume}>
            Resume
          </button>
          <button
            ref={menuButton}
            type="button"
            className="nav-menu-button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="nav-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="nav-menu" className="nav-menu">
          {links.map((l) => (
            <button
              key={l.section}
              type="button"
              className="nav-menu-link"
              aria-current={activeSection === l.section ? "true" : undefined}
              onClick={() => goTo(l.section)}
            >
              {l.label}
            </button>
          ))}
          <div className="nav-swatches" role="radiogroup" aria-label="Colour theme">
            {PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={p.id === palette}
                aria-label={p.label}
                onClick={() => setPalette(p.id)}
                style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 55%, ${p.swatch[1]} 55%)` }}
              />
            ))}
          </div>
          <button
            type="button"
            className="nav-resume nav-resume-wide"
            onClick={() => {
              setMenuOpen(false);
              onOpenResume();
            }}
          >
            Resume
          </button>
        </div>
      )}
    </header>
  );
}
