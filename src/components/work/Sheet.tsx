// The pop-up shell: a native <dialog>, so focus stays inside, Escape closes it
// and focus returns to the row that opened it. A centred panel on wide screens,
// a sheet from the bottom on phones.
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface Props {
  labelledBy: string;
  className?: string;
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  onClose: () => void;
  onKey?: (e: React.KeyboardEvent) => void;
  /** Changing this scrolls the content back to the top. */
  resetKey?: string;
}

export default function Sheet({ labelledBy, className = "", header, footer, children, onClose, onKey, resetKey }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  useEffect(() => {
    const el = ref.current!;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);

  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [resetKey]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    ref.current?.setAttribute("data-closing", "");
    const wait = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 170;
    window.setTimeout(() => {
      ref.current?.close(); // hands focus back to the row before the dialog unmounts
      onClose();
    }, wait);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      className={`sheet ${className}`}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        // The dialog element itself is only hit outside the panel.
        if (e.target === e.currentTarget) close();
      }}
      onKeyDown={onKey}
    >
      <div className="sheet-panel">
        <div className="sheet-head">
          <div className="sheet-head-text">{header}</div>
          <button type="button" className="sheet-close" onClick={close} aria-label="Close">
            <X size={20} aria-hidden />
          </button>
        </div>
        <div ref={body} className="sheet-body" tabIndex={-1}>
          {children}
        </div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </dialog>
  );
}
