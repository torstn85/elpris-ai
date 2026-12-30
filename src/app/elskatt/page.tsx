import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import FaqAccordion, { type FaqItem } from "@/components/dynamic/FaqAccordion";
import PageReading from "@/components/layout/PageReading";
import ElskattCalculator from "@/components/elskatt/ElskattCalculator";
import { elskatt } from "@/content/elskatt";
import { CITIES } from "@/lib/cities";
import { diffPerYear, inclVat, oreDiff, taxPerYear } from "@/lib/elskatt";
import { REDUCED_DEDUCTION_ORE, energyTaxOre } from "@/lib/energyTax";
import { formatDayLong } from "@/lib/format/date";
import { decimal, krInt, ore1 } from "@/lib/format/ore";
import { OG_ELSKATT_URL } from "@/lib/og/images";
import { ORG_LOGO, pageMeta } from "@/lib/seo";
import { stockholmISODate } from "@/lib/time";

// Som övriga datasidor: renderas vid varje anrop, så en ändring i
// src/content/elskatt.ts syns direkt efter deploy – och texten slår om vid
// midnatt 1 januari 2027 (svensk tid) utan deploy.
export const dynamic = "force-dynamic";

const PAGE_URL = "https://www.elpris.ai/elskatt";
const NB = " ";

/** "2027-02-01" → "1 februari" (vanliga mellanslag, för meta-beskrivningen). */
const formatDayMonth = (iso: string) => formatDayLong(iso).replace(/\u00A0/g, " ").replace(/ \d{4}$/, "");

function description(date: string): string {
  const { indexed, current, next } = elskatt(date);
  const now = indexed
    ? `Energiskatten på el är ${ore1(current.ordinary)} öre/kWh sedan 1 januari ${next.year}.`
    : `Energiskatten på el blir ${ore1(next.january)} öre/kWh från 1 januari ${next.year}.`;
  return `${now} Regeringen föreslår ${ore1(next.proposed)} öre från ${formatDayMonth(next.proposedFrom)}. Senaste läget, tidslinje och räknare.`;
}

export function generateMetadata(): Metadata {
  return pageMeta({
    path: "/elskatt",
    title: "Elskatt 2027 – senaste läget om energiskatten på el",
    description: description(stockholmISODate()),
    type: "article",
    image: { url: OG_ELSKATT_URL, alt: "Elskatt 2027 – senaste läget och räknare" },
  });
}

const H1 = "Elskatt 2027 – så mycket är energiskatten på el";
const H2 = "font-bold text-2xl sm:text-3xl text-white mb-6";
const BOX = "bg-[#0F3460] border border-[#1E4976] rounded-2xl";
const LINK = "font-semibold text-[#00E5FF] hover:text-white hover:underline transition-colors duration-150";
const P = "text-base text-[#e2eaf4] leading-relaxed";

/** Städerna med nedsatt energiskatt som länkas från B.7, i textens ordning. */
const REDUCED_CITY_SLUGS = ["umea", "lulea", "skelleftea", "ostersund", "kiruna"];

// ─── Formatering ──────────────────────────────────────────────────────────────

/** "36,0 öre/kWh" */
const oreKwh = (v: number) => `${ore1(v)}${NB}öre/kWh`;
/** "36,0 öre" */
const ore = (v: number) => `${ore1(v)}${NB}öre`;
/** Inkl. moms utan onödiga decimaler: "45 öre", "0,25 öre". */
const oreInkl = (v: number) => `${decimal(inclVat(v))}${NB}öre`;
const kr = (v: number) => `${krInt(v)}${NB}kr`;
const kwh = (v: number) => `${krInt(v)}${NB}kWh`;
/** Hårt mellanslag mellan tal och enhet i text från datafilen. */
const nb = (s: string) => s.replace(/(\d) (öre|kWh|kr|%)/g, `$1${NB}$2`);

/** Svensk uppräkning utan seriekomma: "A, B och C". */
function joinSv<T>(items: T[], render: (item: T, i: number) => ReactNode): ReactNode[] {
  return items.flatMap((item, i) => [
    i === 0 ? null : i === items.length - 1 ? " och " : ", ",
    render(item, i),
  ]);
}

export default function ElskattPage() {
  const today = stockholmISODate();
  const { indexed, updated, current, previous, next, timeline } = elskatt(today);
  /** Fjolårets vanliga nivå (2026 när indexed). */
  const lastYear = { year: current.year - 1, ordinary: energyTaxOre(`${current.year - 1}-12-31`).ordinary };
  const proposedReduced = oreDiff(next.proposed, REDUCED_DEDUCTION_ORE);
  const updatedLabel = formatDayLong(updated);
  const proposedFromLabel = formatDayLong(next.proposedFrom);
  const villa = 20_000;
  const flat = 2_000;
  const reducedCities = REDUCED_CITY_SLUGS.map((s) => CITIES[s]).filter(Boolean);

  // B.8
  const faq: FaqItem[] = [
    {
      question: `Hur mycket är elskatten ${current.year}?`,
      answer: `${oreKwh(current.ordinary)} exkl. moms, eller ${oreInkl(current.ordinary)} inkl. moms. I vissa kommuner i norra Sverige är den ${ore(current.reduced)} exkl. moms.`,
    },
    {
      question: `Höjs elskatten ${next.year}?`,
      answer: indexed
        ? `Ja. Sedan den 1 januari ${next.year} är den ${oreKwh(current.ordinary)} exkl. moms, eftersom riksdagen inte stoppade indexeringen. Regeringen har föreslagit att den sänks tillbaka till ${ore(next.proposed)} från den ${proposedFromLabel}. Riksdagen har inte beslutat (${updatedLabel}).`
        : `Ja, den 1 januari ${next.year} räknas den upp till ${oreKwh(next.january)} exkl. moms, eftersom riksdagen inte stoppade indexeringen i budgetbeslutet den 9 december 2026. Regeringen har föreslagit att den sänks tillbaka till ${ore(next.proposed)} från den ${proposedFromLabel}. Riksdagen har inte beslutat (${updatedLabel}).`,
    },
    {
      question: "Hur mycket elskatt betalar jag per år?",
      answer: `Det beror på hur mycket el du använder. Med ${kwh(villa)} om året blir energiskatten ${current.year} ungefär ${kr(taxPerYear(villa, current.ordinary))} inkl. moms, och med ${kwh(flat)} ungefär ${kr(taxPerYear(flat, current.ordinary))}. Räkna på din egen förbrukning i räknaren ovan.`,
    },
    {
      question: "Är elskatten statlig eller kommunal?",
      answer:
        "Statlig. Den är lika i hela landet, med undantag för den nedsatta nivån i vissa kommuner i norra Sverige.",
    },
    {
      question: "Betalar man moms på elskatten?",
      answer: `Ja. Momsen på 25${NB}% läggs på hela elräkningen, inklusive energiskatten. Därför motsvarar ${ore(current.ordinary)} exkl. moms ${oreInkl(current.ordinary)} inkl. moms.`,
    },
    {
      question: "Hur stor del av elräkningen är elskatt?",
      answer: "Det beror på elpriset och nätavgiften. Läs mer i",
      link: { href: "/guider/forsta-elpriset/elprisets-bestandsdelar", text: "vad består elpriset av" },
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: H1,
      description: description(today),
      datePublished: "2026-12-15",
      dateModified: updated,
      author: { "@type": "Organization", name: "elpris.ai" },
      publisher: { "@type": "Organization", name: "elpris.ai", url: "https://www.elpris.ai", logo: ORG_LOGO },
      mainEntityOfPage: { "@type": "WebPage", "@id": PAGE_URL },
      image: OG_ELSKATT_URL,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Hem", item: "https://www.elpris.ai" },
        { "@type": "ListItem", position: 2, name: "Elskatt", item: PAGE_URL },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.link ? `${f.answer} ${f.link.text}.` : f.answer },
      })),
    },
  ];

  return (
    <>
      {jsonLd.map((ld) => (
        <script key={ld["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      ))}

      <main className="min-h-screen bg-[#0A2540] text-white">
        <NavBar />

        <PageReading as="article" className="py-12 flex flex-col gap-12">
          {/* B.1–B.2 Brödsmulor, H1, ingress */}
          <section className="flex flex-col gap-4">
            <nav aria-label="Brödsmulor" className="flex items-center gap-2 text-xs text-[#8fafc9]">
              <Link href="/" className="hover:text-[#00E5FF] transition-colors">Hem</Link>
              <span>›</span>
              <span className="text-white">Elskatt</span>
            </nav>
            <h1 className="font-extrabold text-4xl md:text-5xl tracking-tight">{H1}</h1>
            {/* Gäller status "föreslagen". Skrivs om när riksdagen har röstat. */}
            {indexed ? (
                <p className="text-[#e2eaf4] text-base md:text-lg leading-relaxed">
                  Energiskatten på el är <strong className="text-white">{oreKwh(current.ordinary)} exkl. moms</strong> sedan 1
                  januari {next.year}, eller {oreInkl(current.ordinary)} inkl. moms. Höjningen beror på den årliga
                  indexeringen, som riksdagen inte stoppade i budgetbeslutet den 9 december 2026. Regeringen har föreslagit
                  att skatten sänks tillbaka till {ore(next.proposed)} från den {proposedFromLabel}. Riksdagen har inte röstat
                  om förslaget än.
                </p>
            ) : (
              <p className="text-[#e2eaf4] text-base md:text-lg leading-relaxed">
                Energiskatten på el är <strong className="text-white">{oreKwh(current.ordinary)} exkl. moms</strong> under{" "}
                {current.year}, eller {oreInkl(current.ordinary)} inkl. moms. Den 1 januari {next.year} räknas den upp till{" "}
                {ore(next.january)} ({oreInkl(next.january)} inkl. moms), eftersom riksdagen inte stoppade den årliga
                indexeringen i budgetbeslutet den 9 december. Regeringen föreslog den 21 december att skatten sänks
                tillbaka till {ore(next.proposed)} från den {proposedFromLabel}. Riksdagen har inte röstat om förslaget än.
              </p>
            )}
            <p className="text-sm text-[#8fafc9]">
              Senast uppdaterad {updatedLabel} · Vi uppdaterar sidan när något beslutas.
            </p>
          </section>

          {/* B.3 Läget just nu */}
          <section className={`${BOX} p-5 sm:p-6`}>
            <h2 className="font-bold text-xl text-white mb-4">Läget just nu</h2>
            {indexed ? (
              <ul className="space-y-3 text-[#e2eaf4] leading-relaxed">
                <li>
                  <strong className="text-white">{lastYear.year}:</strong> {oreKwh(lastYear.ordinary)} exkl. moms.
                </li>
                <li>
                  <strong className="text-white">Nu (från 1 januari {next.year}):</strong> {ore(current.ordinary)} exkl. moms (
                  {oreInkl(current.ordinary)} inkl. moms). Nedsatt i delar av norra Sverige: {ore(current.reduced)} (
                  {oreInkl(current.reduced)} inkl. moms).
                </li>
                <li>
                  <strong className="text-white">Från {proposedFromLabel}, om riksdagen säger ja:</strong>{" "}
                  {ore(next.proposed)} ({oreInkl(next.proposed)} inkl. moms), nedsatt {ore(proposedReduced)}.
                </li>
              </ul>
            ) : (
              <ul className="space-y-3 text-[#e2eaf4] leading-relaxed">
                <li>
                  <strong className="text-white">{current.year}:</strong> {oreKwh(current.ordinary)} exkl. moms (
                  {oreInkl(current.ordinary)} inkl. moms). Nedsatt i delar av norra Sverige: {ore(current.reduced)} (
                  {oreInkl(current.reduced)} inkl. moms).
                </li>
                <li>
                  <strong className="text-white">1 januari {next.year}:</strong> {oreKwh(next.january)} exkl. moms (
                  {oreInkl(next.january)} inkl. moms) enligt gällande lag.
                </li>
                <li>
                  <strong className="text-white">Från {proposedFromLabel}, om riksdagen säger ja:</strong>{" "}
                  {ore(next.proposed)} ({oreInkl(next.proposed)} inkl. moms). Föreslaget av regeringen 21 december 2026.
                </li>
                <li>
                  <strong className="text-white">Nedsatt nivå {next.year}:</strong>{" "}
                  {next.reduced === null ? "inte publicerad än." : `${oreKwh(next.reduced)} exkl. moms.`}
                </li>
              </ul>
            )}
          </section>

          {/* B.4 Räknare */}
          <section>
            <h2 className={H2}>{indexed ? `Vad betalar du i elskatt ${current.year}?` : "Vad betalar du i elskatt?"}</h2>
            <ElskattCalculator
              current={current}
              previous={previous}
              indexedAllYear={indexed ? null : { year: next.year, ordinary: next.january }}
              reducedPendingYear={next.reduced === null ? next.year : null}
            />
            {indexed ? (
                <p className={`${P} mt-6`}>
                  Regeringen räknar med att förslaget sparar ett hushåll som använder {kwh(villa)} om året {kr(next.govSavingsKr)} under{" "}
                  {next.year}, jämfört med om {ore(next.january)} gäller hela året. Sänkningen {lastYear.year} från {ore1(previous.ordinary)} till{" "}
                  {ore(lastYear.ordinary)} motsvarade för samma hushåll ungefär {kr(diffPerYear(villa, previous.ordinary, lastYear.ordinary))} om året.
                </p>
            ) : (
              <p className={`${P} mt-6`}>
                Regeringen räknar med att förslaget sparar ett hushåll som använder {kwh(villa)} om året {kr(next.govSavingsKr)} under{" "}
                {next.year}, jämfört med om {ore(next.january)} gällt hela året. Sänkningen till {current.year} från {ore1(previous.ordinary)} till{" "}
                {ore(current.ordinary)} motsvarar för samma hushåll ungefär {kr(diffPerYear(villa, previous.ordinary, current.ordinary))} om året.
              </p>
            )}
          </section>

          {/* B.5 Tidslinje */}
          <section>
            <h2 className={H2}>Elskatt 2026 och 2027 – det här har hänt</h2>
            <ol className="space-y-4">
              {timeline.map((e) => (
                <li key={e.date} className={`${P} border-l-2 border-[#1E4976] pl-4`}>
                  <strong className="text-white">{e.label}</strong> – {nb(e.text)} (Källa:{" "}
                  {e.sources.flatMap((s, i) => [
                    i > 0 ? ", " : null,
                    <a key={s.url} href={s.url} title={s.title} className={LINK} rel="noopener">
                      {s.label}
                    </a>,
                  ])}
                  )
                </li>
              ))}
            </ol>
          </section>

          {/* B.6 Indexering */}
          <section>
            <h2 className={H2}>Vad betyder indexering av elskatten?</h2>
            <p className={P}>
              Energiskatten på el räknas enligt lagen om skatt på energi upp varje år efter hur priserna i samhället har
              utvecklats. Det kallas indexering. Riksdagen kan stoppa uppräkningen genom att ändra lagen – utan en
              lagändring sker den automatiskt vid årsskiftet.
            </p>
          </section>

          {/* B.7 Nedsatt elskatt */}
          <section>
            <h2 className={H2}>Nedsatt elskatt i norra Sverige</h2>
            <p className={`${P} mb-4`}>
              I vissa kommuner är energiskatten {ore(oreDiff(current.ordinary, current.reduced))} lägre:{" "}
              {oreKwh(current.reduced)} exkl. moms {current.year}, eller {oreInkl(current.reduced)} inkl. moms. Det gäller
              samtliga kommuner i Norrbottens, Västerbottens och Jämtlands län samt Sollefteå, Ånge, Örnsköldsvik,
              Ljusdal, Torsby, Malung-Sälen, Mora, Orsa och Älvdalen. Nedsättningen gäller inte industri, jord- och
              skogsbruk.{indexed ? "" : ` Vilken nivå som gäller ${next.year} är inte publicerad än.`}
            </p>
            <p className={P}>
              Elpris idag i{" "}
              {joinSv(reducedCities, (c) => (
                <Link key={c.slug} href={`/elpris-idag/${c.slug}`} className={LINK}>
                  {c.name}
                </Link>
              ))}
              .
            </p>
          </section>

          {/* B.8 FAQ */}
          <section>
            <h2 className={H2}>Vanliga frågor om elskatten</h2>
            <FaqAccordion items={faq} />
          </section>
        </PageReading>
      </main>
    </>
  );
}
