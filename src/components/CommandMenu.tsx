// One box that reaches everything: sections, projects, views, themes, resume
// and contact. Opens with Ctrl+K, Cmd+K or the button in the bar.
import { useEffect, useMemo, useRef, useState, useLayoutEffect } from "react";
import { ArrowUpRight, Box, Copy, CornerDownLeft, FileText, Hash, Mail, Palette, Radio, Search, Sparkles, Trees, type LucideIcon } from "lucide-react";
import { CHANNELS, EMAIL, MAILTO } from "../data/contact";
import { appItems, healthcareItems, healthcareMoreItems, pageItems, projectItems, skillItems } from "../data/work";
import { useMode, type ViewMode } from "../context/ModeContext";
import { PALETTES, useTheme } from "../context/ThemeContext";
import { scrollToSection } from "../lib/scroll";
import { useWork } from "./work/WorkContext";
import "./command.css";

interface Command {
  id: string;
  group: string;
  label: string;
  hint?: string;
  /** Extra words that find it. */
  words?: string;
  icon: LucideIcon;
  /** Keeps the menu open, for things you may want to try one after another. */
  stay?: boolean;
  on?: boolean;
  run: () => void;
}

const SECTIONS = [
  ["home", "Home"],
  ["projects", "Projects"],
  ["healthcare", "Healthcare"],
  ["experience", "Experience"],
  ["skills", "Skills"],
  ["contact", "Contact"],
];
const VIEWS: [ViewMode, string][] = [
  ["minimal", "Minimal view"],
  ["3d", "3D view"],
  ["normal", "Normal view"],
];
const WORK = [...new Map([...projectItems, ...healthcareItems, ...healthcareMoreItems, ...skillItems, ...pageItems, ...appItems].map((i) => [i.id, i])).values()];

const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer");

function search(all: Command[], query: string): Command[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return all;
  const score = (c: Command) => {
    const label = c.label.toLowerCase();
    const rest = `${label} ${c.group} ${c.hint ?? ""} ${c.words ?? ""}`.toLowerCase();
    let sum = 0;
    for (const w of words) {
      if (label.startsWith(w)) sum += 4;
      else if (label.includes(` ${w}`)) sum += 3;
      else if (label.includes(w)) sum += 2;
      else if (rest.includes(w)) sum += 1;
      else return 0;
    }
    return sum;
  };
  // Groups stay together; the group with the best match comes first.
  const hits = all.map((c) => ({ c, s: score(c) })).filter((h) => h.s > 0);
  const best = new Map<string, number>();
  hits.forEach(({ c, s }) => best.set(c.group, Math.max(best.get(c.group) ?? 0, s)));
  return hits.sort((a, b) => best.get(b.c.group)! - best.get(a.c.group)! || (a.c.group === b.c.group ? b.s - a.s : a.c.group < b.c.group ? -1 : 1)).map((h) => h.c);
}

export default function CommandMenu({ onClose, onOpenResume, onOpenTree }: { onClose: () => void; onOpenResume: () => void; onOpenTree: () => void }) {
  const { mode, setMode, webglOk } = useMode();
  const { palette, setPalette } = useTheme();
  const work = useWork();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const [note, setNote] = useState("");

  useLayoutEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    // Before the dialog leaves the page, or the focus would not go back.
    return () => el.close();
  }, []);

  const commands = useMemo<Command[]>(
    () => [
      ...SECTIONS.map(([id, label]) => ({ id: `go-${id}`, group: "Go to", label, icon: Hash, run: () => void scrollToSection(id) })),
      { id: "resume", group: "Do", label: "View resume", words: "cv pdf download", icon: FileText, run: onOpenResume },
      { id: "tree", group: "Do", label: "Open the career tree", words: "graph timeline journey education companies school college 3d", icon: Trees, run: onOpenTree },
      { id: "live", group: "Do", label: "See live work", words: "github pages apps recent repositories", icon: Radio, run: work.openLive },
      {
        id: "copy",
        group: "Do",
        label: "Copy email address",
        hint: EMAIL,
        words: "contact hire",
        icon: Copy,
        stay: true,
        run: () => {
          navigator.clipboard.writeText(EMAIL).then(
            () => setNote("Email address copied"),
            () => setNote(EMAIL),
          );
        },
      },
      { id: "mail", group: "Do", label: "Write an email", words: "contact hire message", icon: Mail, run: () => window.location.assign(MAILTO) },
      ...CHANNELS.map((c) => ({ id: c.label, group: "Do", label: `Open ${c.label}`, hint: c.note, words: "social profile", icon: ArrowUpRight, run: () => void open(c.href) })),
      ...VIEWS.filter(([id]) => id !== "3d" || webglOk).map(([id, label]) => ({
        id: `view-${id}`,
        group: "View",
        label,
        words: "mode switch",
        icon: Box,
        stay: true,
        on: mode === id,
        run: () => setMode(id),
      })),
      ...PALETTES.map((p) => ({
        id: `theme-${p.id}`,
        group: "Theme",
        label: p.label,
        words: `colour color palette ${p.dark ? "dark night" : "light day"}`,
        icon: Palette,
        stay: true,
        on: palette === p.id,
        run: () => setPalette(p.id),
      })),
      ...WORK.map((item, i) => ({
        id: item.id,
        group: "Work",
        label: item.short ?? item.title,
        hint: item.line,
        words: `${item.title} ${item.category} ${item.tags.join(" ")}`,
        icon: Sparkles,
        run: () => work.open(WORK, i),
      })),
    ],
    [mode, setMode, webglOk, palette, setPalette, work, onOpenResume, onOpenTree],
  );
  const found = useMemo(() => search(commands, query), [commands, query]);
  const current = Math.min(at, found.length - 1);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [current, query]);

  const run = (c: Command | undefined) => {
    if (!c) return;
    if (c.stay) return c.run();
    dialog.current?.close(); // gives focus back before anything else takes it
    onClose();
    c.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && found.length) {
      e.preventDefault();
      setAt((current + step + found.length) % found.length);
    } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      run(found[current]);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="sheet command"
      aria-label="Search and commands"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="command-panel">
        <div className="command-input">
          <Search size={18} aria-hidden />
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-list"
            aria-activedescendant={found.length ? `cmd-${found[current].id}` : undefined}
            aria-label="Search projects, sections and settings"
            placeholder="Search projects, sections, themes"
            autoComplete="off"
            spellCheck={false}
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setAt(0);
              setNote("");
            }}
            onKeyDown={onKeyDown}
          />
          <button type="button" className="command-close" onClick={onClose}>
            Close
          </button>
        </div>
        <div ref={list} id="command-list" className="command-list" role="listbox" aria-label="Results">
          {found.map((c, i) => (
            <div key={c.id}>
              {(i === 0 || found[i - 1].group !== c.group) && (
                <p className="command-group" aria-hidden>
                  {c.group}
                </p>
              )}
              <div
                id={`cmd-${c.id}`}
                role="option"
                aria-selected={i === current}
                className="command-row"
                onPointerMove={() => i !== current && setAt(i)}
                onClick={() => run(c)}
              >
                <c.icon size={17} aria-hidden />
                <span className="command-label">{c.label}</span>
                <span className="command-hint">{c.hint}</span>
                {c.on ? <span className="command-on">On</span> : i === current && <CornerDownLeft size={15} aria-hidden />}
              </div>
            </div>
          ))}
          {!found.length && <p className="command-none">Nothing matches “{query}”. Try a project name, a tool or a theme.</p>}
        </div>
        <p className="command-note" role="status">
          {note}
        </p>
      </div>
    </dialog>
  );
}
