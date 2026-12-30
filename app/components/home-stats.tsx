import { Suspense, type ReactNode } from "react";
import { getCatalog } from "@/app/lib/catalog";

const STATS: { value: ReactNode; unit: string; note: string }[] = [
  {
    value: (
      <Suspense fallback={"\u00a0"}>
        <GameCount />
      </Suspense>
    ),
    unit: "JUEGOS",
    note: "Y CONTANDO",
  },
  { value: "MILES", unit: "DE PARTIDAS", note: "JUGADAS CADA DÍA" },
  { value: "GLOBAL", unit: "RANKING", note: "COMPITE CON EL MUNDO" },
];

export function HomeStats() {
  return (
    <section className="home-stats">
      <div className="stats-inner">
        {STATS.map(({ value, unit, note }) => (
          <div key={unit} className="stat-block">
            <div className="stat-n neon-yellow">{value}</div>
            <div className="stat-u pixel">{unit}</div>
            <div className="stat-s">{note}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

async function GameCount() {
  const games = await getCatalog();
  return games ? games.length : "—";
}
