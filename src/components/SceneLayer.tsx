import { lazy, Suspense, useEffect, useState } from "react";
import SceneBoundary from "../minimal/SceneBoundary";
import { bindInput, onStageChange, stage, type SceneId } from "../three/input";

// three.js and react-three-fiber are only downloaded when 3D mode is switched on.
const Scene3D = lazy(() => import("../three/Scene3D"));

// What the stage is showing, in words. The contact card says it itself.
const CAPTIONS: Record<SceneId, string> = {
  hero: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "" : "Move closer, or click the cup, notebook or lamp",
  agents: "Agents at work around one orchestrator",
  impact: "Measured results",
  office: "Deloitte, GenAI consulting",
  retail: "Tredence, matching retail items",
  process: "Soroco, process mining and A/B tests",
  cloud: "TCS, cloud services and data pipelines",
  health: "Software for hospitals and clinics",
  education: "Education",
  skills: "The hardware behind the models",
  certs: "Certifications",
  awards: "Awards",
  presence: "Writing and reach",
  projects: "Projects shipped",
  github: "Open source",
  contact: "",
};

export default function SceneLayer() {
  const [active, setActive] = useState<SceneId>(stage.active);

  useEffect(() => {
    let unbind: (() => void) | undefined;
    const unsub = onStageChange(setActive);
    const attach = () => {
      const el = document.querySelector<HTMLElement>("[data-scroll-root]");
      unbind = bindInput(el);
    };
    // The scroll container mounts in the same commit, but wait a frame to be safe.
    const raf = requestAnimationFrame(attach);
    return () => {
      cancelAnimationFrame(raf);
      unbind?.();
      unsub();
    };
  }, []);

  const caption = CAPTIONS[active];

  return (
    <>
      <div
        aria-hidden
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ background: "var(--scene-bg)" }}
      />
      <SceneBoundary>
        <Suspense fallback={null}>
          <Scene3D />
        </Suspense>
      </SceneBoundary>
      {/* Names the backdrop beside the content. Only shown where the stage has its own column. */}
      <div aria-hidden className="stage-caption">
        <span key={active} className={caption ? "stage-caption-chip" : "hidden"}>
          {caption}
          {caption && active !== "hero" && <span className="stage-caption-drag">. Drag to turn</span>}
        </span>
      </div>
    </>
  );
}
