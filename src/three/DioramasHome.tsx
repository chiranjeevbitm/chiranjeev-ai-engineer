// The home section: the multi-agent work described in the About card, the
// impact numbers, education and certifications. Floor is y = 0; everything
// fits inside a radius of about 1.7.
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MOTION, smooth, smoothstep, useLive, useMats, type V3 } from "./kit";
import { Baked } from "./bake";
import { Drum, Ground, Many, Obj, Rods, Slab, Turned, type Place, type Rod } from "./real";
import { SANS, cached, paint, roundRect, tube, usePrint } from "./surfaces";

const HALF_PI = Math.PI / 2;
const TAU = Math.PI * 2;

// ---- About: a hub with six agent units wired to it -------------------------
const AGENTS = ["Planner", "Retriever", "SQL", "Reviewer", "Email", "Reporter"].map((name, i) => {
  const a = (i / 6) * TAU;
  const p: V3 = [Math.cos(a) * 1.24, 0, Math.sin(a) * 1.16];
  // Each cable leaves the foot of the hub, sags onto the floor and climbs into its unit.
  const cable: V3[] = [
    [Math.cos(a) * 0.3, 0.07, Math.sin(a) * 0.3],
    [Math.cos(a + 0.1) * 0.52, 0.016, Math.sin(a + 0.1) * 0.52],
    [Math.cos(a - 0.08) * 0.82, 0.016, Math.sin(a - 0.08) * 0.8],
    [p[0] * 0.88, 0.05, p[2] * 0.88],
  ];
  return { name, p, turn: -p[0] * 0.18, cable };
});

function agentScreen(name: string, i: number) {
  return paint(256, 208, (g, w, h) => {
    g.fillStyle = "#0d1420";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#e8eef6";
    g.font = `600 34px ${SANS}`;
    g.fillText(name, 22, 52);
    g.fillStyle = "#5fd08a";
    g.beginPath();
    g.arc(228, 41, 7, 0, TAU);
    g.fill();
    for (let k = 0; k < 4; k++) {
      g.fillStyle = "#223047";
      roundRect(g, 22, 82 + k * 28, 212, 12, 6);
      g.fill();
      g.fillStyle = k === i % 4 ? "#6ea8ff" : "#4a6288";
      roundRect(g, 22, 82 + k * 28, 60 + ((i * 53 + k * 71) % 140), 12, 6);
      g.fill();
    }
  });
}

export function Agents() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const packets = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const bars = useRef<THREE.InstancedMesh>(null);
  const screens = useMemo(() => AGENTS.map((a, i) => new THREE.MeshBasicMaterial({ map: agentScreen(a.name, i), toneMapped: false })), []);
  useEffect(
    () => () =>
      screens.forEach((s) => {
        s.map?.dispose();
        s.dispose();
      }),
    [screens],
  );
  const curves = useMemo(() => AGENTS.map((a) => new THREE.CatmullRomCurve3(a.cable.map((v) => new THREE.Vector3(...v)))), []);

  useLive(root, (t) => {
    // Work goes out along each cable, and the answer comes back.
    packets.current!.children.forEach((p, i) => {
      const beat = (t * 0.32 * MOTION + i * 0.173) % 1;
      const f = beat < 0.5 ? beat * 2 : 2 - beat * 2;
      curves[i].getPoint(f * f * (3 - 2 * f), p.position);
      p.position.y += 0.012;
      // The unit works while the packet is with it: its bottom line fills up.
      const busy = smoothstep(beat, 0.44, 0.92);
      bar.compose(at.set(0, 0, 0), flat, size.set(Math.max(0.001, busy), 1, 1));
      bars.current!.setMatrixAt(i, bar.premultiply(DISPLAYS[i]));
    });
    bars.current!.instanceMatrix.needsUpdate = true;
    halo.current!.scale.setScalar(1 + Math.sin(t * 1.6) * 0.012 * MOTION);
  });

  return (
    <group ref={root} scale={1.06}>
      <Baked>
        <Ground list={[[0, 0, 0.7, 0.7], [0, 0, 1.1, 1.1], ...AGENTS.map((a): [number, number, number, number, number] => [a.p[0], a.p[2], 0.56, 0.38, a.turn])]} />
        {/* the orchestrator: a machined aluminium tower with a glass top */}
        <Drum m={m.rubber} rad={0.33} h={0.05} />
        <Turned
          m={m.alu}
          p={[0, 0.05, 0]}
          pts={[
            [0, 0],
            [0.3, 0],
            [0.315, 0.015],
            [0.315, 0.98],
            [0.3, 1.0],
            [0, 1.0],
          ]}
        />
        <Rods m={m.steel} list={GRILLE} />
        <Drum m={m.black} p={[0, 1.05, 0]} rad={0.285} h={0.03} b={0.014} />
      </Baked>
      <mesh ref={halo} geometry={cached("halo", () => new THREE.TorusGeometry(0.2, 0.008, 12, 96))} material={m.glow} position={[0, 1.082, 0]} rotation={[HALF_PI, 0, 0]} />

      <Baked>
        {AGENTS.map((a, i) => (
          <group key={a.name}>
            <Obj g={tube(a.cable, 0.016)} m={m.rubber} />
            <group position={a.p} rotation={[0, a.turn, 0]} scale={1.22}>
              <Slab m={m.body} d={[0.46, 0.4, 0.3]} b={0.05} p={[0, 0.235, 0]} />
              <Slab m={m.black} d={[0.4, 0.33, 0.03]} b={0.014} p={[0, 0.24, 0.142]} />
              <mesh geometry={cached("agentScreen", () => new THREE.PlaneGeometry(0.36, 0.292))} material={screens[i]} position={[0, 0.24, 0.1585]} />
              {[-0.15, 0.15].map((x) => (
                <Drum key={x} m={m.rubber} rad={0.035} h={0.04} p={[x, 0, 0.05]} />
              ))}
            </group>
          </group>
        ))}
      </Baked>
      <instancedMesh ref={bars} args={[cached("agentBar", () => new THREE.PlaneGeometry(0.298, 0.017).translate(0.149, 0, 0)), m.glow, AGENTS.length]} frustumCulled={false} />
      <group ref={packets}>
        {AGENTS.map((a) => (
          <mesh key={a.name} geometry={cached("packet", () => new THREE.SphereGeometry(0.026, 20, 14))} material={m.glow} />
        ))}
      </group>
    </group>
  );
}
/** The left end of each unit's bottom line, just in front of its screen. */
const DISPLAYS = AGENTS.map((a) =>
  new THREE.Matrix4()
    .compose(new THREE.Vector3(...a.p), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a.turn), new THREE.Vector3(1.22, 1.22, 1.22))
    .multiply(new THREE.Matrix4().makeTranslation(-0.149, 0.1355, 0.1592)),
);
const bar = new THREE.Matrix4();
const at = new THREE.Vector3();
const size = new THREE.Vector3();
const flat = new THREE.Quaternion();
const GRILLE: Rod[] = Array.from({ length: 56 }, (_, i) => {
  const a = (i / 56) * TAU;
  return [[Math.cos(a) * 0.314, 0.12, Math.sin(a) * 0.314], [Math.cos(a) * 0.314, 0.74, Math.sin(a) * 0.314], 0.009];
});

// ---- Impact: five measuring tubes that fill as you read --------------------
/** Real results, in percent of a full tube. */
const RESULTS: [percent: number, value: string, name: string][] = [
  [35, "+35%", "Retrieval"],
  [45, "-45%", "Query time"],
  [50, "-50%", "Proposals"],
  [60, "-60%", "Manual work"],
  [95, "95%", "Item match"],
];
const LEVELS = RESULTS.map(([percent]) => (percent / 100) * 1.68);
const BUBBLES = 24;
const TUBE_X = (i: number) => -1.04 + i * 0.52;
const TICKS: Rod[] = LEVELS.flatMap((_, i) =>
  Array.from({ length: 8 }, (_, k): Rod => {
    const y = 0.36 + k * 0.2;
    return [[TUBE_X(i) - (k % 2 ? 0.035 : 0.06), y, 0.196], [TUBE_X(i) + (k % 2 ? 0.035 : 0.06), y, 0.196], 0.007];
  }),
);

export function Impact() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const fills = useRef<THREE.Group>(null);
  const caps = useRef<THREE.Group>(null);
  const bubbles = useRef<THREE.InstancedMesh>(null);
  const plate = usePrint(
    1600,
    128,
    (g, w, h) => {
      g.fillStyle = "#d8dadd";
      g.fillRect(0, 0, w, h);
      g.textAlign = "center";
      RESULTS.forEach(([, value, name], i) => {
        const x = w / 2 + (TUBE_X(i) / 2.62) * w;
        g.fillStyle = "#1f252c";
        g.font = `700 58px ${SANS}`;
        g.fillText(value, x, 62);
        g.fillStyle = "#4b535c";
        g.font = `550 34px ${SANS}`;
        g.fillText(name, x, 106);
      });
    },
    0.4,
    0.45,
  );

  useLive(root, (t) => {
    const reveal = smooth.progress * 1.7 + 0.2;
    fills.current!.children.forEach((bar, i) => {
      const h = Math.max(0.05, LEVELS[i] * smoothstep(reveal - i * 0.12, 0, 0.75));
      bar.scale.y = h;
      // The surface of the liquid moves very slightly.
      const cap = caps.current!.children[i];
      cap.position.y = 0.2 + h;
      cap.rotation.x = Math.sin(t * 1.3 + i) * 0.02 * MOTION;
    });
    // Small bubbles climb the glass and are gone at the surface.
    for (let i = 0; i < BUBBLES; i++) {
      const tube = i % LEVELS.length;
      const h = fills.current!.children[tube].scale.y;
      const f = (t * (0.1 + (i % 7) * 0.016) * MOTION + i * 0.37) % 1;
      const a = i * 2.4;
      at.set(TUBE_X(tube) + Math.cos(a) * 0.168, 0.2 + f * h, Math.abs(Math.sin(a)) * 0.168);
      bubbles.current!.setMatrixAt(i, bar.compose(at, flat, size.setScalar((0.5 + (i % 3) * 0.3) * Math.min(1, (1 - f) * 8))));
    }
    bubbles.current!.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={root}>
      <Baked>
        <Ground
          list={[
            [0, 0, 2.9, 0.86],
            [0, 0, 2.4, 0.5],
          ]}
        />
        <Slab m={m.walnut} d={[2.75, 0.14, 0.72]} b={0.03} p={[0, 0.07, 0]} />
        <Slab m={m.walnut} d={[2.75, 0.24, 0.12]} b={0.02} p={[0, 0.11, 0.4]} />
        <mesh geometry={cached("results", () => new THREE.PlaneGeometry(2.62, 0.21))} material={plate} position={[0, 0.115, 0.4615]} />
        {LEVELS.map((_, i) => (
          <Drum key={i} m={m.alu} rad={0.205} h={0.07} p={[TUBE_X(i), 0.135, 0]} />
        ))}
        {LEVELS.map((_, i) => (
          <Drum key={i} m={m.alu} rad={0.205} h={0.06} p={[TUBE_X(i), 1.96, 0]} />
        ))}
        <Rods m={m.body} list={TICKS} />
      </Baked>
      <instancedMesh ref={bubbles} args={[cached("bubble", () => new THREE.SphereGeometry(0.014, 10, 8)), m.body, BUBBLES]} frustumCulled={false} />
      <group ref={fills}>
        {LEVELS.map((_, i) => (
          <mesh
            key={i}
            geometry={cached("fill", () => new THREE.CylinderGeometry(0.158, 0.158, 1, 48).translate(0, 0.5, 0))}
            material={i === 4 ? m.accA : m.accB}
            position={[TUBE_X(i), 0.2, 0]}
            castShadow
          />
        ))}
      </group>
      <group ref={caps}>
        {LEVELS.map((_, i) => (
          <mesh key={i} geometry={cached("fillTop", () => new THREE.CylinderGeometry(0.158, 0.158, 0.006, 48))} material={m.glow} position={[TUBE_X(i), 0.3, 0]} />
        ))}
      </group>
      {LEVELS.map((_, i) => (
        <group key={i} position={[TUBE_X(i), 0, 0]}>
          <mesh geometry={cached("glassTube", () => new THREE.CylinderGeometry(0.185, 0.185, 1.78, 56, 1, true))} material={m.clear} position={[0, 1.08, 0]} />
        </group>
      ))}
    </group>
  );
}

// ---- Education: a stone college front, books and a mortarboard -------------
const COLUMN: [number, number][] = [
  [0, 0],
  [0.115, 0],
  [0.115, 0.03],
  [0.09, 0.05],
  [0.1, 0.075],
  [0.08, 0.1],
  [0.078, 0.4],
  [0.066, 1.02],
  [0.075, 1.04],
  [0.068, 1.06],
  [0.1, 1.11],
  [0.1, 1.14],
  [0, 1.14],
];

function pediment(w: number, h: number, depth: number) {
  return cached(`ped${w}|${h}|${depth}`, () => {
    const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
  });
}

function Book({ d, m, page, p, r }: { d: V3; m: THREE.Material; page: THREE.Material; p: V3; r: number }) {
  const [w, h, l] = d;
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Slab m={m} d={[w, 0.016, l]} b={0.006} p={[0, 0.008, 0]} />
      <Slab m={m} d={[w, 0.016, l]} b={0.006} p={[0, h - 0.008, 0]} />
      <Slab m={m} d={[0.018, h, l]} b={0.008} p={[-w / 2 + 0.009, h / 2, 0]} />
      <Slab m={page} d={[w - 0.045, h - 0.032, l - 0.04]} b={0.004} p={[0.004, h / 2, 0]} />
    </group>
  );
}

export function Education() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const cap = useRef<THREE.Group>(null);
  const tassel = useRef<THREE.Group>(null);

  useLive(root, (t) => {
    // The cap lifts a little off the books as you read, and settles again.
    const lift = smoothstep(smooth.progress, 0.2, 0.8) * 0.16;
    cap.current!.position.y = 0.435 + lift;
    cap.current!.rotation.y = 0.5 + lift * 2.4;
    tassel.current!.rotation.x = Math.sin(t * 1.4) * 0.07 * MOTION;
  });

  return (
    <group ref={root}>
      <Baked>
        <Ground
          list={[
            [0.12, -0.6, 2.4, 1.25],
            [0.12, -0.6, 2.2, 1.05],
            [-0.72, 0.72, 0.8, 0.6, 0.3],
            [0.72, 0.92, 0.72, 0.13, -0.35],
          ]}
        />
        <group position={[0.12, 0, -0.62]}>
          {[0, 1, 2].map((i) => (
            <Slab key={i} m={m.stone} d={[2.3 - i * 0.14, 0.07, 1.1 - i * 0.16]} b={0.01} p={[0, 0.035 + i * 0.07, 0.04 - i * 0.02]} />
          ))}
          {/* hall behind the columns */}
          <Slab m={m.stone} d={[1.84, 1.2, 0.42]} b={0.008} p={[0, 0.8, -0.24]} />
          <Slab m={m.walnut} d={[0.36, 0.78, 0.03]} b={0.006} p={[0, 0.6, -0.025]} />
          <Rods
            m={m.gold}
            list={[
              [[-0.03, 0.52, 0.01], [-0.03, 0.66, 0.01], 0.014],
              [[0.03, 0.52, 0.01], [0.03, 0.66, 0.01], 0.014],
            ]}
          />
          {[-0.62, 0.62].map((x) => (
            <group key={x} position={[x, 0.78, -0.028]}>
              <Slab m={m.body} d={[0.27, 0.62, 0.02]} b={0.004} />
              <Slab m={m.black} d={[0.22, 0.57, 0.024]} b={0.004} />
              <Rods
                m={m.body}
                list={[
                  [[0, -0.28, 0.014], [0, 0.28, 0.014], 0.014],
                  [[-0.11, 0.06, 0.014], [0.11, 0.06, 0.014], 0.014],
                ]}
              />
            </group>
          ))}
          {[-0.84, -0.32, 0.32, 0.84].map((x) => (
            <Turned key={x} m={m.stone} pts={COLUMN} p={[x, 0.21, 0.26]} />
          ))}
          <Slab m={m.stone} d={[2.04, 0.13, 0.78]} b={0.008} p={[0, 1.415, -0.02]} />
          <Slab m={m.stone} d={[2.14, 0.04, 0.86]} b={0.008} p={[0, 1.5, -0.02]} />
          <Obj g={pediment(2.1, 0.42, 0.8)} m={m.stone} p={[0, 1.52, -0.42]} />
          <Obj g={pediment(1.62, 0.29, 0.01)} m={m.body} p={[0, 1.565, 0.386]} />
        </group>

        <group position={[-0.72, 0, 0.72]}>
          <Book m={m.accB} page={m.paper} d={[0.74, 0.15, 0.52]} p={[0, 0, 0]} r={0.28} />
          <Book m={m.walnut} page={m.paper} d={[0.68, 0.12, 0.48]} p={[0.02, 0.15, 0]} r={0.44} />
          <Book m={m.accA} page={m.paper} d={[0.62, 0.15, 0.44]} p={[0, 0.27, 0]} r={0.2} />
        </group>
        {/* a rolled degree, tied with ribbon */}
        <group position={[0.72, 0.065, 0.92]} rotation={[0, 0.35, HALF_PI]}>
          <Turned
            m={m.paper}
            pts={[
              [0.03, -0.36],
              [0.062, -0.36],
              [0.064, 0],
              [0.062, 0.36],
              [0.03, 0.36],
              [0.03, -0.36],
            ]}
          />
          <Drum m={m.accA} rad={0.068} h={0.05} b={0.004} p={[0, -0.025, 0]} />
        </group>
      </Baked>
      <group position={[-0.72, 0, 0.72]}>
        <group ref={cap} position={[0, 0.435, 0]}>
          <Turned
            m={m.rubber}
            pts={[
              [0.2, 0],
              [0.215, 0.005],
              [0.2, 0.13],
              [0, 0.14],
            ]}
          />
          <Slab m={m.rubber} d={[0.62, 0.018, 0.62]} b={0.006} p={[0, 0.145, 0]} />
          <Drum m={m.gold} rad={0.022} h={0.016} b={0.006} p={[0, 0.154, 0]} />
          <Obj
            g={tube(
              [
                [0, 0.165, 0],
                [0.12, 0.162, 0.08],
                [0.25, 0.16, 0.17],
                [0.316, 0.15, 0.2],
              ],
              0.006,
            )}
            m={m.gold}
          />
          <group ref={tassel} position={[0.318, 0.15, 0.2]}>
            <Rods m={m.gold} list={TASSEL} />
          </group>
        </group>
      </group>
    </group>
  );
}
const TASSEL: Rod[] = [
  [[0, 0, 0], [0, -0.1, 0], 0.012],
  ...Array.from({ length: 12 }, (_, i): Rod => {
    const a = (i / 12) * TAU;
    return [[Math.cos(a) * 0.006, -0.1, Math.sin(a) * 0.006], [Math.cos(a) * 0.016, -0.22, Math.sin(a) * 0.016], 0.006];
  }),
];

// ---- Certifications: framed certificates on a sideboard --------------------
function certificate(title: string[], issuer: string) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = "#fbf9f3";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#b9a271";
    g.lineWidth = w * 0.006;
    g.strokeRect(w * 0.05, w * 0.05, w * 0.9, h - w * 0.1);
    g.textAlign = "center";
    g.fillStyle = "#6d6656";
    g.font = `500 ${w * 0.042}px ${SANS}`;
    g.fillText(issuer, w / 2, h * 0.26);
    g.fillStyle = "#1d232c";
    g.font = `650 ${w * 0.068}px ${SANS}`;
    title.forEach((line, i) => g.fillText(line, w / 2, h * 0.42 + i * w * 0.085));
    g.fillStyle = "#6d6656";
    g.font = `400 ${w * 0.038}px ${SANS}`;
    g.fillText("Chiranjeev Kumar", w / 2, h * 0.72);
    g.fillStyle = "#b9a271";
    g.beginPath();
    g.arc(w / 2, h * 0.84, w * 0.035, 0, TAU);
    g.fill();
  };
}

function Frame({ d, art, m, frame, p, r }: { d: [number, number]; art: THREE.Material; m: THREE.Material; frame: THREE.Material; p: V3; r: V3 }) {
  const [w, h] = d;
  const t = 0.05;
  return (
    <group position={p} rotation={r}>
      <group position={[0, h / 2, 0]}>
        <Slab m={frame} d={[w, t, 0.05]} b={0.008} p={[0, h / 2 - t / 2, 0]} />
        <Slab m={frame} d={[w, t, 0.05]} b={0.008} p={[0, -h / 2 + t / 2, 0]} />
        <Slab m={frame} d={[t, h, 0.05]} b={0.008} p={[-w / 2 + t / 2, 0, 0]} />
        <Slab m={frame} d={[t, h, 0.05]} b={0.008} p={[w / 2 - t / 2, 0, 0]} />
        <mesh geometry={cached(`art${d}`, () => new THREE.PlaneGeometry(w - t, h - t))} material={art} position={[0, 0, 0.004]} receiveShadow />
        <Slab m={frame} d={[w - 0.02, h - 0.02, 0.012]} b={0.004} p={[0, 0, -0.012]} />
        <mesh geometry={cached(`art${d}`, () => new THREE.PlaneGeometry(w - t, h - t))} material={m} position={[0, 0, 0.016]} />
      </group>
    </group>
  );
}
const LEGS: Rod[] = (
  [
    [-1.06, -0.2],
    [1.06, -0.2],
    [-1.06, 0.2],
    [1.06, 0.2],
  ] as const
).map(([x, z]) => [[x, 0.2, z], [x * 1.04, 0, z * 1.1], 0.045]);

export function Certs() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const medal = useRef<THREE.Group>(null);
  const a = usePrint(640, 460, certificate(["Claude Certified", "Developer Associate"], "Anthropic"), 0.8);
  const b = usePrint(420, 560, certificate(["NVIDIA Certified", "Professional", "Agentic AI"], "NVIDIA"), 0.8);
  const c = usePrint(420, 560, certificate(["Master's in", "ML and AI"], "LJMU"), 0.8);

  useLive(root, (t) => {
    medal.current!.rotation.y = Math.sin(t * 0.7) * 0.35 * MOTION;
  });

  return (
    <group ref={root}>
      <Baked>
        <Ground
          list={[
            [0, -0.1, 2.5, 0.7],
            [0, -0.1, 2.3, 0.4],
          ]}
        />
        {/* sideboard */}
        <group position={[0, 0, -0.1]}>
          <Slab m={m.oak} d={[2.5, 0.05, 0.62]} b={0.012} p={[0, 0.725, 0]} />
          <Slab m={m.oak} d={[2.44, 0.48, 0.56]} b={0.012} p={[0, 0.45, 0]} />
          {[-0.81, 0, 0.81].map((x) => (
            <group key={x}>
              <Slab m={m.oak} d={[0.79, 0.44, 0.02]} b={0.006} p={[x, 0.45, 0.287]} />
              <Slab m={m.steel} d={[0.2, 0.014, 0.02]} b={0.005} p={[x, 0.6, 0.305]} />
            </group>
          ))}
          <Rods m={m.steel} list={LEGS} />
          <Frame d={[1.12, 0.82]} art={a} m={m.clear} frame={m.walnut} p={[-0.12, 0.75, -0.14]} r={[-0.1, 0.03, 0]} />
          <Frame d={[0.5, 0.66]} art={b} m={m.clear} frame={m.steel} p={[-0.92, 0.75, 0.02]} r={[-0.12, 0.16, 0]} />
          <Frame d={[0.5, 0.66]} art={c} m={m.clear} frame={m.steel} p={[0.82, 0.75, -0.02]} r={[-0.12, -0.14, 0]} />
          {/* medal on a stand */}
          <group position={[0.42, 0.75, 0.2]}>
            <Drum m={m.walnut} rad={0.1} h={0.03} />
            <Obj
              g={tube(
                [
                  [0, 0.02, -0.04],
                  [0, 0.26, -0.045],
                  [0, 0.33, 0],
                  [0, 0.31, 0.02],
                ],
                0.008,
              )}
              m={m.alu}
            />
          </group>
        </group>
        <Many g={cached("plinthDot", () => new THREE.CylinderGeometry(0.03, 0.03, 0.02, 24))} m={m.steel} list={FEET} />
      </Baked>
      <group position={[0, 0, -0.1]}>
        <group position={[0.42, 0.75, 0.2]}>
          <group ref={medal} position={[0, 0.17, 0.02]}>
            <Slab m={m.accA} d={[0.05, 0.13, 0.008]} b={0.002} p={[0, 0.085, 0]} />
            <group rotation={[HALF_PI, 0, 0]}>
              <Turned
                m={m.gold}
                p={[0, -0.01, 0]}
                pts={[
                  [0, 0],
                  [0.078, 0],
                  [0.084, 0.008],
                  [0.084, 0.016],
                  [0.072, 0.02],
                  [0.066, 0.014],
                  [0, 0.014],
                ]}
              />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
const FEET: Place[] = LEGS.map(([, foot]) => ({ p: [foot[0], 0.01, foot[2] - 0.1] }));
