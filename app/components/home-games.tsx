import Link from "next/link";
import { Suspense } from "react";
import { getCatalog } from "@/app/lib/catalog";
import { SectionHead } from "./section-head";
import { SignalLost } from "./signal-lost";

export function HomeGames() {
  return (
    <section className="home-section">
      <SectionHead number="02" title="JUEGOS DISPONIBLES AHORA" color="cyan" />
      <Suspense fallback={<div className="signal-wait">CARGANDO JUEGOS…</div>}>
        <GameRail />
      </Suspense>
      <div className="mt-6 text-center">
        <Link className="btn lg" href="/juegos">
          VER TODOS LOS JUEGOS →
        </Link>
      </div>
    </section>
  );
}

async function GameRail() {
  const games = await getCatalog();
  if (!games) return <SignalLost message="No se han podido cargar los juegos." />;

  return (
    <div className="mini-rail">
      {games.slice(0, 6).map(({ id, title, cat, cover }) => (
        <Link key={id} className="mini-card" href={`/juegos/${id}`}>
          <div className="mini-cover">
            <div className={`cover-bg ${cover}`} />
          </div>
          <div className="mini-meta">
            <div className="mini-title">{title}</div>
            <div className="mini-cat">{cat}</div>
          </div>
        </Link>
      ))}
    </div>
  );
}
