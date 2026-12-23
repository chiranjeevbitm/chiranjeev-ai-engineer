import Sheet from "./Sheet";
import LiveLists from "./LiveLists";

export default function LivePanel({ onClose }: { onClose: () => void }) {
  return (
    <Sheet
      labelledBy="live-title"
      className="sheet-wide"
      onClose={onClose}
      header={
        <>
          <h2 id="live-title">Live and latest</h2>
          <p className="sheet-sub">Pages you can open right now, and what I've pushed most recently. Pick a line for details and links.</p>
        </>
      }
    >
      <LiveLists />
    </Sheet>
  );
}
