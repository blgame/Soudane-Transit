import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Carrières",
  description: "Rejoignez Soudane Transit : offres d'emploi et candidature spontanée dans le transit et la logistique au port de Dakar.",
  alternates: { canonical: "/carrieres" },
  openGraph: { title: "Carrières | Soudane Transit", description: "Rejoignez Soudane Transit : offres d'emploi et candidature spontanée dans le transit et la logistique au port de Dakar.", url: "/carrieres" }
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
