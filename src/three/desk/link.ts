import type { Object3D } from "three";

/** What the figure and the things on the desk share from frame to frame. */
export class DeskLink {
  mug: Object3D | null = null;
  typing = 1;

  /** Ref callback for the mug on the desk. */
  readonly holdMug = (o: Object3D | null) => {
    this.mug = o;
  };
  readonly setTyping = (v: number) => {
    this.typing = v;
  };
}
