"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const activeClass = (active: boolean) => (active ? "active" : undefined);
  const links = [
    { href: "/", label: "Inicio", active: pathname === "/" },
    {
      href: "/juegos",
      label: "Biblioteca",
      active: pathname === "/juegos" || pathname.startsWith("/juegos/"),
    },
    { href: "/salon", label: "Salón de la Fama", active: pathname === "/salon" },
    { href: "/acerca-de", label: "Acerca de", active: pathname === "/acerca-de" },
  ];

  return (
    <>
      <nav className="av-nav">
        <Link className="logo" href="/" onClick={close}>
          <span className="logo-mark" aria-hidden="true" />
          <span className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </span>
        </Link>
        <div className="links">
          {links.map(({ href, label, active }) => (
            <Link
              key={href}
              href={href}
              className={activeClass(active)}
              aria-current={active ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="spacer" />
        <div className="coin-counter">
          <span className="coin" aria-hidden="true" />
          <span>CRÉDITOS · 03</span>
        </div>
        <Link className="btn auth-btn" href="/login" onClick={close}>
          Iniciar Sesión
        </Link>
        <button
          type="button"
          className="btn ghost hamburger"
          onClick={() => setOpen(true)}
          aria-label="Menú"
          aria-expanded={open}
        >
          ≡
        </button>
      </nav>

      <div
        className={`av-mobile-backdrop${open ? " open" : ""}`}
        onClick={close}
        aria-hidden="true"
      />
      <aside className={`av-mobile-panel${open ? " open" : ""}`} inert={!open}>
        <div className="pixel neon-cyan mb-4 text-[11px]">MENÚ</div>
        {[...links, { href: "/login", label: "Iniciar Sesión", active: pathname === "/login" }].map(
          ({ href, label, active }) => (
            <Link
              key={href}
              href={href}
              className={activeClass(active)}
              aria-current={active ? "page" : undefined}
              onClick={close}
            >
              {label}
            </Link>
          ),
        )}
        <div className="flex-1" />
        <div className="pixel text-[9px] tracking-[0.16em] text-ink-faint">CRÉDITOS · 03</div>
      </aside>
    </>
  );
}
