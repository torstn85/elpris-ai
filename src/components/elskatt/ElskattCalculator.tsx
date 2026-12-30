"use client";

// Räknare på /elskatt. Standardvärdena (20 000 kWh, vanlig energiskatt) finns
// redan i server-HTML. Nivåerna kommer som prop från sidan (elskatt(datum) i
// src/content/elskatt.ts), så att serverns svenska datum styr – inte besökarens klocka.

import { useState } from "react";
import type { Elskatt } from "@/content/elskatt";
import { diffPerYear, taxPerYear } from "@/lib/elskatt";
import { krInt, ore1 } from "@/lib/format/ore";

const NB = " ";
const DEFAULT_KWH = 20_000;
const MAX_KWH = 1_000_000;

const PRESETS = [
  { kwh: 2_000, label: "lägenhet" },
  { kwh: 5_000, label: "villa utan elvärme" },
  { kwh: 20_000, label: "villa med elvärme" },
];

const kr = (v: number) => `${krInt(v)}${NB}kr`;

interface Props {
  current: Elskatt["current"];
  previous: Elskatt["previous"];
  /** Jämförelsen "Mer om … skulle gälla hela året"; null = visas inte. */
  indexedAllYear: { year: number; ordinary: number } | null;
  /** Visa "… års nedsatta nivå är inte publicerad än" vid nedsatt. */
  reducedPendingYear: number | null;
}

export default function ElskattCalculator({ current, previous, indexedAllYear, reducedPendingYear }: Props) {
  const [input, setInput] = useState(String(DEFAULT_KWH));
  const [reduced, setReduced] = useState(false);

  const kwh = Math.min(Number(input.replace(/\D/g, "")) || 0, MAX_KWH);
  const rows: { label: string; value: string }[] = [
    {
      label: `Energiskatt per år ${current.year}`,
      value: kr(taxPerYear(kwh, reduced ? current.reduced : current.ordinary)),
    },
  ];
  if (!reduced) {
    rows.push({
      label: `Lägre än med ${previous.year} års nivå`,
      value: kr(diffPerYear(kwh, previous.ordinary, current.ordinary)),
    });
    if (indexedAllYear) {
      rows.push({
        label: `Mer om ${ore1(indexedAllYear.ordinary)}${NB}öre skulle gälla hela ${indexedAllYear.year}`,
        value: kr(diffPerYear(kwh, indexedAllYear.ordinary, current.ordinary)),
      });
    }
  }

  return (
    <div className="bg-[#0F3460] border border-[#1E4976] rounded-2xl p-5 sm:p-6">
      <label htmlFor="elskatt-kwh" className="block text-sm font-semibold text-white mb-2">
        Årsförbrukning (kWh)
      </label>
      <input
        id="elskatt-kwh"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={input}
        onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 7))}
        className="w-full sm:w-48 rounded-xl bg-[#0A2540] border border-[#1E4976] px-4 py-2.5 text-lg font-semibold text-white tabular-nums focus:outline-none focus:border-[#00E5FF]"
      />
      <div className="flex flex-wrap gap-2 mt-3">
        {PRESETS.map((p) => (
          <button
            key={p.kwh}
            type="button"
            onClick={() => setInput(String(p.kwh))}
            aria-pressed={kwh === p.kwh}
            className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
              kwh === p.kwh
                ? "bg-[#00E5FF] text-[#0A2540] font-semibold"
                : "border border-[#1E4976] text-[#8fafc9] hover:border-[#00E5FF]/40 hover:text-white"
            }`}
          >
            {krInt(p.kwh)} · {p.label}
          </button>
        ))}
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold text-white mb-2">Energiskatt</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#e2eaf4]">
          {[
            { value: false, label: "Vanlig energiskatt" },
            { value: true, label: "Nedsatt (norra Sverige)" },
          ].map((o) => (
            <label key={o.label} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="elskatt-niva"
                checked={reduced === o.value}
                onChange={() => setReduced(o.value)}
                className="accent-[#00E5FF]"
              />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3" aria-live="polite">
        {rows.map((r) => (
          <div key={r.label} className="bg-[#0A2540] border border-[#1E4976] rounded-xl px-4 py-3">
            <dt className="text-xs text-[#8fafc9]">{r.label}</dt>
            <dd className="text-xl font-bold text-white tabular-nums">{r.value}</dd>
          </div>
        ))}
      </dl>
      {reduced && reducedPendingYear !== null && (
        <p className="mt-3 text-sm text-[#e2eaf4]">{reducedPendingYear} års nedsatta nivå är inte publicerad än.</p>
      )}
      <p className="mt-4 text-xs text-[#8fafc9] leading-relaxed">
        Bara energiskatten, inkl. moms. Elpris, påslag, nätavgift och fasta avgifter tillkommer.
      </p>
    </div>
  );
}
