// What the developer does at the desk. Gestures with a `clip` play recorded
// motion capture; the others are solved live so the hands meet the real keys,
// trackpad and mug.

export type Hand = "clip" | "keys" | "pad" | "mug" | "pen" | "hi";
export type Gaze = "clip" | "screen" | "viewer" | "page";

/** Order of the face shapes in developer.glb. */
export const FACE = ["blink", "smile", "squint", "jaw", "browUp", "browDown"] as const;
export type FaceShape = (typeof FACE)[number];

export interface Gesture {
  clip?: string;
  /** Length for gestures without a clip; the others last as long as theirs. */
  seconds?: number;
  left: Hand;
  right: Hand;
  gaze: Gaze;
  /** Leaning toward the screen. */
  lean?: number;
  /** How busily the fingers type. */
  typing?: number;
  face?: Partial<Record<FaceShape, number>>;
}

export const GESTURES = {
  type: { seconds: 6.5, left: "keys", right: "keys", gaze: "screen", lean: 1, typing: 1 },
  focus: { seconds: 5, left: "keys", right: "keys", gaze: "screen", lean: 2.3, face: { browDown: 0.7, squint: 0.35 } },
  scroll: { seconds: 5.5, left: "keys", right: "pad", gaze: "screen", lean: 0.8 },
  nod: { seconds: 3.2, left: "keys", right: "keys", gaze: "screen", lean: 0.5, face: { smile: 0.9, browUp: 0.25 } },
  coffee: { seconds: 7.6, left: "mug", right: "keys", gaze: "screen" },
  wave: { seconds: 3.6, left: "keys", right: "hi", gaze: "viewer", face: { smile: 1.15, squint: 0.5, browUp: 0.3 } },
  write: { seconds: 8.2, left: "keys", right: "pen", gaze: "page", lean: -2, face: { squint: 0.12 } },
  // Answers to a click on the laptop and on the face.
  rush: { seconds: 3.4, left: "keys", right: "keys", gaze: "screen", lean: -0.6, typing: 1, face: { browDown: 0.35, squint: 0.2 } },
  poke: { seconds: 3, left: "keys", right: "keys", gaze: "viewer" },
  think: { clip: "think", left: "clip", right: "clip", gaze: "clip", face: { browDown: 0.35 } },
  look: { clip: "look", left: "clip", right: "clip", gaze: "clip", face: { browUp: 0.25 } },
  scratch: { clip: "scratch", left: "clip", right: "clip", gaze: "clip", face: { browDown: 0.6 } },
  chin: { clip: "face", left: "clip", right: "clip", gaze: "clip" },
  neck: { clip: "neck", left: "clip", right: "clip", gaze: "clip", face: { blink: 0.55 } },
  hair: { clip: "hair", left: "clip", right: "clip", gaze: "clip" },
  shrug: { clip: "shrug", left: "clip", right: "clip", gaze: "viewer", face: { browUp: 0.8, smile: 0.35 } },
  rest: { clip: "lean", left: "clip", right: "clip", gaze: "clip", face: { smile: 0.2 } },
} satisfies Record<string, Gesture>;

export type GestureName = keyof typeof GESTURES;

/** A working day in under three minutes, then round again. */
export const ROUTINE: GestureName[] = [
  "wave", "type", "focus", "type", "think", "type", "scroll", "nod",
  "coffee", "type", "look", "type", "write", "type", "scratch", "focus", "type", "nod",
  "wave", "scroll", "neck", "type", "chin", "scroll", "shrug", "type",
  "hair", "type", "focus", "rest",
];

/** While a visitor points at him he stays with things that leave his face free. */
export const ATTENTIVE: GestureName[] = ["type", "nod", "type", "scroll"];
