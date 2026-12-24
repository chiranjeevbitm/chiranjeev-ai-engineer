import * as THREE from "three";
import { Page } from "./page";

/** The things on and around the desk that answer a click. */
export type Part = "mug" | "notebook" | "laptop" | "lamp" | "phone" | "plant" | "face" | "body";

/** What the figure and the things on the desk share from frame to frame. */
export class DeskLink {
  private nodes = new Map<string, THREE.Object3D>();
  private refs = new Map<string, (o: THREE.Object3D | null) => void>();
  typing = 1;
  /** Seconds the figure has been moving. */
  clock = 0;
  /** Clicked, and not yet answered by the figure. */
  asked: Part | null = null;
  /** The visitor's cursor: whether it is near, and the point in the room it marks. */
  readonly cursor = { near: false, moved: -99, at: new THREE.Vector3() };
  /** Middle of the face, in the room; measured by the figure. */
  readonly face = new THREE.Vector3();
  /** The lamp's switch. Until someone touches it, it is on after dark. */
  lamp: boolean | null = null;
  /** Counts the clicks on each part, so a part can tell a new one. */
  readonly clicks: Record<Part, number> = { mug: 0, notebook: 0, laptop: 0, lamp: 0, phone: 0, plant: 0, face: 0, body: 0 };
  readonly page = new Page();

  node(name: string) {
    return this.nodes.get(name) ?? null;
  }

  /** Ref callback that makes an object known by name. */
  hold(name: string) {
    let ref = this.refs.get(name);
    if (!ref) {
      ref = (o) => {
        if (o) this.nodes.set(name, o);
        else this.nodes.delete(name);
      };
      this.refs.set(name, ref);
    }
    return ref;
  }

  click(part: Part, dark: boolean) {
    this.clicks[part]++;
    this.asked = part;
    if (part === "lamp") this.lamp = !(this.lamp ?? dark);
  }

  readonly setTyping = (v: number) => {
    this.typing = v;
  };
}
