import { heroLimits, heroPaths, type HeroSequenceConfig } from "./heroConfig.ts";
import { parseHeroManifest } from "./heroManifest.ts";
import { gridFramePaths, idleFramePaths } from "./heroSequence.ts";

export async function fetchHeroManifest(signal: AbortSignal) {
  try {
    const response = await fetch(heroPaths.manifest, { signal });
    if (!response.ok) return null;
    return parseHeroManifest(await response.json());
  } catch {
    return null;
  }
}

async function loadBitmap(path: string, size: number, signal: AbortSignal) {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`${path} responded ${response.status}`);
  return createImageBitmap(await response.blob(), { resizeWidth: size, resizeHeight: size, resizeQuality: "high" });
}

export function closeBitmaps(bitmaps: ImageBitmap[]) {
  for (const bitmap of bitmaps) bitmap.close();
}

async function loadAllBitmaps(paths: string[], size: number, signal: AbortSignal) {
  const results = new Array<ImageBitmap | undefined>(paths.length);
  let nextIndex = 0;
  let failed = false;

  const worker = async () => {
    while (!failed && !signal.aborted) {
      const index = nextIndex;
      nextIndex += 1;
      if (index >= paths.length) return;
      try {
        results[index] = await loadBitmap(paths[index], size, signal);
      } catch {
        failed = true;
      }
    }
  };

  const workerCount = Math.min(heroLimits.loadConcurrency, paths.length);
  await Promise.all(Array.from({ length: workerCount }, worker));

  const loaded = results.filter((bitmap): bitmap is ImageBitmap => bitmap !== undefined);
  if (failed || signal.aborted) {
    closeBitmaps(loaded);
    return null;
  }
  return loaded;
}

export function loadIdleBitmaps(config: HeroSequenceConfig, size: number, signal: AbortSignal) {
  return loadAllBitmaps(idleFramePaths(config), size, signal);
}

export async function loadGridBitmaps(config: HeroSequenceConfig, size: number, signal: AbortSignal) {
  const flat = await loadAllBitmaps(gridFramePaths(config), size, signal);
  if (!flat) return null;
  return Array.from({ length: config.gridPitch }, (_, pitch) => flat.slice(pitch * config.gridYaw, (pitch + 1) * config.gridYaw));
}
