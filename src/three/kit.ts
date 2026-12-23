// Shared building blocks for the 3D scene: palette colours, one set of
// materials, one set of unit geometries, and the per-frame smoothed inputs.
// Every diorama is assembled from these, so the whole backdrop compiles a
// handful of shader programs and uploads a handful of buffers.
import { createContext, useContext, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { grain } from "./desk/materials";

export type V3 = [number, number, number];

export const damp = THREE.MathUtils.damp;
export const clamp = THREE.MathUtils.clamp;
export const lerp = THREE.MathUtils.lerp;
export const smoothstep = THREE.MathUtils.smoothstep;

export const REDUCED =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const MOTION = REDUCED ? 0.25 : 1;

// Pointer and scroll after smoothing. One driver updates it first each frame so
// every object reads the same, already-eased values (no per-object jitter).
export const smooth = {
  x: 0,
  y: 0,
  scroll: 0, // page progress 0 .. 1
  progress: 0.5, // progress through the content in focus, 0 .. 1
  travel: 0, // distance scrolled, in viewport heights (for parallax)
  vel: 0, // scroll speed in viewport heights per second, signed
  docked: 0, // 0 on the hero, 1 once the page has moved on to content
};

// Where the stage sits this frame, so the robot can look at the cursor from there.
export const stagePos = {
  ndcX: 0, // stage centre on screen, -1 .. 1
  ndcY: 0,
  yaw: 0, // current turntable angle
};

// ---- Palette-aware scene colours -------------------------------------------
// The scene follows the palette picked in the navbar (html[data-palette]).
export interface SceneColors {
  glow: string; // eyes, rings, thruster
  core: string; // chest light, ears
  ring2: string;
  sky: string;
  particle: string;
  additive: boolean; // additive particles only read well on dark backdrops
  particleOpacity: number;
  shell: string;
  dark: string; // structural parts of the dioramas
  screen: string;
  floor: string; // the platform every diorama stands on
  lightA: string;
  lightB: string;
}

const NIGHT: SceneColors = {
  glow: "#8fd3f4", core: "#7c93f0", ring2: "#93a5c9", sky: "#4a9bd6", particle: "#b9d6ee",
  additive: true, particleOpacity: 0.45, shell: "#dfe5ee", dark: "#34405a", screen: "#0c1322", floor: "#232d42",
  lightA: "#8ec5ff", lightB: "#a9b4ff",
};
const DAY: SceneColors = {
  glow: "#2a8fd0", core: "#4d63d6", ring2: "#8c9dbd", sky: "#3a86c2", particle: "#5b8fb8",
  additive: false, particleOpacity: 0.3, shell: "#f6f7f9", dark: "#36425a", screen: "#131c30", floor: "#eef2f7",
  lightA: "#fbfcff", lightB: "#dfe2ff",
};
const CLAUDE_DAY: SceneColors = {
  glow: "#d97757", core: "#b85c3c", ring2: "#bfa583", sky: "#c98a5e", particle: "#c15f3c",
  additive: false, particleOpacity: 0.28, shell: "#faf6ee", dark: "#51463d", screen: "#231c17", floor: "#f1ebe0",
  lightA: "#ffe3d0", lightB: "#f4e6d2",
};
const CLAUDE_NIGHT: SceneColors = {
  glow: "#f0a988", core: "#d97757", ring2: "#c2a884", sky: "#cf8a63", particle: "#e8c4ae",
  additive: true, particleOpacity: 0.4, shell: "#ebe5da", dark: "#51473f", screen: "#191512", floor: "#35312d",
  lightA: "#ffcfb3", lightB: "#e8d3b4",
};

export function colorsFor(palette: string | undefined): SceneColors {
  switch (palette) {
    case "claude": return CLAUDE_DAY;
    case "claude-dark": return CLAUDE_NIGHT;
    case "light": case "light-warm": case "warm": return DAY;
    default: return NIGHT; // dark, warm-dark
  }
}

// ---- Geometries -------------------------------------------------------------
// Unit-sized and shared: a mesh sets its size with `scale`, so no diorama ever
// allocates geometry of its own.
export const GEO = {
  sphere: new THREE.SphereGeometry(0.5, 36, 24),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 40),
  arc: new THREE.TorusGeometry(1, 0.12, 12, 36, Math.PI),
  disc: new THREE.CircleGeometry(0.5, 48),
  capsule: new THREE.CapsuleGeometry(0.5, 1, 10, 28),
};

// ---- Materials --------------------------------------------------------------
export interface Mats {
  body: THREE.MeshStandardMaterial; // light casing
  dark: THREE.MeshStandardMaterial; // structure
  accA: THREE.MeshStandardMaterial; // lit accents
  accB: THREE.MeshStandardMaterial;
  accC: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  walnut: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial; // dark powder-coated metal
  alu: THREE.MeshStandardMaterial; // brushed aluminium
  black: THREE.MeshPhysicalMaterial; // gloss black glass and plastic
  rubber: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  paper: THREE.MeshStandardMaterial;
  clear: THREE.MeshPhysicalMaterial; // clear glass
  crystal: THREE.MeshPhysicalMaterial; // thick, slightly tinted glass
  tint: THREE.MeshStandardMaterial; // white, coloured per instance
  glow: THREE.MeshBasicMaterial; // unlit accents (screens, lights, signals)
  lamp: THREE.MeshBasicMaterial; // white, coloured per instance
  glass: THREE.MeshStandardMaterial; // clear shells
  floor: THREE.MeshStandardMaterial; // the platform under every diorama
}

export function makeMats(): Mats {
  const std = (metalness: number, roughness: number) => new THREE.MeshStandardMaterial({ metalness, roughness });
  const wood = grain();
  const lit = () => new THREE.MeshBasicMaterial({ toneMapped: false });
  return {
    body: std(0.02, 0.42),
    dark: std(0.25, 0.5),
    accA: std(0.05, 0.42),
    accB: std(0.05, 0.42),
    accC: std(0.05, 0.42),
    gold: new THREE.MeshStandardMaterial({ color: "#d9b36a", metalness: 0.85, roughness: 0.3 }),
    oak: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.55 }),
    walnut: new THREE.MeshStandardMaterial({ map: wood, color: "#8d7a70", roughness: 0.5 }),
    steel: new THREE.MeshStandardMaterial({ color: "#2b3036", metalness: 0.65, roughness: 0.42 }),
    alu: new THREE.MeshStandardMaterial({ color: "#c9ccd0", metalness: 0.95, roughness: 0.3 }),
    black: new THREE.MeshPhysicalMaterial({ color: "#0c0f14", roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 }),
    rubber: new THREE.MeshStandardMaterial({ color: "#1b1d20", roughness: 0.85 }),
    stone: new THREE.MeshStandardMaterial({ color: "#e4dfd5", roughness: 0.88 }),
    paper: new THREE.MeshStandardMaterial({ color: "#f7f5ef", roughness: 0.92, side: THREE.DoubleSide }),
    clear: new THREE.MeshPhysicalMaterial({ color: "#dcebf2", transparent: true, opacity: 0.2, roughness: 0.03, clearcoat: 1, depthWrite: false }),
    crystal: new THREE.MeshPhysicalMaterial({ color: "#9fc3d6", transparent: true, opacity: 0.55, roughness: 0.04, metalness: 0.1, clearcoat: 1, side: THREE.DoubleSide }),
    tint: std(0.05, 0.5),
    glow: lit(),
    lamp: lit(),
    glass: new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.24, roughness: 0.06, metalness: 0.1, depthWrite: false }),
    floor: std(0, 0.82),
  };
}

/** Re-colours the shared materials in place, so a palette change never recompiles a shader. */
export function paintMats(m: Mats, c: SceneColors) {
  m.body.color.set(c.shell);
  m.dark.color.set(c.dark);
  m.accA.color.set(c.core);
  m.accB.color.set(c.sky);
  m.accC.color.set(c.ring2);
  m.glow.color.set(c.glow);
  m.glass.color.set(c.additive ? "#cfe3f5" : "#a9c4dc");
  m.floor.color.set(c.floor);
}

export function disposeMats(m: Mats) {
  m.oak.map?.dispose();
  Object.values(m).forEach((mat) => (mat as THREE.Material).dispose());
}

export const MatsContext = createContext<Mats | null>(null);
export const ColorsContext = createContext<SceneColors>(NIGHT);

export function useMats(): Mats {
  const m = useContext(MatsContext);
  if (!m) throw new Error("useMats must be used inside the 3D scene");
  return m;
}

export function useColors(): SceneColors {
  return useContext(ColorsContext);
}

/** True while an object and everything it hangs from is visible. */
export function onStage(o: THREE.Object3D | null): boolean {
  for (; o; o = o.parent) if (!o.visible) return false;
  return true;
}

/**
 * Per-frame animation for a diorama. The callback is skipped while the diorama
 * is off stage, so only the one on screen costs anything.
 */
export function useLive(ref: RefObject<THREE.Object3D | null>, cb: (t: number, dt: number) => void) {
  useFrame((state, rawDt) => {
    const g = ref.current;
    if (!g) return;
    if (!onStage(g)) return;
    cb(state.clock.elapsedTime, Math.min(rawDt, 0.05));
  });
}

/** Deterministic pseudo-random numbers, so the scene looks the same on every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
