import { motion } from "framer-motion";
import { useMode, type ViewMode } from "../context/ModeContext";

const OPTIONS: { id: ViewMode; label: string }[] = [
  { id: "minimal", label: "Minimal" },
  { id: "3d", label: "3D" },
  { id: "normal", label: "Normal" },
];

export default function ModeToggle() {
  const { mode, setMode, webglOk } = useMode();
  const enabled = OPTIONS.filter((o) => o.id !== "3d" || webglOk);

  // Arrow keys move the choice, as in any radio group.
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const at = enabled.findIndex((o) => o.id === mode);
    const next = enabled[(at + step + enabled.length) % enabled.length];
    setMode(next.id);
    e.currentTarget.querySelector<HTMLElement>(`[data-mode="${next.id}"]`)?.focus();
  };

  return (
    <div role="radiogroup" aria-label="View mode" className="mode-toggle" onKeyDown={onKeyDown}>
      {OPTIONS.map((o) => {
        const active = mode === o.id;
        const disabled = o.id === "3d" && !webglOk;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            data-mode={o.id}
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            disabled={disabled}
            title={disabled ? "3D needs WebGL, which this browser doesn't provide" : undefined}
            onClick={() => setMode(o.id)}
          >
            {active && (
              <motion.span layoutId="mode-pill" className="mode-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} />
            )}
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
