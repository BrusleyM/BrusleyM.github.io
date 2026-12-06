import type { ReactNode } from "react";

export const Chip = ({ children }: { children: ReactNode }) => (
  <span className="chip">{children}</span>
);

export const Chips = ({ tags }: { tags: string[] }) => (
  <div className="chips">
    {tags.map((tag) => (
      <Chip key={tag}>{tag}</Chip>
    ))}
  </div>
);

export function SectionTitle({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="section-title">
      <p className="eyebrow">{eyebrow}</p>
      <div>
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
    </div>
  );
}

export function TechnicalVisual({ type, label }: { type: string; label: string }) {
  return (
    <div className={`technical-visual ${type}`} role="img" aria-label={`${label} image placeholder`}>
      <div className="visual-grid" />
      <div className="visual-object">
        <span />
        <i />
      </div>
      <p>{label}</p>
      <b>PRE-RENDER / {type.toUpperCase()}</b>
    </div>
  );
}
