"use client";

import { useEffect, useRef } from "react";
import type { MountGame } from "@/app/games/types";

type GameCanvasProps = {
  mount: MountGame;
  label: string;
};

export function GameCanvas({ mount, label }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // With cacheComponents, Next hides this route instead of unmounting it. The cleanup
  // also runs on hide, so the game stops, and coming back mounts a new one.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handle = mount(canvas, { onStatsChange: () => {}, onGameOver: () => {} });
    return () => handle.destroy();
  }, [mount]);

  return (
    <canvas
      ref={canvasRef}
      className="game-canvas"
      width={800}
      height={600}
      role="img"
      aria-label={label}
    />
  );
}
