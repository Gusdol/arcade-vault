import { GAMES } from "@/app/data/games";

const STATS = [
  { value: String(GAMES.length), unit: "JUEGOS", note: "Y CONTANDO" },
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
