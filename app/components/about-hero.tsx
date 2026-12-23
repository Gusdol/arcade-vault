import type { ReactNode } from "react";

type Highlight = {
  text: string;
  color: "cyan" | "magenta" | "green";
  icon: ReactNode;
};

const HIGHLIGHTS: Highlight[] = [
  {
    text: "HECHO CON ❤️ PARA JUGADORES",
    color: "magenta",
    icon: (
      <svg className="hl-icon" aria-hidden="true" viewBox="0 0 16 16"><g fill="currentColor">
        <rect x="2" y="3" width="4" height="2"/><rect x="10" y="3" width="4" height="2"/>
        <rect x="1" y="4" width="2" height="4"/><rect x="13" y="4" width="2" height="4"/>
        <rect x="2" y="8" width="2" height="2"/><rect x="12" y="8" width="2" height="2"/>
        <rect x="3" y="9" width="10" height="2"/>
        <rect x="4" y="11" width="8" height="2"/>
        <rect x="5" y="12" width="6" height="2"/>
        <rect x="6" y="13" width="4" height="1"/>
        <rect x="7" y="14" width="2" height="1"/>
      </g></svg>
    ),
  },
  {
    text: "JUEGOS EN HTML — CORREN EN CUALQUIER NAVEGADOR",
    color: "cyan",
    icon: (
      <svg className="hl-icon" aria-hidden="true" viewBox="0 0 16 16"><g fill="currentColor">
        <rect x="1" y="2" width="14" height="12" fill="none" stroke="currentColor" strokeWidth="1.4"/>
        <rect x="1" y="2" width="14" height="3"/>
        <rect x="3" y="3" width="1" height="1" fill="#0a0a0f"/>
        <rect x="5" y="3" width="1" height="1" fill="#0a0a0f"/>
        <rect x="7" y="3" width="1" height="1" fill="#0a0a0f"/>
        <rect x="3" y="7" width="4" height="1"/><rect x="3" y="9" width="6" height="1"/><rect x="3" y="11" width="3" height="1"/>
      </g></svg>
    ),
  },
  {
    text: "PROYECTO EN CONSTANTE CRECIMIENTO",
    color: "green",
    icon: (
      <svg className="hl-icon" aria-hidden="true" viewBox="0 0 16 16"><g fill="currentColor">
        <rect x="7" y="2" width="2" height="10"/>
        <rect x="4" y="4" width="3" height="2"/><rect x="9" y="6" width="3" height="2"/>
        <rect x="3" y="3" width="2" height="2"/><rect x="11" y="5" width="2" height="2"/>
        <rect x="3" y="12" width="10" height="2"/>
        <rect x="4" y="14" width="8" height="1"/>
      </g></svg>
    ),
  },
];

export function AboutHero() {
  return (
    <section className="about-hero">
      <div className="kicker pixel neon-yellow">▸ ACERCA DE</div>
      <h1 className="about-title font-bold">ACERCA DE ARCADE VAULT</h1>
      <p className="about-mission">
        ARCADE VAULT nació del amor por los videojuegos clásicos. Nuestra misión es preservar y
        celebrar los arcades que definieron una generación, haciéndolos accesibles para todos, en
        cualquier lugar y sin costo.
      </p>
      <div className="highlight-row">
        {HIGHLIGHTS.map(({ text, color, icon }) => (
          <div key={text} className={`highlight ${color}`}>
            {icon}
            <div className="hl-text pixel">{text}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
