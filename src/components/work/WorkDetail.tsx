// What a pop-up says about one piece of work, and the links under it. Used by
// the pop-up and by the career tree.
import { ArrowUpRight, Code2, FileText, Lock, Play } from "lucide-react";
import type { LinkKind, WorkItem } from "../../data/work";

const ICONS: Record<LinkKind, typeof Play> = { live: ArrowUpRight, code: Code2, article: FileText, video: Play };

// "Dr. Deepak" and "I.T. Memorial" contain full stops that don't end a sentence.
const ABBREVIATION = /(?:\bDr|\bI\.T|\bvs|\be\.g|\bNo)$/;

/** Splits a long description into an opening of a sentence or two and the rest. */
function splitLead(text: string): [string, string] {
  if (text.length < 420) return [text, ""];
  let at = 0;
  for (const m of text.matchAll(/\. (?=[A-Z"])/g)) {
    if (ABBREVIATION.test(text.slice(0, m.index))) continue;
    at = m.index + 1;
    if (at > 130) break;
  }
  return at ? [text.slice(0, at), text.slice(at + 1)] : [text, ""];
}

const isJob = (item: WorkItem) => item.category === "Experience";

export function WorkLinks({ item }: { item: WorkItem }) {
  return (
    <div className="work-links">
      {item.links.map((l, i) => {
        const Icon = ICONS[l.kind];
        return (
          <a key={l.href + l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={i === 0 ? "work-btn work-btn-main" : "work-btn"}>
            <Icon size={16} aria-hidden /> {l.label}
          </a>
        );
      })}
      {item.links.length === 0 && !isJob(item) && (
        <p className="work-private">
          <Lock size={14} aria-hidden /> Private code. Ask me for a walkthrough.
        </p>
      )}
    </div>
  );
}

export default function WorkDetail({ item }: { item: WorkItem }) {
  const [lead, rest] = splitLead(item.description);
  return (
    <>
      {item.line && <p className="work-line">{item.line}</p>}
      {lead && (
        <>
          <h3>{isJob(item) ? "In short" : "What it is"}</h3>
          <p>{lead}</p>
        </>
      )}
      {item.how.length > 0 && (
        <>
          <h3>{item.category.startsWith("Claude ") ? "What it does" : "How it works"}</h3>
          <ol className="work-steps">
            {item.how.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </>
      )}
      {item.groups?.map((g) => (
        <section key={g.title}>
          <h3>{g.title}</h3>
          <ul className="work-bullets">
            {g.items.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      ))}
      {item.facts.length > 0 && (
        <>
          <h3>Key facts</h3>
          <dl className="work-facts">
            {item.facts.map((f) => (
              <div key={f.metric}>
                <dt>{f.metric}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {rest && (
        <>
          <h3>In detail</h3>
          <p>{rest}</p>
        </>
      )}
      {item.image && <img key={item.image} src={item.image} alt={`${item.title}, preview`} className="work-image" loading="lazy" decoding="async" />}
      {item.tags.length > 0 && (
        <>
          <h3>Topics and tools</h3>
          <p>{item.tags.join(", ")}</p>
        </>
      )}
      {item.note && (
        <p className="work-note">
          <Lock size={14} aria-hidden /> {item.note}
        </p>
      )}
    </>
  );
}
