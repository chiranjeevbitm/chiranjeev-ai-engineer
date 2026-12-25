import type { LucideIcon } from "lucide-react";

export interface Stat {
  value: string;
  label: string;
  icon?: LucideIcon;
}

/** Figures on one card, divided by hairlines. */
export default function StatGrid({ items }: { items: Stat[] }) {
  return (
    <div className="stat-box">
      <dl className="stat-grid">
        {items.map(({ value, label, icon: Icon }) => (
          <div key={label}>
            {Icon && <Icon size={20} aria-hidden />}
            <dd>{value}</dd>
            <dt>{label}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}
