import { Suspense } from "react";
import { Library } from "@/app/components/library";
import { SignalLost } from "@/app/components/signal-lost";
import { CATS } from "@/app/data/games";
import { getCatalog } from "@/app/lib/catalog";

export default function LibraryPage() {
  return (
    <div className="animate-fade-in">
      <section className="av-hero">
        <h1 className="title-chrome flicker font-bold">ARCADE VAULT</h1>
        <div className="sub">
          INSERTA UNA MONEDA PARA JUGAR <span className="blink">_</span>
        </div>
      </section>
      <Suspense fallback={<div className="signal-wait">CARGANDO JUEGOS…</div>}>
        <LibraryContent />
      </Suspense>
    </div>
  );
}

async function LibraryContent() {
  const games = await getCatalog();
  if (!games) return <SignalLost message="No se han podido cargar los juegos." />;

  return <Library games={games} categories={CATS} />;
}
