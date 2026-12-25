"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef } from "react";
import type { GameCallbacks, GameHandle, MountGame } from "@/app/games/types";

type GameCanvasProps = GameCallbacks & {
  mount: MountGame;
  label: string;
  running: boolean;
};

// Each mounted instance is one run: change its `key` to start a new game.
export function GameCanvas({ mount, label, running, onStatsChange, onGameOver }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<GameHandle | null>(null);
  const handleStatsChange = useEffectEvent(onStatsChange);
  const handleGameOver = useEffectEvent(onGameOver);

  // With cacheComponents, Next hides this route instead of unmounting it. The cleanup
  // also runs on hide, so the game stops, and coming back mounts a new one.
  // It is a layout effect so no frame can report stats after GamePlayer resets on hide.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handle = mount(canvas, {
      onStatsChange: (stats) => handleStatsChange(stats),
      onGameOver: (stats) => handleGameOver(stats),
    });
    handleRef.current = handle;
    return () => {
      handle.destroy();
      handleRef.current = null;
    };
  }, [mount]);

  useEffect(() => {
    if (running) handleRef.current?.resume();
    else handleRef.current?.pause();
  }, [running]);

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
