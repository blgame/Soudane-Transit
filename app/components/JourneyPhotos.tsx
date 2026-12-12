"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

// Une vraie photo par étape du voyage, dans le même ordre que l'animation.
// Photos libres de droits (Pexels) en attendant les vraies photos de Soudane Transit.
const photos = [
  { src: "/parcours/1-entrepot.jpg", alt: "Allée d'un entrepôt moderne aux rayonnages remplis de marchandises" },
  { src: "/parcours/2-route.jpg", alt: "Camion porte-conteneur roulant sur une autoroute" },
  { src: "/parcours/3-chargement-navire.jpg", alt: "Portiques chargeant un navire porte-conteneurs au port" },
  { src: "/parcours/4-mer.jpg", alt: "Navire porte-conteneurs en pleine mer au crépuscule" },
  { src: "/parcours/5-dechargement.jpg", alt: "Déchargement d'un conteneur sur le pont d'un navire" },
  { src: "/parcours/6-entrepot-arrivee.jpg", alt: "Grand entrepôt moderne aux rayonnages hauts, prêt à recevoir la marchandise" }
];

/** Photo de fond de l'accueil, qui change en fondu au rythme des étapes de l'animation. */
export function JourneyPhotos({ stage }: { stage: number }) {
  // On charge la photo affichée et la suivante, au fur et à mesure.
  const [loaded, setLoaded] = useState(2);
  useEffect(() => {
    setLoaded((n) => Math.max(n, Math.min(photos.length, stage + 2)));
  }, [stage]);

  return (
    <div className="absolute inset-0 -z-20 overflow-hidden" aria-hidden="true">
      {photos.slice(0, loaded).map((photo, i) => (
        <motion.div
          key={photo.src}
          className="absolute inset-0"
          initial={false}
          animate={{ opacity: i === stage ? 0.78 : 0, scale: i === stage ? 1.08 : 1 }}
          transition={{ opacity: { duration: 0.8, ease: "easeInOut" }, scale: { duration: 6, ease: "linear" } }}
        >
          <Image
            src={photo.src}
            alt=""
            fill
            priority={i === 0}
            quality={85}
            sizes="100vw"
            className="object-cover [filter:saturate(1.15)_contrast(1.08)]"
          />
        </motion.div>
      ))}
      {/* Voiles pour garder le texte et l'animation lisibles. */}
      <div className="absolute inset-0 bg-gradient-to-r from-brand-night/95 via-brand-night/65 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-brand-night via-brand-night/50 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-brand-night/70 to-transparent" />
      {/* Sur téléphone, le texte couvre toute la largeur : un voile de plus. */}
      <div className="absolute inset-0 bg-brand-night/35 lg:hidden" />
    </div>
  );
}
