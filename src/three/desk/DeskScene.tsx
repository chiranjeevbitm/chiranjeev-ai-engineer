// The developer at work with or without the office tower behind. Shared by
// the Minimal hero and the 3D mode.
import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import Developer from "./Developer";
import { Tower } from "./Tower";
import { Workspace } from "./Workspace";
import { disposeDeskMats, makeDeskMats, paintDeskMats } from "./materials";
import type { V3 } from "../kit";
import { DeskLink } from "./link";
import { Touch } from "./Touch";

interface Props {
  dark: boolean;
  still?: boolean;
  /** Placement of the office tower relative to the desk; none without it. */
  tower?: { p: V3; r?: number; s?: number };
  desk?: { p?: V3; r?: number; s?: number };
  /** On the 3D-mode platform: no extra lights (a changing light count recompiles
      every shader) and no painted contact shadows past the platform edge. */
  staged?: boolean;
  /** True while a visitor should be greeted with a wave. */
  greet?: () => boolean;
  onReady?: () => void;
}

/** Soft contact shadow, the darkening right under an object that shadow maps miss. */
function Contact({ p, s, o }: { p: V3; s: [number, number]; o: number }) {
  const mat = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(0.45, "rgba(0,0,0,0.5)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false });
  }, []);
  useEffect(
    () => () => {
      mat.map?.dispose();
      mat.dispose();
    },
    [mat],
  );
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} scale={[s[0], s[1], 1]} material={mat} material-opacity={o} renderOrder={-1}>
      <planeGeometry />
    </mesh>
  );
}

function Ready({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return null;
}

export default function DeskScene({ dark, still = false, tower, desk = {}, staged = false, greet, onReady }: Props) {
  const m = useMemo(() => makeDeskMats(), []);
  const link = useMemo(() => new DeskLink(), []);
  useLayoutEffect(() => paintDeskMats(m, dark), [m, dark]);
  useEffect(() => () => disposeDeskMats(m), [m]);

  return (
    <>
      <group ref={link.hold("desk")} position={desk.p} rotation={[0, desk.r ?? 0, 0]} scale={desk.s ?? 1}>
        <Contact p={[0, 0.004, 0.05]} s={[1.5, 1.5]} o={dark ? 0.5 : 0.28} />
        {!staged && <Contact p={[0, 0.003, 0.6]} s={[2.4, 1.3]} o={dark ? 0.4 : 0.16} />}
        <Workspace m={m} still={still} link={link} dark={dark} staged={staged} />
        <Suspense fallback={null}>
          <Developer still={still} link={link} greet={greet} />
          <Ready onReady={onReady} />
        </Suspense>
        {dark && !staged && <pointLight position={[0, 1.02, 0.42]} intensity={0.35} distance={1.4} color="#9fc6ff" />}
      </group>
      {!still && <Touch link={link} dark={dark} reach={staged ? 1.25 : 5} />}
      {tower && (
        <group position={tower.p} rotation={[0, tower.r ?? 0, 0]} scale={tower.s ?? 1}>
          {!staged && <Contact p={[0, 0.002, 0.1]} s={[6.4, 5.4]} o={dark ? 0.5 : 0.22} />}
          <Tower m={m} dark={dark} still={still} />
        </group>
      )}
    </>
  );
}
