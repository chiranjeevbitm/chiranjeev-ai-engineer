// The slot that holds one diorama on the stage.
import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { stage, type SceneId } from "./input";
import { MOTION, damp } from "./kit";

/**
 * Holds one diorama on the stage. Only the active one is visible; the others
 * are hidden (not unmounted), so switching never allocates or compiles
 * anything. Scrolling down, the old diorama lifts away and the new one rises
 * from below; scrolling up runs it the other way round.
 */
export function Slot({ id, name, children }: { id: SceneId | SceneId[]; name: string; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const vis = useRef(0);

  useFrame((_, rawDt) => {
    const g = ref.current!;
    if (!g.userData.prepared) return; // not before its shaders are (see StageHand)
    const dt = Math.min(rawDt, 0.05);
    const on = typeof id === "string" ? stage.active === id : id.includes(stage.active);
    vis.current = damp(vis.current, on ? 1 : 0, on ? 6.5 : 11, dt);
    const v = vis.current;
    if (!on && v < 0.004) {
      g.visible = false;
      return;
    }
    g.visible = true;
    const e = v * v * (3 - 2 * v);
    const away = (on ? -1 : 1) * stage.dir * (1 - e);
    g.scale.setScalar(Math.max(e, 0.0001));
    g.position.y = away * 1.5 * MOTION;
    g.rotation.y = away * 0.9 * MOTION;
  });

  return (
    <group ref={ref} name={name} visible={false}>
      {children}
    </group>
  );
}
