// The career tree, over the whole page: a 3D tree in the middle, its branches
// as a list, and a panel with the story of whatever is picked. The list and the
// panel work without the picture, so nothing depends on 3D or on a mouse.
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Sprout, Trees, X } from "lucide-react";
import { branches, KINDS } from "../../data/tree";
import { setCovered } from "../../lib/cover";
import { useMode } from "../../context/ModeContext";
import { useTheme } from "../../context/ThemeContext";
import SceneBoundary from "../../minimal/SceneBoundary";
import type { Focus } from "../../three/tree/TreeCanvas";
import WorkDetail, { WorkLinks } from "../work/WorkDetail";
import "./tree.css";

const TreeCanvas = lazy(() => import("../../three/tree/TreeCanvas"));
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const TOUCH = window.matchMedia("(pointer: coarse)").matches;

const dot = (branch: number) => ({ background: KINDS[branches[branch].kind].color });

/** The size of the window, and with it where the panels lie. */
function useWindow() {
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const on = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return size;
}

export default function CareerTree({ onClose }: { onClose: () => void }) {
  const { webglOk } = useMode();
  const { isDark } = useTheme();
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const year = useRef<HTMLParagraphElement>(null);
  const panel = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLElement>(null);
  const [focus, setFocus] = useState<Focus | null>(null);
  const [ready, setReady] = useState(false);
  const [round, setRound] = useState(0);
  const { w, h } = useWindow();
  const wide = w >= 900;
  const onReady = useCallback(() => setReady(true), []);
  const onPick = useCallback((f: Focus | null) => setFocus(f), []);

  useLayoutEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    setCovered(true);
    return () => {
      setCovered(false);
      el.close(); // before it leaves the page, so the focus goes back to the button
    };
  }, []);

  const insets = useMemo(() => {
    if (wide) return { left: 256, right: focus ? Math.min(440, w * 0.36) + 16 : 24, top: 76, bottom: 28 };
    if (focus && h <= 480) return { left: 8, right: w * 0.52, top: 60, bottom: 8 };
    return { left: 8, right: 8, top: 104, bottom: focus ? h * 0.56 : 92 };
  }, [wide, focus, w, h]);

  const branch = focus && branches[focus.branch];
  const flower = focus && branch && focus.node >= 0 ? branch.flowers[focus.node] : null;
  const item = flower?.item ?? branch?.item;

  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    list.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center", behavior: REDUCED ? "auto" : "smooth" });
  }, [focus]);

  /** From the list or the panel, where the reader may be using the keyboard. */
  const go = (f: Focus | null) => {
    setFocus(f);
    if (f) requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }));
  };
  const back = () => setFocus((f) => (f && f.node >= 0 ? { branch: f.branch, node: -1 } : null));
  const step = (by: number) =>
    setFocus((f) => {
      if (!f) return f;
      const n = branches[f.branch].flowers.length;
      if (f.node >= 0) return { branch: f.branch, node: (f.node + by + n) % n };
      return { branch: (f.branch + by + branches.length) % branches.length, node: -1 };
    });

  return (
    <dialog
      ref={dialog}
      className="tree"
      aria-labelledby="tree-title"
      data-lenis-prevent
      data-open={focus ? "" : undefined}
      onCancel={(e) => {
        e.preventDefault();
        if (focus) back();
        else onClose();
      }}
      onClose={(e) => {
        if (!e.currentTarget.open) onClose();
      }}
      onKeyDown={(e) => {
        if (!focus || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <div ref={stage} className="tree-stage" data-ready={ready ? "" : undefined}>
        {webglOk && (
          <SceneBoundary>
            <Suspense fallback={null}>
              <TreeCanvas dark={isDark} focus={focus} insets={insets} round={round} stage={stage} names={names} year={year} onPick={onPick} onReady={onReady} />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      {/* Pictures of names: the list and the panel hold the real buttons. */}
      <div ref={names} className="tree-names" aria-hidden>
        {branches.flatMap((b, i) => [
          <span key={b.id} className="tree-name tree-name-branch">
            <i style={dot(i)} />
            {b.name}
          </span>,
          ...b.flowers.map((f) => (
            <span key={f.item.id} className="tree-name">
              {f.name}
            </span>
          )),
        ])}
      </div>
      <p ref={year} className="tree-year" aria-hidden />
      {!ready && <p className="tree-wait">{webglOk ? "Planting the tree" : "The 3D tree can't run in this browser. Pick a branch to read about it."}</p>}

      <header className="tree-head">
        <div className="tree-title">
          <h2 id="tree-title" tabIndex={-1} autoFocus>
            Career tree
          </h2>
          <p>{TOUCH ? "Drag to turn, pinch to zoom, tap a flower" : "Drag to turn, scroll to zoom, click a flower"}</p>
        </div>
        <div className="tree-tools">
          {focus && (
            <button type="button" onClick={() => setFocus(null)} aria-label="Whole tree">
              <Trees size={18} aria-hidden /> <span>Whole tree</span>
            </button>
          )}
          {webglOk && !REDUCED && (
            <button
              type="button"
              onClick={() => {
                setFocus(null);
                setRound((r) => r + 1);
              }}
              aria-label="Grow again"
            >
              <Sprout size={18} aria-hidden /> <span>Grow again</span>
            </button>
          )}
          <button type="button" className="tree-close" onClick={onClose} aria-label="Close the career tree">
            <X size={20} aria-hidden />
          </button>
        </div>
      </header>

      <nav ref={list} className="tree-list" aria-label="Branches, from the first to the latest">
        {branches.map((b, i) => (
          <button key={b.id} type="button" aria-current={focus?.branch === i ? "true" : undefined} onClick={() => go({ branch: i, node: -1 })}>
            <i style={dot(i)} aria-hidden />
            <span>
              <b>{b.name}</b>
              <small>{b.when}</small>
            </span>
          </button>
        ))}
      </nav>

      {focus && branch && item && (
        <aside ref={panel} className="tree-panel" tabIndex={-1} aria-label={item.title}>
          <div className="tree-panel-head">
            <div>
              {flower ? (
                <button type="button" className="tree-back" onClick={back}>
                  <ArrowLeft size={15} aria-hidden /> {branch.name}
                </button>
              ) : (
                <p className="tree-when">
                  <i style={dot(focus.branch)} aria-hidden /> {KINDS[branch.kind].label === branch.name ? branch.when : `${KINDS[branch.kind].label}, ${branch.when.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}`}
                </p>
              )}
              <h3>{item.title}</h3>
              {flower && item.status && item.status !== item.category && (
                <p className="work-status">
                  {item.live && <i className="live-dot" aria-hidden />}
                  {item.status}
                </p>
              )}
            </div>
            <button type="button" className="sheet-close" onClick={() => setFocus(null)} aria-label="Close details">
              <X size={20} aria-hidden />
            </button>
          </div>
          <div ref={body} className="sheet-body" key={item.id}>
            {!flower && branch.flowers.length > 0 ? (
              <>
                <p className="work-line">{item.line}</p>
                <ul className="tree-flowers">
                  {branch.flowers.map((f, i) => (
                    <li key={f.item.id}>
                      <button type="button" onClick={() => go({ branch: focus.branch, node: i })}>
                        <i style={dot(focus.branch)} aria-hidden />
                        <span>
                          <b>{f.name}</b>
                          <small>{f.item.line}</small>
                        </span>
                        <ChevronRight size={16} aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
                {(item.description || item.groups) && <WorkDetail item={{ ...item, line: "" }} />}
              </>
            ) : (
              <WorkDetail item={item} />
            )}
          </div>
          <div className="sheet-foot">
            {flower && (item.links.length > 0 || !item.id.startsWith("tree-")) && <WorkLinks item={item} />}
            <div className="work-pager">
              <button type="button" onClick={() => step(-1)} aria-label={flower ? "Previous flower" : "Previous branch"}>
                <ChevronLeft size={18} aria-hidden />
              </button>
              <span aria-live="polite">{flower ? `${focus.node + 1} / ${branch.flowers.length}` : `${focus.branch + 1} / ${branches.length}`}</span>
              <button type="button" onClick={() => step(1)} aria-label={flower ? "Next flower" : "Next branch"}>
                <ChevronRight size={18} aria-hidden />
              </button>
            </div>
          </div>
        </aside>
      )}
    </dialog>
  );
}
