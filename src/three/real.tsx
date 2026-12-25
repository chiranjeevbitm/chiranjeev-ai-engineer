// Modelling parts for the 3D scenes: true-size bevelled boxes, turned profiles
// and instanced rods. Geometry is cached by its dimensions, so equal parts share
// one buffer.
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useMats, type V3 } from "./kit";
import { cached } from "./surfaces";

interface Placed {
  m: THREE.Material;
  p?: V3;
  r?: V3;
  s?: number | V3;
}
const ZERO: V3 = [0, 0, 0];
const solid = (m: THREE.Material) => m instanceof THREE.MeshStandardMaterial && !m.transparent;

export function Obj({ g, m, p = ZERO, r = ZERO, s = 1 }: Placed & { g: THREE.BufferGeometry }) {
  return <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow={solid(m)} receiveShadow={solid(m)} />;
}

/** A box of real dimensions `d` with an even bevel of radius `b`. */
export function Slab({ d, b = 0.012, ...rest }: Placed & { d: V3; b?: number }) {
  const r = Math.min(b, Math.min(...d) * 0.49);
  return <Obj g={cached(`box${d}|${r}`, () => new RoundedBoxGeometry(d[0], d[1], d[2], 3, r))} {...rest} />;
}

/** A turned part. `pts` is the profile as [radius, height], bottom to top. */
export function Turned({ pts, seg = 72, ...rest }: Placed & { pts: [number, number][]; seg?: number }) {
  const g = cached(`lathe${pts}|${seg}`, () =>
    toCreasedNormals(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), 0.5),
  );
  return <Obj g={g} {...rest} />;
}

/** A disc or rod with softened rims, standing on its base. */
export function Drum({ rad, h, b = 0.012, ...rest }: Placed & { rad: number; h: number; b?: number }) {
  return <Turned pts={[[0, 0], [rad - b, 0], [rad, b], [rad, h - b], [rad - b, h], [0, h]]} {...rest} />;
}

export type Rod = [a: V3, b: V3, thickness: number];
const UP = new THREE.Vector3(0, 1, 0);

/** Many straight rods in one draw call: wire baskets, frames, posts. */
export function Rods({ m, list }: { m: THREE.Material; list: Rod[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    list.forEach(([from, to, t], i) => {
      a.set(...from);
      b.set(...to);
      o.position.copy(a).add(b).multiplyScalar(0.5);
      b.sub(a);
      o.scale.set(t, b.length(), t);
      o.quaternion.setFromUnitVectors(UP, b.normalize());
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [list]);
  return (
    <instancedMesh ref={ref} args={[cached("rod", () => new THREE.CylinderGeometry(0.5, 0.5, 1, 14)), m, list.length]} castShadow receiveShadow frustumCulled={false} />
  );
}

/** Soft shadows where things touch the platform: middle x and z, width, depth, turn. */
export function Ground({ list }: { list: [x: number, z: number, w: number, d: number, turn?: number][] }) {
  const m = useMats();
  const g = cached("ground", () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  // The box fills a bit over half of its picture, so the plane is that much larger.
  return (
    <>
      {list.map(([x, z, w, d, turn = 0], i) => (
        <mesh key={i} geometry={g} material={m.contact} position={[x, 0.003 + i * 0.0004, z]} rotation={[0, turn, 0]} scale={[w * 1.75, 1, d * 1.75]} renderOrder={-1} />
      ))}
    </>
  );
}

export interface Place {
  p: V3;
  s?: V3;
  r?: V3;
  color?: string;
}
/** One geometry placed many times in a single draw call. */
export function Many({ g, m, list, shadow = true }: { g: THREE.BufferGeometry; m: THREE.Material; list: Place[]; shadow?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    list.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.set(...(it.s ?? [1, 1, 1]));
      o.rotation.set(...(it.r ?? ZERO));
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
      if (it.color) ref.current!.setColorAt(i, c.set(it.color));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [list]);
  return <instancedMesh ref={ref} args={[g, m, list.length]} castShadow={shadow} receiveShadow={shadow} frustumCulled={false} />;
}
