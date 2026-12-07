import type { ComponentPropsWithoutRef } from "react";

export const ExternalLink = ({ children, ...anchor }: ComponentPropsWithoutRef<"a">) => (
  <a {...anchor} target="_blank" rel="noreferrer">
    {children}
  </a>
);
