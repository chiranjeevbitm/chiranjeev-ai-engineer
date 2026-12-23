import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { WorkItem } from "../../data/work";
import { WorkContext } from "./WorkContext";
import WorkDialog from "./WorkDialog";
import LivePanel from "./LivePanel";
import "./work.css";

/** Holds the two pop-ups shared by every view mode. */
export default function WorkProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<{ items: WorkItem[]; index: number } | null>(null);
  const [live, setLive] = useState(false);

  const open = useCallback((items: WorkItem[], index: number) => setCurrent({ items, index }), []);
  const openLive = useCallback(() => setLive(true), []);
  const value = useMemo(() => ({ open, openLive }), [open, openLive]);

  return (
    <WorkContext.Provider value={value}>
      {children}
      {live && <LivePanel onClose={() => setLive(false)} />}
      {current && (
        <WorkDialog
          items={current.items}
          index={current.index}
          onIndex={(index) => setCurrent((c) => c && { ...c, index })}
          onClose={() => setCurrent(null)}
        />
      )}
    </WorkContext.Provider>
  );
}
