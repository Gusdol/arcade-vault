import type { ReactNode } from "react";
import { SectionHead } from "./section-head";

type Feature = {
  title: string;
  description: string;
  color: "cyan" | "magenta" | "yellow" | "green";
  icon: ReactNode;
};

const FEATURES: Feature[] = [
  {
    title: "JUEGOS CLÁSICOS",
    description:
      "Arkanoid, Tetris, Snake y muchos más. Los mejores arcades de todos los tiempos en un solo lugar.",
    color: "cyan",
    icon: (
      <svg className="ft-icon" aria-hidden="true" viewBox="0 0 16 16"><g fill="currentColor">
        <rect x="2" y="6" width="12" height="6"/>
        <rect x="0" y="8" width="2" height="4"/><rect x="14" y="8" width="2" height="4"/>
        <rect x="3" y="8" width="2" height="2"/><rect x="2" y="9" width="4" height="0.5"/>
        <rect x="11" y="7" width="1.5" height="1.5"/><rect x="11" y="10" width="1.5" height="1.5"/>
      </g></svg>
    ),
  },
  {
    title: "100% GRATIS",
    description:
      "Sin suscripciones, sin pagos ocultos. Todos los juegos disponibles de forma gratuita.",
    color: "yellow",
    icon: (
      <svg className="ft-icon" aria-hidden="true" viewBox="0 0 16 16"><g fill="currentColor">
        <rect x="3" y="3" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="5" y="6" width="1.5" height="4"/><rect x="5" y="6" width="4" height="1.5"/><rect x="5" y="8" width="3" height="1"/>
        <rect x="10" y="6" width="1.5" height="4"/>
      </g></svg>
    ),
  },
  {
    title: "LADDER BOARDS",
    description:
      "Compite con jugadores de todo el mundo. Escala el ranking y demuestra quién es el mejor.",
    color: "magenta",
    icon: (
      <svg className="ft-icon" aria-hidden="true" viewBox="0 0 16 16"><g fill="currentColor">
        <rect x="3" y="2" width="10" height="2"/>
        <rect x="3" y="2" width="2" height="6"/><rect x="11" y="2" width="2" height="6"/>
        <rect x="5" y="8" width="6" height="2"/>
        <rect x="7" y="10" width="2" height="3"/>
        <rect x="5" y="13" width="6" height="1.5"/>
        <rect x="1" y="3" width="2" height="3"/><rect x="13" y="3" width="2" height="3"/>
      </g></svg>
    ),
  },
  {
    title: "SIEMPRE CRECIENDO",
    description:
      "Agregamos nuevos juegos constantemente. Vuelve seguido, siempre habrá algo nuevo que jugar.",
    color: "green",
    icon: (
      <svg className="ft-icon" aria-hidden="true" viewBox="0 0 16 16"><g fill="currentColor">
        <rect x="7" y="1" width="2" height="2"/>
        <rect x="6" y="3" width="4" height="2"/>
        <rect x="5" y="5" width="6" height="6"/>
        <rect x="4" y="11" width="2" height="2"/><rect x="10" y="11" width="2" height="2"/>
        <rect x="7" y="6" width="2" height="2" fill="#0a0a0f"/>
        <rect x="6" y="13" width="1" height="2"/><rect x="9" y="13" width="1" height="2"/>
      </g></svg>
    ),
  },
];

export function HomeFeatures() {
  return (
    <section className="home-section">
      <SectionHead number="01" title="¿POR QUÉ ARCADE VAULT?" color="magenta" />
      <div className="feature-grid">
        {FEATURES.map(({ title, description, color, icon }) => (
          <div key={title} className={`feature-card ${color}`}>
            {icon}
            <div className="ft-title pixel">{title}</div>
            <div className="ft-desc">{description}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
