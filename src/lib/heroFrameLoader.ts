import { heroLimits, heroPaths, type ExplosionManifest, type HeroSequenceConfig } from "./heroConfig.ts";
import { parseExplosionManifest, parseHeroManifest } from "./heroManifest.ts";
import { burstFramePath, gridFramePaths, idleFramePaths } from "./heroSequence.ts";

export type Burst = { manifest: ExplosionManifest; frames: ImageBitmap[] };

type FrameSize = { width: number; height: number };

async function fetchJson(path: string, signal: AbortSignal): Promise<unknown> {
  try {
    const response = await fetch(path, { signal });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export async function fetchHeroManifest(signal: AbortSignal) {
  return parseHeroManifest(await fetchJson(heroPaths.manifest, signal));
}

async function loadBitmap(path: string, size: FrameSize, signal: AbortSignal) {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`${path} responded ${response.status}`);
  return createImageBitmap(await response.blob(), { resizeWidth: size.width, resizeHeight: size.height, resizeQuality: "high" });
}

export function closeBitmaps(bitmaps: ImageBitmap[]) {
  for (const bitmap of bitmaps) bitmap.close();
}

async function loadAllBitmaps(paths: string[], size: FrameSize, signal: AbortSignal) {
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
  return loadAllBitmaps(idleFramePaths(config), { width: size, height: size }, signal);
}

export async function loadGridBitmaps(config: HeroSequenceConfig, size: number, signal: AbortSignal) {
  const flat = await loadAllBitmaps(gridFramePaths(config), { width: size, height: size }, signal);
  if (!flat) return null;
  return Array.from({ length: config.gridPitch }, (_, pitch) => flat.slice(pitch * config.gridYaw, (pitch + 1) * config.gridYaw));
}

export async function loadBurst(config: HeroSequenceConfig, signal: AbortSignal): Promise<Burst | null> {
  const manifest = parseExplosionManifest(await fetchJson(heroPaths.explosion, signal), config);
  if (!manifest) return null;
  const paths = Array.from({ length: manifest.frames }, (_, index) => burstFramePath(index));
  const frames = await loadAllBitmaps(paths, manifest, signal);
  return frames && { manifest, frames };
}
