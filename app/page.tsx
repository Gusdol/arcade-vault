import { HomeFeatures } from "./components/home-features";
import { HomeGames } from "./components/home-games";
import { HomeHero } from "./components/home-hero";

export default function Home() {
  return (
    <div className="home animate-fade-in">
      <HomeHero />
      <HomeFeatures />
      <HomeGames />
    </div>
  );
}
