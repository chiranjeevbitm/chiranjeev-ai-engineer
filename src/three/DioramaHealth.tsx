// Healthcare: a ward bed with a drip and a live monitor, and a prescription
// coming out of the printer. Floor is y = 0; everything fits inside a radius
// of about 1.7.
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Baked } from "./bake";
import { MOTION, REDUCED, smooth, smoothstep, useLive, useMats, type V3 } from "./kit";
import { Drum, Ground, Obj, Rods, Slab, Turned, type Rod } from "./real";
import { SANS, cached, paint, tube, usePrint } from "./surfaces";

const HALF_PI = Math.PI / 2;
const TAU = Math.PI * 2;

// ---- The monitor -----------------------------------------------------------
const BEATS = 4; // heartbeats across the screen
const SWEEP = 3.6; // seconds for one pass, so 67 beats a minute

/** One heartbeat, u from 0 to 1: a small bump, the spike, a rounded wave. */
function heart(u: number) {
  const bump = (at: number, w: number, h: number) => h * Math.exp(-(((u - at) / w) ** 2));
  return bump(0.2, 0.035, 0.13) - bump(0.315, 0.012, 0.16) + bump(0.345, 0.014, 1) - bump(0.38, 0.014, 0.28) + bump(0.6, 0.06, 0.24);
}
const pulse = (u: number) => Math.exp(-(((u - 0.42) / 0.12) ** 2)) + 0.35 * Math.exp(-(((u - 0.72) / 0.1) ** 2));

const SCREEN = { w: 720, h: 500, plot: 505 };
function vitals(g: CanvasRenderingContext2D) {
  const { w, h, plot } = SCREEN;
  g.fillStyle = "#070c12";
  g.fillRect(0, 0, w, h);
  const rows: [string, (u: number) => number, number, number, string, string][] = [
    ["#4fe08a", heart, 150, 96, "HR", "67"],
    ["#58c8f2", pulse, 292, 70, "SpO2", "98"],
    ["#f0c95a", (u) => 0.5 + 0.5 * Math.sin(u * TAU), 432, 60, "Resp", "16"],
  ];
  rows.forEach(([color, wave, base, height, name, value], i) => {
    g.strokeStyle = color;
    g.lineWidth = 4;
    g.lineJoin = "round";
    g.beginPath();
    for (let x = 0; x <= plot; x += 1.5) {
      const u = ((x / plot) * (i === 2 ? 1 : BEATS)) % 1;
      g.lineTo(x, base - wave(u) * height);
    }
    g.stroke();
    g.fillStyle = color;
    g.font = `500 24px ${SANS}`;
    g.fillText(name, plot + 28, base - 76);
    g.font = `600 74px ${SANS}`;
    g.fillText(value, plot + 24, base - 6);
    if (i) {
      g.fillStyle = "rgba(255,255,255,0.08)";
      g.fillRect(0, base - 118, w, 2);
    }
  });
}

/** The prescription, as the clinic prints it. */
function prescription(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#fdfdfb";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#1f6f5c";
  g.fillRect(0, 0, w, 74);
  g.fillStyle = "#fff";
  g.font = `650 34px ${SANS}`;
  g.fillText("Arogya Rx", 26, 49);
  g.fillStyle = "#1d2a33";
  g.font = `700 52px Georgia, serif`;
  g.fillText("℞", 26, 168);
  [0, 1, 2, 3].forEach((i) => {
    const y = 210 + i * 62;
    g.fillStyle = "#33424a";
    g.fillRect(30, y, 150 + ((i * 47) % 90), 12);
    g.fillStyle = "#aab6bb";
    g.fillRect(30, y + 22, 210 + ((i * 61) % 80), 8);
    g.strokeStyle = "#1f6f5c";
    g.lineWidth = 3;
    g.strokeRect(w - 62, y, 24, 24);
  });
  g.strokeStyle = "#2b4c8c";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(w - 170, h - 40);
  g.bezierCurveTo(w - 150, h - 90, w - 130, h - 10, w - 110, h - 52);
  g.bezierCurveTo(w - 90, h - 76, w - 80, h - 20, w - 40, h - 50);
  g.stroke();
}

// ---- Rods and tubes --------------------------------------------------------
const BED: V3 = [-0.12, 0, -0.28];
const RAILS: Rod[] = [-0.47, 0.47].flatMap((z): Rod[] => [
  [[-0.42, 0.78, z], [0.38, 0.78, z], 0.026],
  [[-0.42, 0.66, z], [0.38, 0.66, z], 0.016],
  ...[-0.42, -0.15, 0.11, 0.38].map((x): Rod => [[x, 0.42, z], [x, 0.78, z], 0.018]),
]);
const UNDER: Rod[] = [
  ...[-0.36, 0.36].map((z): Rod => [[-0.88, 0.2, z], [0.88, 0.2, z], 0.045]),
  ...[-0.8, 0.8].map((x): Rod => [[x, 0.2, -0.36], [x, 0.2, 0.36], 0.045]),
  // the crossed lift under the frame
  ...[-0.24, 0.24].flatMap((z): Rod[] => [
    [[-0.5, 0.21, z], [0.4, 0.41, z], 0.032],
    [[0.5, 0.21, z], [-0.4, 0.41, z], 0.032],
  ]),
  ...[-0.8, 0.8].flatMap((x) => [-0.36, 0.36].map((z): Rod => [[x, 0.09, z], [x, 0.2, z], 0.03])),
];
const star = (n: number, r: number): Rod[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU + 0.3;
    return [[0, 0.1, 0], [Math.cos(a) * r, 0.055, Math.sin(a) * r], 0.03];
  });
const HOOKS: Rod[] = [
  [[-0.17, 2.02, 0], [0.17, 2.02, 0], 0.016],
  [[-0.17, 2.02, 0], [-0.17, 1.97, 0], 0.012],
  [[0.17, 2.02, 0], [0.17, 1.97, 0], 0.012],
];
const DRIP: V3 = [-1.2, 0, -0.82];
const LINE: V3[] = [
  [-1.03, 1.33, -0.82],
  [-1.03, 1.05, -0.8],
  [-0.95, 0.76, -0.66],
  [-0.7, 0.7, -0.5],
  [-0.5, 0.74, -0.4],
];
const MONITOR: V3 = [1.12, 0, -0.62];
const CABINET: V3 = [0.86, 0, 0.72];

function Casters({ at }: { at: V3[] }) {
  const m = useMats();
  return at.map((p, i) => (
    <group key={i} position={p} rotation={[HALF_PI, 0, 0]}>
      <Drum m={m.rubber} rad={0.05} h={0.036} b={0.01} p={[0, -0.018, 0]} />
    </group>
  ));
}

export function Health() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const wipe = useRef<THREE.Mesh>(null);
  const beat = useRef<THREE.Mesh>(null);
  const drop = useRef<THREE.Mesh>(null);
  const sheet = useRef<THREE.Group>(null);
  const screen = useMemo(() => new THREE.MeshBasicMaterial({ map: paint(SCREEN.w, SCREEN.h, vitals), toneMapped: false }), []);
  const night = useMemo(() => new THREE.MeshBasicMaterial({ color: "#070c12", toneMapped: false }), []);
  useEffect(
    () => () => {
      screen.map?.dispose();
      screen.dispose();
      night.dispose();
    },
    [screen, night],
  );
  const rx = usePrint(420, 560, prescription, 0.85);

  useLive(root, (t) => {
    // The trace is wiped and written again from left to right, as on a real monitor.
    const pass = REDUCED ? 0.62 : (t / SWEEP) % 1;
    wipe.current!.position.x = -0.35 + pass * PLOT_W;
    const u = (pass * BEATS) % 1;
    beat.current!.scale.setScalar(0.75 + 0.5 * Math.exp(-(((u - 0.38) / 0.09) ** 2)));

    // A drop swells, lets go and falls.
    const d = REDUCED ? 0.3 : (t * 0.8) % 1;
    const fall = Math.max(0, d - 0.55) / 0.45;
    drop.current!.position.y = 1.428 - fall * fall * 0.062;
    drop.current!.scale.setScalar(Math.min(1, d / 0.5));

    // The prescription slides out of the printer as you read.
    const out = REDUCED ? 1 : smoothstep(smooth.progress, 0.02, 0.5);
    sheet.current!.position.y = -0.2 + out * 0.36 + Math.sin(t * 22) * 0.0012 * MOTION * (out > 0.01 && out < 0.99 ? 1 : 0);
  });

  return (
    <group ref={root} position={[0, 0, 0.04]}>
      <Baked>
        <Ground
          list={[
            [BED[0], BED[2], 1.95, 0.95],
            [BED[0], BED[2], 1.4, 0.6],
            [DRIP[0], DRIP[2], 0.42, 0.42],
            [MONITOR[0], MONITOR[2], 0.5, 0.5],
            [CABINET[0], CABINET[2], 0.62, 0.56, -0.35],
            [CABINET[0], CABINET[2], 0.5, 0.44, -0.35],
          ]}
        />
        <group position={BED}>
          <Rods m={m.steel} list={UNDER} />
          <Casters at={[-0.8, 0.8].flatMap((x) => [-0.36, 0.36].map((z): V3 => [x, 0.05, z]))} />
          <Slab m={m.body} d={[1.84, 0.05, 0.86]} b={0.015} p={[0, 0.425, 0]} />
          {/* head and foot boards */}
          {[-0.95, 0.95].map((x) => (
            <group key={x}>
              <Slab m={m.body} d={[0.05, x < 0 ? 0.72 : 0.5, 0.92]} b={0.024} p={[x, x < 0 ? 0.74 : 0.6, 0]} />
              <Slab m={m.accB} d={[0.056, 0.1, 0.62]} b={0.02} p={[x, x < 0 ? 0.95 : 0.74, 0]} />
            </group>
          ))}
          <Rods m={m.alu} list={RAILS} />
          {/* mattress: flat under the legs, raised behind the back */}
          <Slab m={m.accC} d={[1.2, 0.13, 0.8]} b={0.045} p={[0.3, 0.52, 0]} />
          <Slab m={m.paper} d={[1.21, 0.03, 0.81]} b={0.014} p={[0.3, 0.578, 0]} />
          <group position={[-0.3, 0.52, 0]} rotation={[0, 0, -0.62]}>
            <Slab m={m.accC} d={[0.74, 0.13, 0.8]} b={0.045} p={[-0.34, 0, 0]} />
            <Slab m={m.paper} d={[0.75, 0.03, 0.81]} b={0.014} p={[-0.34, 0.058, 0]} />
            <Slab m={m.paper} d={[0.34, 0.13, 0.56]} b={0.062} p={[-0.49, 0.125, 0]} r={[0, 0, 0.05]} />
          </group>
          {/* blanket, folded back at the top */}
          <Slab m={m.accA} d={[0.92, 0.045, 0.86]} b={0.02} p={[0.43, 0.605, 0]} />
          {[-0.425, 0.425].map((z) => (
            <Slab key={z} m={m.accA} d={[0.92, 0.17, 0.022]} b={0.01} p={[0.43, 0.53, z]} />
          ))}
          <Slab m={m.paper} d={[0.17, 0.05, 0.87]} b={0.022} p={[-0.02, 0.618, 0]} />
        </group>

        {/* drip stand */}
        <group position={DRIP}>
          <Rods m={m.alu} list={[...star(5, 0.24), [[0, 0.08, 0], [0, 2.02, 0], 0.026], ...HOOKS]} />
          <Casters at={star(5, 0.24).map(([, [x, , z]]): V3 => [x, 0.05, z])} />
          <Obj g={cached("salineBag", () => new THREE.CapsuleGeometry(0.075, 0.2, 8, 24).scale(1.15, 1, 0.5))} m={m.crystal} p={[0.17, 1.76, 0]} />
          <Slab m={m.paper} d={[0.1, 0.12, 0.004]} b={0.001} p={[0.17, 1.78, 0.041]} />
          <Rods m={m.clear} list={[[[0.17, 1.62, 0], [0.17, 1.46, 0], 0.012]]} />
          <Drum m={m.clear} rad={0.02} h={0.1} b={0.006} p={[0.17, 1.35, 0]} />
          <Drum m={m.accB} rad={0.022} h={0.016} b={0.004} p={[0.17, 1.44, 0]} />
        </group>
        <Obj g={tube(LINE, 0.007)} m={m.crystal} />

        {/* monitor on its stand */}
        <group position={MONITOR} rotation={[0, -0.32, 0]}>
          <Rods m={m.steel} list={[...star(5, 0.27), [[0, 0.08, 0], [0, 1.16, 0], 0.042]]} />
          <Casters at={star(5, 0.27).map(([, [x, , z]]): V3 => [x, 0.05, z])} />
          <Slab m={m.alu} d={[0.34, 0.02, 0.24]} b={0.008} p={[0, 0.72, 0.04]} />
          <group position={[0, 1.42, 0.02]} rotation={[-0.08, 0, 0]}>
            <Slab m={m.body} d={[0.86, 0.62, 0.11]} b={0.035} />
            <Slab m={m.black} d={[0.8, 0.56, 0.012]} b={0.005} p={[0, 0, 0.053]} />
            <Slab m={m.body} d={[0.24, 0.035, 0.07]} b={0.014} p={[0, 0.335, -0.01]} />
            <mesh geometry={cached("vitals", () => new THREE.PlaneGeometry(VIEW_W, 0.51))} material={screen} position={[0, 0, 0.0595]} />
          </group>
        </group>

        {/* bedside cabinet with the printer */}
        <group position={CABINET} rotation={[0, -0.35, 0]}>
          <Slab m={m.body} d={[0.56, 0.58, 0.46]} b={0.02} p={[0, 0.34, 0]} />
          <Slab m={m.oak} d={[0.6, 0.035, 0.5]} b={0.012} p={[0, 0.647, 0]} />
          {[0.47, 0.215].map((y, i) => (
            <group key={y}>
              <Slab m={m.body} d={[0.5, i ? 0.25 : 0.21, 0.016]} b={0.006} p={[0, y, 0.232]} />
              <Slab m={m.steel} d={[0.16, 0.014, 0.02]} b={0.005} p={[0, y + (i ? 0.08 : 0.05), 0.247]} />
            </group>
          ))}
          <Casters at={[-0.22, 0.22].flatMap((x) => [-0.17, 0.17].map((z): V3 => [x, 0.05, z]))} />
          <group position={[-0.03, 0.665, -0.06]}>
            <Slab m={m.steel} d={[0.44, 0.13, 0.3]} b={0.03} p={[0, 0.095, 0]} />
            <Slab m={m.body} d={[0.42, 0.02, 0.27]} b={0.009} p={[0, 0.168, 0]} />
            <Slab m={m.rubber} d={[0.34, 0.012, 0.03]} b={0.004} p={[0, 0.176, -0.03]} />
            <Slab m={m.black} d={[0.12, 0.05, 0.01]} b={0.004} p={[0.11, 0.1, 0.15]} />
          </group>
          {/* a bottle and a strip of tablets */}
          <Turned
            m={m.gold}
            p={[0.245, 0.665, 0.13]}
            pts={[
              [0, 0],
              [0.034, 0],
              [0.036, 0.006],
              [0.036, 0.075],
              [0.022, 0.092],
              [0.022, 0.096],
              [0, 0.096],
            ]}
          />
          <Drum m={m.paper} rad={0.025} h={0.026} b={0.004} p={[0.245, 0.76, 0.13]} />
        </group>
      </Baked>

      <group position={MONITOR} rotation={[0, -0.32, 0]}>
        <group position={[0, 1.42, 0.02]} rotation={[-0.08, 0, 0]}>
          <mesh ref={wipe} geometry={cached("wipe", () => new THREE.PlaneGeometry(0.05, 0.505).translate(0.025, 0, 0))} material={night} position={[0, 0, 0.0602]} />
          <mesh ref={beat} geometry={cached("beat", () => new THREE.CircleGeometry(0.012, 20))} material={m.glow} position={[0.345, 0.19, 0.0604]} />
        </group>
      </group>
      <mesh ref={drop} geometry={cached("drop", () => new THREE.SphereGeometry(0.0075, 12, 10))} material={m.glow} position={[DRIP[0] + 0.17, 1.42, DRIP[2]]} />
      <group position={CABINET} rotation={[0, -0.35, 0]}>
        <group position={[-0.03, 0.84, -0.09]} rotation={[-0.2, 0.12, 0]}>
          <group ref={sheet}>
            <Slab m={m.paper} d={[0.3, 0.4, 0.004]} b={0.001} p={[0, 0, -0.003]} />
            <mesh geometry={cached("rx", () => new THREE.PlaneGeometry(0.3, 0.4))} material={rx} receiveShadow />
          </group>
        </group>
      </group>
    </group>
  );
}
const VIEW_W = 0.735;
const PLOT_W = (SCREEN.plot / SCREEN.w) * VIEW_W - 0.05;
