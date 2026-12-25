import { mountAsteroides } from "./asteroides/engine";
import type { MountGame } from "./types";

// Games missing here show the simulated animation in the player.
const ENGINES = new Map<string, MountGame>([["asteroides", mountAsteroides]]);

export function getMountGame(id: string): MountGame | undefined {
  return ENGINES.get(id);
}
