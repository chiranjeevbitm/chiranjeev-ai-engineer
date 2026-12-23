// The developer at the desk: a rigged, motion-captured figure in a suit.
import { useEffect, useMemo } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { REDUCED, onStage } from "../kit";
import type { DeskLink } from "./link";
import { DeveloperRig, MODEL, withMeshopt } from "./developerRig";

// Starts the download before the scene mounts.
useLoader.preload(GLTFLoader, MODEL, withMeshopt);

interface Props {
  still?: boolean;
  link: DeskLink;
  /** True while a visitor should be greeted with a wave. */
  greet?: () => boolean;
}

export default function Developer({ still = REDUCED, link, greet }: Props) {
  const gltf = useLoader(GLTFLoader, MODEL, withMeshopt);
  const rig = useMemo(() => new DeveloperRig(gltf), [gltf]);

  useEffect(() => {
    rig.start();
    if (import.meta.env.DEV) (window as unknown as { rigs: DeveloperRig[] }).rigs = [...((window as unknown as { rigs?: DeveloperRig[] }).rigs ?? []), rig];
    return () => rig.stop();
  }, [rig]);

  useFrame(({ camera }, dt) => {
    if (!onStage(rig.scene)) return;
    rig.update(dt, still, camera, link.mug, greet?.() ?? false);
    link.setTyping(rig.typing);
  });

  return <primitive object={rig.scene} scale={0.01} />;
}
