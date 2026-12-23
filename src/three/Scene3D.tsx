// The 3D backdrop. One canvas and one scene graph for the whole page: the
// content in focus picks a diorama (see input.ts), and scrolling turns it,
// builds it up and swaps it for the next one. Nothing here re-renders React
// while the page moves; every frame reads plain mutable values.
import { Suspense, startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, addEffect, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { input, stage, type SceneId } from "./input";
import {
  ColorsContext,
  MOTION,
  MatsContext,
  clamp,
  colorsFor,
  damp,
  disposeMats,
  makeMats,
  paintMats,
  seeded,
  smooth,
  smoothstep,
  useColors,
  useMats,
  type SceneColors,
} from "./kit";
import { FirstPaint, Pace } from "./pace";
import { asShown, prepare } from "./prepare";
import { Slot } from "./parts";
import { MODEL, withMeshopt } from "./desk/developerRig";
import { Agents, Certs, Education, Impact } from "./DioramasHome";
import { AtTheDesk, CloudOps, Office, Process, Retail } from "./DioramasWork";
import { Awards, Github, Presence, Projects, Skills } from "./DioramasMore";
import { Studio } from "./desk/Studio";
import { startSmoothScroll, tickSmoothScroll } from "../lib/scroll";

const WIDE = 1024; // px: from here up the stage gets its own column (see index.css)
const MAX_DPR = 1.5;
// A long lens from further back: little perspective distortion, so a diorama
// off to the side of the screen is not stretched toward the edge.
const CAM_FOV = 30;
const CAM_Z = 11;

function useSceneColors(): SceneColors {
  const [palette, setPalette] = useState(() => document.documentElement.dataset.palette);
  useEffect(() => {
    const root = document.documentElement;
    const mo = new MutationObserver(() => setPalette(root.dataset.palette));
    mo.observe(root, { attributes: true, attributeFilter: ["data-palette"] });
    return () => mo.disconnect();
  }, []);
  return useMemo(() => colorsFor(palette), [palette]);
}

/**
 * Eased scrolling runs on the renderer's own frame loop, so the page and the
 * scene read the same scroll position in the same frame.
 */
function ScrollSync() {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>("[data-scroll-root]");
    if (!el) return;
    const stop = startSmoothScroll(el);
    const unsub = addEffect((time) => tickSmoothScroll(time));
    return () => {
      unsub();
      stop();
    };
  }, []);
  return null;
}

/** Smooths pointer and scroll once per frame, before anything else reads them. */
function Driver() {
  const last = useRef({ px: -1 });
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = state.clock.elapsedTime;
    // With no recent pointer movement (phones, idle desktop) the eyes wander
    // on their own so the scene never looks frozen.
    const idle = performance.now() - input.lastMove > 2500;
    const tx = idle ? Math.sin(t * 0.5) * 0.55 : input.px;
    const ty = idle ? Math.cos(t * 0.4) * 0.25 : input.py;
    smooth.x = damp(smooth.x, tx, 5, dt);
    smooth.y = damp(smooth.y, ty, 5, dt);

    smooth.scroll = damp(smooth.scroll, input.scroll, 9, dt);
    smooth.progress = damp(smooth.progress, stage.progress, 7, dt);
    smooth.travel = damp(smooth.travel, input.scrollPx / input.viewH, 10, dt);
    smooth.docked = damp(smooth.docked, stage.active === "hero" ? 0 : 1, 5, dt);

    const l = last.current;
    if (l.px < 0) l.px = input.scrollPx;
    const speed = rawDt > 0 ? (input.scrollPx - l.px) / input.viewH / rawDt : 0;
    l.px = input.scrollPx;
    smooth.vel = damp(smooth.vel, clamp(speed, -6, 6), 8, dt);
  }, -1);
  return null;
}

function CameraRig() {
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const cam = state.camera;
    cam.position.x = damp(cam.position.x, smooth.x * 0.3 * MOTION, 3, dt);
    cam.position.y = damp(cam.position.y, smooth.y * 0.2 * MOTION, 3, dt);
    // A fast scroll pulls the camera back a touch, like a breath.
    cam.position.z = damp(cam.position.z, CAM_Z + Math.min(0.8, Math.abs(smooth.vel) * 0.25) * MOTION, 4, dt);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

const DPR_STEPS = [0.85, 1, 1.25, MAX_DPR];
const rushing = () => Math.abs(smooth.vel) > 0.02;

/** Every diorama, in page order. */
const DIORAMAS: { id: SceneId[]; el: ReactNode }[] = [
  { id: ["hero", "contact"], el: <AtTheDesk /> },
  { id: ["agents"], el: <Agents /> },
  { id: ["impact"], el: <Impact /> },
  { id: ["office"], el: <Office /> },
  { id: ["retail"], el: <Retail /> },
  { id: ["process"], el: <Process /> },
  { id: ["cloud"], el: <CloudOps /> },
  { id: ["education"], el: <Education /> },
  { id: ["skills"], el: <Skills /> },
  { id: ["certs"], el: <Certs /> },
  { id: ["awards"], el: <Awards /> },
  { id: ["presence"], el: <Presence /> },
  { id: ["projects"], el: <Projects /> },
  { id: ["github"], el: <Github /> },
];
const current = () => Math.max(0, DIORAMAS.findIndex((d) => d.id.includes(stage.active)));
const slotName = (i: number) => `slot-${i}`;

/**
 * Sets up the dioramas one after another while the page is already in use, the
 * one the reader is at first. Each is compiled in the background, then drawn
 * once into a single pixel so its buffers are on the graphics card before it is
 * ever scrolled to. The frame that follows covers that pixel.
 */
function StageHand({ up, add }: { up: number[]; add: (i: number) => void }) {
  const get = useThree((s) => s.get);
  const draw = useRef<THREE.Object3D | null>(null);
  const timer = useRef(0);

  const next = useCallback(() => {
    const left = DIORAMAS.map((_, i) => i).filter((i) => !up.includes(i));
    if (!left.length) return;
    const now = current();
    timer.current = window.setTimeout(() => add(left.includes(now) ? now : left[0]), 40);
  }, [up, add]);

  useEffect(() => {
    const { gl, scene, camera } = get();
    const slot = scene.getObjectByName(slotName(up[up.length - 1]));
    let stop: (() => void) | undefined;
    if (!slot || slot.userData.prepared) next();
    else stop = prepare(gl, scene, camera, slot, () => (draw.current = slot));
    return () => {
      stop?.();
      clearTimeout(timer.current);
    };
  }, [get, up, next]);

  useFrame(({ gl, scene, camera }) => {
    const slot = draw.current;
    if (!slot) return;
    draw.current = null;
    asShown(slot, () => {
      gl.shadowMap.needsUpdate = true;
      gl.setScissorTest(true);
      gl.setScissor(0, 0, 1, 1);
      gl.render(scene, camera);
      gl.setScissorTest(false);
    });
    gl.shadowMap.needsUpdate = true;
    slot.userData.prepared = true;
    next();
  });
  return null;
}

/** The first diorama is prepared with the rest of the scene, before anything is drawn. */
function FirstScene({ onDone }: { onDone: () => void }) {
  const scene = useThree((s) => s.scene);
  const done = useCallback(() => {
    scene.getObjectByName(slotName(0))!.userData.prepared = true;
    onDone();
  }, [scene, onDone]);
  return <FirstPaint onDone={done} />;
}

/** Waits for the figure, so no diorama has to wait for it later. */
function Cast({ children }: { children: ReactNode }) {
  useLoader(GLTFLoader, MODEL, withMeshopt);
  return children;
}

const ARC_SEGMENTS = 96;

/**
 * The turntable. It carries whichever diorama is active, places it beside the
 * content (or behind it on narrow screens), and turns with the scroll.
 */
function Stage({ children }: { children: ReactNode }) {
  const m = useMats();
  const dark = useColors().additive;
  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);
  const arcStep = useRef(-1);
  const placed = useRef(false);
  const target = useMemo(() => new THREE.Object3D(), []);

  // A flat ring that fills as you read through the content in focus.
  const arc = useMemo(() => new THREE.RingGeometry(1.775, 1.8, ARC_SEGMENTS, 1), []);
  const platform = useMemo(() => new THREE.CylinderGeometry(1.88, 1.9, 0.1, 128), []);
  useEffect(
    () => () => {
      arc.dispose();
      platform.dispose();
    },
    [arc, platform],
  );

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { viewport, size } = state;
    const g = root.current!;

    let x: number;
    let centerY: number;
    let scale: number;
    if (size.width >= WIDE) {
      // Same formula as --stage-w in index.css.
      const colPx = clamp(size.width * 0.32, 320, 600);
      const col = (colPx / size.width) * viewport.width;
      x = viewport.width / 2 - col / 2 - viewport.width * 0.012;
      scale = Math.min(col / 4.0, (viewport.height * 0.66) / 3.3);
      centerY = -viewport.height * 0.03;
      g.visible = true;
    } else {
      // Narrow screens: each part of the page opens with a clear band (see
      // index.css), and the stage stands in it. It is never behind text.
      let show = 0;
      for (const top of input.bands) {
        const at = (top - input.scrollPx) / input.viewH;
        show = Math.max(show, (1 - smoothstep(at, 0.1, 0.34)) * smoothstep(at, -0.17, -0.02));
      }
      x = 0;
      scale = Math.max(0.0001, Math.min(viewport.width / 4.6, (viewport.height * 0.235) / 3.3) * show);
      centerY = viewport.height * 0.285;
      g.visible = show > 0.01;
    }
    const y = centerY - 1.38 * scale;

    if (!placed.current) {
      placed.current = true;
      g.position.set(x, y, 0);
      g.scale.setScalar(scale);
    } else {
      g.position.x = damp(g.position.x, x, 5, dt);
      // The whole stage dips against the scroll, then springs back.
      g.position.y = damp(g.position.y, y - clamp(smooth.vel * 0.07, -0.22, 0.22) * MOTION, 5, dt);
      g.scale.setScalar(damp(g.scale.x, scale, 5, dt));
    }

    // Face the camera from wherever the stage sits, then sweep with progress.
    const face = -Math.atan2(g.position.x, CAM_Z);
    const yaw = face + (smooth.progress - 0.5) * 1.15 * MOTION + smooth.x * 0.16 * MOTION;
    turn.current!.rotation.y = damp(turn.current!.rotation.y, yaw, 5, dt);
    tilt.current!.rotation.x = damp(
      tilt.current!.rotation.x,
      0.27 - smooth.y * 0.05 * MOTION + clamp(smooth.vel * 0.035, -0.12, 0.12) * MOTION,
      5,
      dt,
    );

    const step = Math.round(clamp(smooth.progress, 0, 1) * ARC_SEGMENTS);
    if (step !== arcStep.current) {
      arcStep.current = step;
      arc.setDrawRange(0, step * 6);
    }
  });

  return (
    <group ref={root}>
      {/* The key light travels with the stage, so its shadow map stays sharp. */}
      <primitive object={target} position={[0, 0.9, 0]} />
      <directionalLight
        target={target}
        position={[-3, 5.5, 4.5]}
        intensity={dark ? 1.7 : 2}
        color={dark ? "#dbe7ff" : "#fff7ec"}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-2.6}
        shadow-camera-right={2.6}
        shadow-camera-top={2.8}
        shadow-camera-bottom={-2.6}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
        shadow-radius={4}
      />
      <group ref={tilt}>
        {/* a matte platform with a stepped base */}
        <mesh geometry={platform} material={m.floor} position={[0, -0.062, 0]} receiveShadow />
        <mesh geometry={platform} material={m.dark} position={[0, -0.13, 0]} scale={[0.95, 0.5, 0.95]} />
        <mesh geometry={arc} material={m.glow} rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, -0.004, 0]} />
        <group ref={turn}>{children}</group>
      </group>
    </group>
  );
}

function paintStars(material: THREE.PointsMaterial, c: SceneColors) {
  material.color.set(c.particle);
  material.opacity = c.particleOpacity;
  // Additive stars only read well on dark backdrops.
  material.blending = c.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
  material.needsUpdate = true;
}

const STAR_SPAN = 16; // the star field repeats every 16 units, so it can scroll forever

function Particles() {
  const c = useColors();
  const a = useRef<THREE.Points>(null);
  const b = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const count = 150;
    const arr = new Float32Array(count * 3);
    // Seeded so the star field is identical on every render and every visit.
    const rand = seeded(1337);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rand() - 0.5) * 24;
      arr[i * 3 + 1] = (rand() - 0.5) * STAR_SPAN;
      arr[i * 3 + 2] = -9 + rand() * 11;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  const material = useMemo(
    () => new THREE.PointsMaterial({ size: 0.035, sizeAttenuation: true, transparent: true, depthWrite: false }),
    [],
  );
  useLayoutEffect(() => paintStars(material, c), [material, c]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    // The field rises with the page at a fraction of its speed; a second copy
    // one span below keeps the view filled across the wrap.
    const t = state.clock.elapsedTime;
    const shift = (((smooth.travel * 0.85 + t * 0.02 * MOTION) % STAR_SPAN) + STAR_SPAN) % STAR_SPAN;
    const px = -smooth.x * 0.5 * MOTION;
    const py = -smooth.y * 0.3 * MOTION;
    a.current!.position.set(px, py + shift, 0);
    b.current!.position.set(px, py + shift - STAR_SPAN, 0);
  });

  return (
    <>
      <points ref={a} geometry={geometry} material={material} frustumCulled={false} />
      <points ref={b} geometry={geometry} material={material} frustumCulled={false} />
    </>
  );
}

export default function Scene3D() {
  const c = useSceneColors();
  const mats = useMemo(() => makeMats(), []);
  useLayoutEffect(() => paintMats(mats, c), [mats, c]);
  useEffect(() => () => disposeMats(mats), [mats]);
  const [lit, setLit] = useState(false);
  const [live, setLive] = useState(false);
  const [up, setUp] = useState([0]); // dioramas set up so far
  const onLit = useCallback(() => setLit(true), []);
  const onLive = useCallback(() => setLive(true), []);
  const add = useCallback((i: number) => startTransition(() => setUp((was) => (was.includes(i) ? was : [...was, i]))), []);
  // Shadows double the draw calls, so phones go without.
  const [shadows] = useState(() => window.innerWidth >= WIDE);

  const [dpr, setDpr] = useState(shadows ? MAX_DPR : DPR_STEPS[2]);

  return (
    <Canvas
      shadows={shadows ? "soft" : false}
      frameloop={live ? "always" : "never"}
      dpr={[Math.min(1, dpr), dpr]}
      camera={{ position: [0, 0, CAM_Z], fov: CAM_FOV, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, stencil: false, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", opacity: live ? 1 : 0, transition: "opacity 0.6s ease-out" }}
    >
      <MatsContext.Provider value={mats}>
        <ColorsContext.Provider value={c}>
          <Studio intensity={c.additive ? 0.3 : 0.42} onLit={onLit} />
          <directionalLight position={[2, 1.5, 8]} intensity={0.35} color={c.lightA} />
          <directionalLight position={[5, 3, -4]} intensity={c.additive ? 1.1 : 0.5} color={c.lightB} />
          <Pace steps={DPR_STEPS} start={shadows ? 3 : 2} shadowEvery={2} rushing={rushing} onDpr={setDpr} />
          {live && <ScrollSync />}
          <Driver />
          <CameraRig />
          <Particles />
          <Suspense fallback={null}>
            <Cast>
              <Stage>
                {up.map((i) => (
                  <Slot key={i} id={DIORAMAS[i].id} name={slotName(i)}>
                    {DIORAMAS[i].el}
                  </Slot>
                ))}
              </Stage>
              {lit && !live && <FirstScene onDone={onLive} />}
            </Cast>
          </Suspense>
          {live && <StageHand up={up} add={add} />}
        </ColorsContext.Provider>
      </MatsContext.Provider>
    </Canvas>
  );
}
