import { useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { WorkItem } from "../../data/work";
import { useWork } from "./WorkContext";

interface Props {
  items: WorkItem[];
  label: string;
  /** Rows shown at first; a button reveals the rest. */
  limit?: number;
}

/** One thin line per item. Clicking a line opens the details on the same page. */
export default function WorkList({ items, label, limit }: Props) {
  const { open } = useWork();
  const [all, setAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const cut = !all && !!limit && items.length > limit + 1;
  const showAll = () => {
    setAll(true);
    // The button goes away, so the keyboard carries on at the first new row.
    requestAnimationFrame(() => list.current?.children[limit!]?.querySelector("button")?.focus({ preventScroll: true }));
  };
  return (
    <>
    <ul ref={list} className="work-list" aria-label={label}>
      {(cut ? items.slice(0, limit) : items).map((item, i) => (
        <li key={item.id}>
          <button type="button" className="work-row" onClick={() => open(items, i)} aria-haspopup="dialog">
            <span className="work-row-title">{item.short ?? item.title}</span>
            <span className="work-row-line">{item.line}</span>
            <span className="work-row-status">
              {item.live && <i className="live-dot" aria-hidden />}
              {item.status}
            </span>
            <ArrowRight className="work-row-arrow" size={16} aria-hidden />
          </button>
        </li>
      ))}
    </ul>
      {cut && (
        <button type="button" className="work-all" onClick={showAll}>
          Show all {items.length} <ChevronDown size={16} aria-hidden />
        </button>
      )}
    </>
  );
}
