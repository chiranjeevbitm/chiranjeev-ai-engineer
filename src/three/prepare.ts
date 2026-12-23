// Makes parts of a 3D scene ready before they are shown.
import * as THREE from "three";

/** Runs `fn` as if `o` and everything it stands in were on show. */
export function asShown(o: THREE.Object3D, fn: () => void) {
  const hidden: THREE.Object3D[] = [];
  const show = (x: THREE.Object3D) => {
    if (x.visible) return;
    hidden.push(x);
    x.visible = true;
  };
  o.traverse(show);
  o.traverseAncestors(show);
  fn();
  hidden.forEach((x) => (x.visible = false));
}

const PATIENCE = 6000; // ms to wait for the driver before going ahead anyway
const SLICE = 6; // ms of work at a time

/**
 * Gets everything under `root` ready to be drawn: compiles its shaders and
 * uploads its textures. All in small slices with room for the page in between,
 * so nothing freezes and the first frame that shows it has nothing to wait for.
 */
export function prepare(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, root: THREE.Object3D, done: () => void): () => void {
  const parts: THREE.Mesh[] = [];
  const textures = new Set<THREE.Texture>();
  root.traverse((o) => {
    const part = o as THREE.Mesh;
    if (!part.material) return;
    parts.push(part);
    for (const m of [part.material].flat()) {
      for (const v of Object.values(m)) if (v instanceof THREE.Texture && !v.isRenderTargetTexture) textures.add(v);
    }
  });
  const maps = [...textures];
  const programs = () => gl.info.programs as unknown as { isReady(): boolean; getUniforms(): unknown }[];
  const known = new Set(programs());
  const fresh = () => programs().filter((p) => !known.has(p));
  const parallel = gl.extensions.has("KHR_parallel_shader_compile");
  let asked = 0;
  let timer = 0;

  /** Does one piece of work. False when there is none left, or it has to wait. */
  const work = (): boolean => {
    const waiting = fresh();
    if (parts.length && (parallel || !waiting.length)) {
      const part = parts.pop()!;
      asShown(part, () => gl.compile(part, camera, scene));
      asked = performance.now();
      return true;
    }
    // Asking about a program the driver is still busy with would block the page.
    const p = waiting.find((x) => x.isReady()) ?? (performance.now() - asked > PATIENCE ? waiting[0] : undefined);
    if (p) {
      p.getUniforms();
      known.add(p);
      return true;
    }
    if (waiting.length || !maps.length) return false;
    gl.initTexture(maps.pop()!);
    return true;
  };
  const step = () => {
    const until = performance.now() + SLICE;
    while (work()) if (performance.now() > until) break;
    if (parts.length || maps.length || fresh().length) timer = window.setTimeout(step, 8);
    else done();
  };
  timer = window.setTimeout(step, 0);
  return () => clearTimeout(timer);
}
