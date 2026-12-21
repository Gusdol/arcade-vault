import Link from "next/link";
import { HomeActivity } from "./components/home-activity";
import { HomeFeatures } from "./components/home-features";
import { HomeGames } from "./components/home-games";
import { HomeHero } from "./components/home-hero";
import { HomePricing } from "./components/home-pricing";
import { HomeStats } from "./components/home-stats";

export default function Home() {
  return (
    <div className="home animate-fade-in">
      <HomeHero />
      <HomeFeatures />
      <HomeGames />
      <HomeStats />
      <HomeActivity />
      <HomePricing />
      <section className="home-final">
        <h2 className="final-title pixel font-bold">¿LISTO PARA JUGAR?</h2>
        <Link className="btn xl pulse final-cta" href="/juegos">
          INSERTAR MONEDA →
        </Link>
        <div className="final-tag">Gratis. Sin registro obligatorio. Empieza en segundos.</div>
      </section>
    </div>
  );
}
