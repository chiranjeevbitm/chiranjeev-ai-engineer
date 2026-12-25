// Draws a group of things that never move as one mesh per material. A desk full
// of small parts then costs a handful of draw calls instead of dozens.
import { useLayoutEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Every instance of an instanced mesh as a mesh of its own. */
function each(mesh: THREE.Mesh): { mesh: THREE.Mesh; at: THREE.Matrix4 }[] {
  if (!(mesh instanceof THREE.InstancedMesh)) return [{ mesh, at: mesh.matrixWorld }];
  return Array.from({ length: mesh.count }, (_, i) => {
    const at = new THREE.Matrix4();
    mesh.getMatrixAt(i, at);
    return { mesh, at: at.premultiply(mesh.matrixWorld) };
  });
}

/** A copy of the mesh's shape in the group's own space, reduced to what every part has. */
function placed({ mesh, at }: { mesh: THREE.Mesh; at: THREE.Matrix4 }) {
  const g = new THREE.BufferGeometry();
  for (const k of ["position", "normal", "uv"]) g.setAttribute(k, mesh.geometry.getAttribute(k).clone());
  const n = mesh.geometry.getAttribute("position").count;
  g.setIndex(mesh.geometry.index ? mesh.geometry.index.clone() : Array.from({ length: n }, (_, i) => i));
  return g.applyMatrix4(at);
}

/**
 * Children must be meshes that hold still; their materials may still change.
 * Instances keep their places but lose any colour of their own.
 */
export function Baked({ children }: { children: ReactNode }) {
  const outer = useRef<THREE.Group>(null);
  const parts = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const into = outer.current!;
    const from = parts.current!;
    into.remove(from);
    from.updateMatrixWorld(true); // on its own, so these are positions inside the group

    const sets = new Map<string, THREE.Mesh[]>();
    from.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const key = `${(mesh.material as THREE.Material).uuid} ${mesh.castShadow} ${mesh.receiveShadow} ${mesh.renderOrder}`;
      sets.set(key, [...(sets.get(key) ?? []), mesh]);
    });
    const baked = [...sets.values()].map((list) => {
      const pieces = list.flatMap(each).map(placed);
      const mesh = new THREE.Mesh(mergeGeometries(pieces), list[0].material);
      pieces.forEach((g) => g.dispose());
      mesh.castShadow = list[0].castShadow;
      mesh.receiveShadow = list[0].receiveShadow;
      mesh.renderOrder = list[0].renderOrder;
      mesh.matrixAutoUpdate = false;
      return mesh;
    });
    into.add(...baked);
    return () => {
      into.remove(...baked);
      baked.forEach((mesh) => mesh.geometry.dispose());
      into.add(from);
    };
  }, []);
  return (
    <group ref={outer}>
      <group ref={parts}>{children}</group>
    </group>
  );
}
