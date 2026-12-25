import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { EMAIL } from "../data/contact";

/** The address in plain sight, with one click to copy it. */
export default function CopyEmail() {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const t = window.setTimeout(() => setState("idle"), 2200);
    return () => clearTimeout(t);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setState("done");
    } catch {
      setState("failed");
    }
  };

  return (
    <button type="button" className="copy-email" onClick={copy} data-state={state}>
      <span className="copy-email-text">{EMAIL}</span>
      <span className="copy-email-do">
        {state === "done" ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Select it to copy" : "Copy"}</span>
      </span>
    </button>
  );
}
