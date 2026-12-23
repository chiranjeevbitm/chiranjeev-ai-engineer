// The rig behind the developer at the desk. The body plays a recorded "seated at
// a table" clip; while he is typing, the arms are solved on top of it so the
// fingers land on the keys, and every so often he stops, leans on his hand to
// think, then goes back to work.
import * as THREE from "three";
import type { GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clone as cloneRig } from "three/examples/jsm/utils/SkeletonUtils.js";
import { damp } from "../kit";

export const MODEL = "/models/developer.glb";
export const withMeshopt = (loader: GLTFLoader) => {
  loader.setMeshoptDecoder(MeshoptDecoder);
};

const TYPE_SECONDS = 11; // at the keyboard
const THINK_SECONDS = 7.5; // chin on hand, then back

interface Arm {
  upper: THREE.Bone;
  fore: THREE.Bone;
  hand: THREE.Bone;
  fingers: { bone: THREE.Bone; rest: THREE.Quaternion; finger: number; joint: number }[];
  /** Hand-local frame (forward, up, side), used to lay the palm over the keys. */
  frame: THREE.Quaternion;
  target: THREE.Vector3; // wrist, in model space (centimetres)
  pole: THREE.Vector3; // where the elbow should point
  forward: THREE.Vector3;
}

const v1 = new THREE.Vector3();
const v2 = new THREE.Vector3();
const v3 = new THREE.Vector3();
const v4 = new THREE.Vector3();
const v5 = new THREE.Vector3();
const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();
const q3 = new THREE.Quaternion();
const m1 = new THREE.Matrix4();
const e1 = new THREE.Euler();

/** Turns `bone` so that the direction `from` (world) becomes `to` (world). */
function swing(bone: THREE.Bone, from: THREE.Vector3, to: THREE.Vector3) {
  q1.setFromUnitVectors(from.normalize(), to.normalize());
  bone.getWorldQuaternion(q2);
  q2.premultiply(q1);
  bone.parent!.getWorldQuaternion(q3).invert();
  bone.quaternion.copy(q3.multiply(q2));
  bone.updateWorldMatrix(false, true);
}

function solveArm(arm: Arm, root: THREE.Object3D, lift: number) {
  const s = arm.upper.getWorldPosition(v1);
  const e = arm.fore.getWorldPosition(v2);
  const w = arm.hand.getWorldPosition(v3);
  const a = s.distanceTo(e);
  const b = e.distanceTo(w);
  const t = root.localToWorld(v4.copy(arm.target).setY(arm.target.y + lift));
  const reach = t.clone().sub(s);
  const d = Math.min(reach.length(), (a + b) * 0.995);
  reach.normalize();
  // Law of cosines gives how far along the shoulder-wrist line the elbow sits.
  const along = (a * a - b * b + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, a * a - along * along));
  const pole = v5.copy(arm.pole).transformDirection(root.matrixWorld);
  pole.addScaledVector(reach, -pole.dot(reach)).normalize();
  const elbow = s.clone().addScaledVector(reach, along).addScaledVector(pole, out);

  swing(arm.upper, e.clone().sub(s), elbow.clone().sub(s));
  const e2 = arm.fore.getWorldPosition(new THREE.Vector3());
  const w2 = arm.hand.getWorldPosition(new THREE.Vector3());
  swing(arm.fore, w2.sub(e2), t.clone().sub(e2));

  // Palm down, fingers toward the screen.
  const f = v1.copy(arm.forward).normalize();
  const up = v2.set(0, 1, 0).addScaledVector(f, -f.y).normalize();
  const side = v3.crossVectors(up, f);
  q1.setFromRotationMatrix(m1.makeBasis(f, up, side));
  root.getWorldQuaternion(q2);
  q2.multiply(q1).multiply(arm.frame);
  arm.fore.getWorldQuaternion(q3).invert();
  arm.hand.quaternion.copy(q3.multiply(q2));
}

function build(gltf: GLTF) {
  const scene = cloneRig(gltf.scene);
  scene.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false; // the pose moves outside the bind-pose bounds
  });
  const bone = (n: string) => scene.getObjectByName(n) as THREE.Bone;
  scene.updateMatrixWorld(true);

  const arm = (side: "L" | "R"): Arm => {
    const sign = side === "L" ? 1 : -1;
    const hand = bone(`Bip01_${side}_Hand`);
    const local = (n: string) => hand.worldToLocal(bone(n).getWorldPosition(new THREE.Vector3())).normalize();
    const f = local(`Bip01_${side}_Finger2`);
    const across = local(`Bip01_${side}_Finger1`).sub(local(`Bip01_${side}_Finger4`)); // little finger to index
    const up = new THREE.Vector3().crossVectors(f, across).multiplyScalar(sign).normalize();
    const s = new THREE.Vector3().crossVectors(up, f).normalize();
    const frame = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f, up, s)).invert();
    const fingers: Arm["fingers"] = [];
    for (let i = 0; i <= 4; i++) {
      ["", "1", "2"].forEach((j, joint) => {
        const b = bone(`Bip01_${side}_Finger${i}${j}`);
        if (b) fingers.push({ bone: b, rest: b.quaternion.clone(), finger: i, joint });
      });
    }
    return {
      upper: bone(`Bip01_${side}_UpperArm`),
      fore: bone(`Bip01_${side}_Forearm`),
      hand,
      fingers,
      frame,
      target: new THREE.Vector3(sign * 10.5, 80.2, 36),
      pole: new THREE.Vector3(sign * 0.75, -1, -0.35),
      forward: new THREE.Vector3(-sign * 0.2, -0.2, 1),
    };
  };

  const mixer = new THREE.AnimationMixer(scene);
  const clip = (n: string) => mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, n)!);
  return {
    scene,
    mixer,
    sit: clip("sit"),
    think: clip("think"),
    arms: [arm("L"), arm("R")],
    spine: bone("Bip01_Spine1"),
    head: bone("Bip01_Head"),
    neck: bone("Bip01_Neck"),
  };
}

export class DeveloperRig {
  readonly scene: THREE.Object3D;
  private rig: ReturnType<typeof build>;
  private s = { clock: 0, phase: "type" as "type" | "think", since: 0, typing: 1, think: 0, energy: 1, posed: false };

  constructor(gltf: GLTF) {
    this.rig = build(gltf);
    this.scene = this.rig.scene;
  }

  start() {
    this.rig.sit.play();
    this.rig.think.play().setEffectiveWeight(0);
  }

  stop() {
    this.rig.mixer.stopAllAction();
    this.s.posed = false;
  }

  /** Poses the figure for this frame. `still` holds one typing pose. */
  update(rawDt: number, still: boolean) {
    const { s, rig } = this;
    if (still && s.posed) return;
    const dt = still ? 0 : Math.min(rawDt, 0.05);
    s.clock += dt;
    s.since += dt;
    if (s.phase === "type" && s.since > TYPE_SECONDS) {
      s.phase = "think";
      s.since = 0;
      rig.think.time = 0;
    } else if (s.phase === "think" && s.since > THINK_SECONDS) {
      s.phase = "type";
      s.since = 0;
    }
    const typing = s.phase === "type";
    if (!still) {
      s.typing = damp(s.typing, typing ? 1 : 0, typing ? 3.2 : 4.2, dt);
      s.think = damp(s.think, typing ? 0 : 1, 2.6, dt);
    }
    rig.sit.setEffectiveWeight(1 - s.think);
    rig.think.setEffectiveWeight(s.think);
    rig.mixer.update(dt);

    const t = s.clock;
    // Leaning in to read the screen while typing.
    const lean = s.typing;
    rig.spine.quaternion.multiply(q1.setFromEuler(e1.set(0, 0, -0.07 * lean)));
    rig.neck.quaternion.multiply(q1.setFromEuler(e1.set(Math.sin(t * 0.31) * 0.05 * lean, 0, -0.1 * lean)));
    rig.head.quaternion.multiply(
      q1.setFromEuler(e1.set(Math.sin(t * 0.43 + 1) * 0.06 * lean, 0, (-0.1 + Math.sin(t * 0.7) * 0.02) * lean)),
    );

    if (s.typing > 0.002) {
      const w = s.typing * s.typing * (3 - 2 * s.typing);
      // Typing comes in bursts, with short gaps for thought.
      const burst = Math.sin(t * 0.9) + Math.sin(t * 0.37 + 2) * 0.7 > -0.55 ? 1 : 0;
      s.energy = damp(s.energy, still ? 0 : burst, 8, dt);
      rig.scene.updateWorldMatrix(true, true);
      rig.arms.forEach((arm, side) => {
        const bones = [arm.upper, arm.fore, arm.hand];
        const mocap = bones.map((b) => b.quaternion.clone());
        const bob = Math.sin(t * 5.1 + side * 2.1) * 0.35 * s.energy;
        const drift = Math.sin(t * 1.3 + side * 1.7) * 0.9 * s.energy;
        const x = arm.target.x;
        arm.target.x = x + drift;
        solveArm(arm, rig.scene, bob);
        arm.target.x = x;
        bones.forEach((b, i) => {
          const solved = q1.copy(b.quaternion);
          b.quaternion.copy(mocap[i]).slerp(solved, w);
        });
        for (const f of arm.fingers) {
          const thumb = f.finger === 0;
          // Each finger strikes on its own beat.
          const beat = Math.sin(t * (9.5 + f.finger * 1.35) + f.finger * 2.4 + side * 1.1);
          const tap = thumb ? 0 : Math.max(0, beat) ** 3 * s.energy;
          const curl = thumb ? 0.12 : [0.28 + tap * 0.3, 0.52 - tap * 0.12, 0.3][f.joint];
          q2.copy(f.rest).multiply(q1.setFromEuler(e1.set(0, 0, -curl)));
          f.bone.quaternion.slerp(q2, w);
        }
      });
    }
    s.posed = true;
  }
}
