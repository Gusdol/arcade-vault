import type { ScoreRow } from "@/app/data/games";
import { SignalLost } from "./signal-lost";

const TOP_CLASSES = [" top1", " top2", " top3"];

// null: fallo de lectura.
export function Leaderboard({ scores }: { scores: ScoreRow[] | null }) {
  return (
    <div className="leaderboard">
      <h3 className="font-bold">MEJORES PUNTUACIONES</h3>
      {scores === null && <SignalLost message="No se ha podido cargar el ranking." />}
      {scores?.length === 0 && <EmptyScores />}
      {scores?.map((r, i) => (
        <div key={r.name} className={`lb-row${TOP_CLASSES[i] ?? ""}`}>
          <div className="rk">#{String(r.rank).padStart(2, "0")}</div>
          <div className="pl">
            {r.name}
            <div className="text-[10px] tracking-[0.1em] text-ink-faint">{r.date}</div>
          </div>
          <div className="sc">{r.score.toLocaleString("es-ES")}</div>
        </div>
      ))}
    </div>
  );
}

export function EmptyScores() {
  return (
    <div className="scores-empty">
      <p className="scores-empty-title">SIN PUNTUACIONES TODAVÍA</p>
      <p className="text-ink-dim">SÉ EL PRIMERO</p>
    </div>
  );
}

// Mismas filas que el ranking completo, para reservar su espacio.
export function LeaderboardLoading({ rows }: { rows: number }) {
  return (
    <div className="leaderboard" aria-busy="true">
      <h3 className="font-bold">MEJORES PUNTUACIONES</h3>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="lb-row" aria-hidden="true">
          <div className="rk">#{String(i + 1).padStart(2, "0")}</div>
          <div className="pl">
            <span className="score-wait" />
            <div className="text-[10px]">&nbsp;</div>
          </div>
          <div className="sc">
            <span className="score-wait" />
          </div>
        </div>
      ))}
    </div>
  );
}
