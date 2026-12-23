import type { Metadata } from "next";
import { AboutDivider } from "@/app/components/about-divider";
import { AboutHero } from "@/app/components/about-hero";
import { ContactSection } from "@/app/components/contact-section";

export const metadata: Metadata = {
  title: "Acerca de — Arcade Vault",
  description: "Conoce la misión de Arcade Vault y escríbele al equipo.",
};

export default function AboutPage() {
  return (
    <div className="about animate-fade-in">
      <AboutHero />
      <AboutDivider />
      <ContactSection />
    </div>
  );
}
