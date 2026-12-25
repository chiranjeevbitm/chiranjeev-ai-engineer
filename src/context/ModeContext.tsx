import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";

export type ViewMode = "minimal" | "3d" | "normal";

interface ModeValue {
  mode: ViewMode;
  is3D: boolean;
  isMinimal: boolean;
  setMode: (m: ViewMode) => void;
  webglOk: boolean;
}

const STORAGE_KEY = "view-mode";

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext(); // hand it back; browsers allow only a few
    return !!gl;
  } catch {
    return false;
  }
}

const ModeContext = createContext<ModeValue | null>(null);

export function ModeProvider({ children }: { children: ReactNode }) {
  const [webglOk] = useState(detectWebGL);
  const [mode, setModeState] = useState<ViewMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "3d" || saved === "minimal" ? saved : "normal";
  });

  const effective: ViewMode = mode === "3d" && !webglOk ? "normal" : mode;

  const setMode = useCallback((m: ViewMode) => {
    setModeState(m);
    localStorage.setItem(STORAGE_KEY, m);
  }, []);

  // Every mode follows the selected colour palette (see ThemeContext / index.css),
  // so this only needs to flag the root element, before the first paint.
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("mode-3d", effective === "3d");
    document.documentElement.classList.toggle("mode-minimal", effective === "minimal");
  }, [effective]);

  const value = useMemo<ModeValue>(
    () => ({ mode: effective, is3D: effective === "3d", isMinimal: effective === "minimal", setMode, webglOk }),
    [effective, setMode, webglOk],
  );

  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMode(): ModeValue {
  const ctx = useContext(ModeContext);
  if (!ctx) throw new Error("useMode must be used inside ModeProvider");
  return ctx;
}
