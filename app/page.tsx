"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Phone } from "lucide-react";
import { solutionPillars, processSteps } from "./lib/data";
import { ContainerJourney } from "./components/ContainerJourney";
import { JourneyPhotos } from "./components/JourneyPhotos";
import { cn } from "./lib/utils";

// Chiffres confirmés par Soudane Transit.
const facts = [
  { value: 20, suffix: " ans", label: "d'expérience au port de Dakar" },
  { value: 1000, suffix: "+", label: "dossiers traités chaque année" },
  { value: 350, suffix: "+", label: "clients chaque année" },
  { value: 24, suffix: " h", label: "pour recevoir votre cotation" }
];

const heroWords = "Vos marchandises arrivent à temps.".split(" ");
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

// Moments clés de l'ouverture (en secondes).
const T_TITLE = 0.15;
const T_TEXT = T_TITLE + heroWords.length * 0.05 + 0.3;
const T_FACTS = T_TEXT + 0.3;

/** Chiffre qui défile de 0 jusqu'à sa valeur, une seule fois, pendant l'ouverture. */
function CountUp({ value, suffix, delay, skip }: { value: number; suffix: string; delay: number; skip: boolean }) {
  // La vraie valeur est écrite dans la page (pour Google et sans JavaScript) ;
  // le défilement ne démarre qu'une fois la page ouverte, pendant que le chiffre est encore invisible.
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (skip) {
      setShown(value);
      return;
    }
    setShown(0);
    const controls = animate(0, value, {
      duration: 1,
      delay,
      ease: EASE_OUT,
      onUpdate: (v) => setShown(Math.round(v))
    });
    return () => controls.stop();
  }, [value, delay, skip]);

  return (
    <>
      {shown.toLocaleString("fr-FR")}
      {suffix}
    </>
  );
}

const ctaPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-7 py-4 text-base font-bold text-white transition hover:bg-[#e96f17] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

export default function Home() {
  const reduceMotion = useReducedMotion();
  // Étape du voyage en cours : la photo de fond suit l'animation.
  const [stage, setStage] = useState(0);

  return (
    <main className="overflow-hidden">
      {/* Accueil : le message, deux façons d'agir, et le voyage animé d'un conteneur. */}
      <section className="relative isolate bg-brand-night pt-32 text-white">
        <JourneyPhotos stage={stage} />
        <div className="relative flex flex-col">
          {/* Le voyage du conteneur : sous le texte sur mobile, en fond de l'accueil sur grand écran. */}
          <motion.div
            className="relative order-last h-56 sm:h-72 lg:absolute lg:inset-x-0 lg:bottom-0 lg:-z-10 lg:h-[clamp(16rem,40svh,24rem)]"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: EASE_OUT }}
          >
            <ContainerJourney reduceMotion={!!reduceMotion} onStageChange={setStage} />
            <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[55%] bg-gradient-to-r from-brand-night/90 via-brand-night/60 to-transparent [mask-image:linear-gradient(to_bottom,transparent,black_45%)] lg:block" />
          </motion.div>

          <div className="container-shell flex flex-col justify-center pb-10 pt-10 lg:pb-[clamp(11rem,26svh,16rem)]">
            {/* Le titre monte mot par mot, comme des conteneurs qu'on empile. */}
            <h1 className="font-display hero-title max-w-5xl uppercase">
              {heroWords.map((word, i) => (
                <span key={i} className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-top">
                  <motion.span
                    className="inline-block"
                    initial={reduceMotion ? false : { y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{
                      duration: 0.6,
                      delay: T_TITLE + i * 0.05,
                      ease: EASE_OUT
                    }}
                  >
                    {word}
                  </motion.span>
                  {i < heroWords.length - 1 ? "\u00a0" : null}
                </span>
              ))}
            </h1>
            <motion.p
              className="mt-6 max-w-2xl text-2xl font-semibold text-brand-light sm:text-3xl"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: T_TEXT, ease: EASE_OUT }}
            >
              Sans blocage. Sans mauvaise surprise.
            </motion.p>
            <motion.p
              className="mt-6 max-w-xl text-lg leading-8 text-white/80"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: T_TEXT + 0.08,
                ease: EASE_OUT
              }}
            >
              Soudane Transit gère vos opérations import/export depuis le port de Dakar : dédouanement, transport et livraison
              jusqu&apos;à votre entrepôt.
            </motion.p>
            <motion.div
              className="mt-10 flex flex-col gap-3 sm:flex-row"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: T_TEXT + 0.16,
                ease: EASE_OUT
              }}
            >
              <Link href="/cotation" className={ctaPrimary}>
                Demander un devis
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <a
                href="tel:+221338427835"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 px-7 py-4 text-base font-bold text-white transition hover:border-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <Phone className="h-5 w-5" aria-hidden="true" />
                Appeler le 33 842 78 35
              </a>
            </motion.div>
          </div>
        </div>

        <div className="border-t border-white/15">
          <dl className="container-shell grid grid-cols-2 lg:grid-cols-4">
            {facts.map((fact, i) => (
              <motion.div
                key={fact.label}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: T_FACTS + i * 0.06,
                  ease: EASE_OUT
                }}
                className={cn(
                  "py-6 pr-4",
                  i % 2 === 1 && "border-l border-white/15 pl-4 sm:pl-6",
                  i === 2 && "lg:border-l lg:border-white/15 lg:pl-6",
                  i >= 2 && "border-t border-white/15 lg:border-t-0"
                )}
              >
                <dt className="sr-only">{fact.label}</dt>
                <dd>
                  <span className="font-display block text-4xl tabular-nums sm:text-5xl">
                    <CountUp value={fact.value} suffix={fact.suffix} delay={T_FACTS + i * 0.1} skip={!!reduceMotion} />
                  </span>
                  <span className="mt-2 block text-sm text-white/70">{fact.label}</span>
                </dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </section>

      {/* Le parcours d'un conteneur : l'élément signature de la page. */}
      <section className="container-wall py-20 text-white sm:py-28" aria-labelledby="parcours-titre">
        <div className="container-shell">
          <h2 id="parcours-titre" className="font-display max-w-3xl text-5xl uppercase sm:text-6xl lg:text-7xl">
            Le parcours de votre conteneur
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-white/75">
            Du navire à votre entrepôt, une seule équipe suit votre dossier à chaque étape.
          </p>

          {/* Le rail se remplit une fois, quand les étapes apparaissent à l'écran. */}
          <motion.div
            className="relative mt-14 lg:mt-20"
            initial={reduceMotion ? "shown" : "hidden"}
            whileInView="shown"
            viewport={{ once: true, amount: 0.4 }}
          >
            <div
              className="absolute left-[1.375rem] top-0 h-full w-0.5 bg-white/15 lg:left-0 lg:top-[1.375rem] lg:h-0.5 lg:w-full"
              aria-hidden="true"
            >
              <motion.div
                className="hidden h-full w-full origin-left bg-brand-orange lg:block"
                variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
                transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }}
              />
              <motion.div
                className="h-full w-full origin-top bg-brand-orange lg:hidden"
                variants={{ hidden: { scaleY: 0 }, shown: { scaleY: 1 } }}
                transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }}
              />
            </div>

            <ol className="relative grid gap-10 lg:grid-cols-5 lg:gap-6">
              {processSteps.map((step, index) => (
                <li key={step.title} className="flex gap-5 lg:block">
                  <span className="font-display grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-brand-orange bg-brand-night text-xl text-white">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl uppercase lg:mt-6">{step.title}</h3>
                    <p className="mt-3 max-w-xs text-base leading-7 text-white/75">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </motion.div>
        </div>
      </section>

      {/* Les quatre métiers. */}
      <section className="bg-brand-gray py-20 dark:bg-[#07140f] sm:py-28" aria-labelledby="metiers-titre">
        <div className="container-shell">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <h2 id="metiers-titre" className="section-title">
              Nos métiers
            </h2>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-base font-bold text-brand-green underline-offset-4 hover:underline dark:text-brand-light"
            >
              Voir tous les services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid border-t-2 border-brand-ink dark:border-white/30 sm:grid-cols-2">
            {solutionPillars.map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className={cn(
                    "flex gap-5 border-b border-brand-steel py-8 dark:border-white/10",
                    i % 2 === 0 ? "sm:pr-10" : "sm:border-l sm:pl-10"
                  )}
                >
                  <Icon className="mt-1 h-7 w-7 shrink-0 text-brand-green dark:text-brand-light" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-3xl text-brand-ink dark:text-white">{pillar.title}</h3>
                    <p className="mt-2 max-w-md text-base leading-7 text-slate-600 dark:text-slate-300">{pillar.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Appel à l'action final. */}
      <section className="bg-brand-green py-16 text-white sm:py-20">
        <div className="container-shell flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-4xl uppercase sm:text-5xl">Un conteneur arrive bientôt ?</h2>
            <p className="mt-3 max-w-xl text-lg leading-8 text-white/85">
              Envoyez-nous les détails de votre marchandise : vous recevez une cotation sous 24 h.
            </p>
          </div>
          <Link href="/cotation" className={cn(ctaPrimary, "shrink-0")}>
            Demander un devis
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
