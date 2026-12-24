// Lets a visitor reach into the picture: the figure's eyes follow the cursor
// while it is near him, and the things on the desk can be clicked. The canvas
// lies behind the page and gets no events of its own, so this listens on the
// window and leaves everything alone that belongs to a link, button or dialog.
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { onStage } from "../kit";
import { scrollRoot } from "../../lib/scroll";
import type { DeskLink, Part } from "./link";

const TIPS: Record<Part, string> = {
  mug: "Take a sip",
  notebook: "Write a line",
  laptop: "Run the code",
  lamp: "Switch the lamp",
  phone: "Check the phone",
  plant: "Brush the leaves",
  face: "Say hi",
  body: "Get a wave",
};

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));

/** Where each part can be hit, in metres, in its own space. */
const AREAS: [Part, THREE.Box3][] = [
  ["mug", box(-0.05, 0, -0.05, 0.06, 0.1, 0.06)],
  ["notebook", box(-0.085, 0, -0.115, 0.085, 0.03, 0.115)],
  ["laptop", box(-0.16, 0, -0.115, 0.16, 0.025, 0.115)],
  ["laptop", box(-0.16, 0, 0.1, 0.16, 0.225, 0.19)],
  ["lamp", box(-0.31, 0.385, -0.03, 0.03, 0.435, 0.03)],
  ["lamp", box(-0.025, 0, -0.025, 0.025, 0.4, 0.025)],
  ["lamp", box(-0.08, 0, -0.08, 0.08, 0.02, 0.08)],
  ["phone", box(-0.045, -0.005, -0.08, 0.045, 0.02, 0.08)],
  ["plant", box(-0.1, 0, -0.1, 0.1, 0.26, 0.1)],
  ["body", box(-0.25, 0.76, -0.2, 0.25, 1.24, 0.22)],
];
const FACE_R = 0.125;
const TAKEN = "a, button, input, select, textarea, label, summary, dialog, iframe, nav, header, [role=button], [role=dialog]";

interface Props {
  link: DeskLink;
  dark: boolean;
  /** How near the cursor has to come, in metres from the face. */
  reach: number;
}

export function Touch({ link, dark, reach }: Props) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const ray = new THREE.Raycaster();
    const local = new THREE.Ray();
    const inverse = new THREE.Matrix4();
    const area = new THREE.Box3();
    const at = new THREE.Vector3();
    const toward = new THREE.Vector3();
    const plane = new THREE.Plane();
    const middle = new THREE.Vector3();
    const tip = document.createElement("div");
    tip.className = "desk-tip";
    tip.setAttribute("aria-hidden", "true");
    document.body.append(tip);
    let last: { part: Part | null; time: number } = { part: null, time: 0 };
    let shown: Part | null = null;

    /** Aims at the event's place in the room. Returns the part hit, if any, or missed by no more than `px`. */
    const aim = (e: MouseEvent, px: number): Part | null => {
      link.cursor.near = false;
      const desk = link.node("desk");
      if (!desk || !onStage(desk) || (e.target instanceof Element && e.target.closest(TAKEN))) return null;
      const { gl, camera, frameloop } = get();
      if (frameloop === "never") return null;
      const r = gl.domElement.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = 1 - ((e.clientY - r.top) / r.height) * 2;
      if (Math.abs(x) > 1 || Math.abs(y) > 1) return null;
      ray.setFromCamera(new THREE.Vector2(x, y), camera);
      const scale = desk.matrixWorld.getMaxScaleOnAxis();
      if (scale < 0.05 || ray.ray.distanceToPoint(link.face) > reach * scale) return null;

      // He looks at a point in the air between himself and the visitor.
      camera.getWorldDirection(toward).negate();
      plane.setFromNormalAndCoplanarPoint(toward, at.copy(link.face).addScaledVector(toward, 0.8 * scale));
      if (ray.ray.intersectPlane(plane, at)) {
        link.cursor.at.copy(at);
        link.cursor.near = true;
        link.cursor.moved = link.clock;
      }

      const fov = (camera as THREE.PerspectiveCamera).fov;
      const slack = (px * 2 * Math.tan((fov * Math.PI) / 360) * camera.position.distanceTo(link.face)) / r.height / scale;
      // What is really under the cursor wins; else the nearest near miss.
      const seek = (slack: number, byMiss: boolean) => {
        let hit: Part | null = null;
        let best = Infinity;
        const consider = (part: Part, p: THREE.Vector3 | null, middle: THREE.Vector3) => {
          if (!p) return;
          const d = byMiss ? ray.ray.distanceToPoint(middle) : p.distanceTo(ray.ray.origin);
          if (d < best) {
            best = d;
            hit = part;
          }
        };
        for (const [part, where] of AREAS) {
          const node = link.node(part === "body" ? "desk" : part);
          if (!node || (byMiss && part === "body")) continue;
          local.copy(ray.ray).applyMatrix4(inverse.copy(node.matrixWorld).invert());
          const p = local.intersectBox(area.copy(where).expandByScalar(slack), at);
          consider(part, p && p.applyMatrix4(node.matrixWorld), where.getCenter(middle).applyMatrix4(node.matrixWorld));
        }
        consider("face", ray.ray.intersectSphere(new THREE.Sphere(link.face, FACE_R * scale), at), link.face);
        return hit as Part | null;
      };
      const exact = seek(0, false);
      return exact && exact !== "body" ? exact : (seek(slack, true) ?? exact);
    };

    const show = (part: Part | null, e?: MouseEvent) => {
      if (part !== shown) {
        shown = part;
        const root = scrollRoot();
        if (root) root.style.cursor = part ? "pointer" : "";
        if (part) tip.textContent = TIPS[part];
        tip.toggleAttribute("data-on", !!part);
      }
      if (part && e) tip.style.transform = `translate3d(${Math.min(e.clientX + 14, window.innerWidth - 150)}px, ${e.clientY + 18}px, 0)`;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "touch") show(aim(e, 4), e);
    };
    const leave = () => {
      link.cursor.near = false;
      show(null);
    };
    // A double click would otherwise mark the nearest words on the page.
    const down = (e: MouseEvent) => {
      if (shown) e.preventDefault();
    };
    const click = (e: MouseEvent) => {
      const touch = (e as PointerEvent).pointerType === "touch";
      const part = aim(e, touch ? 14 : 4);
      if (touch) link.cursor.moved -= 3; // a tap holds his eyes only for a moment
      if (!part) return;
      // The second half of a double click is not a second wish.
      const again = part === last.part && e.timeStamp - last.time < 450;
      last = { part, time: e.timeStamp };
      if (!again) link.click(part, dark);
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("mousedown", down);
    window.addEventListener("click", click);
    window.addEventListener("blur", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      leave();
      tip.remove();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("click", click);
      window.removeEventListener("blur", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [get, link, dark, reach]);
  return null;
}
