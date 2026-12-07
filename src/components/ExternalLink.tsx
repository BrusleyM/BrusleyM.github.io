import type { ComponentPropsWithoutRef, ReactNode } from "react";

type ExternalLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href" | "target" | "rel"> & { href: string; children: ReactNode };

export const ExternalLink = ({ children, ...anchor }: ExternalLinkProps) => (
  <a {...anchor} target="_blank" rel="noreferrer">
    {children}
  </a>
);
