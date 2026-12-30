"use client";

import Link from "next/link";
import { Suspense, use, type MouseEvent } from "react";
import type { Game, GameStats } from "@/app/data/games";

function onMove(e: MouseEvent<HTMLAnchorElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width - 0.5;
  const py = (e.clientY - r.top) / r.height - 0.5;
  el.style.transform = `translateY(-6px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg)`;
}

function onLeave(e: MouseEvent<HTMLAnchorElement>) {
  e.currentTarget.style.transform = "";
}

// Una sola lectura para todas las tarjetas, que aparecen antes de que termine. null: fallo de lectura.
export type StatsPromise = Promise<Record<string, GameStats> | null>;

function BestScore({ gameId, statsPromise }: { gameId: string; statsPromise: StatsPromise }) {
  const stats = use(statsPromise);
  return stats?.[gameId]?.best?.toLocaleString("es-ES") ?? "—";
}

export function GameCard({ game, statsPromise }: { game: Game; statsPromise: StatsPromise }) {
  const variant = game.color === "magenta" || game.color === "yellow" ? ` ${game.color}` : "";

  return (
    <Link className="card" href={`/juegos/${game.id}`} onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="cover">
        <div className={`cover-bg ${game.cover}`} />
        <div className="label">{game.cat}</div>
      </div>
      <div className="meta">
        <div className="title">{game.title}</div>
        <div className="desc">{game.short}</div>
        <div className="row">
          <div className="score-badge">
            <span>MEJOR PUNTUACIÓN</span>
            <b>
              <Suspense fallback={<span className="score-wait" />}>
                <BestScore gameId={game.id} statsPromise={statsPromise} />
              </Suspense>
            </b>
          </div>
          {/* the whole card is the link, so JUGAR is styled as a button without being one */}
          <span className={`btn${variant}`}>JUGAR</span>
        </div>
      </div>
    </Link>
  );
}
