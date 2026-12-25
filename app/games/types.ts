export type GameStats = { score: number; lives: number; level: number };

export type GameCallbacks = {
  onStatsChange: (stats: GameStats) => void; // only when a value changes
  onGameOver: (stats: GameStats) => void; // once per run
};

export type GameHandle = {
  pause: () => void;
  resume: () => void;
  destroy: () => void; // cancels the loop and removes the listeners
};

export type MountGame = (canvas: HTMLCanvasElement, callbacks: GameCallbacks) => GameHandle;
