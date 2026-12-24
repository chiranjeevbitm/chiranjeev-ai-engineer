// The notebook page: where the pen goes, and the ink it leaves. Both come from
// the same curve, so a stroke always appears right under the tip.
import * as THREE from "three";

/** The notebook on the desk, in metres. */
export const NOTEBOOK = { at: new THREE.Vector3(-0.45, 0.74, 0.43), turn: 0.2, w: 0.16, d: 0.22, h: 0.014 };

const PX = 2600; // pixels per metre
export const LINES = 7;
const LINE = { from: 0.062, length: 0.1, first: 0.047, gap: 0.0185 };

/** Point on the page after `s` lines of writing; metres from the middle, x to the writer's left. */
export function stroke(s: number, out: { x: number; z: number; up: number }) {
  const row = Math.floor(s) % LINES;
  const f = s - Math.floor(s);
  const w = Math.min(1, f / 0.88); // the rest of the time goes into moving to the next line
  const back = f > 0.88 ? (f - 0.88) / 0.12 : 0;
  const ease = back * back * (3 - 2 * back);
  const k = w * 22 + row * 2.1; // letters
  const letter = Math.sin(Math.floor(k) * 12.9 + row * 7.3); // each a little different
  const tall = (letter > 0.55 ? 0.0034 : 0.0017 + 0.0005 * letter) * Math.sin(Math.PI * (k % 1)) ** 0.5 * (1 - back);
  const end = Math.max(0.55, 1 - ((row * 37) % 10) / 24); // lines end where they like
  const x = LINE.from - LINE.length * end * w - Math.sin(k * 6.283 + 1.1 + letter) * 0.0015 * (1 - back);
  out.x = x + (LINE.from - x) * ease;
  out.z = LINE.first - row * LINE.gap + Math.sin(k * 6.283 - 0.6) * tall - LINE.gap * ease * (row < LINES - 1 ? 1 : 0);
  // Off the paper between words and on the way to the next line.
  const word = (k * 0.31) % 1;
  out.up = back > 0 ? Math.sin(Math.PI * back) : word > 0.86 ? Math.sin(((word - 0.86) / 0.14) * Math.PI) * 0.25 : 0;
  return out;
}

export class Page {
  private canvas = document.createElement("canvas");
  readonly texture: THREE.CanvasTexture;
  /** Lines written so far. */
  written = 2.86;
  private inked = 0;

  constructor() {
    this.canvas.width = Math.round(NOTEBOOK.w * PX);
    this.canvas.height = Math.round(NOTEBOOK.d * PX);
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.blank();
    this.ink(this.written);
  }

  private blank() {
    const g = this.canvas.getContext("2d")!;
    const { width, height } = this.canvas;
    g.fillStyle = "#fbf8f0";
    g.fillRect(0, 0, width, height);
    g.fillStyle = "#c9d6e6";
    for (let i = 0; i < LINES; i++) g.fillRect(18, height / 2 - (LINE.first - i * LINE.gap - 0.0034) * PX, width - 36, 1.5);
    g.fillStyle = "#e3a7a0";
    g.fillRect(width / 2 - 0.066 * PX, 0, 1.5, height);
  }

  /** Writes on to `s` lines; a full page is turned. */
  ink(s: number) {
    if (Math.floor(s / LINES) > Math.floor(this.inked / LINES)) {
      this.blank();
      this.inked = Math.floor(s / LINES) * LINES;
    }
    if (s <= this.inked) return;
    const g = this.canvas.getContext("2d")!;
    const { width, height } = this.canvas;
    g.strokeStyle = "#1f3a68";
    g.lineWidth = 2.2;
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    const p = { x: 0, z: 0, up: 0 };
    let down = false;
    const steps = Math.max(1, Math.ceil((s - this.inked) * 640));
    for (let i = 0; i <= steps; i++) {
      stroke(this.inked + ((s - this.inked) * i) / steps, p);
      const x = width / 2 - p.x * PX;
      const y = height / 2 - p.z * PX;
      if (p.up > 0.02) down = false;
      else if (down) g.lineTo(x, y);
      else {
        g.moveTo(x, y);
        down = true;
      }
    }
    g.stroke();
    this.inked = this.written = s;
    this.texture.needsUpdate = true;
  }
}
