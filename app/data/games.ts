export type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export type CategoryFilter = "TODOS" | Category;

export type CoverClass =
  | "cover-bricks"
  | "cover-tetro"
  | "cover-snake"
  | "cover-glot"
  | "cover-invaders"
  | "cover-rocas"
  | "cover-rana"
  | "cover-duelo";

export type Game = {
  id: string;
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: CoverClass;
  color: "cyan" | "magenta" | "yellow" | "green";
  controls: string | null; // etiqueta de la ficha; si es null, "TECLADO / TÁCTIL"
};

export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  date: string; // DD/MM/AAAA, UTC
};

export type GameStats = { best: number | null; plays: number };

export const CATS: CategoryFilter[] = ["TODOS", "ARCADE", "PUZZLE", "SHOOTER", "VERSUS"];
