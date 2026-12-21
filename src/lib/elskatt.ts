// Räkning för /elskatt (räknaren och räkneexemplen i texten).
//
// Nivåerna räknas i heltal tiondels öre, så att t.ex. 43,9 − 36,0 blir exakt
// 7,9 öre (i flyttal blir det 7,8999… och 2 000 kWh avrundas då till 197 kr
// i stället för 198).

import { ELSKATT } from "@/content/elskatt";

/** Öre/kWh → heltal tiondels öre. */
const tenths = (ore: number) => Math.round(ore * 10);

/** kWh × nivå (öre/kWh exkl. moms) × 1,25, i hela kronor. */
function krPerYear(kwh: number, tenthsOre: number): number {
  // kWh × tiondels öre × 125 / (10 × 100 öre/kr × 100) – heltal fram till divisionen.
  return Math.round((kwh * tenthsOre * 125) / 100_000);
}

const { current, previous, next } = ELSKATT;

/** Energiskatt per år inkl. moms med årets nivå. */
export const taxPerYear = (kwh: number, reduced: boolean) =>
  krPerYear(kwh, tenths(reduced ? current.reduced : current.ordinary));

/** Så mycket lägre årets vanliga nivå är än föregående års, per år inkl. moms. */
export const savingVsPrevious = (kwh: number) => krPerYear(kwh, tenths(previous.ordinary) - tenths(current.ordinary));

/** Så mycket mer det blir om januarinivån (36,2) skulle gälla hela nästa år, per år inkl. moms. */
export const extraIfIndexed = (kwh: number) => krPerYear(kwh, tenths(next.january) - tenths(current.ordinary));

/** Skillnad i öre/kWh exkl. moms, utan flyttalsrester (36,2 − 36,0 = 0,2). */
export const oreDiff = (a: number, b: number) => (tenths(a) - tenths(b)) / 10;

/** Öre/kWh exkl. moms → inkl. moms, avrundat till hundradels öre (36,0 → 45, 0,2 → 0,25). */
export const inclVat = (ore: number) => Math.round(ore * 125) / 100;
