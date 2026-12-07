import type { ReactNode } from "react";
import type { Cover, PlaceholderVisual } from "@/data/content";

const coverPlacements = {
  card: { sizes: "(max-width: 900px) calc(100vw - 40px), 670px", loading: "lazy" },
  hero: { sizes: "(max-width: 900px) calc(100vw - 40px), 1280px", loading: "eager", fetchPriority: "high" },
} as const;

export function CardMedia({
  media,
  label,
  placement = "card",
}: {
  media: Cover | PlaceholderVisual;
  label: string;
  placement?: keyof typeof coverPlacements;
}) {
  if (typeof media === "string") {
    return <TechnicalVisual type={media} label={label} />;
  }
  return (
    <picture className="cover">
      <img
        src={media.src}
        srcSet={media.srcSet}
        width={media.width}
        height={media.height}
        alt={media.alt}
        decoding="async"
        {...coverPlacements[placement]}
      />
    </picture>
  );
}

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

function TechnicalVisual({ type, label }: { type: string; label: string }) {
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
