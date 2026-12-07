"use client";

import { KeyboardEvent, PointerEvent, useRef, useState } from "react";
import { expertiseModels } from "@/data/expertiseModels";
import type { ExpertiseIconName } from "@/data/content";
import { edgePaths, facingViewer, turn } from "@/lib/wireframe";

const radiansPerPixel = 0.012;
const radiansPerKey = 0.2;
const initialOrientation = turn(facingViewer, 0.35, -0.25);

const keyTurns: Record<string, readonly [number, number]> = {
  ArrowLeft: [-radiansPerKey, 0],
  ArrowRight: [radiansPerKey, 0],
  ArrowUp: [0, -radiansPerKey],
  ArrowDown: [0, radiansPerKey],
};

export function RotatableModel({ name, title }: { name: ExpertiseIconName; title: string }) {
  const [orientation, setOrientation] = useState(initialOrientation);
  const grip = useRef<{ id: number; x: number; y: number } | null>(null);
  const { near, far } = edgePaths(expertiseModels[name], orientation);

  const rotate = (rightwards: number, downwards: number) =>
    setOrientation((current) => turn(current, rightwards, downwards));

  const startDrag = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };

  const drag = (event: PointerEvent) => {
    const held = grip.current;
    if (held?.id !== event.pointerId) return;
    rotate((event.clientX - held.x) * radiansPerPixel, (event.clientY - held.y) * radiansPerPixel);
    grip.current = { id: held.id, x: event.clientX, y: event.clientY };
  };

  const endDrag = () => {
    grip.current = null;
  };

  const rotateWithKeys = (event: KeyboardEvent) => {
    const step = keyTurns[event.key];
    if (!step) return;
    event.preventDefault();
    rotate(...step);
  };

  return (
    <button
      type="button"
      className="model-viewer"
      aria-label={`Rotate the ${title} model: drag it or use the arrow keys`}
      onPointerDown={startDrag}
      onPointerMove={drag}
      onPointerUp={endDrag}
      onLostPointerCapture={endDrag}
      onKeyDown={rotateWithKeys}
    >
      <svg aria-hidden="true" viewBox="-1.8 -1.8 3.6 3.6">
        <path className="far-edges" d={far} />
        <path d={near} />
      </svg>
    </button>
  );
}
