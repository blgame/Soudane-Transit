"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { SectionIntro } from "../components/SectionIntro";
import { AnimatedStat } from "../components/AnimatedStat";
import { strengths, stats, faqs, aerialImage } from "../lib/data";
import { cn } from "../lib/utils";

export default function AProposPage() {
  const [openFaq, setOpenFaq] = useState(0);
  return (
    <main className="min-h-screen bg-brand-gray pt-36 dark:bg-[#07140f]">
      <section className="bg-white py-16 dark:bg-white/[0.03] sm:py-20">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, x: -26 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative min-h-[480px] overflow-hidden rounded-lg shadow-premium"
          >
            <Image src={aerialImage} alt="Vue aérienne de conteneurs dans un terminal portuaire" fill sizes="(min-width: 1024px) 48vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <p className="text-sm font-semibold text-brand-orange">Port de Dakar</p>
              <p className="mt-2 text-2xl font-bold">Coordination portuaire, douane et transport.</p>
            </div>
          </motion.div>

          <div>
            <SectionIntro
              eyebrow="Pourquoi nous choisir"
              title="20 ans d'expérience terrain. Zéro compromis sur vos délais."
              copy="Fondée par des professionnels du transit, Soudane Transit maîtrise chaque étape : du manifeste portuaire à la livraison finale. Nous connaissons les rouages du Port de Dakar, les exigences douanières et les délais réels — pour vous éviter les mauvaises surprises."
            />

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {strengths.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 bg-brand-gray p-4 dark:border-white/10 dark:bg-white/10"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-brand-orange dark:bg-white/10">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-bold text-brand-dark dark:text-white">{item.title}</span>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-4">
              {stats.map((stat) => <AnimatedStat key={stat.label} {...stat} />)}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 dark:bg-white/[0.03] sm:py-20">
        <div className="container-shell">
          <SectionIntro
            eyebrow="FAQ"
            title="Les réponses utiles avant de lancer votre opération."
            copy="Une base claire pour préparer votre dossier et accélérer le traitement commercial."
          />
          <div className="mt-8 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-brand-gray dark:divide-white/10 dark:border-white/10 dark:bg-white/10">
            {faqs.map((faq, index) => (
              <button key={faq.question} type="button" onClick={() => setOpenFaq(openFaq === index ? -1 : index)} className="block w-full px-5 py-5 text-left">
                <span className="flex items-center justify-between gap-5">
                  <span className="font-bold text-brand-dark dark:text-white">{faq.question}</span>
                  <ChevronDown className={cn("h-5 w-5 shrink-0 text-brand-orange transition", openFaq === index && "rotate-180")} />
                </span>
                {openFaq === index ? <span className="mt-3 block text-sm leading-7 text-slate-600 dark:text-slate-300">{faq.answer}</span> : null}
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
