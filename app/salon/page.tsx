import Link from "next/link";
import { Suspense } from "react";
import { HallOfFame } from "@/app/components/hall-of-fame";
import { SignalLost } from "@/app/components/signal-lost";
import { getCatalog } from "@/app/lib/catalog";
import { getAllLeaderboards } from "@/app/lib/scores";

const HALL_SIZE = 12;

export default function HallOfFamePage() {
  return (
    <div className="av-hall animate-fade-in">
      <div className="hall-head">
        <h1 className="title-sunset font-bold">SALÓN DE LA FAMA</h1>
        <p className="pixel text-[10px]">LOS NOMBRES QUE NUNCA SE BORRAN DE LA PANTALLA</p>
      </div>

      <Suspense fallback={<div className="signal-wait">CARGANDO RANKINGS…</div>}>
        <HallContent />
      </Suspense>

      <div className="mt-8 text-center">
        <Link className="btn lg" href="/juegos">
          VOLVER A LA BIBLIOTECA
        </Link>
      </div>
    </div>
  );
}

async function HallContent() {
  const games = await getCatalog();
  if (!games) return <SignalLost message="No se han podido cargar los juegos." />;

  // Sin await: las pestañas no esperan a los rankings.
  return (
    <HallOfFame
      games={games}
      leaderboardsPromise={getAllLeaderboards(HALL_SIZE)}
      size={HALL_SIZE}
    />
  );
}
