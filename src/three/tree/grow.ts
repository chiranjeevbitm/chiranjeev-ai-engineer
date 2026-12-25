// Works out the shape of the career tree: where the trunk and branches run,
// where every leaf and flower sits, and when each part appears as it grows.
// Plain numbers only; tree.ts turns them into things to draw.
import * as THREE from "three";
import { clamp, lerp, seeded } from "../kit";

const UP = new THREE.Vector3(0, 1, 0);
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
export const CROWN = new THREE.Vector3(0, 3.3, 0);
const TRUNK = 4.5; // height

/** A place that can be opened: the end of a branch (`node` -1) or one of its flowers. */
export interface Spot {
  branch: number;
  node: number;
  at: THREE.Vector3;
  /** The way it faces. */
  out: THREE.Vector3;
  size: number;
  grow: number;
}

/** Many copies of one small thing. */
export interface Swarm {
  matrix: number[];
  color: number[];
  grow: number[];
  branch: number[];
  out: number[];
}
const swarm = (): Swarm => ({ matrix: [], color: [], grow: [], branch: [], out: [] });

export interface Wood {
  position: number[];
  normal: number[];
  uv: number[];
  core: number[];
  grow: number[];
  branch: number[];
  index: number[];
}

export interface Plan {
  wood: Wood;
  leaves: Swarm;
  buds: Swarm;
  spots: Spot[];
  /** Points along each branch, for clicking on the wood. */
  lines: THREE.Vector3[][];
}

interface TubeSpec {
  curve: THREE.Curve<THREE.Vector3>;
  radius: (t: number, angle: number) => number;
  steps: number;
  sides: number;
  grow: [number, number];
  branch: number;
  /** Bark repeats around the tube. */
  wrap: number;
}

function addTube(w: Wood, s: TubeSpec) {
  const first = w.position.length / 3;
  const length = s.curve.getLength();
  const { normals, binormals } = s.curve.computeFrenetFrames(s.steps, false);
  const n = new THREE.Vector3();
  for (let i = 0; i <= s.steps; i++) {
    const t = i / s.steps;
    const c = s.curve.getPointAt(t);
    for (let j = 0; j <= s.sides; j++) {
      const a = (j / s.sides) * Math.PI * 2;
      n.copy(normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(binormals[i], Math.sin(a));
      const r = s.radius(t, a);
      w.position.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
      w.normal.push(n.x, n.y, n.z);
      w.uv.push((j / s.sides) * s.wrap, t * length * 0.8);
      w.core.push(c.x, c.y, c.z);
      w.grow.push(lerp(s.grow[0], s.grow[1], t));
      w.branch.push(s.branch);
    }
  }
  const row = s.sides + 1;
  for (let i = 0; i < s.steps; i++)
    for (let j = 0; j < s.sides; j++) {
      const a = first + i * row + j;
      w.index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
}

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const x = new THREE.Vector3();
const y = new THREE.Vector3();
const z = new THREE.Vector3();
const size = new THREE.Vector3();
const tint = new THREE.Color();

/** `ahead` is the thing's long axis, `face` roughly the way its flat side looks. */
function put(s: Swarm, at: THREE.Vector3, ahead: THREE.Vector3, face: THREE.Vector3, scale: number, color: THREE.Color, grow: number, branch: number, out: THREE.Vector3) {
  z.copy(ahead).normalize();
  x.crossVectors(face, z);
  if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
  x.normalize();
  y.crossVectors(z, x);
  q.setFromRotationMatrix(m4.makeBasis(x, y, z));
  m4.compose(at, q, size.setScalar(scale));
  s.matrix.push(...m4.elements);
  s.color.push(color.r, color.g, color.b);
  s.grow.push(grow);
  s.branch.push(branch);
  s.out.push(out.x, out.y, out.z);
}

const LEAF_DARK = new THREE.Color("#2c5a2b");
const LEAF_LIGHT = new THREE.Color("#86ad4a");
const BUD_A = new THREE.Color("#ffd3e2");
const BUD_B = new THREE.Color("#ffffff");

/** `flowers` is the number of flowers on each branch, from the ground up. `rich` is 1 on a computer, less on a phone. */
export function plan(flowers: number[], rich: number): Plan {
  const rand = seeded(20160715);
  const jitter = (v: THREE.Vector3, by: number) => v.add(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(by * 2));
  const wood: Wood = { position: [], normal: [], uv: [], core: [], grow: [], branch: [], index: [] };
  const leaves = swarm();
  const buds = swarm();
  const spots: Spot[] = [];
  const lines: THREE.Vector3[][] = [];

  // ---- trunk, with roots that spread into the ground
  const trunk = new THREE.CatmullRomCurve3(
    [
      [0, -0.18, 0],
      [0.03, 0.5, 0.02],
      [-0.07, 1.3, 0.06],
      [0.05, 2.2, -0.03],
      [0.02, 3.2, 0.04],
      [-0.04, TRUNK, 0],
    ].map(([a, b, c]) => new THREE.Vector3(a, b, c)),
  );
  addTube(wood, {
    curve: trunk,
    radius: (t, a) => {
      const up = t * TRUNK;
      const ridges = 1 + 0.05 * Math.sin(a * 7 + up * 1.3) + 0.03 * Math.sin(a * 13 - up * 2.1);
      return (lerp(0.33, 0.07, t ** 0.85) + 0.4 * Math.exp(-up * 3.4) * (1 + 0.55 * Math.sin(a * 5 + 0.6))) * ridges;
    },
    steps: 56,
    sides: 40,
    grow: [0, 0.5],
    branch: -1,
    wrap: 4,
  });
  for (let i = 0; i < 6; i++) {
    const a = i * GOLDEN * 1.7 + 0.4;
    const r = 0.95 + rand() * 0.6;
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const bend = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar((rand() - 0.5) * 0.5);
    addTube(wood, {
      curve: new THREE.CatmullRomCurve3([
        dir.clone().multiplyScalar(0.18).setY(0.26),
        dir.clone().multiplyScalar(r * 0.45).setY(0.07),
        dir.clone().multiplyScalar(r * 0.75).add(bend).setY(0.015),
        dir.clone().multiplyScalar(r).add(bend).setY(-0.12),
      ]),
      radius: (t) => lerp(0.13, 0.03, t),
      steps: 12,
      sides: 9,
      grow: [0.02, 0.12],
      branch: -1,
      wrap: 1,
    });
  }

  // ---- branches: one for each place, and a few bare ones that fill the crown
  const named = flowers.length;
  const fill = 9;
  const taken: THREE.Vector3[] = []; // where flowers are, so none hide each other
  const twigs: { from: THREE.Vector3; to: THREE.Vector3; grow: number; branch: number }[] = [];

  for (let b = 0; b < named + fill; b++) {
    const real = b < named;
    const n = real ? flowers[b] : 0;
    const high = real ? lerp(1.05, 4.05, (b / (named - 1)) ** 0.92) : lerp(2.7, 4.42, (b - named) / (fill - 1));
    const a = real ? b * GOLDEN + 0.35 : (b - named) * GOLDEN + 1.9;
    const level = high / TRUNK;
    const long = real ? (b === 0 ? 1.25 : (1.75 + 0.07 * n) * lerp(1.08, 0.8, level)) : lerp(1.7, 0.95, (b - named) / (fill - 1));
    const steep = lerp(0.4, real ? 0.58 : 0.8, level ** 2);
    const from = trunk.getPointAt(clamp((high + 0.18) / (TRUNK + 0.18), 0, 1));
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    const sway = (rand() - 0.5) * 0.5;
    const curve = new THREE.CatmullRomCurve3([
      from,
      from.clone().addScaledVector(dir, long * 0.24).addScaledVector(UP, long * steep * 0.32),
      from.clone().addScaledVector(dir, long * 0.55).addScaledVector(side, sway * 0.5).addScaledVector(UP, long * steep * 0.62),
      from.clone().addScaledVector(dir, long * 0.8).addScaledVector(side, sway * 0.4).addScaledVector(UP, long * steep * 0.98),
      from.clone().addScaledVector(dir, long).addScaledVector(side, sway * 0.1).addScaledVector(UP, long * (steep + 0.16)),
    ]);
    const thick = (real ? 0.085 + 0.004 * n : 0.07) * lerp(1.25, 0.7, level);
    const g0 = level * 0.5;
    const spread = 0.2;
    const id = real ? b : -1;
    addTube(wood, {
      curve,
      radius: (t, angle) => lerp(thick, 0.018, t ** 0.75) * (1 + 0.07 * Math.sin(angle * 4 + t * 9)) + 0.09 * Math.exp(-t * 16) * lerp(1, 0.4, level),
      steps: 22,
      sides: 12,
      grow: [g0, g0 + spread],
      branch: id,
      wrap: 1,
    });
    if (real) lines.push(curve.getSpacedPoints(14).slice(2));

    /** A twig that leaves the branch at `t`, as a tube and a home for leaves. */
    const twig = (t: number, to: THREE.Vector3, leafy = true) => {
      const start = curve.getPointAt(t);
      const mid = start.clone().lerp(to, 0.5).addScaledVector(UP, -0.05);
      const g = g0 + spread * t;
      addTube(wood, {
        curve: new THREE.QuadraticBezierCurve3(start, mid, to),
        radius: (u) => lerp(0.02, 0.006, u),
        steps: 5,
        sides: 5,
        grow: [g, g + 0.06],
        branch: id,
        wrap: 1,
      });
      if (leafy) twigs.push({ from: start, to, grow: g + 0.04, branch: id });
      return g + 0.06;
    };

    const reach = (t: number, sign: number, most: number) => {
      const dirAt = curve.getTangentAt(t);
      const across = new THREE.Vector3().crossVectors(dirAt, UP).normalize();
      const d = dirAt
        .clone()
        .multiplyScalar(0.35 + rand() * 0.4)
        .addScaledVector(across, sign * (0.55 + rand() * 0.7))
        .addScaledVector(UP, 0.1 + rand() * 0.95)
        .normalize();
      return curve.getPointAt(t).addScaledVector(d, most * (0.6 + rand() * 0.4));
    };

    if (real) {
      // The branch's own flower, at its end.
      const end = curve.getPointAt(1);
      const out = dir.clone().multiplyScalar(0.8).addScaledVector(UP, 0.75).normalize();
      const at = end.clone().addScaledVector(out, 0.06);
      taken.push(at);
      spots.push({ branch: b, node: -1, at, out, size: 0.27, grow: g0 + spread + 0.03 });

      for (let k = 0; k < n; k++) {
        const t = lerp(0.36, 0.93, n === 1 ? 0.55 : k / (n - 1));
        let best = reach(t, 1, 0.7);
        let room = -1;
        for (let i = 0; i < 40; i++) {
          const p = reach(t, (i + k) % 2 ? 1 : -1, 0.78);
          const near = Math.min(...taken.map((o) => o.distanceTo(p)));
          if (near > room) {
            room = near;
            best = p;
          }
        }
        taken.push(best);
        const face = best
          .clone()
          .sub(CROWN)
          .setY(best.y - CROWN.y + 0.9)
          .normalize()
          .addScaledVector(dir, 0.35)
          .normalize();
        const grow = twig(t, best.clone().addScaledVector(face, -0.03));
        spots.push({ branch: b, node: k, at: best, out: face, size: 0.175, grow: grow + 0.03 + rand() * 0.05 });
      }
    }
    const extra = Math.round(real ? (b === 0 ? 7 : 11 + n * 0.3) : 11);
    for (let k = 0; k < extra; k++) {
      const t = lerp(b === 0 ? 0.45 : 0.3, 1, (k + rand() * 0.8) / extra);
      twig(Math.min(1, t), reach(Math.min(0.999, t), k % 2 ? 1 : -1, 0.72));
    }
  }

  // ---- leaves and small blossoms along the twigs
  const per = Math.round(lerp(14, 34, rich));
  const leafSize = lerp(1.45, 1, rich);
  const p = new THREE.Vector3();
  const out = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const face = new THREE.Vector3();
  for (const w of twigs) {
    const along = w.to.clone().sub(w.from);
    for (let i = 0; i < per; i++) {
      const t = 0.25 + 0.85 * (i / per) + rand() * 0.06;
      p.copy(w.from).addScaledVector(along, t);
      jitter(p, 0.1 + 0.07 * t);
      if (taken.some((f) => f.distanceToSquared(p) < 0.055)) continue; // leave the flowers free
      out.copy(p).sub(CROWN).multiply(size.set(1, 1.15, 1));
      const depth = clamp(out.length() / 2.6, 0, 1);
      out.normalize();
      ahead.copy(along).normalize().multiplyScalar(0.5).addScaledVector(out, 0.5);
      jitter(ahead, 0.65);
      ahead.y -= 0.25;
      face.copy(out).multiplyScalar(0.6).addScaledVector(UP, 0.7);
      jitter(face, 0.45);
      // Darker inside the crown, where less light gets in.
      tint.copy(LEAF_DARK).lerp(LEAF_LIGHT, clamp(depth * 0.75 + (rand() - 0.5) * 0.55, 0, 1)).multiplyScalar(lerp(0.5, 1.05, depth ** 1.3));
      put(leaves, p, ahead, face, (0.125 + rand() * 0.075) * leafSize, tint, w.grow + rand() * 0.09, w.branch, out);
    }
    const small = Math.floor(rand() * lerp(3.4, 5.6, rich));
    for (let i = 0; i < small; i++) {
      p.copy(w.from).addScaledVector(along, 0.55 + rand() * 0.6);
      out.copy(p).sub(CROWN).normalize();
      p.addScaledVector(out, 0.12);
      jitter(p, 0.1);
      if (taken.some((f) => f.distanceToSquared(p) < 0.075)) continue;
      face.copy(out).addScaledVector(UP, 0.35);
      jitter(face, 0.35);
      face.normalize();
      ahead.crossVectors(face, UP);
      tint.copy(BUD_A).lerp(BUD_B, rand());
      put(buds, p, ahead, face, 0.075 + rand() * 0.04, tint, w.grow + 0.1 + rand() * 0.08, w.branch, face);
    }
  }
  return { wood, leaves, buds, spots, lines };
}
