import { useWork } from "./WorkContext";

/** Opens the live pages and recent work. In the bar in every view mode. */
export default function LiveButton({ label = "Live work", className = "" }: { label?: string; className?: string }) {
  const { openLive } = useWork();
  return (
    <button type="button" className={`live-button ${className}`} onClick={openLive} aria-haspopup="dialog">
      <i className="live-dot live-dot-pulse" aria-hidden />
      {label}
    </button>
  );
}
