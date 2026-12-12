"use client";

import { useEffect, useRef, useState } from "react";
import { useAnimationFrame, useInView } from "framer-motion";

/*
 * Le voyage d'un conteneur Soudane, comme une vidéo :
 * entrepôt de départ → route → port → navire → mer → port d'arrivée → route → entrepôt d'arrivée.
 * Tout est dessiné en SVG et animé image par image : léger, net sur tous les écrans, aux couleurs du site.
 */

const LOOP = 30; // durée d'une boucle, en secondes
const H = 300; // hauteur du décor (unités SVG)
const GROUND = 240;
const WORLD_W = 5900;

const ORANGE = "#F47B20";
const STEEL = "#C9D3CF";
const LIGHT = "#FCE7B2";

export const journeyStages = [
  { until: 4, label: "Empotage à l'entrepôt" },
  { until: 9.5, label: "Transport routier vers le port" },
  { until: 14.5, label: "Chargement à bord du navire" },
  { until: 20, label: "Traversée maritime" },
  { until: 25, label: "Déchargement au port d'arrivée" },
  { until: LOOP, label: "Livraison à l'entrepôt" }
];

// ---------- Calcul de la scène à l'instant t ----------

const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const clamp01 = (p: number) => Math.min(1, Math.max(0, p));
/** Valeur qui passe de `from` à `to` entre t0 et t1 (fixe avant et après). */
const seg = (t: number, t0: number, t1: number, from: number, to: number) =>
  from + (to - from) * easeInOut(clamp01((t - t0) / (t1 - t0)));

/** Position du crochet d'une grue : liste de [début, fin, de, à]. */
function hookAt(t: number, moves: [number, number, number, number][]) {
  let y = 110;
  for (const [t0, t1, from, to] of moves) {
    if (t >= t0) y = seg(t, t0, t1, from, to);
  }
  return y;
}

const SHIP_X = 2430; // position de départ du navire (côté gauche de la coque)
const SHIP_TRAVEL = 1050;

function frame(t: number) {
  const truck1X = seg(t, 4, 9.5, 255, 2124);
  const truck2X = seg(t, 25, 29.3, 3994, 5420);
  const shipDX = seg(t, 14.5, 20, 0, SHIP_TRAVEL);
  const atSea = t > 14.5 && t < 20;
  const bob = atSea ? Math.sin((t - 14.5) * 3) * 1.8 * Math.sin((Math.PI * (t - 14.5)) / 5.5) : 0;

  // Grue du port de départ
  const trolleyA = t < 14.5 ? seg(t, 11.2, 12.8, 2160, 2580) : seg(t, 14.5, 16, 2580, 2160);
  const hookA = hookAt(t, [
    [9.5, 10.3, 110, 200],
    [10.3, 11.2, 200, 100],
    [12.8, 13.7, 100, 179],
    [13.7, 14.4, 179, 110]
  ]);
  // Grue du port d'arrivée
  const trolleyB = t < 25 ? seg(t, 21.7, 23.3, 3630, 4030) : seg(t, 25, 27, 4030, 3630);
  const hookB = hookAt(t, [
    [20, 20.8, 110, 179],
    [20.8, 21.7, 179, 100],
    [23.3, 24.2, 100, 200],
    [24.2, 24.8, 200, 110]
  ]);

  // Le conteneur passe de main en main.
  let cx: number;
  let cy: number;
  if (t < 4) [cx, cy] = [261, 200];
  else if (t < 9.5) [cx, cy] = [truck1X + 6, 200];
  else if (t < 10.3) [cx, cy] = [2130, 200];
  else if (t < 13.7) [cx, cy] = [trolleyA - 30, hookA];
  else if (t < 20.8) [cx, cy] = [2550 + shipDX, 179 + bob];
  else if (t < 24.2) [cx, cy] = [trolleyB - 30, hookB];
  else if (t < 25) [cx, cy] = [4000, 200];
  else [cx, cy] = [truck2X + 6, 200];

  // Fondu au noir entre deux boucles.
  const fade = t < 0.5 ? t / 0.5 : t > 29.4 ? Math.max(0, (LOOP - t) / 0.6) : 1;

  return {
    truck1X,
    truck2X,
    shipDX,
    bob,
    trolleyA,
    hookA,
    trolleyB,
    hookB,
    cx,
    cy,
    fade
  };
}

// ---------- Composant ----------

export function ContainerJourney({
  reduceMotion,
  onStageChange
}: {
  reduceMotion: boolean;
  onStageChange?: (stage: number) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { amount: 0.1 });
  const [viewW, setViewW] = useState(1200);
  const viewWRef = useRef(1200);
  const anchorRef = useRef(0.5);
  const timeRef = useRef(0);
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);

  // Prévient la page à chaque nouvelle étape (pour changer la photo de fond).
  useEffect(() => {
    onStageChange?.(stage);
  }, [stage, onStageChange]);

  const refs = {
    world: useRef<SVGGElement>(null),
    far: useRef<SVGGElement>(null),
    truck1: useRef<SVGGElement>(null),
    truck2: useRef<SVGGElement>(null),
    ship: useRef<SVGGElement>(null),
    container: useRef<SVGGElement>(null),
    craneA: useRef<SVGGElement>(null),
    craneB: useRef<SVGGElement>(null),
    boxes: useRef<SVGGElement>(null),
    doorB: useRef<SVGRectElement>(null),
    waves: useRef<SVGGElement>(null)
  };
  // Les personnages, retrouvés par leur nom.
  const people = useRef<Record<string, SVGGElement | null>>({});
  const personRef = (name: string) => (el: SVGGElement | null) => {
    people.current[name] = el;
  };

  // Le décor s'adapte à la forme de l'écran, sans jamais être déformé.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!height) return;
      const w = (H * width) / height;
      viewWRef.current = w;
      setViewW(w);
      // Sur grand écran, le conteneur est suivi à droite du texte ; sur mobile, au centre.
      anchorRef.current = width >= 1024 ? 0.7 : 0.5;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const draw = (t: number) => {
    const f = frame(t);
    const vw = viewWRef.current;
    // La caméra garde toujours le conteneur au même endroit de l'écran.
    const cam = f.cx + 30 - anchorRef.current * vw;
    const set = (r: React.RefObject<SVGElement | null>, v: string) => r.current?.setAttribute("transform", v);

    set(refs.world, `translate(${-cam} 0)`);
    set(refs.far, `translate(${-cam * 0.45} 0)`);
    set(refs.truck1, `translate(${f.truck1X} ${GROUND})`);
    set(refs.truck2, `translate(${f.truck2X} ${GROUND})`);
    set(refs.ship, `translate(${SHIP_X + f.shipDX} ${236 + f.bob})`);
    set(refs.container, `translate(${f.cx} ${f.cy})`);
    moveCrane(refs.craneA.current, f.trolleyA, f.hookA);
    moveCrane(refs.craneB.current, f.trolleyB, f.hookB);

    // Le manutentionnaire porte les cartons un à un jusque dans le conteneur, puis revient.
    const p = people.current;
    const walk = Math.sin(t * 14);
    let loader: Pose = { x: LOADER_FROM, face: 1 };
    refs.boxes.current?.querySelectorAll("rect").forEach((box, i) => {
      const t0 = 0.3 + i * 1.2;
      if (t < t0) {
        box.setAttribute("x", "196");
        box.setAttribute("y", String(227 - (2 - i) * 13));
        box.setAttribute("opacity", "1");
      } else if (t < t0 + 0.7) {
        const x = LOADER_FROM + ((t - t0) / 0.7) * (LOADER_TO - LOADER_FROM);
        loader = { x, face: 1, walk, armL: -75, armR: -75 };
        box.setAttribute("x", String(x + 2));
        box.setAttribute("y", "218");
        box.setAttribute("opacity", "1");
      } else {
        box.setAttribute("opacity", "0");
        if (t < t0 + 1.2) {
          const x = LOADER_TO - ((t - t0 - 0.7) / 0.5) * (LOADER_TO - LOADER_FROM);
          loader = { x, face: -1, walk, armL: walk * 25, armR: -walk * 25 };
        }
      }
    });
    pose(p.loader, loader);
    pose(p.supervisor, { x: 150, face: 1, armR: -55 });

    // Les agents de quai guident les grutiers pendant les manœuvres.
    const wave = Math.sin(t * 7) * 25;
    pose(p.signalA, { x: 2060, face: 1, armR: t > 9.5 && t < 14.4 ? -150 + wave : 0 });
    pose(p.signalB, { x: 4150, face: -1, armR: t > 20 && t < 24.8 ? -150 + wave : 0 });

    // L'équipage salue au départ du navire.
    pose(p.crew1, { x: 392, y: -31, face: -1, armR: t > 14 && t < 17 ? -155 + Math.sin(t * 9) * 22 : 0 });
    pose(p.crew2, { x: 404, y: -31, face: 1 });

    // À l'arrivée, un magasinier sort accueillir le camion ; le client attend devant l'entrepôt.
    const out = clamp01((t - 28.4) / 0.8);
    pose(p.receiver, {
      x: 5580 - out * 40,
      face: -1,
      walk: out > 0 && out < 1 ? walk : undefined,
      armR: out >= 1 ? -150 + wave : 0,
      hidden: t < 28.4
    });
    pose(p.client, { x: 5625, face: -1, armR: -60 });
    refs.doorB.current?.setAttribute("opacity", String(0.15 + 0.6 * clamp01((t - 28.6) / 0.6)));
    refs.waves.current?.setAttribute("transform", `translate(${(t * 14) % 60} 0)`);
    if (wrapRef.current) wrapRef.current.style.opacity = String(f.fade);

    const s = journeyStages.findIndex((st) => t < st.until);
    setStage((prev) => (prev === s ? prev : s));
    setProgress((prev) => (Math.abs(prev - t / LOOP) > 0.01 ? t / LOOP : prev));
  };

  useAnimationFrame((_, delta) => {
    if (reduceMotion || !inView || document.hidden) return;
    timeRef.current = (timeRef.current + Math.min(delta, 100) / 1000) % LOOP;
    draw(timeRef.current);
  });

  // Image fixe pour les visiteurs qui ont réduit les animations (et premier affichage).
  useEffect(() => {
    draw(reduceMotion ? 12 : timeRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion, viewW]);

  return (
    <div
      ref={wrapRef}
      className="relative h-full w-full"
      role="img"
      aria-label="Animation : un conteneur Soudane chargé à l'entrepôt, transporté par camion jusqu'au port, embarqué sur un navire, déchargé au port d'arrivée puis livré par la route jusqu'à l'entrepôt du client."
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox={`0 0 ${viewW} ${H}`}
        preserveAspectRatio="xMinYMax meet"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="cj-glow">
            <stop offset="0" stopColor={LIGHT} stopOpacity="0.35" />
            <stop offset="1" stopColor={LIGHT} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Arrière-plan lointain : silhouettes de ville et de grues, qui défilent plus lentement. */}
        <g ref={refs.far}>
          <FarSkyline />
        </g>

        <g ref={refs.world}>
          {/* Sol, routes, quais, mer */}
          <rect x={-2500} y={GROUND} width={WORLD_W + 5000} height={60} fill="#0A2F20" />
          <Road x0={250} x1={1800} />
          <Road x0={4180} x1={5600} />
          <Quay x0={1800} x1={2400} />
          <Quay x0={3920} x1={4520} />
          <StreetLights from={420} to={1760} />
          <StreetLights from={4300} to={5520} />
          <YardStacks x={1830} />
          <YardStacks x={4200} />

          <Warehouse x={40} doorSide="right" />
          <Warehouse x={5540} doorSide="left" doorRef={refs.doorB} />

          {/* Cartons à l'entrepôt de départ */}
          <g ref={refs.boxes} fill="#C8A27A" stroke="#8a6b4a" strokeWidth={0.8}>
            {[0, 1, 2].map((i) => (
              <rect key={i} x={196} y={226 - (i % 2) * 2} width={13} height={13} rx={1} />
            ))}
          </g>

          {/* Les personnes */}
          <Person innerRef={personRef("supervisor")} vest="#E8EEEB" skin="#6B3E1F" helmet="#ffffff" />
          <Person innerRef={personRef("loader")} vest="#F5C518" skin="#8D5524" helmet="#F5C518" />
          <Person innerRef={personRef("signalA")} vest="#F5C518" skin="#5C3317" helmet="#ffffff" />
          <Person innerRef={personRef("signalB")} vest="#F5C518" skin="#A0522D" helmet="#ffffff" />
          <Person innerRef={personRef("receiver")} vest="#F5C518" skin="#5C3317" helmet="#F5C518" />
          <Person innerRef={personRef("client")} vest="#3B6EA5" skin="#8D5524" />

          <Crane innerRef={refs.craneA} legs={[2110, 2210]} boom={[2040, 2660]} />
          <Crane innerRef={refs.craneB} legs={[3990, 4090]} boom={[3560, 4170]} />

          <g ref={refs.ship}>
            <Ship />
            <Person innerRef={personRef("crew1")} vest="#E8EEEB" skin="#6B3E1F" helmet="#2E8B57" />
            <Person innerRef={personRef("crew2")} vest="#F47B20" skin="#A0522D" helmet="#ffffff" />
          </g>

          <g ref={refs.truck1}>
            <Truck cab="#E8EEEB" />
          </g>
          <g ref={refs.truck2}>
            <Truck cab="#2E8B57" />
          </g>

          <g ref={refs.container}>
            <Container />
          </g>

          {/* La mer passe devant la coque : le navire flotte. */}
          <rect x={2400} y={236} width={1520} height={64} fill="#0B3A33" />
          <g clipPath="url(#cj-sea)">
            <g ref={refs.waves} stroke="#ffffff" strokeOpacity={0.12} strokeWidth={1.2} fill="none">
              {[248, 262, 278].map((y, i) => (
                <path key={y} d={wavePath(2340 + i * 20, 3980, y)} />
              ))}
            </g>
          </g>
          <clipPath id="cj-sea">
            <rect x={2400} y={236} width={1520} height={64} />
          </clipPath>
        </g>
      </svg>

      {/* Étape en cours */}
      <div
        className="pointer-events-none absolute bottom-3 right-4 flex items-center gap-3 sm:bottom-4 sm:right-6 lg:right-8"
        aria-hidden="true"
      >
        <span className="font-display text-2xl tabular-nums text-brand-orange">{String(stage + 1).padStart(2, "0")}</span>
        <span className="text-sm font-semibold text-white">{journeyStages[stage]?.label}</span>
        {!reduceMotion ? (
          <span className="hidden h-1 w-24 overflow-hidden rounded-full bg-white/20 sm:block">
            <span className="block h-full bg-brand-orange" style={{ width: `${progress * 100}%` }} />
          </span>
        ) : null}
      </div>
    </div>
  );
}

// ---------- Les personnages ----------

// Les personnages sont un peu agrandis pour rester lisibles à l'écran.
const PERSON_SCALE = 1.3;
const LOADER_FROM = 214;
const LOADER_TO = 254;

type Pose = { x: number; y?: number; face: 1 | -1; walk?: number; armL?: number; armR?: number; hidden?: boolean };

/** Place un personnage et règle ses gestes (angles en degrés : 0 = bras le long du corps, -90 = bras tendu devant). */
function pose(g: SVGGElement | null | undefined, { x, y = GROUND, face, walk, armL = 0, armR = 0, hidden }: Pose) {
  if (!g) return;
  g.setAttribute("transform", `translate(${x} ${y}) scale(${face * PERSON_SCALE} ${PERSON_SCALE})`);
  g.setAttribute("opacity", hidden ? "0" : "1");
  const legs = g.querySelectorAll("[data-leg]");
  const step = walk === undefined ? 0 : walk * 28;
  legs[0]?.setAttribute("transform", `rotate(${step} 0 -9)`);
  legs[1]?.setAttribute("transform", `rotate(${-step} 0 -9)`);
  const arms = g.querySelectorAll("[data-arm]");
  arms[0]?.setAttribute("transform", `rotate(${armL} 0 -16)`);
  arms[1]?.setAttribute("transform", `rotate(${armR} 0 -16)`);
  // Petit rebond quand il marche.
  g.querySelector("[data-body]")?.setAttribute("transform", `translate(0 ${walk === undefined ? 0 : -Math.abs(walk) * 0.8})`);
}

function Person({
  innerRef,
  vest,
  skin,
  helmet
}: {
  innerRef: (el: SVGGElement | null) => void;
  vest: string;
  skin: string;
  helmet?: string;
}) {
  const limb = { stroke: "#1d2b25", strokeWidth: 2.3, strokeLinecap: "round" as const };
  return (
    <g ref={innerRef} transform="translate(-100 0)">
      <line data-leg="" x1={0} y1={-9} x2={0} y2={-0.5} {...limb} />
      <line data-leg="" x1={0} y1={-9} x2={0} y2={-0.5} {...limb} />
      <g data-body="">
        <line data-arm="" x1={0} y1={-16} x2={0} y2={-9.5} {...limb} strokeWidth={1.9} stroke={skin} />
        <rect x={-3.2} y={-17.5} width={6.4} height={9.5} rx={1.6} fill={vest} />
        <rect x={-3.2} y={-13.2} width={6.4} height={1.1} fill="#ffffff" opacity={0.75} />
        <line data-arm="" x1={0} y1={-16} x2={0} y2={-9.5} {...limb} strokeWidth={1.9} stroke={skin} />
        <circle cx={0} cy={-20.2} r={2.5} fill={skin} />
        {helmet ? (
          <path d="M-3 -20.6 A3 3 0 0 1 3 -20.6 L3.8 -20.6 L3.8 -19.9 L-3 -19.9 Z" fill={helmet} />
        ) : (
          <path d="M-2.5 -20.8 A2.5 2.5 0 0 1 2.5 -20.8 Z" fill="#1d2b25" />
        )}
      </g>
    </g>
  );
}

// ---------- Éléments du décor ----------

function moveCrane(g: SVGGElement | null, trolleyX: number, hookY: number) {
  if (!g) return;
  const trolley = g.querySelector<SVGRectElement>("[data-trolley]");
  const spreader = g.querySelector<SVGRectElement>("[data-spreader]");
  const cables = g.querySelectorAll<SVGLineElement>("[data-cable]");
  trolley?.setAttribute("x", String(trolleyX - 11));
  spreader?.setAttribute("x", String(trolleyX - 32));
  spreader?.setAttribute("y", String(hookY - 4));
  cables.forEach((c, i) => {
    const x = trolleyX + (i === 0 ? -6 : 6);
    c.setAttribute("x1", String(x));
    c.setAttribute("x2", String(x));
    c.setAttribute("y2", String(hookY - 4));
  });
}

function Container() {
  return (
    <g>
      <rect width={60} height={26} rx={1} fill={ORANGE} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={6 + i * 6} y1={3} x2={6 + i * 6} y2={23} stroke="#000" strokeOpacity={0.15} strokeWidth={0.8} />
      ))}
      <rect width={60} height={2.5} fill="#000" fillOpacity={0.18} />
      <rect y={23.5} width={60} height={2.5} fill="#000" fillOpacity={0.18} />
      <text x={30} y={16} textAnchor="middle" fontSize={7} fontWeight={800} fill="#fff" letterSpacing={0.6}>
        SOUDANE
      </text>
    </g>
  );
}

function Truck({ cab }: { cab: string }) {
  return (
    <g>
      <rect x={0} y={-14} width={74} height={5} fill="#24352d" />
      <path d="M72 -36 H93 L100 -24 V-9 H72 Z" fill={cab} />
      <path d="M86 -33 H92 L96.5 -24 H86 Z" fill="#0D3526" />
      {/* Le chauffeur */}
      <circle cx={89.5} cy={-27.5} r={2.4} fill="#6B3E1F" />
      <path d="M87 -28.6 A2.5 2.5 0 0 1 92 -28.6 Z" fill="#1d2b25" />
      <rect x={98} y={-17} width={2.5} height={3} fill={LIGHT} />
      <circle cx={112} cy={-15} r={14} fill="url(#cj-glow)" />
      {[12, 26, 60, 88].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-5.5} r={5.5} fill="#0B1A14" stroke="#5f746b" strokeWidth={1} />
          <circle cx={x} cy={-5.5} r={1.6} fill="#9fb0a8" />
        </g>
      ))}
    </g>
  );
}

function Ship() {
  const deck = -31;
  const stacks: [number, number, string][] = [
    [54, 1, "#0B6B3A"],
    [186, 2, "#9FB3AA"],
    [252, 2, "#0B6B3A"],
    [318, 1, "#C9D3CF"]
  ];
  return (
    <g>
      <path d={`M0 ${deck} H440 L412 14 H14 Z`} fill="#13261F" stroke="#2c4a3e" strokeWidth={1} />
      <rect x={4} y={-12} width={420} height={3} fill={ORANGE} opacity={0.85} />
      {/* Passerelle et cheminée */}
      <rect x={8} y={-78} width={42} height={47} fill="#E8EEEB" />
      {[0, 1, 2].map((r) => (
        <rect key={r} x={12} y={-73 + r * 12} width={34} height={4} fill={LIGHT} opacity={0.75} />
      ))}
      <rect x={20} y={-94} width={14} height={16} fill="#2E8B57" />
      {/* Conteneurs déjà à bord */}
      {stacks.map(([x, rows, color]) =>
        Array.from({ length: rows }, (_, r) => (
          <rect key={`${x}-${r}`} x={x} y={deck - 26 * (r + 1)} width={60} height={25} fill={color} opacity={0.9} />
        ))
      )}
    </g>
  );
}

function Crane({
  innerRef,
  legs,
  boom
}: {
  innerRef: React.RefObject<SVGGElement | null>;
  legs: [number, number];
  boom: [number, number];
}) {
  const [l1, l2] = legs;
  const [b0, b1] = boom;
  const apex = (l1 + l2) / 2;
  return (
    <g ref={innerRef}>
      <g stroke={STEEL} strokeOpacity={0.55} strokeWidth={1.2}>
        <line x1={l1} y1={66} x2={apex} y2={22} />
        <line x1={l2} y1={66} x2={apex} y2={22} />
        <line x1={apex} y1={22} x2={b0} y2={64} />
        <line x1={apex} y1={22} x2={b1} y2={64} />
        <line x1={l1} y1={150} x2={l2} y2={110} />
        <line x1={l1} y1={110} x2={l2} y2={150} />
      </g>
      <rect x={l1 - 3} y={66} width={6} height={GROUND - 66} fill={STEEL} opacity={0.9} />
      <rect x={l2 - 3} y={66} width={6} height={GROUND - 66} fill={STEEL} opacity={0.9} />
      <rect x={b0} y={62} width={b1 - b0} height={8} fill={STEEL} />
      <rect x={l1 - 14} y={48} width={34} height={14} fill="#E8EEEB" />
      <rect data-trolley="" x={0} y={70} width={22} height={8} fill="#7f948b" />
      <line data-cable="" y1={78} stroke="#d9e2de" strokeWidth={0.9} />
      <line data-cable="" y1={78} stroke="#d9e2de" strokeWidth={0.9} />
      <rect data-spreader="" width={64} height={4} fill="#E8C547" />
    </g>
  );
}

function Warehouse({
  x,
  doorSide,
  doorRef
}: {
  x: number;
  doorSide: "left" | "right";
  doorRef?: React.RefObject<SVGRectElement | null>;
}) {
  const w = 230;
  const doorX = doorSide === "right" ? x + w - 62 : x + 12;
  const teeth = 5;
  const tw = w / teeth;
  const roof = Array.from(
    { length: teeth },
    (_, i) => `L${x + i * tw} 138 L${x + i * tw + tw * 0.75} 120 L${x + (i + 1) * tw} 138`
  ).join(" ");
  return (
    <g>
      <path d={`M${x} ${GROUND} V138 ${roof} V${GROUND} Z`} fill="#123B2B" stroke="#1f5240" strokeWidth={1} />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={x + 14 + i * 36} y={150} width={22} height={6} fill={LIGHT} opacity={0.35} />
      ))}
      <rect ref={doorRef} x={doorX} y={176} width={50} height={64} fill={LIGHT} opacity={doorRef ? 0.15 : 0.6} />
      <text
        x={x + w / 2}
        y={170}
        textAnchor="middle"
        fontSize={9}
        fontWeight={700}
        fill="#fff"
        fillOpacity={0.55}
        letterSpacing={1.5}
      >
        ENTREPÔT
      </text>
    </g>
  );
}

function Road({ x0, x1 }: { x0: number; x1: number }) {
  return (
    <g>
      <rect x={x0} y={GROUND} width={x1 - x0} height={24} fill="#0E3828" />
      <line x1={x0} y1={252} x2={x1} y2={252} stroke="#fff" strokeOpacity={0.25} strokeWidth={1.5} strokeDasharray="18 22" />
    </g>
  );
}

function Quay({ x0, x1 }: { x0: number; x1: number }) {
  return (
    <g>
      <rect x={x0} y={GROUND} width={x1 - x0} height={60} fill="#123D2C" />
      <rect x={x0} y={GROUND} width={x1 - x0} height={3} fill={STEEL} opacity={0.35} />
    </g>
  );
}

function StreetLights({ from, to }: { from: number; to: number }) {
  const xs: number[] = [];
  for (let x = from; x <= to; x += 230) xs.push(x);
  return (
    <g>
      {xs.map((x) => (
        <g key={x}>
          <line x1={x} y1={GROUND} x2={x} y2={178} stroke="#5f746b" strokeWidth={1.5} />
          <line x1={x} y1={178} x2={x + 12} y2={178} stroke="#5f746b" strokeWidth={1.5} />
          <circle cx={x + 12} cy={180} r={2.5} fill={LIGHT} />
          <circle cx={x + 12} cy={186} r={22} fill="url(#cj-glow)" />
        </g>
      ))}
    </g>
  );
}

function YardStacks({ x }: { x: number }) {
  const colors = ["#0B6B3A", "#9FB3AA", "#2E8B57", "#C9D3CF", "#1F5240", "#9FB3AA"];
  return (
    <g opacity={0.8}>
      {colors.map((c, i) => (
        <rect key={i} x={x + (i % 3) * 62} y={GROUND - 26 * (Math.floor(i / 3) + 1)} width={60} height={25} fill={c} />
      ))}
    </g>
  );
}

function FarSkyline() {
  const items = Array.from({ length: 85 }, (_, i) => {
    const w = 40 + ((i * 53) % 3) * 22;
    const h = 22 + ((i * 37) % 6) * 12;
    return { x: i * 62 - 900, w, h };
  });
  return (
    <g fill="#ffffff" fillOpacity={0.045}>
      {items.map((b) => (
        <rect key={b.x} x={b.x} y={GROUND - b.h} width={b.w} height={b.h} />
      ))}
    </g>
  );
}

function wavePath(x0: number, x1: number, y: number) {
  let d = `M${x0} ${y}`;
  for (let x = x0; x < x1; x += 30) d += ` q7.5 -3 15 0 t15 0`;
  return d;
}
