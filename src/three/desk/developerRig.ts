// The rig behind the developer at the desk. The body plays recorded motion
// (see gestures.ts); on top of it the arms are solved so the hands land on the
// keys, trackpad and mug, the head and eyes follow what is being looked at, and
// the face blinks and reacts. Every change is eased, so gestures run together.
// Lengths are in centimetres, in the figure's own space.
import * as THREE from "three";
import type { GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clone as cloneRig } from "three/examples/jsm/utils/SkeletonUtils.js";
import { clamp, damp, seeded } from "../kit";
import { combHair, softenSkin } from "./skin";
import { ATTENTIVE, FACE, GESTURES, ROUTINE, type FaceShape, type Gesture, type GestureName, type Hand } from "./gestures";
import type { DeskLink, Part } from "./link";
import { LINES, NOTEBOOK, stroke } from "./page";
import MODEL from "../../assets/models/developer.glb?url";

export { MODEL };

export const withMeshopt = (loader: GLTFLoader) => {
  loader.setMeshoptDecoder(MeshoptDecoder);
};

/** Where the mug stands on the desk, in metres. */
export const MUG_AT = new THREE.Vector3(0.29, 0.74, 0.47);
const MUG_H = 9.2;
const MUG_R = 4.1;

const FADE = 0.85; // seconds from one gesture into the next

const v1 = new THREE.Vector3();
const v2 = new THREE.Vector3();
const v3 = new THREE.Vector3();
const v4 = new THREE.Vector3();
const v5 = new THREE.Vector3();
const v6 = new THREE.Vector3();
const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();
const q3 = new THREE.Quaternion();
const m1 = new THREE.Matrix4();
const e1 = new THREE.Euler();
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const IDENTITY = new THREE.Quaternion();

/** Minimum-jerk easing: how a relaxed arm speeds up and slows down. */
const ease = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * t * (10 - 15 * t + 6 * t * t);
};
/** Eased 0..1 between two moments. */
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/** Hand orientation from the direction of the fingers and the back of the hand. */
function facing(out: THREE.Quaternion, fingers: THREE.Vector3, back: THREE.Vector3) {
  const f = v1.copy(fingers).normalize();
  const up = v2.copy(back).addScaledVector(f, -back.dot(f)).normalize();
  return out.setFromRotationMatrix(m1.makeBasis(f, up, v3.crossVectors(f, up)));
}

interface Finger {
  bone: THREE.Bone;
  rest: THREE.Quaternion;
  finger: number;
  curl: number;
  joint: number;
}

/** Bend of each joint while holding a pen, thumb first. */
const PEN_GRIP = [[0.1, 0.25, 0.3], [0.62, 0.62, 0.3], [0.72, 0.85, 0.45], [0.8, 1, 0.55], [0.85, 1.05, 0.6]];
const THUMB_IN = 0.6;

/** The things a hand can take. */
interface Things {
  mug: MugPath;
  pen: PenPath;
}

class Arm {
  private thumb = 0;
  readonly sign: number;
  private bones: THREE.Bone[];
  private fingers: Finger[] = [];
  /** Hand-local frame (fingers, back of hand, side). */
  private frame: THREE.Quaternion;
  private pole: THREE.Vector3;
  private at: Hand = "keys";
  private along = 1;
  private travel = 0.8; // seconds to reach the next place
  private since = 0; // with the present job
  private held = 1; // 1 = solved, 0 = left to the recording
  private p = new THREE.Vector3();
  private q = new THREE.Quaternion();
  private p0 = new THREE.Vector3();
  private q0 = new THREE.Quaternion();
  private curl = [0, 0, 0, 0, 0];
  private tips: THREE.Bone[];
  /** Between the tips of thumb and forefinger, in the figure's space and as seen from the wrist. */
  readonly pinch = new THREE.Vector3();
  private pinchIn = new THREE.Vector3(11, 0, 0);

  readonly side: "L" | "R";
  private root: THREE.Object3D;

  constructor(side: "L" | "R", root: THREE.Object3D) {
    this.side = side;
    this.root = root;
    const sign = (this.sign = side === "L" ? 1 : -1);
    const bone = (n: string) => root.getObjectByName(`Bip01_${side}_${n}`) as THREE.Bone;
    this.bones = [bone("UpperArm"), bone("Forearm"), bone("Hand")];
    const hand = this.bones[2];
    const local = (n: string) => hand.worldToLocal(bone(n).getWorldPosition(new THREE.Vector3())).normalize();
    const f = local("Finger2");
    const across = local("Finger1").sub(local("Finger4")); // little finger to index
    const up = new THREE.Vector3().crossVectors(f, across).multiplyScalar(-sign).normalize(); // back of the hand
    const s = new THREE.Vector3().crossVectors(f, up).normalize();
    this.frame = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f, up, s)).invert();
    this.pole = new THREE.Vector3(sign * 0.75, -1, -0.35);
    this.tips = ["Finger01", "Finger02", "Finger11", "Finger12"].map(bone);
    for (let i = 0; i <= 4; i++) {
      ["", "1", "2"].forEach((j, joint) => {
        const b = bone(`Finger${i}${j}`);
        if (b) this.fingers.push({ bone: b, rest: b.quaternion.clone(), finger: i, joint, curl: 0.2 });
      });
    }
  }

  /** Where this hand should be right now for the job it has. */
  private goal(job: Hand, t: number, energy: number, { mug, pen }: Things, p: THREE.Vector3, q: THREE.Quaternion) {
    const { sign } = this;
    if (job === "pad") {
      const swipe = Math.sin(t * 2.3) * clamp(Math.sin(t * 0.8) * 3, 0, 1);
      p.set(sign * 3.2, 82, 28.6 + swipe * 1.5);
      facing(q, v4.set(-sign * 0.12, -0.16, 1), Y);
    } else if (job === "mug") {
      mug.grip(p, q);
    } else if (job === "pen") {
      // Wherever the fingertips have to be, seen from the wrist.
      q.copy(pen.hand);
      p.copy(pen.pinch).sub(v1.copy(this.pinchIn).applyQuaternion(q));
    } else if (job === "hi") {
      // Hand up beside the head, palm to the visitor, rocking from the elbow.
      const rock = Math.sin(this.since * 8.6) * (span(this.since, 0.5, 1) - span(this.since, 2.9, 3.6));
      p.set(sign * (33 - rock * 4.5), 118, 17);
      facing(q, v4.set(sign * (0.1 - rock * 0.3), 1, 0.12), v5.set(sign * 0.5, 0.1, -1));
    } else {
      const drift = Math.sin(t * 1.3 + (sign < 0 ? 1.7 : 0)) * 0.9 * energy;
      p.set(sign * 10.5 + drift, 82.4 + Math.sin(t * 5.1 + (sign < 0 ? 2.1 : 0)) * 0.35 * energy, 36);
      facing(q, v4.set(-sign * 0.2, -0.12, 1), Y);
    }
  }

  update(job: Hand, t: number, dt: number, energy: number, things: Things) {
    this.held = clamp(this.held + (job === "clip" ? -dt : dt) / FADE, 0, 1);
    if (job !== "clip" && job !== this.at) {
      this.p0.copy(this.p);
      this.q0.copy(this.q);
      // Coming back from a recording there is nothing to travel from.
      this.along = this.held < 0.05 ? 1 : 0;
      this.since = 0;
      this.goal(job, t, energy, things, this.p, this.q);
      this.travel = clamp(0.55 + this.p.distanceTo(this.p0) / 75, 0.75, 1.3); // farther takes longer
      this.at = job;
    }
    if (this.held === 0) return;
    this.along = Math.min(1, this.along + dt / this.travel);
    this.since += dt;
    this.goal(this.at, t, energy, things, this.p, this.q);
    const w = ease(this.held);
    if (this.along < 1) {
      const k = ease(this.along);
      this.p.lerpVectors(this.p0, this.p, k);
      this.q.copy(q1.slerpQuaternions(this.q0, q2.copy(this.q), k));
      this.p.y += Math.sin(Math.PI * k) * 2.6; // over the edge of the keyboard, not through it
    }
    const recorded = this.bones.map((b) => b.quaternion.clone());
    v5.copy(this.p).setY(this.p.y + Math.sin(Math.PI * w) * 2.5);
    this.solve(v5.clone());
    this.bones.forEach((b, i) => {
      q1.copy(b.quaternion);
      b.quaternion.copy(recorded[i]).slerp(q1, w);
    });
    this.pose(t, dt, energy, w, things);
    if (this.at === "pen") this.feel();
  }

  /** Finds the point between thumb and forefinger. */
  private feel() {
    this.bones[2].updateWorldMatrix(false, true);
    this.pinch.set(0, 0, 0);
    for (const [near, far] of [[0, 1], [2, 3]]) {
      // A fingertip lies about as far past the last joint as that joint past the one before.
      const a = this.tips[near].getWorldPosition(v1);
      const b = this.tips[far].getWorldPosition(v2);
      this.pinch.addScaledVector(b, 0.95).addScaledVector(a, -0.45);
    }
    this.root.worldToLocal(this.pinch);
    const wrist = this.root.worldToLocal(this.bones[2].getWorldPosition(v3));
    this.pinchIn.copy(this.pinch).sub(wrist).applyQuaternion(q1.copy(this.q).invert());
  }

  private solve(target: THREE.Vector3) {
    const [upper, fore, hand] = this.bones;
    const s = upper.getWorldPosition(new THREE.Vector3());
    const e = fore.getWorldPosition(new THREE.Vector3());
    const w = hand.getWorldPosition(new THREE.Vector3());
    const a = s.distanceTo(e);
    const b = e.distanceTo(w);
    const t = this.root.localToWorld(target);
    const reach = t.clone().sub(s);
    const d = Math.min(reach.length(), (a + b) * 0.995);
    reach.normalize();
    // Law of cosines gives how far along the shoulder-wrist line the elbow sits.
    const along = (a * a - b * b + d * d) / (2 * d);
    const out = Math.sqrt(Math.max(0, a * a - along * along));
    const pole = v1.copy(this.pole).transformDirection(this.root.matrixWorld);
    pole.addScaledVector(reach, -pole.dot(reach)).normalize();
    const elbow = s.clone().addScaledVector(reach, along).addScaledVector(pole, out);
    swing(upper, e.sub(s), elbow.clone().sub(s), 1);
    fore.getWorldPosition(e);
    swing(fore, hand.getWorldPosition(w).sub(e), t.sub(e), 1);
    this.root.getWorldQuaternion(q2).multiply(this.q).multiply(this.frame);
    hand.quaternion.copy(fore.getWorldQuaternion(q3).invert().multiply(q2));
  }

  private pose(t: number, dt: number, energy: number, w: number, { mug, pen }: Things) {
    const grip = this.at === "mug" ? mug.closed : 0;
    const write = this.at === "pen";
    const pad = this.at === "pad";
    for (const f of this.fingers) {
      const thumb = f.finger === 0;
      let base = [0.14, 0.36, 0.22][f.joint];
      if (this.at === "hi") base = [0.02, 0.1, 0.08][f.joint];
      if (pad) base = f.finger <= 2 ? [0.14, 0.28, 0.18][f.joint] : [0.3, 0.55, 0.35][f.joint];
      if (write) base = PEN_GRIP[f.finger][f.joint] - (f.finger < 2 ? (1 - pen.closed) * 0.14 : 0);
      if (f.joint === 0) this.curl[f.finger] = damp(this.curl[f.finger], grip, 10, dt);
      const g = this.curl[f.finger];
      // Each finger strikes on its own beat.
      const beat = Math.sin(t * (9.5 + f.finger * 1.35) + f.finger * 2.4 + (this.sign < 0 ? 1.1 : 0));
      const tap = thumb || this.at !== "keys" ? 0 : Math.max(0, beat) ** 3 * energy;
      let curl = thumb && !write ? 0.12 : base + tap * [0.3, -0.12, 0][f.joint];
      curl += ((thumb ? [0.05, 0.3, 0.4] : [0.42, 0.72, 0.42])[f.joint] - curl) * g;
      f.curl = damp(f.curl, curl, 30, dt); // no finger stops dead
      q2.copy(f.rest).multiply(q1.setFromAxisAngle(Z, f.curl));
      // The thumb swings round to face the fingers.
      if (f.finger === 0 && f.joint === 0) {
        this.thumb = damp(this.thumb, write ? THUMB_IN : 0.55 * g, 12, dt);
        q2.multiply(q1.setFromAxisAngle(Y, this.sign * this.thumb));
      }
      f.bone.quaternion.slerp(q2, w);
    }
  }
}

/** Turns `bone` by `amount` of the way from one world direction to another. */
function swing(bone: THREE.Bone, from: THREE.Vector3, to: THREE.Vector3, amount: number, limit = Math.PI) {
  q1.setFromUnitVectors(from.normalize(), to.normalize());
  const angle = 2 * Math.acos(clamp(q1.w, -1, 1));
  const k = angle > limit ? (amount * limit) / angle : amount;
  if (k < 1) q1.slerpQuaternions(IDENTITY, q1.clone(), k);
  bone.getWorldQuaternion(q2).premultiply(q1);
  bone.parent!.getWorldQuaternion(q3).invert();
  bone.quaternion.copy(q3.multiply(q2));
  bone.updateWorldMatrix(false, true);
}

/** The mug's journey: picked up, brought to the lips, tipped, set down again. */
class MugPath {
  readonly p = new THREE.Vector3();
  readonly q = new THREE.Quaternion();
  closed = 0; // how far the fingers have closed round it
  sip = 0; // 1 while drinking
  private rest = MUG_AT.clone().multiplyScalar(100);

  update(t: number, on: boolean, lips: THREE.Vector3) {
    if (!on) t = 99;
    this.closed = span(t, 0.65, 1.05) - span(t, 6.3, 6.7);
    const up = span(t, 1.05, 2.75) - span(t, 4.55, 6.25);
    this.sip = span(t, 2.5, 3.1) - span(t, 4.2, 4.8);
    // Turned toward the lips, and tipped only once it is there.
    q1.setFromAxisAngle(Y, -0.95 * up);
    this.q.setFromAxisAngle(X, -0.12 * up - 0.5 * this.sip).multiply(q1);
    // The near edge of the rim meets the lips.
    v1.set(0, MUG_H, -MUG_R).applyAxisAngle(X, -0.12 * up - 0.5 * this.sip);
    v2.copy(lips).sub(v1);
    v2.z += (1 - this.sip) * 3;
    v2.y -= (1 - this.sip) * 1.5;
    this.p.lerpVectors(this.rest, v2, up);
    this.p.y += Math.sin(Math.PI * up) * 4;
  }

  /** The hand that holds it, in the figure's space. */
  grip(p: THREE.Vector3, q: THREE.Quaternion) {
    const open = (1 - this.closed) * 1.6;
    p.set(7.3 + open, 5.2, -7.6 - open).applyQuaternion(this.q).add(this.p);
    facing(q3, v4.set(-0.22, -0.05, 1), v5.set(1, 0.12, 0.2));
    q.copy(this.q).multiply(q3);
  }
}

const PAGE_Y = (NOTEBOOK.at.y + NOTEBOOK.h) * 100 + 0.15;
const PEN_R = 0.45;
const HOLD = 3.4; // from the tip of the pen to the fingers
const WRITE = { from: 1.75, to: 6.3, lines: 1.4 };

/** A point of the page in the figure's space. */
function onPage(out: THREE.Vector3, x: number, y: number, z: number) {
  return out.set(x * 100, 0, z * 100).applyAxisAngle(Y, NOTEBOOK.turn).add(v6.set(NOTEBOOK.at.x * 100, PAGE_Y + y, NOTEBOOK.at.z * 100));
}

/** The pen's journey: picked up off the page, along the lines, laid down again. */
class PenPath {
  /** Where the fingertips go, and how the hand is held. */
  readonly pinch = new THREE.Vector3();
  readonly hand = new THREE.Quaternion();
  closed = 0;
  /** The pen itself: its tip and the way it points. */
  readonly tip = new THREE.Vector3();
  readonly dir = new THREE.Vector3();
  private restTip = new THREE.Vector3();
  private restDir = new THREE.Vector3(-0.28, 0, -0.96).normalize().applyAxisAngle(Y, NOTEBOOK.turn);
  private writeDir = new THREE.Vector3(-0.42, 0.78, -0.46).normalize();
  private writeHand = new THREE.Quaternion();
  private takeHand = new THREE.Quaternion();
  private spot = { x: 0, z: 0, up: 0 };
  /** Lines on the page when this turn began. */
  private begun = 0;

  constructor() {
    onPage(this.restTip, -0.022, PEN_R, 0.008);
    facing(this.writeHand, v4.set(0.42, -0.3, 0.85), v5.set(-0.5, 0.85, 0.05));
    facing(this.takeHand, v4.set(0.34, -0.72, 0.6), v5.set(-0.3, 0.6, 0.7));
    this.lay();
  }

  private lay() {
    this.tip.copy(this.restTip);
    this.dir.copy(this.restDir);
  }

  update(t: number, on: boolean, page: { written: number; ink(s: number): void }) {
    if (!on) t = 99;
    if (t < 0.2) {
      this.begun = Math.ceil(page.written);
      if (this.begun % LINES === LINES - 1) this.begun++; // no room for all of it: a new page
    }
    this.closed = span(t, 0.95, 1.2) - span(t, 7.15, 7.4);
    const up = span(t, 1.15, WRITE.from) - span(t, WRITE.to, 7.1);
    const s = this.begun + clamp((t - WRITE.from) / (WRITE.to - WRITE.from), 0, 0.999) * WRITE.lines;
    if (on && t > WRITE.from && t < WRITE.to) page.ink(s);
    stroke(s, this.spot);
    this.dir.lerpVectors(this.restDir, this.writeDir, up).normalize();
    onPage(v4, this.spot.x, this.spot.up * 0.8, this.spot.z);
    this.tip.lerpVectors(this.restTip, v4, up);
    this.tip.y += Math.sin(Math.PI * up) * 1.6;
    this.pinch.copy(this.tip).addScaledVector(this.dir, HOLD);
    // Comes down on the pen from above, and leaves it the same way.
    this.pinch.y += (1 - span(t, 0.55, 1.05) + span(t, 7.25, 7.7)) * 2.4;
    this.hand.slerpQuaternions(this.takeHand, this.writeHand, up);
    if (t < 1 || t > 7.3) this.lay();
  }

  /** Keeps the pen between the fingers that hold it. */
  follow(pinch: THREE.Vector3) {
    if (this.closed > 0.5) this.tip.copy(pinch).addScaledVector(this.dir, -HOLD);
  }
}

function build(gltf: GLTF) {
  const scene = cloneRig(gltf.scene);
  let face: number[] = [];
  scene.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as THREE.MeshStandardMaterial;
    // Strands are too fine to throw useful shadows; the head under them does it.
    mesh.castShadow = mesh.name !== "hair";
    if (mesh.name === "head") softenSkin(material);
    if (mesh.name === "hair") combHair(material);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false; // the pose moves outside the bind-pose bounds
    if (mesh.morphTargetInfluences?.length) face = mesh.morphTargetInfluences;
  });
  scene.updateMatrixWorld(true);
  const bone = (n: string) => scene.getObjectByName(`Bip01_${n}`) as THREE.Bone;
  /** A bone with the local axis that faces forward when the figure does. */
  const looking = (n: string) => {
    const b = bone(n);
    return { bone: b, axis: Z.clone().applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion()).invert()) };
  };
  const mixer = new THREE.AnimationMixer(scene);
  const actions = new Map(gltf.animations.map((c) => [c.name, mixer.clipAction(c)]));
  return {
    scene,
    face,
    mixer,
    actions,
    arms: [new Arm("L", scene), new Arm("R", scene)],
    spine: bone("Spine1"),
    neck: looking("Neck"),
    head: looking("Head"),
    eyes: [looking("LEye"), looking("REye")].map((e) => ({ ...e, rest: e.bone.quaternion.clone() })),
    lips: [bone("MUpperLip"), bone("MBottomLip")],
  };
}

const STARTLED: Gesture["face"] = { browUp: 0.95, jaw: 0.1 };
const AMUSED: Gesture["face"] = { smile: 1, squint: 0.35, browUp: 0.15 };

export class DeveloperRig {
  readonly scene: THREE.Object3D;
  /** 0..1, how busily the keys are being used; the editor on screen follows it. */
  typing = 1;
  private rig: ReturnType<typeof build>;
  private mug = new MugPath();
  private pen = new PenPath();
  private things = { mug: this.mug, pen: this.pen };
  private rand = seeded(29);
  private step = 0;
  private now: Gesture = GESTURES.type;
  private name: GestureName = "type";
  private t = 0; // since the gesture began
  private clock = 0;
  private fades = new Map<string, number>();
  private lean = 1;
  private screen = 1; // how much the eyes follow the screen
  private viewer = 0; // ... or the visitor
  private glance = { x: 0, y: 0, tx: 0, ty: 0, next: 0 };
  private blinkAt = 1.4;
  private face: Record<FaceShape, number> = { blink: 0, smile: 0, squint: 0, jaw: 0, browUp: 0, browDown: 0 };
  private greeting = false;
  private wanted: GestureName | null = null; // asked for with a click
  private pokes = { n: 0, last: -99 };
  private noticed = 0; // how much the visitor's cursor has his attention
  private pointed = { head: new THREE.Vector3(), eyes: new THREE.Vector3() };
  private glanced = { at: new THREE.Vector3(), to: new THREE.Vector3(), until: -1, amount: 0 }; // at something on the desk
  private page = 0; // how much the eyes follow the pen
  private posed = false;

  constructor(gltf: GLTF) {
    this.rig = build(gltf);
    this.scene = this.rig.scene;
  }

  start() {
    for (const [name, a] of this.rig.actions) {
      const loops = name === "legs" || name === "sit";
      a.reset().setLoop(loops ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      a.clampWhenFinished = true;
      a.setEffectiveWeight(loops ? 1 : 0).play();
      a.paused = !loops;
    }
    this.begin("type");
    this.t = (GESTURES.type.seconds ?? 0) - 1.2; // says hello soon after arriving
  }

  stop() {
    this.rig.mixer.stopAllAction();
    this.posed = false;
  }

  begin(name: GestureName) {
    this.name = name;
    this.now = GESTURES[name];
    this.t = 0;
    if (this.now.clip) {
      this.rig.actions.get(this.now.clip)!.time = 0;
      if (!this.fades.has(this.now.clip)) this.fades.set(this.now.clip, 0);
    }
  }

  /** Both hands free, or at least nothing in them. */
  private free() {
    const { t, name } = this;
    return !((name === "coffee" && t > 0.55 && t < 6.8) || (name === "write" && t > 0.85 && t < 7.4));
  }

  /** Answers a click on something. */
  private answer(part: Part, link: DeskLink) {
    if (part === "mug") this.wanted = "coffee";
    else if (part === "notebook") this.wanted = "write";
    else if (part === "laptop") this.wanted = "rush";
    else if (part === "body") this.wanted = "wave";
    else if (part === "face") {
      this.pokes.n = this.clock - this.pokes.last < 7 ? this.pokes.n + 1 : 1;
      this.pokes.last = this.clock;
      this.wanted = this.pokes.n % 3 === 0 ? "shrug" : "poke";
    } else {
      link.node(part)?.getWorldPosition(this.glanced.to);
      this.glanced.until = this.clock + (part === "phone" ? 2.4 : 1.5);
    }
    if (this.wanted === this.name && this.t < this.length() - 0.8) this.wanted = null; // already at it
  }

  private length() {
    if (!this.now.clip) return this.now.seconds!;
    const d = this.rig.actions.get(this.now.clip)!.getClip().duration;
    return d - FADE * 0.8;
  }

  /** Plays the recordings, each fading over whatever is under it. */
  private recordings(dt: number) {
    const { actions, mixer } = this.rig;
    let total = 0;
    for (const [clip, at] of this.fades) {
      const mine = clip === this.now.clip;
      const next = clamp(at + (mine ? dt : -dt) / FADE, 0, 1);
      const a = actions.get(clip)!;
      a.setEffectiveWeight(ease(next));
      total += ease(next);
      const end = a.getClip().duration;
      a.time = Math.min(end, a.time + dt);
      if (next === 0 && !mine) this.fades.delete(clip);
      else this.fades.set(clip, next);
    }
    actions.get("sit")!.setEffectiveWeight(Math.max(0, 1 - total));
    mixer.update(dt);
  }

  /** Nobody throws the head back to look up a little: the eyes do that part. */
  private level(at: THREE.Vector3) {
    const from = this.rig.head.bone.getWorldPosition(v6);
    const flat = Math.hypot(at.x - from.x, at.z - from.z);
    return at.clone().setY(from.y + clamp(at.y - from.y, -0.62 * flat, 0.16 * flat));
  }

  /** Turns neck, head and eyes toward a point. */
  private look(target: THREE.Vector3, amount: number, limit: number, eyesOn = target) {
    if (amount < 0.002) return;
    const { neck, head, eyes } = this.rig;
    const turn = (part: { bone: THREE.Bone; axis: THREE.Vector3 }, k: number, max: number, at = target) => {
      const from = v4.copy(part.axis).applyQuaternion(part.bone.getWorldQuaternion(q1));
      const to = v5.copy(at).sub(part.bone.getWorldPosition(v3));
      swing(part.bone, from, to, k * amount, max);
    };
    turn(neck, 0.35, limit * 0.5);
    turn(head, 0.7, limit);
    eyes.forEach((e) => turn(e, 1, 0.34, eyesOn));
  }

  /** Lets the eyes drift near straight ahead while the head is led by a recording. */
  private wander(amount: number) {
    if (amount < 0.002) return;
    const { head, eyes } = this.rig;
    const up = this.name === "think" ? 14 : -3;
    const ahead = v2.copy(head.axis).applyQuaternion(head.bone.getWorldQuaternion(q1));
    const side = v6.crossVectors(Y, ahead).normalize();
    for (const { bone, axis } of eyes) {
      const from = v4.copy(axis).applyQuaternion(bone.getWorldQuaternion(q1));
      const to = v5.copy(ahead).multiplyScalar(100).addScaledVector(side, this.glance.x * 1.2);
      to.y += up + this.glance.y;
      swing(bone, from, to, amount, 0.3);
    }
  }

  private express(dt: number, still: boolean) {
    const { face, rig, now, clock } = this;
    for (const k of FACE) {
      if (k === "blink") continue;
      let to: number = now.face?.[k] ?? 0;
      if (this.name === "poke") to = (this.t < 0.45 ? STARTLED : AMUSED)?.[k] ?? 0;
      else if (k === "smile") to = Math.max(to, this.noticed * 0.35);
      face[k] = damp(face[k], to, this.name === "poke" ? 9 : 4.5, dt);
    }
    face.jaw = damp(face.jaw, this.mug.sip * 0.12, 8, dt);
    if (clock > this.blinkAt + 0.2) this.blinkAt = clock + (this.rand() < 0.15 ? 0.12 : 1.8 + this.rand() * 3.6);
    const b = clamp((clock - this.blinkAt) / 0.2, 0, 1);
    if (this.name === "poke" && this.t < 0.1) this.blinkAt = clock; // caught off guard
    const lid = still ? 0 : Math.sin(Math.PI * b) ** 0.7;
    const settled = Math.max(now.face?.blink ?? 0, this.screen * 0.14, this.page * 0.3, this.mug.sip * 0.5);
    face.blink = damp(face.blink, settled, 5, dt);
    FACE.forEach((k, i) => (rig.face[i] = k === "blink" ? Math.max(face.blink, lid) : face[k]));
  }

  /**
   * Poses the figure for this frame. `still` holds one typing pose. Mug and pen
   * are moved along when they are picked up, and `greet` asks for a wave.
   */
  update(rawDt: number, still: boolean, camera: THREE.Camera, link: DeskLink, greet: boolean) {
    if (still && this.posed) return;
    const { rig } = this;
    const dt = still ? 0 : Math.min(rawDt, 0.05);
    this.clock += dt;
    link.clock = this.clock;
    if (link.asked) {
      if (!still) this.answer(link.asked, link);
      link.asked = null;
    }
    this.t += this.wanted && !this.free() ? dt * 1.5 : dt; // finishes what is in hand first, a little faster
    const t = this.clock;
    if (greet && !this.greeting && this.name !== "wave" && this.free()) this.begin("wave");
    this.greeting = greet;
    if (this.wanted && this.free()) {
      this.begin(this.wanted);
      this.wanted = null;
    } else if (this.t > this.length()) {
      const next = this.name === "rush" ? "nod" : (this.noticed > 0.4 ? ATTENTIVE : ROUTINE)[this.step % (this.noticed > 0.4 ? ATTENTIVE : ROUTINE).length];
      if (this.name !== "rush") this.step++;
      this.begin(next);
    }

    const { now } = this;
    this.recordings(dt);

    // Leaning in to read, sitting back to drink.
    this.lean = damp(this.lean, now.lean ?? 0, 2.6, dt);
    // The cursor draws his eyes while it is near and moving; a hand near the
    // face, a mug at the lips or a line being written keeps some of them.
    const clips = Math.min(1, [...this.fades.values()].reduce((n, x) => n + ease(x), 0));
    const drawn = link.cursor.near && this.clock - link.cursor.moved < 6 ? 1 : 0;
    const spare = (1 - clips * 0.75) * (1 - this.mug.sip * 0.9) * (now.gaze === "page" ? 0.12 : now.gaze === "viewer" ? 0.35 : 1);
    this.noticed = damp(this.noticed, drawn * spare, drawn ? 3.6 : 2, dt);
    const glance = this.glanced;
    glance.amount = damp(glance.amount, this.clock < glance.until ? 0.85 * (1 - clips * 0.75) * (1 - this.mug.sip) : 0, 5, dt);
    if (glance.amount < 0.03) glance.at.copy(glance.to);
    for (const k of ["x", "y", "z"] as const) glance.at[k] = damp(glance.at[k], glance.to[k], 6, dt);
    const own = (1 - this.noticed) * (1 - glance.amount);
    this.screen = damp(this.screen, now.gaze === "screen" ? 1 - this.mug.sip * 0.7 : 0, 3.2, dt);
    this.viewer = damp(this.viewer, now.gaze === "viewer" ? 1 : 0, 3.4, dt);
    this.page = damp(this.page, now.gaze === "page" ? 1 : 0, 3.2, dt);
    rig.spine.quaternion.multiply(q1.setFromEuler(e1.set(0, 0, -0.07 * this.lean + 0.05 * this.mug.sip)));
    if (this.name === "nod" && !still) {
      const k = Math.sin(Math.PI * clamp(this.t / 2.4, 0, 1));
      rig.head.bone.quaternion.multiply(q1.setFromEuler(e1.set(0, 0, -Math.sin(this.t * 6.2) * 0.1 * k)));
    }
    if (this.name === "poke" && !still) {
      // A small start backwards, then a tilt of the head.
      const back = span(this.t, 0, 0.16) - span(this.t, 0.3, 1);
      const tilt = span(this.t, 0.5, 1.1) - span(this.t, 2, 2.9);
      rig.spine.quaternion.multiply(q1.setFromEuler(e1.set(0, 0, -0.045 * back)));
      rig.head.bone.quaternion.multiply(q1.setFromEuler(e1.set(0, 0.09 * tilt, -0.1 * back)));
    }
    rig.scene.updateWorldMatrix(true, true);

    // The eyes jump along the lines on the screen rather than gliding.
    const g = this.glance;
    if (t > g.next) {
      g.next = t + 0.35 + this.rand() * 1.1;
      g.tx = (this.rand() - 0.5) * 20;
      g.ty = (this.rand() - 0.5) * 9;
    }
    g.x = damp(g.x, g.tx, 14, dt);
    g.y = damp(g.y, g.ty, 14, dt);
    // Eyes start from straight ahead every frame, or small turns would add up.
    rig.eyes.forEach((e) => e.bone.quaternion.copy(e.rest));
    this.wander((1 - Math.min(1, this.screen + this.viewer + this.page)) * own);
    this.look(rig.scene.localToWorld(v1.set(g.x, 88 + g.y, 64)).clone(), this.screen * own, 0.7);
    const camAt = camera.getWorldPosition(v1).clone();
    this.look(this.level(camAt), this.viewer * own, 1.1, camAt);
    this.look(rig.scene.localToWorld(v1.copy(this.pen.tip)).clone(), this.page * own, 0.8);
    this.look(glance.at, glance.amount * (1 - this.noticed), 0.8);
    // The eyes get there first and the head follows; the shoulders give a little.
    const { head, eyes } = this.pointed;
    if (this.noticed < 0.03) {
      head.copy(link.cursor.at);
      eyes.copy(link.cursor.at);
    }
    for (const k of ["x", "y", "z"] as const) {
      head[k] = damp(head[k], link.cursor.at[k], 5, dt);
      eyes[k] = damp(eyes[k], link.cursor.at[k], 13, dt);
    }
    if (this.noticed > 0.002) {
      const ahead = v4.set(0, 0, 1).transformDirection(rig.scene.matrixWorld);
      swing(rig.spine, ahead.clone(), v5.copy(head).sub(rig.spine.getWorldPosition(v3)).setY(0), 0.14 * this.noticed, 0.16);
    }
    this.look(this.level(head), this.noticed, 0.95, eyes);
    rig.head.bone.getWorldPosition(link.face).addScaledVector(v1.set(0, 1, 0).transformDirection(rig.scene.matrixWorld), 8 * rig.scene.matrixWorld.getMaxScaleOnAxis());

    const lips = rig.lips[0].getWorldPosition(new THREE.Vector3()).add(rig.lips[1].getWorldPosition(v1)).multiplyScalar(0.5);
    this.mug.update(this.t, this.name === "coffee", rig.scene.worldToLocal(lips));
    this.pen.update(this.t, this.name === "write", link.page);
    const mug = link.node("mug");
    if (mug) {
      mug.position.copy(this.mug.p).multiplyScalar(0.01);
      mug.quaternion.copy(this.mug.q);
    }

    // Typing comes in bursts, with short gaps for thought.
    const burst = Math.sin(t * 0.9) + Math.sin(t * 0.37 + 2) * 0.7 > -0.55 ? 1 : 0;
    this.typing = damp(this.typing, still ? 0 : burst * (now.typing ?? 0), 7, dt);
    rig.arms.forEach((arm) => arm.update(arm.side === "L" ? now.left : now.right, t, dt, this.typing, this.things));
    this.pen.follow(rig.arms[1].pinch);
    const pen = link.node("pen");
    if (pen) {
      pen.position.copy(this.pen.tip).multiplyScalar(0.01);
      pen.quaternion.setFromUnitVectors(Y, this.pen.dir);
    }

    this.express(dt, still);
    this.posed = true;
  }
}
