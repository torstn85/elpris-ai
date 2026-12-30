// Energiskatt och moms, datumstyrt – enligt elpris-facts (källa: Skatteverket).
// Ändras här, inte i spellogik eller sidor. Alla som räknar med energiskatten
// anropar energyTaxOre(datum), så nivån slår om vid midnatt svensk tid.

export interface EnergyTaxLevel {
  /** Vanlig nivå, öre/kWh exkl. moms. */
  ordinary: number;
  /**
   * Nedsatt nivå (vanlig nivå minus det fasta avdraget 9,6 öre), öre/kWh exkl.
   * moms. Gäller hushåll i bl.a. samtliga kommuner i Norrbottens, Västerbottens
   * och Jämtlands län – se elpris-facts för hela listan. Vilka städer som omfattas
   * styrs av `reducedEnergyTax` i src/lib/cities.ts.
   */
  reduced: number;
}

/** Avdraget för nedsatt energiskatt, öre/kWh exkl. moms. */
export const REDUCED_DEDUCTION_ORE = 9.6;

/** Moms på el (25 %). */
export const VAT_FACTOR = 1.25;

/** Nivåer med startdatum ("YYYY-MM-DD", svensk tid), äldst först. */
const LEVELS: ({ from: string } & EnergyTaxLevel)[] = [
  { from: "2026-01-01", ordinary: 36.0, reduced: 26.4 },
  // Årlig indexering enligt gällande lag (riksdagen stoppade den inte 9 december 2026).
  { from: "2027-01-01", ordinary: 36.2, reduced: 26.6 },
  // Regeringens förslag, prop. 2026/27:34. Aktivera BARA om riksdagen beslutar det:
  // { from: "2027-02-01", ordinary: 36.0, reduced: 26.4 },
];

/** Datum som "YYYY-MM-DD" i Europe/Stockholm. */
function swedishDate(date: Date): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Stockholm",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Energiskatten som gäller ett visst datum. Ta "YYYY-MM-DD" (svenskt datum,
 * t.ex. pusslets datum eller stockholmISODate()) eller ett Date, som tolkas i
 * svensk tid. Datum före den första nivån får den första nivån.
 */
export function energyTaxOre(date: string | Date): EnergyTaxLevel {
  const day = typeof date === "string" ? date : swedishDate(date);
  let level = LEVELS[0];
  for (const l of LEVELS) if (l.from <= day) level = l;
  return { ordinary: level.ordinary, reduced: level.reduced };
}
