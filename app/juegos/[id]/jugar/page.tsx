import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GamePlayer } from "@/app/components/game-player";
import { SignalLost } from "@/app/components/signal-lost";
import { getCatalog, getCatalogParams, PLACEHOLDER_ID } from "@/app/lib/catalog";

type Props = PageProps<"/juegos/[id]/jugar">;

export function generateStaticParams() {
  return getCatalogParams();
}

export default function GamePlayerPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="signal-wait">CARGANDO JUEGO…</div>}>
      <PlayerContent params={params} />
    </Suspense>
  );
}

async function PlayerContent({ params }: Pick<Props, "params">) {
  const { id } = await params;
  if (id === PLACEHOLDER_ID) notFound();

  const games = await getCatalog();
  if (!games) return <SignalLost message="No se ha podido cargar el juego." />;

  const game = games.find((g) => g.id === id);
  if (!game) notFound();

  return <GamePlayer game={game} />;
}
