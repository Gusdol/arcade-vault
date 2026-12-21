import { HallOfFame } from "@/app/components/hall-of-fame";
import { GAMES } from "@/app/data/games";

export default function HallOfFamePage() {
  return <HallOfFame games={GAMES} />;
}
