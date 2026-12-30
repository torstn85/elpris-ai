// Energiskatten på el – läget just nu. Läses av /elskatt (text, räknare, FAQ)
// och Aktuellt-rutan på startsidan.
//
// Allt som ändras när politiken ändras ligger här. Själva nivåerna (vanlig och
// nedsatt) kommer från energyTaxOre(datum) i src/lib/energyTax.ts. Läs sidans
// data via elskatt(datum), så att text, räknare och tidslinje slår om vid
// midnatt 1 januari 2027 utan deploy.
//
// När next.status ändras (eller nivån från 1 februari aktiveras i energyTax.ts)
// ska ingressen, "Läget just nu", FAQ och Aktuellt-rutan skrivas om för hand.

import { energyTaxOre } from "@/lib/energyTax";

export interface ElskattSource {
  /** Länktext på sidan, t.ex. "riksdagen.se". */
  label: string;
  /** Källans fullständiga namn (visas som title på länken). */
  title: string;
  url: string;
}

export interface ElskattEvent {
  /** Sortering, nyaste först. "YYYY-MM-DD" eller "YYYY-MM" när dagen saknas. */
  date: string;
  /** Visas på sidan, t.ex. "13 december 2026" eller "Mars 2026". */
  label: string;
  text: string;
  sources: ElskattSource[];
}

export interface Elskatt {
  /** "Senast uppdaterad" på sidan, Article.dateModified och sitemapens lastmod. */
  updated: string;
  /** true från 1 januari 2027: indexeringen har slagit igenom (36,2 öre). */
  indexed: boolean;
  /** Öre/kWh exkl. moms. Nivåerna från energyTaxOre(datum). */
  current: { year: number; ordinary: number; reduced: number };
  previous: { year: number; ordinary: number };
  next: {
    year: number;
    /** "föreslagen" = regeringen har lagt förslag, riksdagen har inte röstat. */
    status: "osäker" | "föreslagen" | "beslutad";
    /** Nivån från 1 januari enligt gällande lag (indexerad). */
    january: number;
    /** Regeringens föreslagna nivå … */
    proposed: number;
    /** … från detta datum ("YYYY-MM-DD"). */
    proposedFrom: string;
    /** Regeringens beräkning: så mycket förslaget sparar 2027 för 20 000 kWh/år, kr inkl. moms, jämfört med 36,2 öre hela året. */
    govSavingsKr: number;
    govSavingsSource: ElskattSource;
    /** Nedsatt nivå nästa år; null = inte publicerad än. */
    reduced: number | null;
  };
  /** Nyaste först. Nya händelser läggs överst. Händelser med datum efter i dag visas inte. */
  timeline: ElskattEvent[];
}

/** Dagen då indexeringen slår igenom. */
const INDEXED_FROM = "2027-01-01";

const SRC = {
  energi: {
    label: "Energi",
    title: "Energi, ”Carl-Oskar Bohlin: Vi ska ta bort indexeringen av elskatten” (14 december 2026)",
    url: "https://www.energi.se/artiklar/2026/december-2026/carl-oskar-bohlin-vi-ska-ta-bort-indexeringen-av-elskatten/",
  },
  ja: {
    label: "Jordbruksaktuellt",
    title: "Jordbruksaktuellt, ”Regeringen slopar indexeringen av elskatten” (14 december 2026)",
    url: "https://www.ja.se/artikel/2241138/regeringen-slopar-indexeringen-av-elskatten.html",
  },
  tn: {
    label: "Teknikens Nyheter",
    title: "Teknikens Nyheter, ”Trots politisk enighet: Elskatten höjs igen” (14 december 2026)",
    url: "https://www.tn.se/article/50469/trots-politisk-enighet-elskatten-hojs-igen-svart-att-forsta/",
  },
  riksdagen: {
    label: "riksdagen.se",
    title: "Riksdagen, Statens budget 2027 – Rambeslutet (FiU1)",
    url: "https://www.riksdagen.se/sv/webb-tv/video/debatt-om-forslag/statens-budget-2027-rambeslutet_he01fiu1/",
  },
  pm: {
    label: "regeringen.se",
    title: "Regeringen, promemoria ”Slopad indexering av energiskatten på el” (mars 2026)",
    url: "https://regeringen.se/rattsliga-dokument/departementsserien-och-promemorior/2026/03/slopad-indexering-av-energiskatten-pa-el/",
  },
  sankning: {
    label: "regeringen.se",
    title: "Regeringen, ”Mer pengar i plånböckerna” (september 2025)",
    url: "https://regeringen.se/pressmeddelanden/2025/09/mer-pengar-i-planbockerna/",
  },
  forslag: {
    label: "regeringen.se",
    title: "Regeringen, ”Regeringen föreslår återställd elskatt från och med februari 2027” (21 december 2026)",
    url: "https://www.regeringen.se/pressmeddelanden/2026/12/regeringen-foreslar-aterstalld-elskatt-fran-och-med-februari-2027/",
  },
  prop: {
    label: "riksdagen.se",
    title: "Riksdagen, prop. 2026/27:34 Extra ändringsbudget för 2027 – Återställd energiskatt på el",
    url: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/extra-andringsbudget-for-2027-aterstalld_he0334/",
  },
} satisfies Record<string, ElskattSource>;

/** Det som inte beror på datum. Läs via elskatt(datum). */
const BASE: Omit<Elskatt, "indexed" | "current"> = {
  updated: "2026-12-21",
  previous: { year: 2025, ordinary: 43.9 },
  next: {
    year: 2027,
    status: "föreslagen",
    january: 36.2,
    proposed: 36.0,
    proposedFrom: "2027-02-01",
    govSavingsKr: 44,
    govSavingsSource: SRC.forslag,
    reduced: null,
  },
  timeline: [
    {
      date: "2027-01-01",
      label: "1 januari 2027",
      text: "Energiskatten räknas upp till 36,2 öre/kWh exkl. moms enligt den årliga indexeringen.",
      sources: [SRC.tn],
    },
    {
      date: "2026-12-21",
      label: "21 december 2026",
      text: "Regeringen föreslår i en extra ändringsbudget att energiskatten på el sänks från 36,2 till 36,0 öre/kWh från den 1 februari 2027 (prop. 2026/27:34). Riksdagens motionstid slutar 15 januari 2027.",
      sources: [SRC.forslag, SRC.prop],
    },
    {
      date: "2026-12-13",
      label: "13 december 2026",
      text: "Energiminister Carl-Oskar Bohlin säger i SVT:s Agenda att regeringen ska ta bort indexeringen av elskatten så snabbt som möjligt och är öppen för att diskutera ytterligare sänkningar.",
      sources: [SRC.energi, SRC.ja],
    },
    {
      date: "2026-12-09",
      label: "9 december 2026",
      text: "Riksdagen beslutar om ramarna för budgeten 2027. Förslaget att slopa indexeringen går inte igenom, så energiskatten räknas upp från 36,0 till 36,2 öre vid årsskiftet enligt nuvarande lag.",
      sources: [SRC.tn, SRC.riksdagen],
    },
    {
      date: "2026-03",
      label: "Mars 2026",
      text: "Regeringen skickar på remiss ett förslag om att slopa indexeringen och låta 36,0 öre gälla även 2027.",
      sources: [SRC.pm],
    },
    {
      date: "2026-01-01",
      label: "1 januari 2026",
      text: "Energiskatten sänks från 43,9 till 36,0 öre/kWh exkl. moms, 9,875 öre lägre per kWh inkl. moms.",
      sources: [SRC.sankning],
    },
  ],
};

/** Läget för /elskatt ett visst datum ("YYYY-MM-DD", svenskt datum). */
export function elskatt(date: string): Elskatt {
  const indexed = date >= INDEXED_FROM;
  const tax = energyTaxOre(date);
  return {
    ...BASE,
    indexed,
    updated: indexed && BASE.updated < INDEXED_FROM ? INDEXED_FROM : BASE.updated,
    current: { year: Number(date.slice(0, 4)), ...tax },
    next: { ...BASE.next, reduced: indexed ? energyTaxOre(INDEXED_FROM).reduced : BASE.next.reduced },
    timeline: BASE.timeline.filter((e) => e.date <= date),
  };
}
