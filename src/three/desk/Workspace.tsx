// Desk, chair, laptop and the things on the desk. Real-world sizes, in metres;
// the developer sits at the origin facing +z, table top at 0.74.
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { DeskMats } from "./materials";
import { onStage, type V3 } from "../kit";
import { Baked } from "../bake";
import { Lamp, Leaves, Notebook, Phone } from "./DeskThings";
import type { DeskLink } from "./link";
import { NOTEBOOK } from "./page";
import { MacBook } from "./MacBook";
import { MUG_AT } from "./developerRig";

export const TABLE_Y = 0.74;

const rbox = (w: number, h: number, d: number, r: number, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, r);

/** A cushion or backrest: a rounded box bent around the person. */
function bent(w: number, h: number, d: number, r: number, bendX: number, bendY = 0) {
  const g = new RoundedBoxGeometry(w, h, d, 10, r);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2);
    const y = p.getY(i) / (h / 2);
    p.setZ(i, p.getZ(i) + x * x * bendX + (y > 0 ? y * y : y * y * 0.6) * bendY);
  }
  g.computeVertexNormals();
  return g;
}

function leafGeometry() {
  const g = new THREE.PlaneGeometry(0.055, 0.24, 4, 10);
  g.translate(0, 0.12, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = p.getY(i) / 0.24;
    const half = Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88)) ** 0.8;
    p.setX(i, p.getX(i) * half);
    p.setZ(i, v * v * 0.11 + Math.abs(p.getX(i)) * 0.35);
  }
  g.computeVertexNormals();
  return g;
}

function useGeos() {
  const geos = useMemo(() => {
    const mug = new THREE.LatheGeometry(
      [
        [0, 0],
        [0.034, 0],
        [0.039, 0.004],
        [0.041, 0.02],
        [0.041, 0.09],
        [0.0395, 0.092],
        [0.038, 0.09],
        [0.0375, 0.012],
        [0, 0.01],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      40,
    );
    const pot = new THREE.LatheGeometry(
      [
        [0, 0],
        [0.05, 0],
        [0.056, 0.006],
        [0.07, 0.11],
        [0.068, 0.114],
        [0.063, 0.11],
        [0.06, 0.095],
        [0, 0.095],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      40,
    );
    return {
      top: rbox(1.5, 0.032, 0.72, 0.012),
      leg: rbox(0.045, 0.71, 0.045, 0.01, 2),
      foot: rbox(0.045, 0.03, 0.66, 0.01, 2),
      beam: rbox(1.2, 0.05, 0.03, 0.01, 2),
      seat: bent(0.5, 0.085, 0.48, 0.04, 0),
      back: bent(0.46, 0.56, 0.05, 0.024, 0.075, -0.035),
      arm: rbox(0.06, 0.028, 0.26, 0.013),
      tube: new THREE.CylinderGeometry(1, 1, 1, 24),
      spoke: rbox(0.05, 0.03, 0.3, 0.013, 3),
      wheel: new THREE.CapsuleGeometry(0.022, 0.024, 6, 16),
      mug,
      handle: new THREE.TorusGeometry(0.026, 0.0055, 12, 28, Math.PI * 1.15),
      coffee: new THREE.CircleGeometry(0.0375, 32),
      pot,
      soil: new THREE.CircleGeometry(0.062, 24),
      leaf: leafGeometry(),
      book: rbox(0.16, 0.014, 0.22, 0.004, 2),
      phone: rbox(0.072, 0.008, 0.148, 0.0036, 3),
      blob: new THREE.PlaneGeometry(1, 1),
    };
  }, []);
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);
  return geos;
}

const CODE = [
  [
    ["#c792ea", 5],
    ["#82aaff", 9],
    ["#d6deeb", 7],
  ],
  [
    ["", 2],
    ["#7fdbca", 8],
    ["#d6deeb", 3],
    ["#ecc48d", 12],
  ],
  [
    ["", 2],
    ["#c792ea", 6],
    ["#82aaff", 11],
  ],
  [
    ["", 4],
    ["#7fdbca", 6],
    ["#f78c6c", 4],
    ["#d6deeb", 8],
  ],
  [
    ["", 4],
    ["#637777", 18],
  ],
  [
    ["", 4],
    ["#82aaff", 10],
    ["#ecc48d", 9],
  ],
  [
    ["", 2],
    ["#d6deeb", 2],
  ],
  [
    ["", 2],
    ["#c792ea", 6],
    ["#d6deeb", 12],
  ],
  [["#d6deeb", 2]],
] as [string, number][][];

/** An editor on the laptop, with code being written. Redrawn a few times a second. */
function useEditor() {
  const ed = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 324;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const g = canvas.getContext("2d")!;
    const draw = (typed: number, passed = false) => {
      g.fillStyle = "#0b1622";
      g.fillRect(0, 0, 512, 324);
      g.fillStyle = "#101f2e";
      g.fillRect(0, 0, 92, 324);
      g.fillStyle = "#26394b";
      for (let i = 0; i < 9; i++) g.fillRect(14, 20 + i * 24, 34 + ((i * 17) % 30), 6);
      const perLine = 34;
      const total = Math.floor(typed / perLine);
      const first = Math.max(0, total - 9);
      for (let row = 0; row <= total - first; row++) {
        const line = CODE[(first + row) % CODE.length];
        let left = row === total - first ? typed % perLine : perLine;
        let x = 112;
        for (const [color, n] of line) {
          const w = Math.min(n, left);
          if (w <= 0) break;
          if (color) {
            g.fillStyle = color;
            g.beginPath();
            g.roundRect(x, 22 + row * 30, w * 9, 9, 4);
            g.fill();
          }
          x += n * 9 + 9;
          left -= n;
        }
      }
      if (passed) {
        g.fillStyle = "#14532d";
        g.beginPath();
        g.roundRect(176, 118, 262, 88, 16);
        g.fill();
        g.strokeStyle = "#4ade80";
        g.lineWidth = 9;
        g.lineCap = g.lineJoin = "round";
        g.beginPath();
        g.moveTo(202, 163);
        g.lineTo(217, 178);
        g.lineTo(243, 147);
        g.stroke();
        g.fillStyle = "#dcfce7";
        g.font = "600 27px system-ui, sans-serif";
        g.fillText("Tests passed", 262, 172);
      }
      tex.needsUpdate = true;
    };
    draw(260);
    return { tex, draw };
  }, []);
  useEffect(() => () => ed.tex.dispose(), [ed]);
  return ed;
}

const PLANT_AT: V3 = [-0.66, TABLE_Y, 0.45];
const LAPTOP_AT: V3 = [0, TABLE_Y, 0.52];

export function Workspace({ m, still, link, dark, staged }: { m: DeskMats; still: boolean; link: DeskLink; dark: boolean; staged: boolean }) {
  const g = useGeos();
  const editor = useEditor();
  const root = useRef<THREE.Group>(null);
  const last = useRef(0);
  const typed = useRef(260);
  const run = useRef({ seen: 0, t: 99, passed: false });
  const own = useMemo(
    () => ({
      coffee: new THREE.MeshStandardMaterial({ color: "#3a2214", roughness: 0.2 }),
      soil: new THREE.MeshStandardMaterial({ color: "#3b2f26", roughness: 1 }),
      cover: new THREE.MeshStandardMaterial({ color: "#2f5d50", roughness: 0.7 }),
    }),
    [],
  );
  useEffect(
    () => () => {
      Object.values(own).forEach((x) => x.dispose());
    },
    [own],
  );

  useFrame((state) => {
    if (still) return;
    const t = state.clock.elapsedTime;
    if (t < last.current) last.current = 0; // the clock restarts when the canvas wakes up
    if (t - last.current < 0.11 || !onStage(root.current)) return;
    last.current = t;
    // A click on the laptop: a burst of code, then the tests run through.
    const r = run.current;
    if (link.clicks.laptop !== r.seen) {
      r.seen = link.clicks.laptop;
      r.t = 0;
    }
    r.t += 0.11;
    const passed = r.t > 4 && r.t < 7.5;
    if (passed !== r.passed) {
      r.passed = passed;
      editor.draw(typed.current, passed);
    }
    if (link.typing < 0.4 || passed) return; // the code grows only while the hands type
    typed.current += r.t < 4 ? 5 : 1;
    editor.draw(typed.current);
  });

  return (
    <group ref={root}>
      {/* on the desk; the developer picks the mug up now and then */}
      <group ref={link.hold("mug")} position={MUG_AT}>
        <mesh geometry={g.mug} material={m.ceramic} castShadow receiveShadow />
        <mesh geometry={g.handle} material={m.ceramic} position={[0.026, 0.046, 0.0317]} rotation={[0, -0.884, -Math.PI * 0.575]} castShadow />
        <mesh geometry={g.coffee} material={own.coffee} position={[0, 0.078, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      </group>
      <Notebook link={link} />
      <Phone m={m} link={link} body={g.phone} />
      <Leaves m={m} link={link} leaf={g.leaf} />
      <Lamp m={m} dark={dark} link={link} staged={staged} />
      {/* stand where the still things below are, to be found by a click */}
      <group ref={link.hold("laptop")} position={LAPTOP_AT} />
      <group ref={link.hold("plant")} position={PLANT_AT} />
      <Baked>
        {/* desk */}
        <group position={[0, 0, 0.58]}>
          <mesh geometry={g.top} material={m.oak} position={[0, TABLE_Y - 0.016, 0]} castShadow receiveShadow />
          {[-0.62, 0.62].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <mesh geometry={g.leg} material={m.steel} position={[0, 0.365, 0]} castShadow />
              <mesh geometry={g.foot} material={m.steel} position={[0, 0.015, 0]} castShadow />
            </group>
          ))}
          <mesh geometry={g.beam} material={m.steel} position={[0, 0.69, 0]} castShadow />
        </group>

        <group position={LAPTOP_AT}>
          <MacBook screen={editor.tex} />
        </group>

        <mesh geometry={g.book} material={own.cover} position={[NOTEBOOK.at.x, TABLE_Y + 0.007, NOTEBOOK.at.z]} rotation={[0, NOTEBOOK.turn, 0]} castShadow receiveShadow />
        <group position={PLANT_AT} scale={0.74}>
          <mesh geometry={g.pot} material={m.ceramic} castShadow receiveShadow />
          <mesh geometry={g.soil} material={own.soil} position={[0, 0.097, 0]} rotation={[-Math.PI / 2, 0, 0]} />
        </group>
        {/* chair */}
        <group position={[0, 0, -0.02]}>
          <mesh geometry={g.seat} material={m.fabric} position={[0, 0.42, 0.06]} castShadow receiveShadow />
          <mesh geometry={g.back} material={m.fabric} position={[0, 0.83, -0.235]} rotation={[-0.09, 0, 0]} castShadow receiveShadow />
          <mesh geometry={g.beam} material={m.steel} position={[0, 0.55, -0.24]} rotation={[0.1, 0, Math.PI / 2]} scale={[0.26, 1, 0.7]} castShadow />
          <mesh geometry={g.tube} material={m.steel} position={[0, 0.37, -0.07]} rotation={[Math.PI / 2, 0, 0]} scale={[0.028, 0.34, 0.016]} castShadow />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.285, 0, 0.02]}>
              <mesh geometry={g.arm} material={m.plastic} position={[0, 0.63, 0]} castShadow />
              <mesh geometry={g.tube} material={m.steel} position={[0, 0.51, -0.02]} scale={[0.013, 0.22, 0.013]} castShadow />
              <mesh geometry={g.tube} material={m.steel} position={[-s * 0.05, 0.395, -0.02]} rotation={[0, 0, Math.PI / 2]} scale={[0.013, 0.13, 0.013]} castShadow />
            </group>
          ))}
          <mesh geometry={g.tube} material={m.alu} position={[0, 0.24, 0.02]} scale={[0.024, 0.28, 0.024]} castShadow />
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2 + 0.3;
            return (
              <group key={i} position={[0, 0, 0.02]} rotation={[0, a, 0]}>
                <mesh geometry={g.spoke} material={m.steel} position={[0, 0.085, 0.15]} rotation={[0.09, 0, 0]} castShadow />
                <mesh geometry={g.wheel} material={m.plastic} position={[0, 0.026, 0.29]} rotation={[0, 0, Math.PI / 2]} castShadow />
              </group>
            );
          })}
        </group>
      </Baked>
    </group>
  );
}
