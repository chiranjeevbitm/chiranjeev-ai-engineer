// The developer at the desk: a rigged, motion-captured figure.
import { useEffect, useMemo } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { REDUCED, onStage } from "../kit";
import { DeveloperRig, MODEL, withMeshopt } from "./developerRig";

// Starts the download before the scene mounts.
useLoader.preload(GLTFLoader, MODEL, withMeshopt);

export default function Developer({ still = REDUCED }: { still?: boolean }) {
  const gltf = useLoader(GLTFLoader, MODEL, withMeshopt);
  const rig = useMemo(() => new DeveloperRig(gltf), [gltf]);

  useEffect(() => {
    rig.start();
    return () => rig.stop();
  }, [rig]);

  useFrame((_, dt) => {
    if (onStage(rig.scene)) rig.update(dt, still);
  });

  return <primitive object={rig.scene} scale={0.01} />;
}
