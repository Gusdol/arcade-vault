import Link from "next/link";
import { GAMES } from "@/app/data/games";
import { SectionHead } from "./section-head";

export function HomeGames() {
  return (
    <section className="home-section">
      <SectionHead number="02" title="JUEGOS DISPONIBLES AHORA" color="cyan" />
      <div className="mini-rail">
        {GAMES.slice(0, 6).map(({ id, title, cat, cover }) => (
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
      <div className="mt-6 text-center">
        <Link className="btn lg" href="/juegos">
          VER TODOS LOS JUEGOS →
        </Link>
      </div>
    </section>
  );
}
