import Link from "next/link";
import { RECENT_SCORES, TOP_PLAYERS } from "@/app/data/activity";
import { SectionHead } from "./section-head";

export function HomeActivity() {
  return (
    <section className="home-section">
      <SectionHead number="03" title="ACTIVIDAD EN VIVO" color="yellow" />
      <div className="activity-grid">
        <div className="activity-card">
          <div className="ac-head">
            <div className="ac-title pixel">▸ ÚLTIMAS PUNTUACIONES</div>
          </div>
          <div className="ticker">
            {RECENT_SCORES.map(({ player, game, score, ago, color }) => (
              <div key={player} className="tick-row">
                <span className={`tk-p neon-${color}`}>{player}</span>
                <span className="tk-mid">▸ {game}</span>
                <span className="tk-s">+{score.toLocaleString("es-ES")}</span>
                <span className="tk-t">{ago}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="activity-card">
          <div className="ac-head">
            <div className="ac-title pixel">▸ TOP JUGADORES · HOY</div>
            <Link className="lb-link" href="/salon">
              VER SALÓN →
            </Link>
          </div>
          <div className="top-list">
            {TOP_PLAYERS.map(({ rank, player, score }) => (
              <div key={player} className={`top-row${rank <= 3 ? ` top${rank}` : ""}`}>
                <span className="tp-rk">#{String(rank).padStart(2, "0")}</span>
                <span className="tp-p">{player}</span>
                <span className="tp-s">{score.toLocaleString("es-ES")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
