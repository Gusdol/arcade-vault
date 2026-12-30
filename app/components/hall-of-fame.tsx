"use client";

import { Suspense, use, useState, type ReactNode } from "react";
import type { Game, ScoreRow } from "@/app/data/games";
import { EmptyScores } from "./leaderboard";
import { SignalLost } from "./signal-lost";

const TOP_CLASSES = [" top1", " top2", " top3"];

// Los rankings de todos los juegos llegan en una sola lectura. null: fallo de lectura.
type LeaderboardsPromise = Promise<Record<string, ScoreRow[]> | null>;

type HallOfFameProps = {
  games: Game[];
  leaderboardsPromise: LeaderboardsPromise;
  size: number;
};

export function HallOfFame({ games, leaderboardsPromise, size }: HallOfFameProps) {
  const [tab, setTab] = useState(games[0].id);

  return (
    <>
      <div className="hall-tabs">
        {games.map((g) => (
          <button
            key={g.id}
            type="button"
            className={`chip${tab === g.id ? " active" : ""}`}
            aria-pressed={tab === g.id}
            onClick={() => setTab(g.id)}
          >
            {g.title}
          </button>
        ))}
      </div>

      <Suspense fallback={<RankingLoading rows={size} />}>
        <Ranking gameId={tab} leaderboardsPromise={leaderboardsPromise} />
      </Suspense>
    </>
  );
}

function Ranking({
  gameId,
  leaderboardsPromise,
}: {
  gameId: string;
  leaderboardsPromise: LeaderboardsPromise;
}) {
  const leaderboards = use(leaderboardsPromise);

  if (!leaderboards) {
    return (
      <div className="hall-table">
        <SignalLost message="No se han podido cargar los rankings." />
      </div>
    );
  }

  const rows = leaderboards[gameId] ?? [];
  if (rows.length === 0) {
    return (
      <div className="hall-table">
        <EmptyScores />
      </div>
    );
  }

  const [first, second, third] = rows;

  return (
    <>
      <Podium first={toSlot(first)} second={toSlot(second)} third={toSlot(third)} />
      <div className="hall-table">
        <TableHead />
        {rows.map((r, i) => (
          <div
            key={r.name}
            className={`tr${TOP_CLASSES[i] ?? ""}`}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="rk">#{String(r.rank).padStart(2, "0")}</div>
            <div className="pl">{r.name}</div>
            <div className="sc">{r.score.toLocaleString("es-ES")}</div>
            <div className="dt">{r.date}</div>
          </div>
        ))}
      </div>
    </>
  );
}

type Slot = { name: ReactNode; score: ReactNode; date: ReactNode };

// Un puesto libre muestra "—" y conserva la altura de los demás.
function toSlot(row: ScoreRow | undefined): Slot {
  if (!row) return { name: "—", score: "—", date: "\u00a0" };
  return { name: row.name, score: row.score.toLocaleString("es-ES"), date: row.date };
}

function Podium({ first, second, third }: { first: Slot; second: Slot; third: Slot }) {
  return (
    <div className="podium">
      <div className="podium-slot silver">
        <div className="rank-num">02</div>
        <div className="name">{second.name}</div>
        <div className="score">{second.score}</div>
        <div className="date">{second.date}</div>
      </div>
      <div className="podium-slot gold">
        <div className="pixel text-[9px] tracking-[0.18em] text-gold">CAMPEÓN</div>
        <div className="rank-num mt-1 !text-[36px]">01</div>
        <div className="name">{first.name}</div>
        <div className="score !text-[20px]">{first.score}</div>
        <div className="date">{first.date}</div>
      </div>
      <div className="podium-slot bronze">
        <div className="rank-num">03</div>
        <div className="name">{third.name}</div>
        <div className="score">{third.score}</div>
        <div className="date">{third.date}</div>
      </div>
    </div>
  );
}

function TableHead() {
  return (
    <div className="th">
      <div>RANGO</div>
      <div>JUGADOR</div>
      <div>PUNTUACIÓN</div>
      <div>FECHA</div>
    </div>
  );
}

// Misma estructura que el ranking completo, para reservar su espacio.
function RankingLoading({ rows }: { rows: number }) {
  const wait = <span className="score-wait" />;
  const slot: Slot = { name: wait, score: wait, date: "\u00a0" };

  return (
    <div aria-busy="true">
      <Podium first={slot} second={slot} third={slot} />
      <div className="hall-table">
        <TableHead />
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="tr" aria-hidden="true">
            <div className="rk">#{String(i + 1).padStart(2, "0")}</div>
            <div className="pl">{wait}</div>
            <div className="sc">{wait}</div>
            <div className="dt">{wait}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
