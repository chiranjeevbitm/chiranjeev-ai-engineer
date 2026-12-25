import { ArrowRight } from "lucide-react";
import { caseStudies } from "../../data/cases";
import { useWork } from "./WorkContext";

const items = caseStudies.map((c) => c.item);

/** Three pieces of work told as problem, approach and result. */
export default function CaseStudies() {
  const { open } = useWork();
  return (
    <ol className="cases">
      {caseStudies.map((c, i) => (
        <li key={c.item.id} className="case">
          <h3 className="case-title">
            <button type="button" onClick={() => open(items, i)} aria-haspopup="dialog">
              {c.title}
              <ArrowRight className="case-arrow" size={20} aria-hidden />
            </button>
          </h3>
          <p className="case-name">
            {c.item.live && <i className="live-dot" aria-hidden />}
            {c.item.short ?? c.item.title}
          </p>
          <dl className="case-story">
            <div>
              <dt>Problem</dt>
              <dd>{c.problem}</dd>
            </div>
            <div>
              <dt>Approach</dt>
              <dd>{c.approach}</dd>
            </div>
            <div>
              <dt>Result</dt>
              <dd className="case-result">{c.result}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ol>
  );
}
