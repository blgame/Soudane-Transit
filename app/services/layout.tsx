import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nos services",
  description: "Fret maritime, fret aérien, dédouanement et transport terrestre depuis le port de Dakar : Soudane Transit pilote toute votre chaîne logistique.",
  alternates: { canonical: "/services" },
  openGraph: { title: "Nos services | Soudane Transit", description: "Fret maritime, fret aérien, dédouanement et transport terrestre depuis le port de Dakar : Soudane Transit pilote toute votre chaîne logistique.", url: "/services" }
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
