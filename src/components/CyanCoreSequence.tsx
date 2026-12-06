"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  deviceCanPlaySequence,
  loadGridFrames,
  loadIdleFrames,
  startPlayer,
  type CyanCorePlayer,
} from "@/lib/cyanCorePlayer";
import { heroSequence, posterPath } from "@/lib/heroSequence";

function afterFirstPaint(task: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    const handle = window.requestIdleCallback(task, { timeout: 3000 });
    return () => window.cancelIdleCallback(handle);
  }
  const handle = window.setTimeout(task, 1500);
  return () => window.clearTimeout(handle);
}

export default function CyanCoreSequence() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !deviceCanPlaySequence()) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    let player: CyanCorePlayer | null = null;

    const stopPlaying = () => {
      cancelled = true;
      player?.stop();
      player = null;
      setPlaying(false);
    };

    const cancelScheduledLoad = afterFirstPaint(async () => {
      const idleFrames = await loadIdleFrames();
      if (cancelled || !idleFrames) return;
      player = startPlayer(canvas, canvas.closest("section") ?? canvas, idleFrames);
      setPlaying(true);
      const gridFrames = await loadGridFrames();
      if (!cancelled && gridFrames) player.attachGrid(gridFrames);
    });

    reducedMotion.addEventListener("change", stopPlaying);
    return () => {
      cancelScheduledLoad();
      reducedMotion.removeEventListener("change", stopPlaying);
      stopPlaying();
    };
  }, []);

  return (
    <>
      <Image
        src={posterPath}
        alt="Futuristic mechanical holographic core glowing cyan"
        width={heroSequence.size}
        height={heroSequence.size}
        priority
      />
      <canvas
        ref={canvasRef}
        className={playing ? "core-canvas playing" : "core-canvas"}
        width={heroSequence.size}
        height={heroSequence.size}
        aria-hidden="true"
      />
    </>
  );
}
