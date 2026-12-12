import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Demande de cotation",
  description: "Demandez un devis de transit et de dédouanement à Dakar : réponse sous 24h, adaptée à votre marchandise, votre destination et vos délais.",
  alternates: { canonical: "/cotation" },
  openGraph: { title: "Demande de cotation | Soudane Transit", description: "Demandez un devis de transit et de dédouanement à Dakar : réponse sous 24h, adaptée à votre marchandise, votre destination et vos délais.", url: "/cotation" }
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
