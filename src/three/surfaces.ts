// Cached geometry, bent tubes and canvas-drawn surfaces for the 3D scenes.
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./kit";

const cache = new Map<string, THREE.BufferGeometry>();
export function cached(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = cache.get(key);
  if (!g) cache.set(key, (g = make()));
  return g;
}

export function tube(pts: V3[], radius: number, closed = false): THREE.BufferGeometry {
  return cached(`tube${pts}|${radius}|${closed}`, () => {
    const curve = new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v)), closed);
    return new THREE.TubeGeometry(curve, pts.length * 14, radius, 12, closed);
  });
}

export type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;

export function paint(w: number, h: number, draw: Draw): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A printed or painted surface: lit like the object it sits on. */
export function usePrint(w: number, h: number, draw: Draw, roughness = 0.6, metalness = 0): THREE.MeshStandardMaterial {
  // The drawing is fixed for the life of the component.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: paint(w, h, draw), roughness, metalness }), []);
  useEffect(
    () => () => {
      mat.map?.dispose();
      mat.dispose();
    },
    [mat],
  );
  return mat;
}

export const SANS = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";

export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
