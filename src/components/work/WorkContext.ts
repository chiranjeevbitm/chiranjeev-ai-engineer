import { createContext, useContext } from "react";
import type { WorkItem } from "../../data/work";

interface WorkValue {
  /** Opens the pop-up on `items[index]`; Previous and Next move through `items`. */
  open: (items: WorkItem[], index: number) => void;
  /** Opens the list of live pages and recent public work. */
  openLive: () => void;
}

export const WorkContext = createContext<WorkValue | null>(null);

export function useWork(): WorkValue {
  const ctx = useContext(WorkContext);
  if (!ctx) throw new Error("useWork must be used inside WorkProvider");
  return ctx;
}
