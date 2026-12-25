import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WorkItem } from "../../data/work";
import Sheet from "./Sheet";
import WorkDetail, { WorkLinks } from "./WorkDetail";

interface Props {
  items: WorkItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}

export default function WorkDialog({ items, index, onIndex, onClose }: Props) {
  const item = items[index];
  const many = items.length > 1;
  const go = (step: number) => onIndex((index + step + items.length) % items.length);

  return (
    <Sheet
      labelledBy="work-title"
      resetKey={item.id}
      onClose={onClose}
      onKey={(e) => {
        if (!many) return;
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      header={
        <>
          <p className="work-kicker">
            <span>{item.category}</span>
            {item.status && item.status !== item.category && (
              <span className="work-status">
                {item.live && <i className="live-dot" aria-hidden />}
                {item.status}
              </span>
            )}
          </p>
          <h2 id="work-title">{item.title}</h2>
        </>
      }
      footer={
        <>
          <WorkLinks item={item} />
          {many && (
            <div className="work-pager">
              <button type="button" onClick={() => go(-1)} aria-label="Previous">
                <ChevronLeft size={18} aria-hidden />
              </button>
              <span aria-live="polite">
                {index + 1} / {items.length}
              </span>
              <button type="button" onClick={() => go(1)} aria-label="Next">
                <ChevronRight size={18} aria-hidden />
              </button>
            </div>
          )}
        </>
      }
    >
      <WorkDetail item={item} />
    </Sheet>
  );
}
