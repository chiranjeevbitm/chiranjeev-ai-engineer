import { ArrowRight } from "lucide-react";
import type { WorkItem } from "../../data/work";
import { useWork } from "./WorkContext";

interface Props {
  items: WorkItem[];
  label: string;
  /** Rows shown; the pop-up still pages through every item. */
  limit?: number;
}

/** One thin line per item. Clicking a line opens the details on the same page. */
export default function WorkList({ items, label, limit }: Props) {
  const { open } = useWork();
  return (
    <ul className="work-list" aria-label={label}>
      {items.slice(0, limit).map((item, i) => (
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
  );
}
