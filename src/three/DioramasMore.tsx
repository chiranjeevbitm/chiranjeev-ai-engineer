// Skills, awards, writing, projects, open source and contact. Floor is y = 0;
// everything fits inside a radius of about 1.7.
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MOTION, REDUCED, clamp, seeded, smooth, smoothstep, useColors, useLive, useMats, type V3 } from "./kit";
import { Drum, Many, Obj, Rods, Slab, Turned, type Place, type Rod } from "./real";
import { SANS, cached, roundRect, tube, usePrint } from "./surfaces";

const HALF_PI = Math.PI / 2;
const TAU = Math.PI * 2;
const dummy = new THREE.Object3D();

// ---- Skills: an AI accelerator, opened up ----------------------------------
const CAPS: Place[] = [];
const COILS: Place[] = [];
const PINS: Place[] = [];
{
  const r = seeded(17);
  for (let i = 0; i < 70; i++) {
    const x = (r() - 0.5) * 2.3;
    const z = (r() - 0.5) * 1.55;
    if (Math.abs(x) < 0.68 && Math.abs(z) < 0.68) continue;
    if (Math.abs(x) > 0.86 && Math.abs(z) < 0.62) continue;
    CAPS.push({ p: [x, 0.125, z], r: [0, r() > 0.5 ? HALF_PI : 0, 0], color: r() > 0.4 ? "#b08d62" : "#2a2c30" });
  }
  for (const x of [-1.04, 1.04]) for (let k = 0; k < 5; k++) COILS.push({ p: [x, 0.165, -0.48 + k * 0.24] });
  for (let i = 0; i < 34; i++) PINS.push({ p: [-0.83 + i * 0.05, 0.08, 0.905] });
}
const MEMORY: V3[] = [[-0.36, 0, -0.17], [-0.36, 0, 0.17], [0.36, 0, -0.17], [0.36, 0, 0.17]];

export function Skills() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const die = useRef<THREE.Group>(null);
  const pcb = usePrint(
    1024,
    704,
    (g, w, h) => {
      g.fillStyle = "#12382f";
      g.fillRect(0, 0, w, h);
      const r = seeded(5);
      g.lineJoin = "round";
      for (let i = 0; i < 150; i++) {
        // Traces run straight, turn at 45 degrees, and end in a via.
        let x = r() * w;
        let y = r() * h;
        g.strokeStyle = `rgba(${70 + r() * 30},${150 + r() * 40},120,0.5)`;
        g.lineWidth = 1.5 + r() * 2;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 3; k++) {
          const a = Math.round(r() * 8) * (Math.PI / 4);
          const l = 30 + r() * 110;
          x += Math.cos(a) * l;
          y += Math.sin(a) * l;
          g.lineTo(x, y);
        }
        g.stroke();
        g.fillStyle = "#c9a866";
        g.beginPath();
        g.arc(x, y, 4, 0, TAU);
        g.fill();
      }
      g.fillStyle = "rgba(240,245,242,0.85)";
      g.font = `600 20px ${SANS}`;
      g.fillText("CK-AI  REV 5", 40, 44);
    },
    0.45,
    0.1,
  );
  const top = usePrint(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = "#cfd2d5";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,255,255,0.35)";
      for (let y = 0; y < h; y += 3) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(w, y);
        g.stroke();
      }
      g.fillStyle = "#4b5057";
      g.textAlign = "center";
      g.font = `650 60px ${SANS}`;
      g.fillText("GenAI", w / 2, h / 2 - 6);
      g.font = `500 26px ${SANS}`;
      g.fillText("Agents  RAG  MCP", w / 2, h / 2 + 42);
    },
    0.34,
    0.85,
  );
  const silicon = usePrint(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = "#2b3350";
      g.fillRect(0, 0, w, h);
      const r = seeded(3);
      for (let x = 6; x < w - 8; x += 31)
        for (let y = 6; y < h - 8; y += 25) {
          g.fillStyle = `hsl(${205 + r() * 60},${30 + r() * 25}%,${30 + r() * 26}%)`;
          g.fillRect(x, y, 27, 21);
        }
    },
    0.18,
    0.7,
  );

  useLive(root, (t) => {
    // The heat spreader lifts off as you scroll, showing the silicon under it.
    const open = smoothstep(smooth.progress, 0.05, 0.6);
    lid.current!.position.y = 0.3 + open * 0.95 + Math.sin(t * 1.1) * 0.012 * MOTION * open;
    lid.current!.rotation.z = open * 0.12;
    die.current!.position.y = open * 0.24;
  });

  return (
    <group ref={root} scale={1.08}>
      {[[-1.12, -0.76], [1.12, -0.76], [-1.12, 0.72], [1.12, 0.72]].map(([x, z]) => (
        <Drum key={`${x}${z}`} m={m.gold} rad={0.035} h={0.07} p={[x, 0, z]} />
      ))}
      <Slab m={m.rubber} d={[2.5, 0.05, 1.76]} b={0.01} p={[0, 0.082, 0]} />
      <mesh geometry={cached("pcbTop", () => new THREE.PlaneGeometry(2.49, 1.75).rotateX(-HALF_PI))} material={pcb} position={[0, 0.1085, 0]} receiveShadow />
      <Many g={cached("smd", () => new THREE.BoxGeometry(0.05, 0.035, 0.028))} m={m.tint} list={CAPS} />
      <Many g={cached("coil", () => new THREE.BoxGeometry(0.17, 0.115, 0.17))} m={m.steel} list={COILS} />
      <Many g={cached("finger", () => new THREE.BoxGeometry(0.034, 0.012, 0.09))} m={m.gold} list={PINS} />

      {/* package substrate, interposer, die and memory stacks */}
      <Slab m={m.accB} d={[1.22, 0.05, 1.22]} b={0.012} p={[0, 0.137, 0]} />
      <group ref={die}>
        <Slab m={m.steel} d={[0.98, 0.026, 0.76]} b={0.005} p={[0, 0.18, 0]} />
        <mesh geometry={cached("die", () => new THREE.BoxGeometry(0.42, 0.04, 0.6))} material={silicon} position={[0, 0.215, 0]} castShadow receiveShadow />
        {MEMORY.map((p, i) => (
          <Slab key={i} m={m.black} d={[0.22, 0.05, 0.29]} b={0.006} p={[p[0], 0.219, p[2]]} />
        ))}
      </group>
      <group ref={lid} position={[0, 0.3, 0]}>
        <Slab m={m.alu} d={[1.12, 0.06, 1.12]} b={0.02} />
        <Slab m={m.alu} d={[0.9, 0.03, 0.9]} b={0.012} p={[0, 0.04, 0]} />
        <mesh geometry={cached("lidTop", () => new THREE.PlaneGeometry(0.86, 0.86).rotateX(-HALF_PI))} material={top} position={[0, 0.0565, 0]} receiveShadow />
      </group>
    </group>
  );
}

// ---- Awards: a cup and two glass awards on plinths -------------------------
const CUP: [number, number][] = [
  [0, 0], [0.17, 0], [0.175, 0.015], [0.165, 0.035], [0.09, 0.06], [0.045, 0.11], [0.034, 0.19], [0.05, 0.235], [0.05, 0.255], [0.036, 0.28],
  [0.07, 0.32], [0.16, 0.39], [0.225, 0.5], [0.25, 0.64], [0.258, 0.78], [0.272, 0.8], [0.268, 0.812], [0.246, 0.8], [0.236, 0.64], [0.205, 0.5], [0.12, 0.38], [0, 0.35],
];
const EAR: V3[] = [[0.245, 0.72, 0], [0.34, 0.75, 0], [0.4, 0.67, 0], [0.37, 0.54, 0], [0.28, 0.47, 0], [0.19, 0.45, 0]];

function Plinth({ w, h, p }: { w: number; h: number; p: V3 }) {
  const m = useMats();
  return (
    <group position={p}>
      <Slab m={m.stone} d={[w + 0.08, 0.06, w + 0.08]} b={0.01} p={[0, 0.03, 0]} />
      <Slab m={m.stone} d={[w, h - 0.09, w]} b={0.012} p={[0, h / 2, 0]} />
      <Slab m={m.stone} d={[w + 0.06, 0.05, w + 0.06]} b={0.01} p={[0, h - 0.025, 0]} />
    </group>
  );
}

function GlassAward({ p }: { p: V3 }) {
  const m = useMats();
  const g = cached("glassAward", () => new THREE.CylinderGeometry(0.075, 0.13, 0.46, 6).toNonIndexed().scale(1, 1, 0.55));
  useLayoutEffect(() => g.computeVertexNormals(), [g]);
  return (
    <group position={p}>
      <Slab m={m.black} d={[0.3, 0.06, 0.2]} b={0.012} p={[0, 0.03, 0]} />
      <mesh geometry={g} material={m.crystal} position={[0, 0.29, 0]} castShadow />
      <Slab m={m.accA} d={[0.09, 0.09, 0.01]} b={0.004} p={[0, 0.33, 0]} r={[0, 0, Math.PI / 4]} />
    </group>
  );
}

export function Awards() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const cup = useRef<THREE.Group>(null);
  const plate = usePrint(
    256,
    80,
    (g, w, h) => {
      g.fillStyle = "#d8b974";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#4a3a1c";
      g.textAlign = "center";
      g.font = `650 28px ${SANS}`;
      g.fillText("Chiranjeev Kumar", w / 2, 50);
    },
    0.35,
    0.6,
  );

  useLive(root, (t) => {
    cup.current!.rotation.y = Math.sin(t * 0.35) * 0.5 * MOTION + (smooth.progress - 0.5) * 0.8;
  });

  return (
    <group ref={root}>
      <Plinth w={0.72} h={0.92} p={[0, 0, -0.2]} />
      <Plinth w={0.56} h={0.6} p={[-0.94, 0, 0.12]} />
      <Plinth w={0.56} h={0.44} p={[0.94, 0, 0.2]} />
      <group position={[0, 0.92, -0.2]}>
        <Turned m={m.walnut} pts={[[0, 0], [0.25, 0], [0.255, 0.02], [0.235, 0.04], [0.225, 0.14], [0.2, 0.17], [0, 0.17]]} />
        <mesh geometry={cached("cupPlate", () => new THREE.CylinderGeometry(0.234, 0.24, 0.07, 32, 1, true, -0.42, 0.84))} material={plate} position={[0, 0.09, 0]} />
        <group ref={cup} position={[0, 0.17, 0]}>
          <Turned m={m.gold} pts={CUP} seg={96} />
          <Obj g={tube(EAR, 0.017)} m={m.gold} />
          <Obj g={tube(EAR, 0.017)} m={m.gold} r={[0, Math.PI, 0]} />
        </group>
      </group>
      <GlassAward p={[-0.94, 0.6, 0.12]} />
      <GlassAward p={[0.94, 0.44, 0.2]} />
    </group>
  );
}

// ---- Writing & reach: a desk globe and printed articles --------------------
const MERIDIAN: V3[] = Array.from({ length: 15 }, (_, i) => {
  const a = -HALF_PI + (i / 14) * Math.PI;
  return [Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0];
});

function article(title: string[], tone: string) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = "#fbfaf6";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#1e242d";
    g.font = `700 34px ${SANS}`;
    title.forEach((l, i) => g.fillText(l, 34, 64 + i * 40));
    g.fillStyle = tone;
    g.fillRect(34, 80 + title.length * 40, w - 68, 130);
    g.fillStyle = "#b4b6ba";
    for (let y = 240 + title.length * 40; y < h - 40; y += 20) g.fillRect(34, y, w - 68 - ((y * 7) % 60), 7);
  };
}

export function Presence() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  const one = usePrint(360, 500, article(["Agents that", "finish the job"], "#c9d8e6"), 0.9);
  const two = usePrint(360, 500, article(["RAG, with", "receipts"], "#e6d6c4"), 0.9);
  const earth = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.42 }), []);
  useEffect(() => {
    let gone = false;
    const map = new THREE.TextureLoader().load("/models/globe.webp", (tex) => {
      if (gone) return;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      earth.map = tex;
      earth.needsUpdate = true;
    });
    return () => {
      gone = true;
      map.dispose();
      earth.dispose();
    };
  }, [earth]);

  useLive(root, (t) => {
    // Opens on India, then turns slowly.
    ball.current!.rotation.y = -5.05 + t * 0.09 * MOTION + (smooth.progress - 0.5) * 1.2;
  });

  return (
    <group ref={root}>
      <group position={[0.1, 0, -0.25]}>
        <Turned m={m.walnut} pts={[[0, 0], [0.44, 0], [0.45, 0.02], [0.43, 0.05], [0.2, 0.09], [0.075, 0.15], [0.05, 0.24], [0.06, 0.3], [0.045, 0.36], [0, 0.37]]} />
        <group position={[0, 1.16, 0]} rotation={[0, 0, -0.41]}>
          <mesh ref={ball} geometry={cached("earth", () => new THREE.SphereGeometry(0.72, 72, 48))} material={earth} castShadow receiveShadow />
          <Obj g={tube(MERIDIAN, 0.017)} m={m.gold} />
          {[-1, 1].map((s) => (
            <Drum key={s} m={m.gold} rad={0.035} h={0.08} p={[0, s * 0.76 - 0.04, 0]} />
          ))}
        </group>
      </group>

      {/* printed articles and a pen */}
      <group position={[-0.78, 0, 0.92]} rotation={[0, 0.35, 0]}>
        <Slab m={m.paper} d={[0.52, 0.012, 0.72]} b={0.002} p={[0, 0.006, 0]} />
        <mesh geometry={PAGE()} material={one} position={[0, 0.0128, 0]} receiveShadow />
      </group>
      <group position={[-0.28, 0.012, 1.08]} rotation={[0, -0.12, 0]}>
        <Slab m={m.paper} d={[0.52, 0.012, 0.72]} b={0.002} p={[0, 0.006, 0]} />
        <mesh geometry={PAGE()} material={two} position={[0, 0.0128, 0]} receiveShadow />
        <group position={[0.17, 0.035, 0.12]} rotation={[HALF_PI, 0, 0.5]}>
          <Turned m={m.black} pts={[[0, -0.2], [0.004, -0.19], [0.012, -0.12], [0.018, -0.1], [0.02, 0.02], [0.019, 0.18], [0, 0.19]]} />
          <Drum m={m.gold} rad={0.0215} h={0.014} b={0.003} p={[0, 0.02, 0]} />
        </group>
      </group>
    </group>
  );
}
const PAGE = () => cached("page", () => new THREE.PlaneGeometry(0.515, 0.715).rotateX(-HALF_PI));

// ---- Projects: the shipped work, running on real screens -------------------
const shot = (name: string) => `/images/opt/${name}.jpg`;
const SLIDES = ["ap-invoice-hold-resolution", "shalvi-deepak-wedding-invite", "guardian-observability-sdks", "ai-drawing-diff-pipeline"].map(shot);
const SLIDE_SECONDS = 6;
const FADE_SECONDS = 0.9;

/** The pictures on the monitor, laptop and tablet. */
class Screens {
  readonly back = new THREE.MeshBasicMaterial({ color: "#11161d", toneMapped: false });
  readonly front = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false });
  readonly laptop = new THREE.MeshBasicMaterial({ color: "#11161d", toneMapped: false });
  readonly tablet = new THREE.MeshBasicMaterial({ color: "#11161d", toneMapped: false });
  private slides: (THREE.Texture | undefined)[] = [];
  private asked = false;
  private gone = false;
  private shown = -1;
  private fade = 0;

  private show(m: THREE.MeshBasicMaterial, map: THREE.Texture | null) {
    m.map = map;
    m.color.set("#ffffff");
    m.needsUpdate = true;
  }

  private load(src: string, then: (t: THREE.Texture) => void) {
    new THREE.TextureLoader().load(src, (tex) => {
      if (this.gone) return tex.dispose();
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      then(tex);
    });
  }

  update(t: number, dt: number) {
    if (!this.asked) {
      // Fetched the first time this scene is on stage.
      this.asked = true;
      SLIDES.forEach((src, i) => this.load(src, (tex) => (this.slides[i] = tex)));
      this.load(shot("medallion-agentic-pipeline"), (tex) => this.show(this.laptop, tex));
      this.load(shot("medical-dashboard"), (tex) => this.show(this.tablet, tex));
    }
    const want = REDUCED ? 0 : Math.floor(t / SLIDE_SECONDS) % SLIDES.length;
    const next = this.slides[want];
    if (next && want !== this.shown && this.fade === 0) {
      this.shown = want;
      this.show(this.front, next);
      this.fade = 0.001;
    }
    if (this.fade === 0) return;
    this.fade = Math.min(1, this.fade + dt / FADE_SECONDS);
    this.front.opacity = this.fade;
    if (this.fade === 1) {
      this.show(this.back, this.front.map);
      this.front.opacity = 0;
      this.fade = 0;
    }
  }

  dispose() {
    this.gone = true;
    [this.back, this.front, this.laptop, this.tablet].forEach((m) => {
      m.map?.dispose();
      m.dispose();
    });
    this.slides.forEach((s) => s?.dispose());
  }
}
const PANEL = (w: number, h: number) => cached(`panel${w}|${h}`, () => new THREE.PlaneGeometry(w, h));

export function Projects() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const s = useMemo(() => new Screens(), []);
  const phone = usePrint(
    240,
    500,
    (g, w, h) => {
      g.fillStyle = "#f4f7f8";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#1f6f5c";
      g.fillRect(0, 0, w, 96);
      g.fillStyle = "#fff";
      g.font = `650 28px ${SANS}`;
      g.fillText("Arogya Rx", 22, 68);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = "#fff";
        roundRect(g, 16, 116 + i * 70, w - 32, 58, 10);
        g.fill();
        g.fillStyle = "#33424a";
        g.fillRect(32, 134 + i * 70, 90 + ((i * 37) % 50), 9);
        g.fillStyle = "#a9b6bb";
        g.fillRect(32, 152 + i * 70, 130, 7);
      }
    },
    0.2,
  );
  useEffect(() => () => s.dispose(), [s]);

  useLive(root, (t, dt) => s.update(t, dt));

  return (
    <group ref={root}>
      {/* desk-top slab */}
      <Slab m={m.oak} d={[2.9, 0.09, 1.5]} b={0.025} p={[0, 0.2, 0]} />
      {[-1.25, 1.25].map((x) => (
        <Slab key={x} m={m.steel} d={[0.06, 0.155, 1.2]} b={0.012} p={[x, 0.0775, 0]} />
      ))}
      <group position={[0, 0.245, 0]}>
        {/* monitor */}
        <group position={[0.1, 0, -0.42]}>
          <Slab m={m.alu} d={[0.56, 0.018, 0.34]} b={0.008} p={[0, 0.009, 0]} />
          <Slab m={m.alu} d={[0.16, 0.62, 0.025]} b={0.01} p={[0, 0.32, -0.08]} r={[0.06, 0, 0]} />
          <group position={[0, 0.98, -0.02]} rotation={[-0.04, 0, 0]}>
            <Slab m={m.alu} d={[2.0, 1.15, 0.045]} b={0.02} />
            <Slab m={m.black} d={[1.98, 1.13, 0.012]} b={0.005} p={[0, 0, 0.021]} />
            <mesh geometry={PANEL(1.93, 1.076)} material={s.back} position={[0, 0, 0.0278]} />
            <mesh geometry={PANEL(1.93, 1.076)} material={s.front} position={[0, 0, 0.0286]} renderOrder={1} />
          </group>
        </group>
        {/* laptop */}
        <group position={[-0.74, 0, 0.3]} rotation={[0, 0.34, 0]}>
          <Slab m={m.alu} d={[0.84, 0.022, 0.56]} b={0.01} p={[0, 0.011, 0]} />
          <Slab m={m.black} d={[0.72, 0.004, 0.24]} b={0.001} p={[0, 0.0225, -0.08]} />
          <Slab m={m.steel} d={[0.28, 0.002, 0.17]} b={0.0008} p={[0, 0.0227, 0.17]} />
          <group position={[0, 0.02, -0.275]} rotation={[-0.3, 0, 0]}>
            <Slab m={m.alu} d={[0.84, 0.54, 0.014]} b={0.006} p={[0, 0.27, 0]} />
            <Slab m={m.black} d={[0.82, 0.52, 0.004]} b={0.0015} p={[0, 0.27, 0.0065]} />
            <mesh geometry={PANEL(0.79, 0.44)} material={s.laptop} position={[0, 0.275, 0.0092]} />
          </group>
        </group>
        {/* tablet on a stand */}
        <group position={[0.92, 0, 0.3]} rotation={[0, -0.36, 0]}>
          <Slab m={m.alu} d={[0.3, 0.014, 0.24]} b={0.006} p={[0, 0.007, -0.06]} />
          <Slab m={m.alu} d={[0.07, 0.3, 0.014]} b={0.006} p={[0, 0.14, -0.13]} r={[-0.25, 0, 0]} />
          <group position={[0, 0.245, -0.05]} rotation={[-0.25, 0, 0]}>
            <Slab m={m.black} d={[0.68, 0.42, 0.02]} b={0.009} />
            <mesh geometry={PANEL(0.63, 0.326)} material={s.tablet} position={[0, 0, 0.0112]} />
          </group>
        </group>
        {/* phone, lying on the desk */}
        <group position={[0.24, 0.008, 0.42]} rotation={[0, 0.3, 0]}>
          <Slab m={m.black} d={[0.19, 0.016, 0.39]} b={0.0075} />
          <mesh geometry={cached("phoneFace", () => new THREE.PlaneGeometry(0.174, 0.366).rotateX(-HALF_PI))} material={phone} position={[0, 0.0086, 0]} />
        </group>
      </group>
    </group>
  );
}

// ---- Open source: a contribution skyline, printed and mounted --------------
const WEEKS = 26;
const DAYS = 7;
const CELLS = WEEKS * DAYS;
const ACTIVITY = (() => {
  const r = seeded(131);
  return Array.from({ length: CELLS }, (_, i) => {
    const wave = 0.5 + 0.5 * Math.sin(Math.floor(i / DAYS) * 0.42 + 0.4);
    const quiet = i % DAYS === 0 || i % DAYS === 6 ? 0.55 : 1;
    return clamp((r() * 0.8 + wave * 0.5 - 0.25) * quiet, 0, 1);
  });
})();

export function Github() {
  const m = useMats();
  const c = useColors();
  const root = useRef<THREE.Group>(null);
  const cells = useRef<THREE.InstancedMesh>(null);
  const reached = useRef(-1);
  const plate = usePrint(
    1024,
    96,
    (g, w, h) => {
      g.fillStyle = "#d3d6d9";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#3a4047";
      g.textAlign = "center";
      g.font = `600 46px ${SANS}`;
      g.fillText("github.com/chiranjeevbitm", w / 2, 64);
    },
    0.35,
    0.7,
  );

  useLayoutEffect(() => {
    const im = cells.current!;
    const low = new THREE.Color(c.dark);
    const high = new THREE.Color(c.sky);
    const mix = new THREE.Color();
    ACTIVITY.forEach((a, i) => im.setColorAt(i, mix.copy(low).lerp(high, a < 0.1 ? 0.1 : 0.3 + a * 0.7)));
    im.instanceColor!.needsUpdate = true;
  }, [c]);

  useLive(root, () => {
    // The weeks rise from left to right as you scroll, then stand still.
    const reveal = REDUCED ? 3 : smooth.progress * 1.5 + 0.4;
    if (Math.abs(reveal - reached.current) < 0.001) return;
    reached.current = reveal;
    const im = cells.current!;
    for (let i = 0; i < CELLS; i++) {
      const week = Math.floor(i / DAYS);
      const k = smoothstep(reveal * (WEEKS + 5) - week, 0, 5);
      const h = 0.03 + ACTIVITY[i] * 0.95 * k;
      dummy.position.set(-1.225 + week * 0.098, 0.3 + h / 2, -0.3 + (i % DAYS) * 0.098);
      dummy.scale.set(0.09, h, 0.09);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={root}>
      <Slab m={m.walnut} d={[3.0, 0.2, 1.15]} b={0.03} p={[0, 0.1, 0]} />
      <Slab m={m.steel} d={[2.76, 0.1, 0.88]} b={0.02} p={[0, 0.25, 0]} />
      <instancedMesh ref={cells} args={[cached("cell", () => new THREE.BoxGeometry(1, 1, 1)), m.tint, CELLS]} castShadow receiveShadow frustumCulled={false} />
      <mesh geometry={PANEL(1.3, 0.12)} material={plate} position={[0, 0.1, 0.5765]} />
    </group>
  );
}

// ---- Contact: letters going out, around the robot that waves goodbye -------
const FOLD = () =>
  cached("dart", () => {
    // A folded paper dart: two wings and a keel, nose toward +z.
    const v = [
      [0, 0, 0.34], [-0.2, 0.02, -0.26], [-0.02, 0, -0.26],
      [0, 0, 0.34], [0.02, 0, -0.26], [0.2, 0.02, -0.26],
      [0, 0, 0.34], [-0.02, 0, -0.26], [0, -0.09, -0.24],
      [0, 0, 0.34], [0, -0.09, -0.24], [0.02, 0, -0.26],
    ].flat();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    return g;
  });
const FLAP: Rod[] = [
  [[-0.31, 0.21, 0.012], [0, -0.02, 0.012], 0.004],
  [[0.31, 0.21, 0.012], [0, -0.02, 0.012], 0.004],
];

export function ContactExtras() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const plane = useRef<THREE.Group>(null);

  useLive(root, (t) => {
    // The dart glides round the robot, banking into the turn.
    const a = t * 0.5 * MOTION;
    const p = plane.current!;
    p.position.set(Math.cos(a) * 1.5, 1.5 + Math.sin(a * 2) * 0.22, Math.sin(a) * 1.5);
    p.rotation.set(-Math.cos(a * 2) * 0.2, -a, 0.35, "YXZ");
  });

  return (
    <group ref={root}>
      <group ref={plane}>
        <Obj g={FOLD()} m={m.paper} />
      </group>
      <group position={[-1.05, 0.02, 0.85]} rotation={[-HALF_PI + 0.06, 0, 0.5]}>
        <Slab m={m.paper} d={[0.62, 0.42, 0.02]} b={0.006} />
        <Rods m={m.stone} list={FLAP} />
        <group position={[0, -0.02, 0.01]} rotation={[HALF_PI, 0, 0]}>
          <Drum m={m.accA} rad={0.04} h={0.012} b={0.004} />
        </group>
      </group>
    </group>
  );
}
