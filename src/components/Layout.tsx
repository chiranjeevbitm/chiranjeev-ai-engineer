import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import ResumeModal from "./ResumeModal";
import SceneLayer from "./SceneLayer";
import CursorGlow from "./CursorGlow";
import WorkProvider from "./work/WorkProvider";
import { useMode } from "../context/ModeContext";

const CommandMenu = lazy(() => import("./CommandMenu"));

export default function Layout() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [menu, setMenu] = useState(false);
  const { is3D } = useMode();
  const openResume = useCallback(() => setResumeOpen(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      e.preventDefault();
      // Another pop-up keeps the page to itself.
      setMenu((was) => !was && !document.querySelector("dialog[open]"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <WorkProvider>
      {is3D && (
        <>
          <SceneLayer />
          <CursorGlow />
        </>
      )}
      <div className="relative z-10 min-h-screen flex flex-col">
        <Navbar onOpenResume={openResume} onOpenMenu={() => setMenu(true)} activeSection={activeSection} />
        <main className="flex-1">
          <Outlet
            context={{
              onOpenResume: openResume,
              onActiveSectionChange: setActiveSection,
            }}
          />
        </main>
        {menu && (
          <Suspense fallback={null}>
            <CommandMenu onClose={() => setMenu(false)} onOpenResume={openResume} />
          </Suspense>
        )}
        <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
      </div>
    </WorkProvider>
  );
}
