import Link from "next/link";

export default function NotFound() {
  return (
    <div className="av-auth-wrap animate-fade-in">
      <div className="modal">
        <div className="final">404</div>
        <h2 className="mt-4 font-bold">GAME OVER</h2>
        <p className="text-ink-dim">Esta página no existe en el Vault. Elige un juego de la biblioteca.</p>
        <div className="actions">
          <Link className="btn magenta lg" href="/juegos">
            VOLVER AL VAULT
          </Link>
        </div>
      </div>
    </div>
  );
}
