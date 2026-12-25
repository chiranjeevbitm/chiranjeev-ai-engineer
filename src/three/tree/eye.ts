// The camera of the career tree. Drag turns it, wheel or pinch zooms, and it
// glides to whatever is picked. Every movement is eased, so nothing jumps.
import * as THREE from "three";
import { clamp, damp } from "../kit";

export const FOV = 32;
const TAN = Math.tan((FOV * Math.PI) / 360);
const TURN = Math.PI * 2;
const HOME = new THREE.Vector3(0, 2.62, 0);
const TALL = 6.3; // what has to fit, in the tree's own units
const WIDE = 5.6;

/** Pixels at the edges that panels lie over. */
export interface Insets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export class Eye {
  /** Where the mouse is, in pixels, or null when it is not over the picture. */
  mouse: { x: number; y: number } | null = null;
  dragging = false;

  private yaw = 0.5;
  private pitch = 0.05;
  private dist = 19;
  private look = HOME.clone();
  private shift = { x: 0, y: 0 };
  private goal = { yaw: 0, pitch: 0.08, near: 0, look: HOME.clone() };
  private zoom = 1;
  private spin = 0;
  private rest = 0; // seconds until it turns by itself again
  private placed = false;
  private insets: Insets = { left: 0, right: 0, top: 0, bottom: 0 };
  private still: boolean;

  /** `front` is what the first look is at, seen a little from the side. */
  constructor(still: boolean, front: THREE.Vector3) {
    this.still = still;
    this.goal.yaw = Math.atan2(front.x, front.z) + 0.3;
  }

  setInsets(i: Insets) {
    this.insets = i;
  }

  /** Back to the whole tree. */
  home() {
    this.goal.look.copy(HOME);
    this.goal.near = 0;
    this.goal.pitch = 0.08;
    this.zoom = 1;
    this.rest = 2.5;
  }

  /** Goes to `at`, seen from the side it faces, with about `span` units in view. */
  visit(at: THREE.Vector3, out: THREE.Vector3, span: number) {
    const yaw = Math.atan2(out.x, out.z) + 0.28;
    this.goal.yaw = yaw + Math.round((this.yaw - yaw) / TURN) * TURN; // the short way round
    this.goal.pitch = clamp(Math.asin(clamp(out.y, -1, 1)) * 0.35, 0.02, 0.4);
    this.goal.look.copy(at);
    this.goal.near = span;
    this.zoom = 1;
    this.spin = 0;
  }

  /** `tap` gets the position of a click that was not a drag. */
  bind(el: HTMLElement, tap: (x: number, y: number) => void): () => void {
    const down = new Map<number, { x: number; y: number }>();
    let travelled = 0;
    let last = 0;
    let gap = 0;
    const at = (e: PointerEvent | WheelEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const spread = () => {
      const [a, b] = [...down.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const onDown = (e: PointerEvent) => {
      if (e.button) return;
      el.setPointerCapture(e.pointerId);
      down.set(e.pointerId, at(e));
      if (down.size === 1) travelled = 0;
      else {
        travelled = 99;
        gap = spread();
      }
      last = e.timeStamp;
      this.spin = 0;
    };
    const onMove = (e: PointerEvent) => {
      const p = at(e);
      if (e.pointerType !== "touch") this.mouse = p;
      const from = down.get(e.pointerId);
      if (!from) return;
      down.set(e.pointerId, p);
      if (down.size > 1) {
        const now = spread();
        if (gap) this.scale(gap / now);
        gap = now;
        return;
      }
      const dx = p.x - from.x;
      const dy = p.y - from.y;
      travelled += Math.abs(dx) + Math.abs(dy);
      if (travelled < 6) return;
      this.dragging = true;
      const dt = Math.max(0.008, (e.timeStamp - last) / 1000);
      last = e.timeStamp;
      this.goal.yaw -= dx * 0.0062;
      this.goal.pitch = clamp(this.goal.pitch + dy * 0.004, -0.04, 1.1);
      this.spin = damp(this.spin, (-dx * 0.0062) / dt, 14, dt);
    };
    const onUp = (e: PointerEvent) => {
      if (!down.delete(e.pointerId)) return;
      if (down.size) return;
      // A finger that stopped before it was lifted throws nothing.
      if (e.timeStamp - last > 80) this.spin = 0;
      if (e.type === "pointerup" && travelled < 6) {
        const p = at(e);
        tap(p.x, p.y);
      }
      this.dragging = false;
      this.rest = 6;
    };
    const onLeave = () => (this.mouse = null);
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      this.scale(Math.exp(clamp(e.deltaY * (e.deltaMode ? 16 : 1), -120, 120) * (e.ctrlKey ? 0.008 : 0.0016)));
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("wheel", onWheel);
    };
  }

  private scale(by: number) {
    this.zoom = clamp(this.zoom * by, 0.3, 1.45);
    this.rest = 6;
  }

  update(camera: THREE.PerspectiveCamera, w: number, h: number, rawDt: number) {
    const dt = Math.min(rawDt, 0.05);
    const { left, right, top, bottom } = this.insets;
    const freeW = Math.max(120, w - left - right);
    const freeH = Math.max(120, h - top - bottom);
    const g = this.goal;
    const fit = g.near ? (g.near * h) / (2 * TAN * Math.min(freeW, freeH)) : Math.max((TALL * h) / (2 * TAN * freeH), (WIDE * h) / (2 * TAN * freeW)) + 0.8;

    if (!this.dragging) {
      g.yaw += this.spin * dt;
      this.spin = damp(this.spin, 0, 2.4, dt);
      this.rest -= dt;
      if (!this.still && !g.near && this.rest <= 0) g.yaw += 0.075 * dt * Math.min(1, -this.rest);
    }
    const dist = fit * this.zoom;
    const cx = (left - right) / 2;
    const cy = (top - bottom) / 2;
    if (!this.placed || this.still) {
      if (!this.placed) this.yaw = g.yaw + (this.still ? 0 : 0.9);
      this.placed = true;
      this.dist = this.still ? dist : dist * 1.12;
      this.shift = { x: cx, y: cy };
    }
    const quick = this.dragging ? 16 : 3.1;
    this.yaw = this.still ? g.yaw : damp(this.yaw, g.yaw, this.dragging || Math.abs(this.spin) > 0.05 ? 16 : 2.6, dt);
    this.pitch = damp(this.pitch, g.pitch, this.still ? 1e3 : quick, dt);
    this.dist = damp(this.dist, dist, this.still ? 1e3 : 3.1, dt);
    const l = this.look;
    const ease = this.still ? 1e3 : 3.1;
    l.set(damp(l.x, g.look.x, ease, dt), damp(l.y, g.look.y, ease, dt), damp(l.z, g.look.z, ease, dt));
    this.shift.x = damp(this.shift.x, cx, 4, dt);
    this.shift.y = damp(this.shift.y, cy, 4, dt);

    const flat = Math.cos(this.pitch) * this.dist;
    camera.position.set(l.x + Math.sin(this.yaw) * flat, Math.max(0.35, l.y + Math.sin(this.pitch) * this.dist), l.z + Math.cos(this.yaw) * flat);
    camera.lookAt(l);
    camera.setViewOffset(w, h, -this.shift.x, -this.shift.y, w, h);
    camera.updateMatrixWorld();
  }
}
