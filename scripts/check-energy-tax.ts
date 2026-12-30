// Kontrollerar att energiskatten slår om vid midnatt 1 januari 2027 (svensk
// tid) – både i energyTaxOre() och i det som läser den (Elduellen/chatbotens
// priceFor, /elskatt och Aktuellt-rutan).
//
// Användning:
//   npx tsx scripts/check-energy-tax.ts
//   TZ=UTC npx tsx scripts/check-energy-tax.ts   # oberoende av maskinens tidszon
//
// Avslutar med exit 1 om något fall är fel.

import assert from 'node:assert/strict';
import { REDUCED_DEDUCTION_ORE, energyTaxOre } from '../src/lib/energyTax';
import { priceFor } from '../src/lib/elduellen/cost';
import { elskatt } from '../src/content/elskatt';
import { aktuellt } from '../src/content/aktuellt';

const tenths = (ore: number) => Math.round(ore * 10);

// Svenska datum.
assert.deepEqual(energyTaxOre('2026-12-31'), { ordinary: 36.0, reduced: 26.4 });
assert.deepEqual(energyTaxOre('2027-01-01'), { ordinary: 36.2, reduced: 26.6 });
// Före första nivån: första nivån. Februari: oförändrat tills riksdagen beslutat.
assert.deepEqual(energyTaxOre('2025-06-01'), { ordinary: 36.0, reduced: 26.4 });
assert.deepEqual(energyTaxOre('2027-02-01'), { ordinary: 36.2, reduced: 26.6 });

// Tidpunkter runt midnatt svensk tid (CET = UTC+1).
assert.equal(energyTaxOre(new Date('2026-12-31T22:59:00Z')).ordinary, 36.0); // 23:59
assert.equal(energyTaxOre(new Date('2026-12-31T23:01:00Z')).ordinary, 36.2); // 00:01

// Nedsatt = vanlig − 9,6 öre.
for (const d of ['2026-12-31', '2027-01-01']) {
  const t = energyTaxOre(d);
  assert.equal(tenths(t.ordinary) - tenths(t.reduced), tenths(REDUCED_DEDUCTION_ORE), d);
}

// Elduellen och calculate_cost räknar med datumets nivå.
assert.equal(priceFor(50, false, 10, '2026-12-31').taxOre, 36.0);
assert.equal(priceFor(50, true, 10, '2026-12-31').taxOre, 26.4);
assert.equal(priceFor(50, false, 10, '2027-01-01').taxOre, 36.2);
assert.equal(priceFor(50, true, 10, '2027-01-01').taxOre, 26.6);

// /elskatt.
const before = elskatt('2026-12-31');
const after = elskatt('2027-01-01');
assert.equal(before.indexed, false);
assert.equal(before.updated, '2026-12-21');
assert.deepEqual(before.current, { year: 2026, ordinary: 36.0, reduced: 26.4 });
assert.equal(before.next.reduced, null);
assert.notEqual(before.timeline[0].date, '2027-01-01');
assert.equal(after.indexed, true);
assert.equal(after.updated, '2027-01-01');
assert.deepEqual(after.current, { year: 2027, ordinary: 36.2, reduced: 26.6 });
assert.equal(after.next.reduced, 26.6);
assert.equal(after.timeline[0].date, '2027-01-01');

// Aktuellt-rutan.
const elskattRow = (d: string) => aktuellt(d).filter((i) => i.href === '/elskatt');
assert.equal(elskattRow('2026-12-31').length, 1);
assert.equal(elskattRow('2026-12-31')[0].date, '21 dec');
assert.equal(elskattRow('2027-01-01').length, 1);
assert.equal(elskattRow('2027-01-01')[0].date, '1 jan');

console.log('check-energy-tax: alla fall OK');
