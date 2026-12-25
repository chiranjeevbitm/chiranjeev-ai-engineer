// The Experience timeline: one scene per role. Floor is y = 0; everything fits
// inside a radius of about 1.7.
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MOTION, REDUCED, damp, seeded, useColors, useLive, useMats, type V3 } from "./kit";
import { stage } from "./input";
import DeskScene from "./desk/DeskScene";
import { Baked } from "./bake";
import { Drum, Ground, Many, Obj, Rods, Slab, type Place, type Rod } from "./real";
import { SANS, cached, paint, roundRect, tube, usePrint } from "./surfaces";

const HALF_PI = Math.PI / 2;
const TAU = Math.PI * 2;

// ---- Deloitte: the developer at work, the office behind -------------------
export function Office() {
  const c = useColors();
  return <DeskScene dark={c.additive} still={REDUCED} staged desk={{ p: [-0.38, 0, 0.42], r: -0.55, s: 0.92 }} tower={{ p: [0.32, 0, -0.78], r: -0.3, s: 0.5 }} />;
}

// ---- Hello and goodbye: the developer at the desk --------------------------
export function AtTheDesk() {
  const c = useColors();
  return <DeskScene dark={c.additive} still={REDUCED} staged desk={{ p: [-0.05, 0, -0.35], r: -0.5, s: 1.62 }} greet={saysGoodbye} />;
}
const saysGoodbye = () => stage.active === "contact";

// ---- Tredence: a supermarket bay, a shelf scanner and a cart ---------------
const SHELVES = [0.16, 0.6, 1.04, 1.48];
const BOXES: Place[] = [];
const BOTTLES: Place[] = [];
const CANS: Place[] = [];
{
  const r = seeded(29);
  const cartons = ["#c8553d", "#e8b04b", "#3f7d6e", "#e9e4d8", "#4a6fa5", "#8c4a5b"];
  const drinks = ["#3f7d4e", "#7a4a2b", "#c9d8dd", "#a63d40"];
  SHELVES.slice(0, 3).forEach((y, row) => {
    let x = -0.98;
    while (x < 0.9) {
      const kind = Math.floor(r() * 3);
      const n = 2 + Math.floor(r() * 2); // facings of the same product stand together
      if (kind === 0) {
        const w = 0.13 + r() * 0.05;
        const h = 0.24 + r() * 0.09;
        const color = cartons[Math.floor(r() * cartons.length)];
        for (let k = 0; k < n && x + w < 1; k++, x += w + 0.008) BOXES.push({ p: [x + w / 2, y + 0.02 + h / 2, 0.05], s: [w, h, 0.2], color });
      } else {
        const list = kind === 1 ? BOTTLES : CANS;
        const w = kind === 1 ? 0.088 : 0.1;
        const color = (kind === 1 ? drinks : cartons)[Math.floor(r() * 4)];
        for (let k = 0; k < n + 1 && x + w < 1; k++, x += w + 0.006) {
          for (const z of [-0.03, 0.09]) {
            list.push({ p: [x + w / 2, y + 0.02, z], color });
            if (kind === 2 && row !== 1) list.push({ p: [x + w / 2, y + 0.148, z], color });
          }
        }
      }
      x += 0.03;
    }
  });
}
/** Products the shelf camera looks up one after another, spread over the bay. */
const LOOKUPS = [BOXES[2], BOTTLES[14], BOXES[9], CANS[10], BOXES[5], BOTTLES[4], BOXES[12], CANS[4]].filter(Boolean).map((p) => {
  const box = BOXES.includes(p);
  const w = box ? p.s![0] : 0.09;
  const h = box ? p.s![1] : BOTTLES.includes(p) ? 0.33 : 0.13;
  return { x: p.p[0], y: box ? p.p[1] : p.p[1] + h / 2, w: w + 0.06, h: h + 0.06 };
});
const LOOK_SECONDS = 1.7;
const BASKET: Rod[] = (() => {
  const list: Rod[] = [];
  const corner = (u: number, v: number, y: number): V3 => {
    const k = 0.82 + 0.18 * y; // wider at the rim
    return [u * 0.3 * k, 0.4 + y * 0.3, v * 0.21 * k];
  };
  for (let i = 0; i <= 4; i++) {
    const y = i / 4;
    const t = i === 4 ? 0.016 : 0.007;
    const c = [corner(-1, -1, y), corner(1, -1, y), corner(1, 1, y), corner(-1, 1, y)];
    c.forEach((p, k) => list.push([p, c[(k + 1) % 4], t]));
  }
  for (let i = 0; i <= 12; i++) {
    const u = (i / 12) * 2 - 1;
    list.push([corner(u, -1, 0), corner(u, -1, 1), 0.006], [corner(u, 1, 0), corner(u, 1, 1), 0.006], [corner(u, -1, 0), corner(u, 1, 0), 0.006]);
  }
  for (let i = 0; i <= 8; i++) {
    const v = (i / 8) * 2 - 1;
    list.push([corner(-1, v, 0), corner(-1, v, 1), 0.006], [corner(1, v, 0), corner(1, v, 1), 0.006]);
  }
  for (const z of [-0.16, 0.16]) {
    list.push([[-0.3, 0.7, z], [-0.42, 0.8, z], 0.018]); // handle arms
    list.push([[-0.24, 0.4, z], [-0.26, 0.09, z], 0.02], [[-0.26, 0.12, z], [0.27, 0.12, z], 0.02], [[0.2, 0.4, z], [0.27, 0.12, z], 0.02]);
  }
  return list;
})();

export function Retail() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const scanner = useRef<THREE.Group>(null);
  const frame = useRef<THREE.Group>(null);
  const beam = useRef<THREE.Mesh>(null);
  const label = usePrint(
    128,
    160,
    (g, w, h) => {
      g.fillStyle = "#fff";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,255,255,0.9)";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(20,24,30,0.78)";
      g.fillRect(16, 26, 74, 12);
      g.fillStyle = "rgba(20,24,30,0.35)";
      g.fillRect(16, 46, 50, 6);
      g.fillStyle = "rgba(255,255,255,1)";
      g.beginPath();
      g.arc(w * 0.62, h * 0.66, 30, 0, TAU);
      g.fill();
      g.strokeStyle = "rgba(20,24,30,0.25)";
      g.lineWidth = 3;
      g.stroke();
    },
    0.55,
  );
  const price = usePrint(1024, 32, (g, w, h) => {
    g.fillStyle = "#f2f3f4";
    g.fillRect(0, 0, w, h);
    for (let x = 14; x < w; x += 78) {
      g.fillStyle = "#ffffff";
      g.fillRect(x, 4, 48, 24);
      g.fillStyle = "#23282f";
      g.fillRect(x + 6, 9, 24, 7);
      g.fillStyle = "#9aa2ab";
      g.fillRect(x + 6, 20, 34, 3);
    }
  });

  useLive(root, (t, dt) => {
    // The shelf camera glides from product to product and frames the one it reads.
    const p = LOOKUPS[REDUCED ? 0 : Math.floor(t / LOOK_SECONDS) % LOOKUPS.length];
    const f = frame.current!;
    f.position.x = damp(f.position.x, p.x, 7, dt);
    f.position.y = damp(f.position.y, p.y, 7, dt);
    f.scale.x = damp(f.scale.x, p.w, 7, dt);
    f.scale.y = damp(f.scale.y, p.h, 7, dt);
    const cam = scanner.current!;
    cam.position.x = damp(cam.position.x, p.x, 4.5, dt);
    // The light runs from the lens to the frame: a cone, tipped and stretched to fit.
    toward.set(f.position.x - cam.position.x, f.position.y - 1.74, f.position.z - 0.36);
    const b = beam.current!;
    b.position.set(cam.position.x, 1.74, 0.36);
    b.quaternion.setFromUnitVectors(DOWN, dir.copy(toward).normalize());
    b.scale.set(f.scale.x, toward.length(), f.scale.y);
  });

  return (
    <group ref={root}>
      <group position={[-0.18, 0, -0.42]}>
        <Baked>
          <Ground
            list={[
              [0, 0.02, 2.3, 0.5],
              [0, 0.02, 2.2, 0.4],
              [1.04, 1.14, 0.8, 0.56, 2.5],
            ]}
          />
          <Slab m={m.body} d={[2.16, 1.86, 0.03]} b={0.004} p={[0, 0.95, -0.17]} />
          {[-1.09, 1.09].map((x) => (
            <Slab key={x} m={m.steel} d={[0.04, 1.92, 0.06]} b={0.006} p={[x, 0.96, -0.15]} />
          ))}
          <Slab m={m.steel} d={[2.16, 0.12, 0.42]} b={0.01} p={[0, 0.06, 0.04]} />
          {SHELVES.map((y, i) => (
            <group key={y}>
              <Slab m={m.body} d={[2.14, 0.024, i === 3 ? 0.3 : 0.42]} b={0.005} p={[0, y + 0.004, i === 3 ? -0.02 : 0.04]} />
              {i < 3 && <mesh geometry={cached("price", () => new THREE.PlaneGeometry(2.12, 0.06))} material={price} position={[0, y - 0.018, 0.2535]} rotation={[-0.12, 0, 0]} />}
            </group>
          ))}
          {/* rail for the shelf camera */}
          <Rods m={m.alu} list={RAIL} />
        </Baked>
        <Many g={cached("carton", () => new THREE.BoxGeometry(1, 1, 1))} m={label} list={BOXES} />
        <Many
          g={cached(
            "bottle",
            () =>
              new THREE.LatheGeometry(
                [
                  [0, 0],
                  [0.038, 0],
                  [0.041, 0.01],
                  [0.041, 0.19],
                  [0.03, 0.235],
                  [0.014, 0.265],
                  [0.014, 0.3],
                  [0.017, 0.302],
                  [0.017, 0.325],
                  [0, 0.327],
                ].map(([x, y]) => new THREE.Vector2(x, y)),
                28,
              ),
          )}
          m={m.tint}
          list={BOTTLES}
        />
        <Many
          g={cached(
            "can",
            () =>
              new THREE.LatheGeometry(
                [
                  [0, 0],
                  [0.04, 0],
                  [0.046, 0.008],
                  [0.046, 0.112],
                  [0.04, 0.122],
                  [0.036, 0.119],
                  [0, 0.119],
                ].map(([x, y]) => new THREE.Vector2(x, y)),
                28,
              ),
          )}
          m={m.tint}
          list={CANS}
        />
        <group ref={scanner} position={[0, 1.78, 0.32]}>
          <Slab m={m.steel} d={[0.13, 0.08, 0.1]} b={0.02} />
          <group position={[0, -0.02, 0.05]} rotation={[HALF_PI + 0.5, 0, 0]}>
            <Drum m={m.black} rad={0.028} h={0.02} b={0.006} />
          </group>
          <mesh geometry={cached("led", () => new THREE.SphereGeometry(0.007, 12, 8))} material={m.glow} position={[0.045, 0.02, 0.05]} />
        </group>
        <mesh
          ref={beam}
          geometry={cached("beam", () =>
            new THREE.CylinderGeometry(0.02, 0.5, 1, 4, 1, true)
              .rotateY(Math.PI / 4)
              .scale(1.41, 1, 1.41)
              .translate(0, -0.5, 0),
          )}
          material={m.beam}
        />
        <group ref={frame} position={[LOOKUPS[0].x, LOOKUPS[0].y, 0.275]} scale={[LOOKUPS[0].w, LOOKUPS[0].h, 1]}>
          <mesh geometry={cached("frame", corners)} material={m.glow} />
        </group>
      </group>

      {/* shopping cart */}
      <group position={[0.86, 0, 0.72]} rotation={[0, 2.5, 0]} scale={1.15}>
        <Baked>
          <Rods m={m.alu} list={BASKET} />
          <Rods m={m.accA} list={HANDLE} />
          {CASTERS.map((p, i) => (
            <group key={i} position={p} rotation={[HALF_PI, 0, 0]}>
              <Drum m={m.rubber} rad={0.045} h={0.028} b={0.008} p={[0, -0.014, 0]} />
            </group>
          ))}
          <Slab m={m.oak} d={[0.15, 0.24, 0.12]} b={0.006} p={[-0.1, 0.53, 0.02]} r={[0, 0.3, 0.06]} />
          <Slab m={m.accB} d={[0.13, 0.19, 0.09]} b={0.006} p={[0.09, 0.5, -0.06]} r={[0, -0.3, 0]} />
          <Slab m={m.stone} d={[0.17, 0.09, 0.12]} b={0.02} p={[0.1, 0.45, 0.08]} r={[0, 0.2, 0]} />
        </Baked>
      </group>
    </group>
  );
}
const DOWN = new THREE.Vector3(0, -1, 0);
const toward = new THREE.Vector3();
const dir = new THREE.Vector3();

/** Four corner brackets around a square of side 1. */
function corners(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const flat: THREE.Shape[] = [];
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      const c = s.clone();
      const o = 0.5;
      const i = 0.4;
      const l = 0.22;
      c.moveTo(x * o, y * o);
      c.lineTo(x * l, y * o);
      c.lineTo(x * l, y * i);
      c.lineTo(x * i, y * i);
      c.lineTo(x * i, y * l);
      c.lineTo(x * o, y * l);
      c.closePath();
      flat.push(c);
    }
  return new THREE.ShapeGeometry(flat);
}

const RAIL: Rod[] = [
  [[-1.08, 1.83, 0.32], [1.08, 1.83, 0.32], 0.02],
  [[-1.08, 1.83, 0.32], [-1.08, 1.86, -0.15], 0.02],
  [[1.08, 1.83, 0.32], [1.08, 1.86, -0.15], 0.02],
];
const HANDLE: Rod[] = [[[-0.42, 0.8, -0.2], [-0.42, 0.8, 0.2], 0.03]];
const CASTERS: V3[] = [
  [-0.25, 0.046, -0.16],
  [-0.25, 0.046, 0.16],
  [0.27, 0.046, -0.16],
  [0.27, 0.046, 0.16],
];

// ---- Soroco: a process map on a rolling whiteboard -------------------------
type Step = { x: number; y: number; label: string; tone: string };
const STEPS: Step[] = [
  { x: 120, y: 300, label: "Start", tone: "#cfe3f4" },
  { x: 330, y: 170, label: "Read mail", tone: "#fbe6a2" },
  { x: 330, y: 430, label: "Open form", tone: "#fbe6a2" },
  { x: 560, y: 170, label: "Copy data", tone: "#f7c6b5" },
  { x: 560, y: 430, label: "Check", tone: "#cde8c9" },
  { x: 790, y: 300, label: "Approve", tone: "#cde8c9" },
];
const LINKS: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 5],
  [3, 4],
];
const ROUTE = [0, 1, 3, 4, 5];
const BOARD_W = 1100;
const BOARD_H = 640;

function drawBoard(g: CanvasRenderingContext2D, t: number, accent: string) {
  g.fillStyle = "#fcfdfd";
  g.fillRect(0, 0, BOARD_W, BOARD_H);
  g.lineCap = "round";
  g.fillStyle = "#2a3442";
  g.font = `600 30px ${SANS}`;
  g.textAlign = "left";
  g.fillText("How the work really happens", 60, 66);
  const line = (a: Step, b: Step, k: number, color: string, w: number) => {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k);
    g.stroke();
  };
  LINKS.forEach(([a, b]) => line(STEPS[a], STEPS[b], 1, "#b9c3cf", 4));
  // The most common path is traced over and over.
  const at = (t * 0.55) % (ROUTE.length + 1);
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const k = Math.min(1, Math.max(0, at - i));
    if (k > 0) line(STEPS[ROUTE[i]], STEPS[ROUTE[i + 1]], k, accent, 8);
  }
  g.textAlign = "center";
  STEPS.forEach((s, i) => {
    const on = ROUTE.indexOf(i) >= 0 && ROUTE.indexOf(i) <= at;
    g.fillStyle = s.tone;
    roundRect(g, s.x - 78, s.y - 40, 156, 80, 8);
    g.fill();
    g.strokeStyle = on ? accent : "rgba(40,50,64,0.18)";
    g.lineWidth = on ? 5 : 2;
    g.stroke();
    g.fillStyle = "#27303c";
    g.font = `600 26px ${SANS}`;
    g.fillText(s.label, s.x, s.y + 9);
  });
  // A/B result, bottom right.
  g.textAlign = "left";
  [
    ["A", 90, "#b9c3cf"],
    ["B", 150, accent],
  ].forEach(([n, w, c], i) => {
    g.fillStyle = "#4b5665";
    g.font = `600 24px ${SANS}`;
    g.fillText(n as string, 848, 512 + i * 46);
    g.fillStyle = c as string;
    roundRect(g, 880, 492 + i * 46, w as number, 24, 6);
    g.fill();
  });
}

/** The whiteboard's surface, redrawn as the path is traced. */
class Board {
  readonly material = new THREE.MeshStandardMaterial({ map: paint(BOARD_W, BOARD_H, (g) => drawBoard(g, 2.6, "#4d63d6")), roughness: 0.4 });
  private step = -1;
  update(t: number, accent: string) {
    const step = Math.floor(t * 14);
    if (step === this.step) return;
    this.step = step;
    const map = this.material.map as THREE.CanvasTexture;
    drawBoard((map.image as HTMLCanvasElement).getContext("2d")!, t, accent);
    map.needsUpdate = true;
  }
  dispose() {
    this.material.map?.dispose();
    this.material.dispose();
  }
}

const STAND: Rod[] = [-1.2, 1.2].flatMap((x): Rod[] => [
  [[x, 0.1, 0], [x, 1.98, 0], 0.045],
  [[x, 0.1, -0.34], [x, 0.1, 0.34], 0.045],
]);

export function Process() {
  const m = useMats();
  const c = useColors();
  const root = useRef<THREE.Group>(null);
  const board = useMemo(() => new Board(), []);
  useEffect(() => () => board.dispose(), [board]);

  useLive(root, (t) => {
    if (!REDUCED) board.update(t, c.core);
  });

  return (
    <group ref={root}>
      <Baked>
        <Ground
          list={[
            [-1.2, -0.15, 0.16, 0.8],
            [1.2, -0.15, 0.16, 0.8],
            [0, -0.15, 2.4, 0.3],
            [0.62, 0.92, 0.56, 0.56],
          ]}
        />
        <group position={[0, 0, -0.15]}>
          <Rods m={m.alu} list={STAND} />
          {[-1.2, 1.2].flatMap((x) =>
            [-0.32, 0.32].map((z) => (
              <group key={`${x}${z}`} position={[x, 0.045, z]} rotation={[HALF_PI, 0, 0]}>
                <Drum m={m.rubber} rad={0.045} h={0.04} p={[0, -0.02, 0]} />
              </group>
            )),
          )}
          <group position={[0, 1.3, 0]} rotation={[-0.04, 0, 0]}>
            <Slab m={m.alu} d={[2.36, 1.4, 0.05]} b={0.016} />
            <mesh geometry={cached("board", () => new THREE.PlaneGeometry(2.28, 1.326))} material={board.material} position={[0, 0, 0.0265]} receiveShadow />
            {/* tray, pens and eraser */}
            <Slab m={m.alu} d={[1.3, 0.02, 0.1]} b={0.006} p={[0, -0.72, 0.07]} />
            {(["accA", "accB", "rubber"] as const).map((k, i) => (
              <group key={k} position={[-0.42 + i * 0.2, -0.696, 0.075]} rotation={[0, 0.06 * i, HALF_PI]}>
                <Drum m={m.body} rad={0.014} h={0.11} b={0.004} p={[0, -0.055, 0]} />
                <Drum m={m[k]} rad={0.0155} h={0.045} b={0.004} p={[0, 0.055, 0]} />
              </group>
            ))}
            <Slab m={m.steel} d={[0.17, 0.045, 0.06]} b={0.008} p={[0.36, -0.685, 0.075]} />
          </group>
        </group>

        {/* a stool with a notebook, pulled up to the board */}
        <group position={[0.62, 0, 0.92]}>
          <Drum m={m.oak} rad={0.24} h={0.045} b={0.015} p={[0, 0.58, 0]} />
          <Rods m={m.steel} list={STOOL} />
          <Slab m={m.accA} d={[0.2, 0.022, 0.27]} b={0.006} p={[-0.02, 0.637, 0.01]} r={[0, 0.4, 0]} />
          <group position={[0.03, 0.655, 0.02]} rotation={[HALF_PI, 0, 0.7]}>
            <Drum m={m.steel} rad={0.007} h={0.16} b={0.002} />
          </group>
        </group>
      </Baked>
    </group>
  );
}
const STOOL: Rod[] = [0, 1, 2, 3].flatMap((i): Rod[] => {
  const a = (i / 4) * TAU + 0.6;
  const b = a + TAU / 4;
  return [
    [[Math.cos(a) * 0.15, 0.58, Math.sin(a) * 0.15], [Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24], 0.024],
    [[Math.cos(a) * 0.21, 0.2, Math.sin(a) * 0.21], [Math.cos(b) * 0.21, 0.2, Math.sin(b) * 0.21], 0.016],
  ];
});

// ---- TCS: a row of server racks --------------------------------------------
const RACKS = [-0.92, -0.14, 0.64];
const RACK_W = 0.72;
const UNITS = 15;
const UNIT_H = 0.112;
const LED_ON = new THREE.Color("#5fd08a");
const LED_LIST: { p: V3; seed: number }[] = [];
{
  const r = seeded(53);
  RACKS.forEach((x) => {
    for (let u = 0; u < UNITS; u++) {
      for (let k = 0; k < 3; k++) LED_LIST.push({ p: [x + 0.225 + k * 0.022, 0.155 + u * UNIT_H, 0.293], seed: r() });
    }
  });
}
const UNIT_LIST: Place[] = RACKS.flatMap((x) => Array.from({ length: UNITS }, (_, u): Place => ({ p: [x, 0.155 + u * UNIT_H, 0.03] })));
const POSTS: Place[] = RACKS.flatMap((x) => [-1, 1].flatMap((sx) => [-1, 1].map((sz): Place => ({ p: [x + sx * (RACK_W / 2 - 0.025), 0.96, sz * 0.36] }))));
const CABLES: V3[][] = [
  [
    [-0.98, 1.92, 0],
    [-0.92, 2.12, 0],
    [-0.62, 2.19, 0.02],
    [-0.24, 2.12, 0],
    [-0.2, 1.92, 0],
  ],
  [
    [-0.08, 1.92, 0.05],
    [0, 2.1, 0.05],
    [0.28, 2.17, 0.03],
    [0.56, 2.1, 0.05],
    [0.6, 1.92, 0.05],
  ],
  [
    [-0.88, 1.92, -0.1],
    [-0.76, 2.2, -0.1],
    [-0.1, 2.3, -0.1],
    [0.56, 2.2, -0.1],
    [0.7, 1.92, -0.1],
  ],
];

const FLOW = 9;
const WAYS = CABLES.map((pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))));
const spot = new THREE.Vector3();
const place = new THREE.Matrix4();

export function CloudOps() {
  const m = useMats();
  const c = useColors();
  const root = useRef<THREE.Group>(null);
  const leds = useRef<THREE.InstancedMesh>(null);
  const tick = useRef(-1);
  const flow = useRef<THREE.InstancedMesh>(null);
  const face = usePrint(
    512,
    88,
    (g, w, h) => {
      g.fillStyle = "#23272d";
      g.fillRect(0, 0, w, h);
      // perforated intake on the left, drive bays, then a status panel
      g.fillStyle = "#0c0e11";
      for (let x = 22; x < 190; x += 10) for (let y = 16; y < 76; y += 10) g.fillRect(x + ((y / 10) % 2) * 4, y, 6, 6);
      for (let k = 0; k < 4; k++) {
        g.fillStyle = "#343a42";
        roundRect(g, 206 + k * 50, 14, 44, 60, 4);
        g.fill();
        g.fillStyle = "#14171b";
        g.fillRect(212 + k * 50, 22, 32, 30);
        g.fillStyle = "#7d8690";
        g.fillRect(212 + k * 50, 60, 20, 5);
      }
      g.fillStyle = "#101317";
      roundRect(g, 414, 18, 78, 52, 5);
      g.fill();
    },
    0.5,
    0.35,
  );
  const tones = useMemo(() => [new THREE.Color("#5fd08a"), new THREE.Color(c.glow), new THREE.Color("#1a2026"), new THREE.Color("#e8b04b")], [c]);

  useLayoutEffect(() => {
    const im = leds.current!;
    const at = new THREE.Matrix4();
    LED_LIST.forEach((l, i) => {
      im.setMatrixAt(i, at.makeTranslation(...l.p));
      im.setColorAt(i, LED_ON);
    });
    im.instanceMatrix.needsUpdate = true;
  }, []);

  useLive(root, (t) => {
    // Light runs through the cables from rack to rack.
    for (let i = 0; i < FLOW; i++) {
      const f = (t * 0.22 * MOTION + i / 3 / 3 + i * 0.21) % 1;
      WAYS[i % 3].getPoint(f, spot);
      flow.current!.setMatrixAt(i, place.makeTranslation(spot.x, spot.y, spot.z));
    }
    flow.current!.instanceMatrix.needsUpdate = true;
    // Activity lights flicker the way disks do: mostly steady, a few busy.
    const step = Math.floor(t * 7 * (REDUCED ? 0 : 1));
    if (step === tick.current) return;
    tick.current = step;
    const im = leds.current!;
    LED_LIST.forEach((l, i) => {
      const busy = l.seed > 0.62 && Math.sin(step * (2 + l.seed * 5) + i) > 0.1;
      im.setColorAt(i, l.seed > 0.985 ? tones[3] : busy ? tones[2] : tones[i % 3 === 0 ? 0 : 1]);
    });
    im.instanceColor!.needsUpdate = true;
  });

  return (
    <group ref={root}>
      <group position={[0.14, 0, -0.1]}>
        <Baked>
          <Ground
            list={[
              [-0.14, 0, 2.5, 0.95],
              [-0.14, 0, 2.3, 0.75],
            ]}
          />
          {RACKS.map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <Slab m={m.steel} d={[RACK_W, 0.07, 0.8]} b={0.012} p={[0, 0.045, 0]} />
              <Slab m={m.steel} d={[RACK_W, 0.05, 0.8]} b={0.012} p={[0, 1.9, 0]} />
              <Slab m={m.rubber} d={[RACK_W - 0.02, 1.84, 0.02]} b={0.004} p={[0, 0.97, -0.38]} />
              <Slab m={m.steel} d={[0.016, 1.82, 0.68]} b={0.004} p={[-RACK_W / 2 + 0.01, 0.97, 0]} />
              <Slab m={m.steel} d={[0.016, 1.82, 0.68]} b={0.004} p={[RACK_W / 2 - 0.01, 0.97, 0]} />
            </group>
          ))}
          <Many g={cached("post", () => new THREE.BoxGeometry(0.045, 1.84, 0.045))} m={m.steel} list={POSTS} />
          <Many g={cached("unit", () => new THREE.BoxGeometry(0.62, UNIT_H - 0.012, 0.52))} m={face} list={UNIT_LIST} />
        </Baked>
        <instancedMesh ref={leds} args={[cached("statusLed", () => new THREE.BoxGeometry(0.011, 0.011, 0.004)), m.lamp, LED_LIST.length]} frustumCulled={false} />
        <instancedMesh ref={flow} args={[cached("flow", () => new THREE.SphereGeometry(0.034, 14, 10)), m.glow, FLOW]} frustumCulled={false} />
        <Baked>
          {/* one glass door stands open */}
          <group position={[RACKS[2] + RACK_W / 2, 0.97, 0.4]} rotation={[0, 0.95, 0]}>
            <group position={[-RACK_W / 2, 0, 0]}>
              <Rods m={m.steel} list={DOOR} />
              <mesh geometry={cached("rackDoor", () => new THREE.PlaneGeometry(RACK_W - 0.04, 1.78))} material={m.clear} />
            </group>
          </group>
          {CABLES.map((pts, i) => (
            <Obj key={i} g={tube(pts, i === 2 ? 0.026 : 0.02)} m={i === 1 ? m.accB : m.rubber} />
          ))}
        </Baked>
      </group>
    </group>
  );
}
const DOOR: Rod[] = [
  [[-RACK_W / 2, -0.9, 0], [-RACK_W / 2, 0.9, 0], 0.028],
  [[RACK_W / 2, -0.9, 0], [RACK_W / 2, 0.9, 0], 0.028],
  [[-RACK_W / 2, -0.9, 0], [RACK_W / 2, -0.9, 0], 0.028],
  [[-RACK_W / 2, 0.9, 0], [RACK_W / 2, 0.9, 0], 0.028],
];
