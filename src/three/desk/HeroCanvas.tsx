// The 3D picture at the top of Minimal mode. A transparent canvas, so the scene
// stands directly on the page. It renders only while it is on screen, trades
// resolution for frame rate on slower devices, and holds still for visitors who
// ask for reduced motion.
import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { REDUCED, damp } from "../kit";
import { useCovered } from "../../lib/cover";
import { FirstPaint, Pace } from "../pace";
import DeskScene from "./DeskScene";
import { Studio } from "./Studio";

const STEPS = [1, 1.35, 1.75, 2];

/** Tells the page once there is a finished picture to fade in. */
function Shown({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 3) onReady?.();
  });
  return null;
}

const LOOK = new THREE.Vector3();

/** A slow, damped orbit that follows the pointer a few degrees, and the scroll. */
function Rig({ still }: { still: boolean }) {
  const p = useRef({ x: 0, y: 0, tx: 0, ty: 0, t: 0, intro: still ? 1 : 0 });
  useEffect(() => {
    if (still) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      p.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [still]);

  useFrame(({ camera, size }, rawDt) => {
    const s = p.current;
    const dt = Math.min(rawDt, 0.05);
    s.t += dt;
    s.x = damp(s.x, s.tx, 2.2, dt);
    s.y = damp(s.y, s.ty, 2.2, dt);
    s.intro = damp(s.intro, 1, 1.4, dt);
    const drift = still ? 0 : Math.sin(s.t * 0.12) * 0.035;
    const yaw = 0.05 + s.x * 0.11 + drift + (1 - s.intro) * 0.22;
    const pitch = 0.16 + s.y * 0.03;
    // Wider frames can come closer; narrow ones step back to keep both in view.
    const aspect = size.width / size.height;
    const dist = Math.max(10.9, 11.1 / Math.max(0.6, aspect)) + (1 - s.intro) * 0.9;
    LOOK.set(0.1, 1.6, 0);
    camera.position.set(LOOK.x + Math.sin(yaw) * Math.cos(pitch) * dist, LOOK.y + Math.sin(pitch) * dist, LOOK.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(LOOK);
  });
  return null;
}

export default function HeroCanvas({ dark, onReady }: { dark: boolean; onReady?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const covered = useCovered();
  // Nothing is drawn until the light, the figure and every shader are ready;
  // until then the page stays free to scroll.
  const [lit, setLit] = useState(false);
  const [seated, setSeated] = useState(false);
  const [live, setLive] = useState(false);
  const onLit = useCallback(() => setLit(true), []);
  const onSeated = useCallback(() => setSeated(true), []);
  const onLive = useCallback(() => setLive(true), []);
  const small = typeof window !== "undefined" && window.innerWidth < 768;

  const [dpr, setDpr] = useState(small ? STEPS[2] : STEPS[3]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} className="absolute inset-0">
      <Canvas
        shadows="soft"
        frameloop={visible && live && !covered ? "always" : "never"}
        dpr={[1, dpr]}
        camera={{ fov: 26, near: 0.5, far: 60, position: [0, 2, 9] }}
        gl={{ antialias: true, alpha: true, stencil: false, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
        style={{ pointerEvents: "none" }}
      >
        <Studio intensity={dark ? 0.26 : 0.4} onLit={onLit} />
        <directionalLight
          position={[-4.5, 7, 5.5]}
          intensity={dark ? 1 : 2.2}
          color={dark ? "#a9c4ff" : "#fff6ea"}
          castShadow
          shadow-mapSize={small ? [1024, 1024] : [2048, 2048]}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-5}
          shadow-camera-near={1}
          shadow-camera-far={22}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
          shadow-radius={5}
        />
        {/* soft fill on the face, from the camera's side */}
        <directionalLight position={[1.5, 2.2, 9]} intensity={dark ? 0.55 : 0.5} color={dark ? "#ffe2c4" : "#ffffff"} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <shadowMaterial transparent opacity={dark ? 0.35 : 0.14} depthWrite={false} />
        </mesh>
        <Rig still={REDUCED} />
        <Pace steps={STEPS} start={small ? 2 : 3} shadowEvery={small ? 3 : 2} onDpr={setDpr} />
        {lit && seated && !live && <FirstPaint onDone={onLive} />}
        {live && <Shown onReady={onReady} />}
        <DeskScene
          dark={dark}
          still={REDUCED}
          desk={{ p: [-0.42, 0, 1.9], r: -0.46, s: 1.12 }}
          tower={{ p: [0.62, 0, -2.9], r: -0.34, s: 1 }}
          onReady={onSeated}
        />
      </Canvas>
    </div>
  );
}
