// Keeps both 3D canvases smooth: the scene is made ready before anything is
// shown, and detail follows the frame rate of the device.
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { prepare } from "./prepare";

/** Prepares the whole scene once, before the canvas starts drawing. */
export function FirstPaint({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => prepare(gl, scene, camera, scene, onDone), [gl, scene, camera, onDone]);
  return null;
}

interface PaceProps {
  /** Pixel ratios to choose from, lowest first. */
  steps: number[];
  /** The step to begin with. */
  start: number;
  /** Shadows are redrawn every this many frames. */
  shadowEvery: number;
  /** True while shadows have to follow every frame. */
  rushing?: () => boolean;
  /** Asks for another pixel ratio; the canvas keeps it as a prop. */
  onDpr: (most: number) => void;
}

/**
 * Trades resolution for frame rate. It looks at the typical frame of each
 * second, so one long pause means nothing and a really slow device still
 * counts. Slow seconds lower the pixel ratio, quickly if it is far off; a long
 * smooth stretch raises it again. After a few reversals it stays put, so a
 * device on the edge never flickers between two resolutions.
 */
export function Pace({ steps, start, shadowEvery, rushing, onDpr }: PaceProps) {
  const get = useThree((s) => s.get);
  const q = useRef({ level: start, times: [] as number[], total: 0, slow: 0, fast: 0, flips: 0, warm: true, frame: 0, every: shadowEvery });

  useEffect(() => {
    const { shadowMap } = get().gl;
    shadowMap.autoUpdate = false;
    shadowMap.needsUpdate = true;
    return () => {
      shadowMap.autoUpdate = true;
    };
  }, [get]);

  useFrame(({ gl }, dt) => {
    const s = q.current;
    if (s.frame++ % s.every === 0 || rushing?.()) gl.shadowMap.needsUpdate = true;

    if (dt > 1) return; // back from another tab
    s.times.push(dt);
    s.total += dt;
    if (s.total < 1 || s.times.length < 4) return;
    const typical = s.times.sort((a, b) => a - b)[s.times.length >> 1];
    s.times = [];
    s.total = 0;
    if (s.warm) {
      s.warm = false; // the first second still settles
      return;
    }
    s.slow = typical > 1 / 48 ? s.slow + 1 : 0;
    s.fast = typical < 1 / 57 ? s.fast + 1 : 0;
    let next = s.level;
    if (typical > 1 / 26) next = Math.max(0, s.level - 2);
    else if (s.slow >= 2) next = Math.max(0, s.level - 1);
    else if (s.fast >= 6 && s.level < steps.length - 1 && s.flips < 2) next = s.level + 1;
    if (next === s.level) {
      // Nothing left to lower: let the shadows lag instead.
      if (s.slow >= 2 && s.level === 0) s.every = 8;
      return;
    }
    if (next > s.level) s.flips++;
    s.level = next;
    s.slow = 0;
    s.fast = 0;
    onDpr(steps[next]);
  });
  return null;
}
