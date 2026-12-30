import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Leaderboard, LeaderboardLoading } from "@/app/components/leaderboard";
import { SignalLost } from "@/app/components/signal-lost";
import { getCatalog, getCatalogParams, PLACEHOLDER_ID } from "@/app/lib/catalog";
import { getAllGameStats, getLeaderboard } from "@/app/lib/scores";

const LEADERBOARD_SIZE = 10;

type Props = PageProps<"/juegos/[id]">;

export function generateStaticParams() {
  return getCatalogParams();
}

export default function GameDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="signal-wait">CARGANDO JUEGO…</div>}>
      <DetailContent params={params} />
    </Suspense>
  );
}

async function DetailContent({ params }: Pick<Props, "params">) {
  const { id } = await params;
  if (id === PLACEHOLDER_ID) notFound();

  const games = await getCatalog();
  if (!games) return <SignalLost message="No se ha podido cargar el juego." />;

  const game = games.find((g) => g.id === id);
  if (!game) notFound();

  return (
    <div className="av-detail animate-fade-in">
      <div>
        <div className="detail-cover">
          <div className={`cover-bg ${game.cover}`} />
        </div>
        <div className="detail-info mt-5">
          <div className="detail-tags">
            <span className="tag">{game.cat}</span>
            <span className="tag">1 JUGADOR</span>
            <span className="tag">{game.controls ?? "TECLADO / TÁCTIL"}</span>
            <span className="tag">RETRO 1985</span>
          </div>
          <h2 className="neon-cyan font-bold">{game.title}</h2>
          <p>{game.long}</p>
          <div className="stat-strip">
            <Suspense
              fallback={
                <GameFigures
                  plays={<span className="score-wait" />}
                  best={<span className="score-wait" />}
                />
              }
            >
              <GameFiguresContent id={id} />
            </Suspense>
            <div>
              <div className="stat-label">Dificultad</div>
              <div className="stat-value text-yellow [text-shadow:0_0_6px_rgba(245,255,0,0.5)]">
                ★ ★ ★ ☆ ☆
              </div>
            </div>
          </div>
          <div className="detail-actions">
            <Link className="btn xl pulse" href={`/juegos/${game.id}/jugar`}>
              ▶  JUGAR AHORA
            </Link>
            <Link className="btn ghost lg" href="/juegos">
              VOLVER AL VAULT
            </Link>
          </div>
        </div>
      </div>

      <aside>
        <Suspense fallback={<LeaderboardLoading rows={LEADERBOARD_SIZE} />}>
          <LeaderboardContent id={id} />
        </Suspense>
      </aside>
    </div>
  );
}

async function GameFiguresContent({ id }: { id: string }) {
  const stats = (await getAllGameStats())?.[id];

  return (
    <GameFigures
      plays={stats?.plays.toLocaleString("es-ES") ?? "—"}
      best={stats?.best?.toLocaleString("es-ES") ?? "—"}
    />
  );
}

function GameFigures({ plays, best }: { plays: ReactNode; best: ReactNode }) {
  return (
    <>
      <div>
        <div className="stat-label">Partidas</div>
        <div className="stat-value">{plays}</div>
      </div>
      <div>
        <div className="stat-label">Mejor global</div>
        <div className="stat-value text-magenta [text-shadow:0_0_6px_rgba(255,0,110,0.5)]">
          {best}
        </div>
      </div>
    </>
  );
}

async function LeaderboardContent({ id }: { id: string }) {
  return <Leaderboard scores={await getLeaderboard(id, LEADERBOARD_SIZE)} />;
}
