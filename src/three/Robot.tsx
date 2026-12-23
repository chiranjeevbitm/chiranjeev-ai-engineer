// The guide character. It greets you on the hero, hands the stage over to the
// dioramas while you read, and comes back to wave goodbye at the contact card.
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { stage } from "./input";
import { Obj } from "./real";
import { GEO, MOTION, clamp, damp, smooth, stagePos, useColors, useLive, useMats } from "./kit";

const GREETING = 3.2; // seconds of waving after the scene first appears
// Eye size: a soft oval, a little taller than wide. Blinking and smiling scale
// the height from this base; they never replace it.
const EYE_W = 0.2;
const EYE_H = 0.24;

/** Shoulder, upper arm, elbow, forearm, cuff and a three-fingered hand. */
function Arm({ side, shell, joint, metal }: { side: 1 | -1; shell: THREE.Material; joint: THREE.Material; metal: THREE.Material }) {
  return (
    <>
      <Obj g={GEO.sphere} m={joint} s={0.25} />
      <Obj g={GEO.capsule} m={shell} p={[side * 0.03, -0.25, 0]} s={[0.19, 0.15, 0.19]} />
      <Obj g={GEO.sphere} m={joint} p={[side * 0.045, -0.42, 0]} s={0.165} />
      <group position={[side * 0.045, -0.42, 0]} rotation={[-0.42, 0, side * -0.08]}>
        <Obj g={GEO.capsule} m={shell} p={[0, -0.21, 0]} s={[0.17, 0.14, 0.17]} />
        <Obj g={GEO.cyl} m={metal} p={[0, -0.355, 0]} s={[0.12, 0.035, 0.12]} />
        <Obj g={GEO.sphere} m={joint} p={[0, -0.42, 0]} s={[0.14, 0.15, 0.09]} />
        {[-0.045, 0, 0.045].map((x) => (
          <Obj key={x} g={GEO.capsule} m={joint} p={[x, -0.51, 0.01]} s={[0.036, 0.045, 0.04]} r={[0.2, 0, x * 2]} />
        ))}
        <Obj g={GEO.capsule} m={joint} p={[side * -0.085, -0.44, 0.02]} s={[0.036, 0.035, 0.04]} r={[0.2, 0, side * -0.7]} />
      </group>
    </>
  );
}

export default function Robot() {
  const m = useMats();
  const c = useColors();
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const eyeL = useRef<THREE.Mesh>(null);
  const eyeR = useRef<THREE.Mesh>(null);
  const antenna = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const chest = useRef<THREE.Mesh>(null);
  const state = useRef({ blinkAt: 2.5, blinkStart: -1, wave: 0, born: -1 });

  // A handful of materials and three rounded boxes for the whole character.
  const mats = useMemo(
    () => ({
      shell: new THREE.MeshPhysicalMaterial({ metalness: 0.02, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
      dark: new THREE.MeshStandardMaterial({ color: "#2a3242", metalness: 0.35, roughness: 0.45 }),
      visor: new THREE.MeshPhysicalMaterial({ color: "#0b0f18", metalness: 0.2, roughness: 0.12, clearcoat: 1 }),
    }),
    [],
  );
  const geos = useMemo(
    () => ({
      torso: new RoundedBoxGeometry(1.12, 1.0, 0.82, 10, 0.38),
      head: new RoundedBoxGeometry(1.56, 1.22, 1.2, 12, 0.48),
      visor: new RoundedBoxGeometry(1.16, 0.7, 0.3, 10, 0.13),
    }),
    [],
  );
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);
  useLayoutEffect(() => {
    mats.shell.color.set(c.shell);
  }, [mats, c]);
  useEffect(() => () => Object.values(mats).forEach((mat) => mat.dispose()), [mats]);

  useLive(root, (t, dt) => {
    const st = state.current;
    if (st.born < 0) st.born = t;

    // The turntable under the robot keeps turning with the page; the robot
    // itself stays facing the reader.
    root.current!.rotation.y = -stagePos.yaw * 0.85;

    const b = body.current!;
    b.position.y = Math.sin(t * 1.2) * 0.07 * MOTION;
    // Lean into the direction of travel while the page is moving.
    b.rotation.x = damp(b.rotation.x, clamp(smooth.vel * 0.07, -0.28, 0.28) * MOTION, 6, dt);

    const dx = smooth.x - stagePos.ndcX;
    const dy = smooth.y - (stagePos.ndcY + 0.15);

    // Head: eased yaw / pitch toward the cursor.
    const h = head.current!;
    const prevYaw = h.rotation.y;
    h.rotation.y = damp(h.rotation.y, clamp(dx * 0.95, -0.95, 0.95) * MOTION, 7, dt);
    h.rotation.x = damp(h.rotation.x, clamp(-dy * 0.5, -0.45, 0.45) * MOTION, 7, dt);
    h.rotation.z = damp(h.rotation.z, clamp(-dx * 0.08, -0.12, 0.12) * MOTION, 5, dt);
    const yawVel = (h.rotation.y - prevYaw) / Math.max(dt, 1e-4);

    // Eyes slide slightly further than the head turns, which sells the look.
    const e = eyes.current!;
    e.position.x = damp(e.position.x, clamp(dx * 0.14, -0.15, 0.15) * MOTION, 10, dt);
    e.position.y = damp(e.position.y, clamp(dy * 0.09, -0.09, 0.09) * MOTION + 0.06, 10, dt);

    // Blink every few seconds.
    if (t > st.blinkAt && st.blinkStart < 0) st.blinkStart = t;
    let lid = 1;
    if (st.blinkStart >= 0) {
      const p = (t - st.blinkStart) / 0.16;
      lid = p < 0.5 ? 1 - p * 2 * 0.9 : 0.1 + (p - 0.5) * 2 * 0.9;
      if (p >= 1) {
        lid = 1;
        st.blinkStart = -1;
        st.blinkAt = t + 2.2 + Math.random() * 3;
      }
    }

    // Waving: on arrival, and for as long as the contact card is in view.
    const waving = stage.active === "contact" || t - st.born < GREETING;
    st.wave = damp(st.wave, waving ? 1 : 0, 5, dt);
    const w = st.wave;
    // Eyes narrow into a smile while waving.
    const eyeH = EYE_H * lid * (1 - w * 0.35);
    eyeL.current!.scale.y = eyeH;
    eyeR.current!.scale.y = eyeH;

    // Torso follows the head with a lag.
    const tr = torso.current!;
    tr.rotation.y = damp(tr.rotation.y, h.rotation.y * 0.35, 4, dt);
    tr.rotation.z = damp(tr.rotation.z, clamp(-dx * 0.04, -0.06, 0.06) - w * 0.05, 4, dt);

    // Secondary motion: antenna whips against the head's turning speed.
    antenna.current!.rotation.z = damp(
      antenna.current!.rotation.z,
      clamp(-yawVel * 0.05, -0.6, 0.6) + Math.sin(t * 2.1) * 0.04 * MOTION,
      9,
      dt,
    );

    armL.current!.rotation.z = (0.14 + Math.sin(t * 1.3) * 0.05 * MOTION) * (1 - w) + (2.45 + Math.sin(t * 7) * 0.33) * w;
    armR.current!.rotation.z = -0.14 - Math.sin(t * 1.3 + 1.2) * 0.05 * MOTION;

    chest.current!.scale.setScalar(0.13 * (1 + Math.sin(t * 2) * 0.08 * MOTION));
  });

  return (
    <group ref={root} position={[0, 1.52, 0]} scale={0.74}>
      <group ref={body}>
        {/* torso */}
        <group ref={torso} position={[0, -0.45, 0]}>
          <mesh geometry={geos.torso} material={mats.shell} castShadow receiveShadow />
          <mesh ref={chest} geometry={GEO.disc} material={m.glow} position={[0, 0.06, 0.412]} scale={0.13} />
          {/* arms */}
          <group ref={armL} position={[0.74, 0.28, 0]}>
            <Arm side={1} shell={mats.shell} joint={mats.dark} metal={m.alu} />
          </group>
          <group ref={armR} position={[-0.74, 0.28, 0]}>
            <Arm side={-1} shell={mats.shell} joint={mats.dark} metal={m.alu} />
          </group>
        </group>

        {/* neck */}
        <mesh geometry={GEO.cyl} material={mats.dark} castShadow receiveShadow position={[0, 0.1, 0]} scale={[0.36, 0.2, 0.36]} />

        <Obj g={GEO.cyl} m={m.alu} p={[0, 0.045, 0]} s={[0.46, 0.05, 0.46]} />

        {/* head */}
        <group ref={head} position={[0, 0.85, 0]}>
          <mesh geometry={geos.head} material={mats.shell} castShadow receiveShadow />
          <mesh geometry={geos.visor} material={mats.visor} castShadow receiveShadow position={[0, 0.02, 0.475]} />
          <group ref={eyes} position={[0, 0.06, 0.622]}>
            <mesh ref={eyeL} geometry={GEO.sphere} material={m.glow} position={[-0.24, 0, 0]} scale={[EYE_W, EYE_H, 0.02]} />
            <mesh ref={eyeR} geometry={GEO.sphere} material={m.glow} position={[0.24, 0, 0]} scale={[EYE_W, EYE_H, 0.02]} />
            <mesh geometry={GEO.arc} material={m.glow} position={[0, -0.25, 0]} rotation={[0, 0, Math.PI]} scale={0.12} />
          </group>
          {/* ears */}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              geometry={GEO.cyl}
              material={mats.dark} castShadow receiveShadow
              position={[side * 0.79, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              scale={[0.36, 0.12, 0.36]}
            />
          ))}
          {[-1, 1].map((side) => (
            <Obj key={side} g={GEO.cyl} m={m.alu} p={[side * 0.86, 0, 0]} r={[0, 0, Math.PI / 2]} s={[0.24, 0.03, 0.24]} />
          ))}
          {/* antenna */}
          <group ref={antenna} position={[0, 0.62, 0]}>
            <mesh geometry={GEO.cyl} material={mats.dark} castShadow receiveShadow position={[0, 0.12, 0]} scale={[0.035, 0.26, 0.035]} />
            <mesh geometry={GEO.sphere} material={m.glow} position={[0, 0.28, 0]} scale={0.1} />
          </group>
        </group>
      </group>
    </group>
  );
}
