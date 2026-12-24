// The things on the desk that answer a click: lamp, phone, plant, notebook and
// pen. The pen is moved by the figure (see developerRig.ts); the others move here.
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Baked } from "../bake";
import { REDUCED, clamp, damp, onStage } from "../kit";
import type { DeskLink } from "./link";
import type { DeskMats } from "./materials";
import { NOTEBOOK } from "./page";

const TABLE_Y = 0.74;

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Seconds since the part was last clicked; a large number before that. */
function useSinceClick(count: () => number) {
  const s = useRef({ seen: 0, t: 99 });
  return (dt: number) => {
    const n = count();
    if (n !== s.current.seen) s.current = { seen: n, t: 0 };
    else s.current.t += dt;
    return s.current.t;
  };
}

// ---- lamp -------------------------------------------------------------------
const BAR = { x: -0.13, y: 0.41 };
const UNLIT = new THREE.Color("#8f8c84");
const UNLIT_DARK = new THREE.Color("#4a4946");
const LIT = new THREE.Color("#fff3d6");

/** The light between the lamp and the desk, widening on its way down. */
function beamGeometry() {
  const top = [0.15, 0.008, 0.402] as const;
  const low = [0.235, 0.16, 0.004] as const;
  const at = (s: readonly [number, number, number], x: number, z: number) => [BAR.x + s[0] * x, s[2], s[1] * z];
  const p: number[] = [];
  const uv: number[] = [];
  const quad = (ax: number, az: number, bx: number, bz: number) => {
    const a = at(top, ax, az);
    const b = at(top, bx, bz);
    const c = at(low, bx, bz);
    const d = at(low, ax, az);
    p.push(...d, ...c, ...b, ...d, ...b, ...a);
    uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  };
  quad(-1, 1, 1, 1);
  quad(1, -1, -1, -1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

export function Lamp({ m, dark, link, staged }: { m: DeskMats; dark: boolean; link: DeskLink; staged: boolean }) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const shine = useRef<THREE.Group>(null);
  const s = useRef({ level: 0, since: 9, on: false, lean: 0, speed: 0, first: true });
  const a = useMemo(() => {
    const soft = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) =>
      new THREE.MeshBasicMaterial({ map: canvasTexture(w, h, draw), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    return {
      geo: {
        foot: new THREE.CylinderGeometry(0.075, 0.08, 0.014, 40),
        stem: new THREE.CylinderGeometry(0.007, 0.007, 0.4, 20),
        bar: new THREE.CapsuleGeometry(0.011, 0.31, 6, 16).rotateZ(Math.PI / 2).scale(1, 0.62, 1.4),
        glow: new THREE.BoxGeometry(0.3, 0.003, 0.02),
        beam: beamGeometry(),
        pool: new THREE.PlaneGeometry(0.5, 0.36).rotateX(-Math.PI / 2),
      },
      beam: soft(64, 64, (g) => {
        // Strongest at the lamp, gone at the desk and at both sides.
        const image = g.createImageData(64, 64);
        for (let y = 0; y < 64; y++) {
          for (let x = 0; x < 64; x++) {
            const u = Math.abs(x / 63 - 0.5) * 2;
            const down = y / 63;
            const alpha = (1 - down) ** 1.3 * (1 - u ** 2.6) * 0.62;
            image.data.set([255, 236, 190, Math.round(alpha * 255)], (y * 64 + x) * 4);
          }
        }
        g.putImageData(image, 0, 0);
      }),
      pool: soft(128, 96, (g) => {
        g.scale(1, 0.75);
        const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
        r.addColorStop(0, "rgba(255,226,160,0.95)");
        r.addColorStop(0.45, "rgba(255,222,150,0.5)");
        r.addColorStop(1, "rgba(255,218,140,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      }),
    };
  }, []);
  useEffect(
    () => () => {
      Object.values(a.geo).forEach((g) => g.dispose());
      for (const x of [a.beam, a.pool]) {
        x.map?.dispose();
        x.dispose();
      }
    },
    [a],
  );

  useFrame(({ clock }, rawDt) => {
    if (!onStage(root.current)) return;
    const dt = Math.min(rawDt, 0.05);
    const l = s.current;
    const on = link.lamp ?? dark;
    if (on !== l.on || l.first) {
      l.on = on;
      l.since = l.first ? 9 : 0;
      if (l.first) l.level = on ? 1 : 0;
      else l.speed += 1.5; // the switch gives the arm a nudge
      l.first = false;
    }
    l.since += dt;
    // Comes on with a flicker, goes out with a short afterglow.
    if (!on) l.level = damp(l.level, 0, 9, dt);
    else if (REDUCED || l.since > 0.26) l.level = damp(l.level, 1, 7, dt);
    else l.level = l.since < 0.07 ? 0.7 : l.since < 0.15 ? 0.1 : l.since < 0.2 ? 0.55 : 0.2;
    l.speed += (-l.lean * 190 - l.speed * 7) * dt;
    l.lean += l.speed * dt;
    head.current!.rotation.z = REDUCED ? 0 : clamp(l.lean, -0.12, 0.12);

    const v = l.level * (1 + Math.sin(clock.elapsedTime * 1.7) * 0.012);
    const { glow, beam, pool } = head.current!.userData as Record<string, THREE.MeshBasicMaterial>;
    glow.color.lerpColors(dark ? UNLIT_DARK : UNLIT, LIT, v);
    beam.opacity = v * (dark ? 0.42 : 0.6);
    pool.opacity = v * (dark ? 0.42 : 0.62);
    shine.current!.visible = v > 0.004;
    if (light.current) light.current.intensity = 0.9 * v;
  });

  return (
    <group ref={root}>
      <group ref={link.hold("lamp")} position={[-0.64, TABLE_Y, 0.74]} rotation={[0, Math.PI, 0]}>
        <Baked>
          <mesh geometry={a.geo.foot} material={m.steel} position={[0, 0.007, 0]} castShadow />
          <mesh geometry={a.geo.stem} material={m.steel} position={[0, 0.21, 0]} castShadow />
        </Baked>
        <group ref={head} position={[0, BAR.y, 0]} userData={{ glow: m.lamp, beam: a.beam, pool: a.pool }}>
          <mesh geometry={a.geo.bar} material={m.steel} position={[BAR.x, 0, 0]} castShadow />
          <mesh geometry={a.geo.glow} material={m.lamp} position={[BAR.x, -0.0068, 0]} />
        </group>
        <group ref={shine}>
          <mesh geometry={a.geo.beam} material={a.beam} renderOrder={3} />
          <mesh geometry={a.geo.pool} material={a.pool} position={[BAR.x, 0.0015, 0]} renderOrder={2} />
        </group>
      </group>
      {dark && !staged && <pointLight ref={light} position={[-0.51, 1.1, 0.72]} intensity={0} distance={2} color="#ffd9a0" />}
    </group>
  );
}

// ---- phone ------------------------------------------------------------------
export function Phone({ m, link, body }: { m: DeskMats; link: DeskLink; body: THREE.BufferGeometry }) {
  const root = useRef<THREE.Group>(null);
  const screen = useRef<THREE.Mesh>(null);
  const since = useSinceClick(() => link.clicks.phone);
  const glow = useRef(0);
  const a = useMemo(
    () => ({
      quad: new THREE.PlaneGeometry(0.066, 0.142).rotateX(-Math.PI / 2),
      screen: new THREE.MeshBasicMaterial({
        toneMapped: false,
        color: "#000000",
        map: canvasTexture(132, 284, (g) => {
          const sky = g.createLinearGradient(0, 0, 60, 284);
          sky.addColorStop(0, "#27406e");
          sky.addColorStop(1, "#7a5a8e");
          g.fillStyle = sky;
          g.fillRect(0, 0, 132, 284);
          g.fillStyle = "#ffffff";
          g.textAlign = "center";
          g.font = "600 34px system-ui, sans-serif";
          g.fillText("9:41", 66, 68);
          g.fillStyle = "rgba(255,255,255,0.92)";
          g.beginPath();
          g.roundRect(10, 104, 112, 54, 12);
          g.fill();
          g.fillStyle = "#34a853";
          g.beginPath();
          g.roundRect(18, 114, 20, 20, 5);
          g.fill();
          g.fillStyle = "#3a4048";
          g.fillRect(46, 116, 58, 6);
          g.fillStyle = "#9aa1a9";
          g.fillRect(46, 129, 66, 5);
          g.fillRect(46, 140, 44, 5);
        }),
      }),
    }),
    [],
  );
  useEffect(
    () => () => {
      a.quad.dispose();
      a.screen.map?.dispose();
      a.screen.dispose();
    },
    [a],
  );
  useFrame((_, dt) => {
    if (!onStage(root.current)) return;
    const t = since(dt);
    glow.current = damp(glow.current, t < 3.4 ? 1 : 0.02, t < 3.4 ? 16 : 4, dt);
    (screen.current!.material as THREE.MeshBasicMaterial).color.setScalar(glow.current);
    // Two short buzzes.
    const buzz = !REDUCED && (t < 0.32 || (t > 0.5 && t < 0.82)) ? 1 : 0;
    root.current!.children[0].rotation.y = Math.sin(t * 95) * 0.022 * buzz;
  });
  return (
    <group ref={root}>
      <group position={[0.47, TABLE_Y + 0.004, 0.55]}>
        <group ref={link.hold("phone")} rotation={[0, Math.PI - 0.2, 0]}>
          <mesh geometry={body} material={m.plastic} castShadow />
          <mesh ref={screen} geometry={a.quad} material={a.screen} position={[0, 0.0043, 0]} />
        </group>
      </group>
    </group>
  );
}

// ---- plant ------------------------------------------------------------------
const LEAVES = Array.from({ length: 11 }, (_, i) => ({
  lean: 0.12 + (i % 3) * 0.17,
  turn: i * 2.4,
  s: 0.75 + ((i * 37) % 10) / 22,
}));

/** The leaves; the pot is part of the desk. */
export function Leaves({ m, link, leaf }: { m: DeskMats; link: DeskLink; leaf: THREE.BufferGeometry }) {
  const root = useRef<THREE.Group>(null);
  const sway = useRef<THREE.Group>(null);
  const since = useSinceClick(() => link.clicks.plant);
  useFrame((_, dt) => {
    if (!onStage(root.current)) return;
    const t = since(dt);
    const k = REDUCED || t > 3 ? 0 : Math.exp(-t * 1.7) * Math.min(1, t * 8);
    sway.current!.rotation.set(Math.sin(t * 7.3) * 0.09 * k, Math.sin(t * 5.1) * 0.12 * k, Math.sin(t * 8.6) * 0.15 * k);
  });
  return (
    <group ref={root} position={[-0.66, TABLE_Y + 0.0666, 0.45]} scale={0.74}>
      <group ref={sway}>
        <Baked>
          {LEAVES.map((l, i) => (
            <mesh key={i} geometry={leaf} material={m.leaf} rotation={[l.lean, l.turn, 0, "YXZ"]} scale={l.s} castShadow />
          ))}
        </Baked>
      </group>
    </group>
  );
}

// ---- notebook and pen -------------------------------------------------------
export function Notebook({ link }: { link: DeskLink }) {
  const a = useMemo(
    () => ({
      sheet: new THREE.PlaneGeometry(NOTEBOOK.w - 0.006, NOTEBOOK.d - 0.006),
      pen: new THREE.LatheGeometry(
        [[0, 0], [0.0005, 0.0003], [0.0013, 0.007], [0.0034, 0.017], [0.0041, 0.03], [0.0043, 0.09], [0.0041, 0.126], [0.0028, 0.133], [0, 0.134]].map(([x, y]) => new THREE.Vector2(x, y)),
        20,
      ),
      cap: new THREE.CylinderGeometry(0.0046, 0.0046, 0.005, 20).translate(0, 0.088, 0),
      paper: new THREE.MeshStandardMaterial({ roughness: 0.92, map: link.page.texture }),
      ink: new THREE.MeshStandardMaterial({ color: "#1d2c4d", roughness: 0.3, metalness: 0.35 }),
      ring: new THREE.MeshStandardMaterial({ color: "#c9a45c", roughness: 0.3, metalness: 0.9 }),
    }),
    [link],
  );
  useEffect(
    () => () => {
      Object.values(a).forEach((x) => x.dispose());
      link.page.texture.dispose();
    },
    [a, link],
  );
  return (
    <>
      <group ref={link.hold("notebook")} position={NOTEBOOK.at} rotation={[0, NOTEBOOK.turn, 0]}>
        <mesh geometry={a.sheet} material={a.paper} position={[0, NOTEBOOK.h + 0.0006, 0]} rotation={[-Math.PI / 2, 0, Math.PI]} receiveShadow />
      </group>
      <group ref={link.hold("pen")}>
        <mesh geometry={a.pen} material={a.ink} castShadow />
        <mesh geometry={a.cap} material={a.ring} />
      </group>
    </>
  );
}
