"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { deviceCanPlaySequence, deviceCanTrackHover, watchReducedMotion } from "@/lib/heroCapabilities";
import { heroPaths, posterSize } from "@/lib/heroConfig";
import { fetchHeroManifest, loadGridBitmaps, loadIdleBitmaps } from "@/lib/heroFrameLoader";
import { startHeroPlayer, type HeroPlayer } from "@/lib/heroPlayer";
import { planRender } from "@/lib/heroSequence";

const idleCallbackTimeoutMs = 3000;
const fallbackDelayMs = 1500;

function afterFirstPaint(task: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    const handle = window.requestIdleCallback(task, { timeout: idleCallbackTimeoutMs });
    return () => window.cancelIdleCallback(handle);
  }
  const handle = window.setTimeout(task, fallbackDelayMs);
  return () => window.clearTimeout(handle);
}

export default function CyanCoreSequence({ hoverAreaId }: { hoverAreaId: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !deviceCanPlaySequence()) return;

    const abort = new AbortController();
    let player: HeroPlayer | null = null;

    const stopPlaying = () => {
      abort.abort();
      player?.stop();
      player = null;
      setPlaying(false);
    };

    const cancelScheduledLoad = afterFirstPaint(async () => {
      const config = await fetchHeroManifest(abort.signal);
      if (!config) return;
      const plan = planRender(config, canvas.clientWidth, window.devicePixelRatio, deviceCanTrackHover());
      if (!plan) return;
      const renderSize = plan.size;
      const idleFrames = await loadIdleBitmaps(config, renderSize, abort.signal);
      if (!idleFrames) return;
      player = startHeroPlayer({
        canvas,
        hoverArea: document.getElementById(hoverAreaId),
        config,
        renderSize,
        idleFrames,
        loadGridFrames: plan.includeGrid ? () => loadGridBitmaps(config, renderSize, abort.signal) : null,
      });
      setPlaying(player !== null);
    });

    const unwatchReducedMotion = watchReducedMotion(stopPlaying);
    return () => {
      cancelScheduledLoad();
      unwatchReducedMotion();
      stopPlaying();
    };
  }, [hoverAreaId]);

  return (
    <>
      <Image
        src={heroPaths.poster}
        alt="Futuristic mechanical holographic core glowing cyan"
        width={posterSize}
        height={posterSize}
        preload
        fetchPriority="high"
      />
      <canvas
        ref={canvasRef}
        className={playing ? "core-canvas playing" : "core-canvas"}
        width={posterSize}
        height={posterSize}
        aria-hidden="true"
      />
    </>
  );
}
