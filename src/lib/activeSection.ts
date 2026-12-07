export function activeSection(sectionsInPageOrder: readonly string[], reached: ReadonlySet<string>, atPageEnd: boolean) {
  if (atPageEnd && reached.size) return sectionsInPageOrder.at(-1) ?? null;
  return sectionsInPageOrder.findLast((section) => reached.has(section)) ?? null;
}
