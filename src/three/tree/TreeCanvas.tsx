// Draws the career tree and keeps the names beside its flowers.
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { branches, KINDS, LAST_YEAR } from "../../data/tree";
import { REDUCED } from "../kit";
import { FirstPaint, Pace } from "../pace";
import { Eye, FOV, type Insets } from "./eye";
import type { Spot } from "./grow";
import { TreeWorld } from "./world";

const STEPS = [0.75, 1, 1.35, 1.75, 2];

/** What is picked: a branch, and maybe one of its flowers. */
export interface Focus {
  branch: number;
  node: number;
}

interface Props {
  dark: boolean;
  focus: Focus | null;
  insets: Insets;
  /** Counts up each time the tree should grow again. */
  round: number;
  stage: RefObject<HTMLDivElement | null>;
  /** Holds one name for every flower, in the order of `spotKeys`. */
  names: RefObject<HTMLDivElement | null>;
  year: RefObject<HTMLParagraphElement | null>;
  onPick: (f: Focus | null) => void;
  onReady: () => void;
}

/** The year the tree has reached: branches start in their own year, and it counts on in between. */
function yearAt(growth: number, spots: Spot[]): string {
  let at = -1;
  let year = 0;
  const steps = branches.flatMap((b, i) => (b.from ? [{ at: spots.find((s) => s.branch === i && s.node < 0)!.grow - 0.2, year: b.from }] : []));
  for (const next of [...steps, { at: 0.8, year: LAST_YEAR }]) {
    if (growth < next.at) return year ? String(Math.floor(year + ((next.year - year) * (growth - at)) / (next.at - at))) : "";
    at = next.at;
    year = next.year;
  }
  return String(LAST_YEAR);
}

/** Follows the flowers with their names and finds the one under the pointer. */
class Names {
  private els: HTMLElement[];
  private sizes: { w: number; h: number }[] = [];
  private shown: boolean[] = [];
  private screen: { x: number; y: number; z: number; r: number }[];
  private v = new THREE.Vector3();
  private wait = 0;
  private width = 0;
  private said = "";
  hot = -1;

  private spots: Spot[];
  private lines: THREE.Vector3[][];
  private stage: HTMLElement;
  private year: HTMLElement;

  constructor(box: HTMLElement, stage: HTMLElement, year: HTMLElement, spots: Spot[], lines: THREE.Vector3[][]) {
    this.stage = stage;
    this.year = year;
    this.spots = spots;
    this.lines = lines;
    this.els = [...box.children] as HTMLElement[];
    this.screen = spots.map(() => ({ x: 0, y: 0, z: 0, r: 0 }));
  }

  setCursor(cursor: string) {
    if (this.stage.style.cursor !== cursor) this.stage.style.cursor = cursor;
  }

  /** The year beside the tree; nothing hides it. */
  setYear(text: string) {
    if (text === this.said) return;
    this.said = text;
    if (text) this.year.textContent = text;
    this.year.toggleAttribute("data-on", !!text);
  }

  /** The flower at a point on the screen, or the branch whose wood is there. */
  at(x: number, y: number, camera: THREE.Camera, w: number, h: number, focus: Focus | null, reach: number): number {
    let best = -1;
    let score = Infinity;
    this.screen.forEach((s, i) => {
      const far = Math.hypot(s.x - x, s.y - y);
      if (far > Math.max(reach, s.r * 1.15)) return;
      const mine = focus && this.spots[i].branch === focus.branch ? 0.4 : 1;
      const value = (far + s.z * 5) * mine; // nearer ones win over those behind them
      if (value < score) {
        score = value;
        best = i;
      }
    });
    if (best >= 0) return best;
    let near = 12;
    this.lines.forEach((line, b) => {
      for (const p of line) {
        this.v.copy(p).project(camera);
        const far = Math.hypot(((this.v.x + 1) / 2) * w - x, ((1 - this.v.y) / 2) * h - y);
        if (far < near) {
          near = far;
          best = this.spots.findIndex((s) => s.branch === b && s.node < 0);
        }
      }
    });
    return best;
  }

  update(camera: THREE.PerspectiveCamera, w: number, h: number, dt: number, focus: Focus | null, growth: number, insets: Insets) {
    const middle = camera.position.length();
    this.spots.forEach((s, i) => {
      this.v.copy(s.at).applyMatrix4(camera.matrixWorldInverse);
      const z = -this.v.z;
      this.v.applyMatrix4(camera.projectionMatrix);
      const out = this.screen[i];
      out.x = ((this.v.x + 1) / 2) * w;
      out.y = ((1 - this.v.y) / 2) * h;
      out.z = z;
      out.r = (s.size * h) / (2 * z * Math.tan((FOV * Math.PI) / 360));
    });

    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait = 0.12;
      if (this.width !== w) {
        this.width = w;
        this.sizes = this.els.map((e) => ({ w: e.offsetWidth, h: e.offsetHeight }));
      }
      const wanted = this.spots
        .map((s, i) => {
          if (growth < s.grow + 0.06) return { i, rank: -1 };
          if (i === this.hot) return { i, rank: 1e4 };
          if (focus) return { i, rank: s.branch !== focus.branch ? -1 : s.node === focus.node ? 9e3 : (s.node < 0 ? 0 : 500) - this.screen[i].z + (this.shown[i] ? 1 : 0) };
          const front = middle + (this.shown[i] ? 0.9 : 0.4) - this.screen[i].z;
          return { i, rank: s.node < 0 && front > 0 ? 100 + front + (this.shown[i] ? 2 : 0) : -1 };
        })
        .filter((c) => c.rank >= 0)
        .sort((a, b) => b.rank - a.rank);
      const placed: { x: number; y: number; w: number; h: number }[] = [];
      const next = this.spots.map(() => false);
      for (const { i, rank } of wanted) {
        const s = this.screen[i];
        const box = { x: s.x - this.sizes[i].w / 2, y: s.y - s.r - this.sizes[i].h - 4, ...this.sizes[i] };
        const inside = box.x > insets.left - 6 && box.x + box.w < w - insets.right + 6 && box.y > insets.top - 34 && box.y + box.h < h - insets.bottom + 10;
        const free = placed.every((p) => box.x > p.x + p.w + 5 || box.x + box.w + 5 < p.x || box.y > p.y + p.h + 3 || box.y + box.h + 3 < p.y);
        if (rank < 9e3 && (!inside || !free)) continue;
        placed.push(box);
        next[i] = true;
      }
      next.forEach((on, i) => {
        if (on !== !!this.shown[i]) this.els[i].toggleAttribute("data-on", on);
        this.els[i].toggleAttribute("data-hot", i === this.hot || (!!focus && focus.node >= 0 && this.spots[i].branch === focus.branch && this.spots[i].node === focus.node));
      });
      this.shown = next;
    }
    this.els.forEach((e, i) => {
      if (!this.shown[i] && e.dataset.seen === undefined) return;
      const s = this.screen[i];
      e.style.transform = `translate3d(${s.x.toFixed(1)}px, ${(s.y - s.r - 4).toFixed(1)}px, 0) translate(-50%, -100%)`;
      if (this.shown[i]) e.dataset.seen = "";
    });
  }
}

function Garden({ focus, insets, round, stage, names, year, onPick, dark }: Props) {
  const get = useThree((s) => s.get);
  const [world] = useState(
    () => new TreeWorld({ flowers: branches.map((b) => b.flowers.length), colors: branches.map((b) => KINDS[b.kind].color), small: window.innerWidth < 768, still: REDUCED }),
  );
  const [eye] = useState(() => new Eye(REDUCED, world.spots.find((s) => s.branch === branches.length - 1)!.out));
  const tags = useRef<Names | null>(null);
  const now = useRef({ focus, insets });

  useEffect(() => () => world.dispose(), [world]);
  useEffect(() => world.setNight(dark), [world, dark]);
  useEffect(() => {
    if (round) world.regrow();
  }, [world, round]);
  useEffect(() => {
    tags.current = new Names(names.current!, stage.current!, year.current!, world.spots, world.lines);
  }, [world, names, stage, year]);

  useEffect(() => {
    now.current = { focus, insets };
    eye.setInsets(insets);
  }, [eye, focus, insets]);

  useEffect(() => {
    if (!focus) {
      eye.home();
      world.setFocus(-1, -1);
      return;
    }
    const i = world.spots.findIndex((s) => s.branch === focus.branch && s.node === focus.node);
    const spot = world.spots[i];
    world.setFocus(focus.branch, focus.node < 0 ? -1 : i);
    if (focus.node >= 0) return eye.visit(spot.at, spot.out, 1.5);
    // The whole branch: look at the middle of its flowers.
    const mine = world.spots.filter((s) => s.branch === focus.branch).map((s) => s.at);
    const box = new THREE.Box3().setFromPoints(mine);
    const span = Math.max(1.9, box.getSize(new THREE.Vector3()).length() * 1.15);
    eye.visit(box.getCenter(new THREE.Vector3()), new THREE.Vector3(spot.out.x, 0.35, spot.out.z).normalize(), span);
  }, [eye, world, focus]);

  useEffect(() => {
    const el = stage.current!;
    return eye.bind(el, (x, y) => {
      const { camera, size } = get();
      const i = tags.current?.at(x, y, camera, size.width, size.height, now.current.focus, 24) ?? -1;
      onPick(i < 0 ? null : { branch: world.spots[i].branch, node: world.spots[i].node });
    });
  }, [eye, world, stage, get, onPick]);

  useFrame((state, dt) => {
    const { width, height } = state.size;
    const camera = state.camera as THREE.PerspectiveCamera;
    world.update(state.clock.elapsedTime, Math.min(dt, 0.05));
    eye.update(camera, width, height, dt);
    const t = tags.current;
    if (!t) return;
    const { focus: f, insets: edge } = now.current;
    const hot = eye.mouse && !eye.dragging ? t.at(eye.mouse.x, eye.mouse.y, camera, width, height, f, 16) : -1;
    if (hot !== t.hot) {
      t.hot = hot;
      const mine = f && f.node >= 0 ? world.spots.findIndex((s) => s.branch === f.branch && s.node === f.node) : -1;
      world.setFocus(f ? f.branch : -1, hot >= 0 ? hot : mine);
    }
    t.setCursor(eye.dragging ? "grabbing" : hot >= 0 ? "pointer" : "grab");
    t.update(camera, width, height, dt, f, world.growth, edge);

    t.setYear(yearAt(world.growth, world.spots));
  });

  return <primitive object={world.group} />;
}

export default function TreeCanvas(props: Props) {
  const { dark, onReady } = props;
  const [live, setLive] = useState(false);
  const small = useMemo(() => window.innerWidth < 768, []);
  const [dpr, setDpr] = useState(small ? STEPS[3] : STEPS[4]);
  const onLive = useCallback(() => {
    setLive(true);
    onReady();
  }, [onReady]);

  return (
    <Canvas
      shadows="soft"
      frameloop={live ? "always" : "never"}
      dpr={[Math.min(1, dpr), dpr]}
      camera={{ fov: FOV, near: 0.3, far: 80, position: [0, 3, 18] }}
      gl={{ antialias: true, alpha: true, stencil: false, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      style={{ pointerEvents: "none" }}
    >
      <hemisphereLight args={dark ? ["#b9c8ff", "#4a5240", 1.5] : ["#eaf3ff", "#6f8454", 1.45]} />
      <directionalLight
        position={[-4.5, 9, 6]}
        intensity={dark ? 2 : 3.1}
        color={dark ? "#dfe6ff" : "#fff1d8"}
        castShadow
        shadow-mapSize={small ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-4.6}
        shadow-camera-right={4.6}
        shadow-camera-top={5.2}
        shadow-camera-bottom={-4.6}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-bias={-0.0008}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      {/* light from behind, which gives the crown a bright rim */}
      <directionalLight position={[5, 5, -7]} intensity={dark ? 1.1 : 0.9} color={dark ? "#ffb7d0" : "#ffe3ec"} />
      <Pace steps={STEPS} start={small ? 3 : 4} shadowEvery={small ? 4 : 2} onDpr={setDpr} />
      <Garden {...props} />
      {!live && <FirstPaint onDone={onLive} />}
    </Canvas>
  );
}
