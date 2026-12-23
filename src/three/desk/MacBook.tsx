// A 14-inch MacBook in its real size: machined aluminium, a black keyboard with
// legends, a large glass trackpad and a thin-bezel display. Built facing -z,
// toward the person using it; the hinge is on the far side.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

const W = 0.3126;
const D = 0.2212;
const BASE_H = 0.0115;
const LID_H = 0.0042;
const OPEN = 0.32; // how far the display leans back from upright, in radians
const DISPLAY = { w: 0.302, h: 0.196 };

/** A plate with rounded corners and a fine chamfer, lying flat. */
function plate(w: number, d: number, h: number, r: number, bevel: number) {
  const x = w / 2 - bevel;
  const y = d / 2 - bevel;
  const s = new THREE.Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

function canvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const ROWS: [string, number][][] = [
  [["esc", 1.5], ..."◦◦◦◦◦◦◦◦◦◦◦◦".split("").map((k): [string, number] => [k, 1]), ["", 1]],
  [..."`1234567890-=".split("").map((k): [string, number] => [k, 1]), ["delete", 1.5]],
  [["tab", 1.5], ..."QWERTYUIOP[]\\".split("").map((k): [string, number] => [k, 1])],
  [["caps", 1.75], ..."ASDFGHJKL;'".split("").map((k): [string, number] => [k, 1]), ["return", 1.75]],
  [["shift", 2.25], ..."ZXCVBNM,./".split("").map((k): [string, number] => [k, 1]), ["shift", 2.25]],
  [["fn", 1], ["⌃", 1], ["⌥", 1], ["⌘", 1.25], ["", 5], ["⌘", 1.25], ["⌥", 1], ["◂", 1], ["▴▾", 1], ["▸", 1]],
];

/** The whole keyboard as one picture: some eighty keys for a single quad. */
const keyboard = () =>
  canvas(1024, 404, (g) => {
    g.fillStyle = "#0a0b0c";
    g.beginPath();
    g.roundRect(0, 0, 1024, 404, 14);
    g.fill();
    g.textAlign = "center";
    g.textBaseline = "middle";
    ROWS.forEach((row, r) => {
      const unit = 1016 / row.reduce((n, [, w]) => n + w, 0);
      let x = 4;
      for (const [label, w] of row) {
        const y = 4 + r * 66;
        const cap = g.createLinearGradient(0, y, 0, y + 60);
        cap.addColorStop(0, "#25272a");
        cap.addColorStop(1, "#1a1c1e");
        g.fillStyle = cap;
        g.beginPath();
        g.roundRect(x + 3, y + 3, w * unit - 6, 60, 9);
        g.fill();
        g.fillStyle = "#c9cdd1";
        g.font = `${label.length > 1 ? 13 : 22}px system-ui, sans-serif`;
        g.fillText(label, x + (w * unit) / 2, y + 34);
        x += w * unit;
      }
    });
  });

const speaker = () =>
  canvas(48, 404, (g) => {
    g.fillStyle = "#6e7276";
    for (let y = 6; y < 400; y += 9) for (let x = 6; x < 46; x += 9) g.fillRect(x, y, 3, 3);
  });

/** The mark on the lid, a slightly brighter polish than the metal around it. */
const mark = () =>
  canvas(128, 128, (g) => {
    g.fillStyle = "#fff";
    g.beginPath();
    g.moveTo(64, 43);
    g.bezierCurveTo(72, 38, 84, 35, 94, 42);
    g.bezierCurveTo(108, 54, 104, 84, 92, 101);
    g.bezierCurveTo(83, 114, 76, 111, 64, 107);
    g.bezierCurveTo(52, 111, 45, 114, 36, 101);
    g.bezierCurveTo(24, 84, 20, 54, 34, 42);
    g.bezierCurveTo(44, 35, 56, 38, 64, 43);
    g.fill();
    g.beginPath();
    g.moveTo(63, 35);
    g.bezierCurveTo(62, 22, 71, 13, 82, 11);
    g.bezierCurveTo(83, 24, 74, 34, 63, 35);
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    g.arc(110, 62, 17, 0, Math.PI * 2);
    g.fill();
  });

export function MacBook({ screen }: { screen: THREE.Texture }) {
  const a = useMemo(() => {
    const flat = (map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.6, ...o });
    return {
      geo: {
        base: plate(W, D, BASE_H, 0.0105, 0.0012),
        lid: plate(W, D * 0.985, LID_H, 0.0105, 0.0011),
        glass: plate(W - 0.003, D * 0.985 - 0.003, 0.0006, 0.0095, 0.0002),
        pad: plate(0.13, 0.0805, 0.0006, 0.004, 0.0002),
        hinge: new THREE.CylinderGeometry(0.0042, 0.0042, W * 0.8, 20).rotateZ(Math.PI / 2),
        quad: new THREE.PlaneGeometry(1, 1),
      },
      mat: {
        metal: new THREE.MeshStandardMaterial({ color: "#d3d6da", metalness: 0.55, roughness: 0.42 }),
        pad: new THREE.MeshStandardMaterial({ color: "#c0c4c8", metalness: 0.4, roughness: 0.22 }),
        black: new THREE.MeshStandardMaterial({ color: "#050506", roughness: 0.16 }),
        keys: flat(keyboard()),
        holes: flat(speaker()),
        mark: flat(mark(), { color: "#3c4044", metalness: 0.9, roughness: 0.15 }),
        display: new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }),
      },
    };
  }, [screen]);
  useEffect(
    () => () => {
      Object.values(a.geo).forEach((g) => g.dispose());
      [a.mat.keys, a.mat.holes, a.mat.mark].forEach((m) => m.map?.dispose());
      Object.values(a.mat).forEach((m) => m.dispose());
    },
    [a],
  );
  const { geo, mat } = a;
  const top = 0.0016 + BASE_H;
  return (
    <group>
      <mesh geometry={geo.base} material={mat.metal} position={[0, 0.0016, 0]} castShadow receiveShadow />
      <mesh geometry={geo.quad} material={mat.keys} position={[0, top + 0.0003, 0.038]} rotation={[-Math.PI / 2, 0, Math.PI]} scale={[0.274, 0.108, 1]} receiveShadow />
      {[-0.1465, 0.1465].map((x) => (
        <mesh key={x} geometry={geo.quad} material={mat.holes} position={[x, top + 0.0003, 0.038]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.0125, 0.105, 1]} />
      ))}
      <mesh geometry={geo.pad} material={mat.pad} position={[0, top, -0.0645]} receiveShadow />
      <mesh geometry={geo.hinge} material={mat.black} position={[0, top - 0.001, D / 2 - 0.004]} />
      {/* the lid, built flat and stood up on its hinge */}
      <group position={[0, top + 0.001, D / 2 - 0.003]} rotation={[Math.PI / 2 + OPEN, 0, 0]}>
        <group position={[0, 0, -D * 0.4925 - 0.002]}>
          <mesh geometry={geo.lid} material={mat.metal} castShadow receiveShadow />
          <mesh geometry={geo.glass} material={mat.black} position={[0, -0.0004, 0]} />
          <mesh geometry={geo.quad} material={mat.display} position={[0, -0.0007, -0.002]} rotation={[Math.PI / 2, 0, Math.PI]} scale={[DISPLAY.w, DISPLAY.h, 1]} />
          <mesh geometry={geo.quad} material={mat.mark} position={[0, LID_H + 0.0003, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.038, 0.038, 1]} />
        </group>
      </group>
    </group>
  );
}
