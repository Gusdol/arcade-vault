"use client";

import { useState } from "react";
import type { CategoryFilter, Game } from "@/app/data/games";
import { GameCard, type StatsPromise } from "./game-card";

type LibraryProps = {
  games: Game[];
  categories: CategoryFilter[];
  statsPromise: StatsPromise;
};

export function Library({ games, categories, statsPromise }: LibraryProps) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategoryFilter>("TODOS");

  const filtered = games.filter(
    (g) => (cat === "TODOS" || g.cat === cat) && g.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <div className="av-filters">
        <div className="av-search">
          <span className="ico" aria-hidden="true">
            ⌕
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar un juego por nombre…"
            aria-label="Buscar un juego por nombre"
          />
        </div>
        <div className="av-chips">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip${cat === c ? " active" : ""}`}
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="av-grid">
        {filtered.map((g) => (
          <GameCard key={g.id} game={g} statsPromise={statsPromise} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full p-20 text-center text-ink-faint">
            <div className="pixel mb-3 text-sm text-magenta">NO HAY RESULTADOS</div>
            <div>Intenta otra búsqueda o categoría.</div>
          </div>
        )}
      </div>
    </>
  );
}
