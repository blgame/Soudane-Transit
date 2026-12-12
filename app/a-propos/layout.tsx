import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "À propos",
  description: "20 ans d'expérience terrain au port de Dakar : Soudane Transit maîtrise chaque étape, du manifeste portuaire à la livraison finale.",
  alternates: { canonical: "/a-propos" },
  openGraph: { title: "À propos | Soudane Transit", description: "20 ans d'expérience terrain au port de Dakar : Soudane Transit maîtrise chaque étape, du manifeste portuaire à la livraison finale.", url: "/a-propos" }
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
