export const activeSection = (sectionsInPageOrder: readonly string[], reached: ReadonlySet<string>) =>
  sectionsInPageOrder.findLast((section) => reached.has(section)) ?? null;
