"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useState, type SubmitEvent } from "react";

type Tab = "in" | "up";

export function AuthForm() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("in");
  const [user, setUser] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  // With cacheComponents, Next keeps this route mounted (hidden) after navigating away.
  // Reset on hide so the form, password included, is empty on return.
  useLayoutEffect(() => {
    return () => {
      setTab("in");
      setUser("");
      setEmail("");
      setPass("");
    };
  }, []);

  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    router.push("/");
  };

  return (
    <div className="av-auth-wrap animate-fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo-mark" aria-hidden="true" />
          <h2 className="neon-cyan font-bold">ARCADE VAULT</h2>
          <div className="mono mt-1.5 text-[11px] tracking-[0.16em] text-ink-faint">
            ACCESO AL SISTEMA · v2.6
          </div>
        </div>

        <div className="auth-tabs">
          <button type="button" className={tab === "in" ? "on" : undefined} aria-pressed={tab === "in"} onClick={() => setTab("in")}>
            INICIAR SESIÓN
          </button>
          <button type="button" className={tab === "up" ? "on" : undefined} aria-pressed={tab === "up"} onClick={() => setTab("up")}>
            CREAR CUENTA
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="auth-user">Usuario</label>
            <input id="auth-user" value={user} onChange={(e) => setUser(e.target.value)} placeholder="px_kai" autoComplete="username" />
          </div>
          {tab === "up" && (
            <div className="field animate-slide-in">
              <label htmlFor="auth-email">Correo electrónico</label>
              <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jugador@vault.gg" autoComplete="email" />
            </div>
          )}
          <div className="field">
            <label htmlFor="auth-pass">Contraseña</label>
            <input id="auth-pass" type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••••" autoComplete={tab === "in" ? "current-password" : "new-password"} />
          </div>

          <button className="btn lg mt-2 w-full" type="submit">
            {tab === "in" ? "ENTRAR AL VAULT" : "CREAR Y JUGAR"}
          </button>
        </form>

        <Link className="btn ghost mt-2.5 w-full" href="/">
          JUGAR COMO INVITADO
        </Link>

        <div className="divider-label">O CONTINÚA CON</div>
        <div className="social">
          <button className="btn ghost" type="button">◆  GOOGLE</button>
          <button className="btn ghost" type="button">▣  GITHUB</button>
        </div>

        <div className="mt-[18px] text-center text-[11px] tracking-[0.1em] text-ink-faint">
          AL ENTRAR ACEPTAS LOS TÉRMINOS DEL SALÓN ARCADE
        </div>
      </div>
    </div>
  );
}
