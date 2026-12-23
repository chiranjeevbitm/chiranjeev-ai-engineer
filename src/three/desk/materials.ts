// Materials for the desk scene. Physically based, lit mostly by the studio
// environment map, so the surfaces read as real oak, steel, glass and fabric.
import * as THREE from "three";

export interface DeskMats {
  oak: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  alu: THREE.MeshStandardMaterial;
  fabric: THREE.MeshStandardMaterial;
  plastic: THREE.MeshStandardMaterial;
  ceramic: THREE.MeshPhysicalMaterial;
  paper: THREE.MeshStandardMaterial;
  leaf: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  fin: THREE.MeshStandardMaterial;
  windowLit: THREE.MeshBasicMaterial;
  sign: THREE.MeshStandardMaterial;
  dot: THREE.MeshStandardMaterial;
  lamp: THREE.MeshBasicMaterial;
}

/** Fine wood grain, drawn once. */
export function grain(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#c9a27a";
  g.fillRect(0, 0, c.width, c.height);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const y = rnd() * 256;
    g.strokeStyle = `rgba(${90 + rnd() * 40},${55 + rnd() * 30},25,${0.03 + rnd() * 0.09})`;
    g.lineWidth = 0.5 + rnd() * 2.2;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(300, y + (rnd() - 0.5) * 16, 700, y + (rnd() - 0.5) * 16, 1024, y + (rnd() - 0.5) * 8);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** One office window: ceiling light at the top, a hint of blinds, darker toward the floor. */
function office(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 160;
  const g = c.getContext("2d")!;
  const v = g.createLinearGradient(0, 0, 0, 160);
  v.addColorStop(0, "#ffffff");
  v.addColorStop(0.35, "#d8d8d8");
  v.addColorStop(1, "#8d8d8d");
  g.fillStyle = v;
  g.fillRect(0, 0, 128, 160);
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.fillRect(18, 10, 92, 7);
  g.fillStyle = "rgba(0,0,0,0.05)";
  for (let y = 30; y < 74; y += 7) g.fillRect(0, y, 128, 2);
  g.fillStyle = "rgba(0,0,0,0.2)";
  g.fillRect(0, 126, 128, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function makeDeskMats(): DeskMats {
  const std = (color: string, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  return {
    oak: new THREE.MeshStandardMaterial({ map: grain(), roughness: 0.55 }),
    steel: std("#23272b", 0.45, 0.7),
    alu: std("#c3c7cb", 0.32, 0.95),
    fabric: std("#3a4047", 0.95),
    plastic: std("#1d2024", 0.5),
    ceramic: new THREE.MeshPhysicalMaterial({ color: "#f3f1ec", roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    paper: std("#f4f2ec", 0.9),
    leaf: new THREE.MeshStandardMaterial({ color: "#4f7a4a", roughness: 0.6, side: THREE.DoubleSide }),
    concrete: std("#e9ebec", 0.85),
    glass: std("#8fa7b5", 0.08, 0.85),
    fin: std("#f5f6f7", 0.5, 0.1),
    windowLit: new THREE.MeshBasicMaterial({ map: office(), transparent: true, toneMapped: false }),
    sign: std("#111315", 0.4, 0.1),
    dot: std("#86bc25", 0.35),
    lamp: new THREE.MeshBasicMaterial({ color: "#fff3d6", toneMapped: false }),
  };
}

/** Day or dusk. Colours change in place; nothing recompiles. */
export function paintDeskMats(m: DeskMats, dark: boolean) {
  m.concrete.color.set(dark ? "#4a5058" : "#e9ebec");
  m.fin.color.set(dark ? "#6a727b" : "#f7f8f9");
  m.glass.color.set(dark ? "#1d2831" : "#8fa7b5");
  m.steel.color.set(dark ? "#30363c" : "#23272b");
  m.fabric.color.set(dark ? "#4a525b" : "#3a4047");
  m.sign.color.set(dark ? "#ffffff" : "#111315");
  m.sign.emissive.set(dark ? "#ffffff" : "#000000");
  m.sign.emissiveIntensity = dark ? 0.55 : 0;
  m.dot.emissive.set("#86bc25");
  m.dot.emissiveIntensity = dark ? 0.9 : 0.15;
  m.windowLit.opacity = dark ? 0.92 : 0.5;
}

export function disposeDeskMats(m: DeskMats) {
  m.oak.map?.dispose();
  m.windowLit.map?.dispose();
  Object.values(m).forEach((x) => (x as THREE.Material).dispose());
}
