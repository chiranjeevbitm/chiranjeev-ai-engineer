import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EXRLoader } from "three/examples/jsm/loaders/EXRLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const HDRI = "/models/studio.exr"; // a real photo studio, 110 KB

/**
 * Image-based light for the whole scene. A generated room stands in at once, and
 * the captured studio replaces it as soon as it has loaded.
 */
export function Studio({ intensity }: { intensity: number }) {
  const get = useThree((s) => s.get);
  useLayoutEffect(() => {
    const { gl, scene } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    let target = pmrem.fromScene(room, 0.04);
    room.dispose();
    scene.environment = target.texture;
    let gone = false;
    new EXRLoader().load(
      HDRI,
      (hdr) => {
        if (!gone) {
          const old = target;
          target = pmrem.fromEquirectangular(hdr);
          get().scene.environment = target.texture;
          old.dispose();
        }
        hdr.dispose();
      },
      undefined,
      () => {}, // the generated room stays
    );
    return () => {
      gone = true;
      get().scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [get]);
  useLayoutEffect(() => {
    get().scene.environmentIntensity = intensity;
  }, [get, intensity]);
  return null;
}
