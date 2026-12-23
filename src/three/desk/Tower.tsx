// The office behind the desk: a glass tower with fins and floor slabs, a lobby,
// and the Deloitte sign on the parapet. Windows, fins and slabs are instanced,
// so the whole building is a handful of draw calls.
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { onStage, seeded } from "../kit";
import type { DeskMats } from "./materials";
import signFont from "./signFont.json";

const W = 3.4;
const D = 2.4;
const FLOORS = 6;
const FLOOR_H = 0.42;
const LOBBY = 0.72;
const H = LOBBY + FLOORS * FLOOR_H;
const COLS = 10; // window bays on the front
const SIDE = 7; // and on each side
const BAY = W / COLS;
const SIDE_BAY = D / SIDE;
const WINDOWS = FLOORS * (COLS + SIDE * 2);

const obj = new THREE.Object3D();
const color = new THREE.Color();

function place(im: THREE.InstancedMesh, list: { p: [number, number, number]; r?: number; s: [number, number, number] }[]) {
  list.forEach((it, i) => {
    obj.position.set(...it.p);
    obj.rotation.set(0, it.r ?? 0, 0);
    obj.scale.set(...it.s);
    obj.updateMatrix();
    im.setMatrixAt(i, obj.matrix);
  });
  im.instanceMatrix.needsUpdate = true;
  im.computeBoundingSphere();
}

export function Tower({ m, dark, still }: { m: DeskMats; dark: boolean; still: boolean }) {
  const fins = useRef<THREE.InstancedMesh>(null);
  const slabs = useRef<THREE.InstancedMesh>(null);
  const lit = useRef<THREE.InstancedMesh>(null);
  const cols = useRef<THREE.InstancedMesh>(null);

  const g = useMemo(() => {
    const text = new TextGeometry("Deloitte", {
      font: new Font(signFont as unknown as ConstructorParameters<typeof Font>[0]),
      size: 0.4,
      depth: 0.07,
      curveSegments: 10,
      bevelEnabled: true,
      bevelSize: 0.005,
      bevelThickness: 0.006,
      bevelSegments: 2,
    });
    text.computeBoundingBox();
    const w = text.boundingBox!.max.x;
    return {
      unit: new THREE.BoxGeometry(1, 1, 1),
      round: new RoundedBoxGeometry(1, 1, 1, 2, 0.03),
      plane: new THREE.PlaneGeometry(1, 1),
      text,
      textW: w,
      dot: new THREE.CylinderGeometry(0.058, 0.058, 0.08, 36).rotateX(Math.PI / 2),
      column: new THREE.CylinderGeometry(0.05, 0.05, 1, 24),
    };
  }, []);
  useEffect(
    () => () => {
      Object.values(g).forEach((x) => typeof x !== "number" && x.dispose());
    },
    [g],
  );

  const bays = useMemo(() => {
    const rnd = seeded(41);
    const list: { p: [number, number, number]; r?: number; s: [number, number, number]; seed: number }[] = [];
    for (let f = 0; f < FLOORS; f++) {
      const y = LOBBY + (f + 0.5) * FLOOR_H;
      for (let c = 0; c < COLS; c++) {
        list.push({ p: [-W / 2 + (c + 0.5) * BAY, y, D / 2 + 0.004], s: [BAY * 0.92, FLOOR_H * 0.87, 1], seed: rnd() });
      }
      for (const side of [-1, 1]) {
        for (let c = 0; c < SIDE; c++) {
          list.push({
            p: [side * (W / 2 + 0.004), y, -D / 2 + (c + 0.5) * SIDE_BAY],
            r: (side * Math.PI) / 2,
            s: [SIDE_BAY * 0.92, FLOOR_H * 0.87, 1],
            seed: rnd(),
          });
        }
      }
    }
    return list;
  }, []);

  useLayoutEffect(() => {
    place(lit.current!, bays);
    const f: { p: [number, number, number]; s: [number, number, number] }[] = [];
    const mid = LOBBY + (FLOORS * FLOOR_H) / 2;
    const fh = FLOORS * FLOOR_H + 0.04;
    for (let c = 0; c <= COLS; c++) f.push({ p: [-W / 2 + c * BAY, mid, D / 2 + 0.045], s: [0.026, fh, 0.1] });
    for (const side of [-1, 1]) for (let c = 0; c <= SIDE; c++) f.push({ p: [side * (W / 2 + 0.045), mid, -D / 2 + c * SIDE_BAY], s: [0.1, fh, 0.026] });
    place(fins.current!, f);
    place(
      slabs.current!,
      Array.from({ length: FLOORS + 1 }, (_, i) => ({ p: [0, LOBBY + i * FLOOR_H, 0] as [number, number, number], s: [W + 0.09, 0.045, D + 0.09] as [number, number, number] })),
    );
    place(
      cols.current!,
      Array.from({ length: 6 }, (_, i) => ({ p: [-W / 2 + 0.12 + (i * (W - 0.24)) / 5, LOBBY / 2, D / 2 - 0.02] as [number, number, number], s: [1, LOBBY, 1] as [number, number, number] })),
    );
  }, [bays]);

  // Lights in the offices drift on and off, one or two at a time.
  const levels = useRef<Float32Array>(new Float32Array(WINDOWS));
  const paint = (t: number, ease: number) => {
    const im = lit.current!;
    for (let i = 0; i < WINDOWS; i++) {
      const s = bays[i].seed;
      const share = dark ? 0.5 : 0.16;
      const on = (s + Math.floor(t / 9 + s * 13) * 0.137 * (s > 0.7 ? 1 : 0)) % 1 < share ? 0.55 + s * 0.45 : 0;
      levels.current[i] += (on - levels.current[i]) * ease;
      const l = levels.current[i];
      const base = dark ? 0.06 : 0.72;
      // From the glass tone up to a warm interior light.
      color.setRGB(base * 0.62 + l * (dark ? 1 : 0.55), base * 0.74 + l * (dark ? 0.78 : 0.38), base * 0.84 + l * (dark ? 0.46 : 0.08));
      im.setColorAt(i, color);
    }
    im.instanceColor!.needsUpdate = true;
  };
  useLayoutEffect(() => {
    paint(0, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark, bays]);
  const lastPaint = useRef(0);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (t < lastPaint.current) lastPaint.current = 0; // the clock restarts when the canvas wakes up
    if (still || t - lastPaint.current < 0.12 || !onStage(lit.current)) return;
    lastPaint.current = t;
    paint(t, 0.08);
  });

  const signScale = 1.02;
  return (
    <group>
      {/* glass core and slabs */}
      <mesh geometry={g.unit} material={m.glass} position={[0, LOBBY + (FLOORS * FLOOR_H) / 2, 0]} scale={[W, FLOORS * FLOOR_H, D]} castShadow receiveShadow />
      <instancedMesh ref={slabs} args={[g.unit, m.fin, FLOORS + 1]} castShadow receiveShadow />
      <instancedMesh ref={fins} args={[g.unit, m.fin, COLS + 1 + (SIDE + 1) * 2]} castShadow receiveShadow />
      <instancedMesh ref={lit} args={[g.plane, m.windowLit, WINDOWS]} />

      {/* lobby */}
      <mesh geometry={g.unit} material={m.glass} position={[0, LOBBY / 2, -0.1]} scale={[W - 0.3, LOBBY, D - 0.4]} />
      <instancedMesh ref={cols} args={[g.column, m.fin, 6]} castShadow receiveShadow />
      <mesh geometry={g.round} material={m.concrete} position={[0, 0.02, 0.12]} scale={[W + 0.7, 0.05, D + 0.9]} receiveShadow />
      <mesh geometry={g.round} material={m.concrete} position={[0, LOBBY - 0.06, D / 2 + 0.2]} scale={[1.2, 0.05, 0.5]} castShadow />

      {/* parapet with the sign */}
      <mesh geometry={g.round} material={m.concrete} position={[0, H + 0.36, 0]} scale={[W + 0.1, 0.72, D + 0.1]} castShadow receiveShadow />
      <mesh geometry={g.round} material={m.concrete} position={[0.7, H + 0.86, -0.4]} scale={[1.1, 0.32, 0.9]} castShadow />
      <group position={[(-(g.textW + 0.16) * signScale) / 2, H + 0.18, D / 2 + 0.055]} scale={signScale}>
        <mesh geometry={g.text} material={m.sign} castShadow />
        <mesh geometry={g.dot} material={m.dot} position={[g.textW + 0.1, 0.058, 0.04]} />
      </group>
    </group>
  );
}
