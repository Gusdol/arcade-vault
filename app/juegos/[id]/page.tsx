import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Leaderboard } from "@/app/components/leaderboard";
import { SignalLost } from "@/app/components/signal-lost";
import { getGame, seededScores, seedFromId } from "@/app/data/games";
import { getCatalog, getCatalogParams, PLACEHOLDER_ID } from "@/app/lib/catalog";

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

  const localGame = getGame(id);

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
            <div>
              <div className="stat-label">Partidas</div>
              <div className="stat-value">{localGame?.plays ?? "—"}</div>
            </div>
            <div>
              <div className="stat-label">Mejor global</div>
              <div className="stat-value text-magenta [text-shadow:0_0_6px_rgba(255,0,110,0.5)]">
                {localGame?.best.toLocaleString("es-ES") ?? "—"}
              </div>
            </div>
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
        <Leaderboard scores={seededScores(seedFromId(id, "detalle"), 10)} />
      </aside>
    </div>
  );
}
