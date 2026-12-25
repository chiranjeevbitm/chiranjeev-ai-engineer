import { ArrowUpRight } from "lucide-react";
import { CHANNELS, MAILTO } from "../data/contact";
import CopyEmail from "./CopyEmail";
import "./contact.css";

/** The last thing on the page in every view mode: how to get in touch. */
export default function Contact({ onOpenResume }: { onOpenResume: () => void }) {
  return (
    <div className="contact">
      <div>
        <h2>Have something that needs to work in production?</h2>
        <p className="contact-lead">I'm open to consulting and collaboration on agents, multi-agent systems and MCP.</p>
        <CopyEmail />
        <div className="contact-actions">
          <a className="contact-main" href={MAILTO}>
            Email me
          </a>
          <button type="button" className="contact-second" onClick={onOpenResume}>
            View resume
          </button>
        </div>
      </div>
      <ul className="contact-list" aria-label="Profiles">
        {CHANNELS.map((c) => (
          <li key={c.label}>
            <a href={c.href} target="_blank" rel="noopener noreferrer">
              <b>{c.label}</b>
              <span>{c.note}</span>
              <ArrowUpRight size={16} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
