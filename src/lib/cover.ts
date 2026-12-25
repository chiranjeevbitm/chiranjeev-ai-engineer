// True while something covers the whole page, so the 3D pictures behind it can rest.
import { useSyncExternalStore } from "react";

let covered = false;
const listeners = new Set<() => void>();

export function setCovered(on: boolean) {
  covered = on;
  listeners.forEach((f) => f());
}

export function useCovered(): boolean {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => covered,
  );
}
