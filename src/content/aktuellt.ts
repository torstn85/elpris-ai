// Aktuellt-rutan på startsidan: 1–3 rader, visas i den här ordningen.
// Inget bäst före-datum i koden – raderna uppdateras för hand.

export interface AktuelltItem {
  /** Visas före texten, t.ex. "15 dec". Utelämnas för rader utan datum. */
  date?: string;
  text: string;
  href: string;
}

export const AKTUELLT: AktuelltItem[] = [
  {
    date: "15 dec",
    text: "Elskatten 2027: indexeringen stoppades inte i budgeten – regeringen säger att den ska bort. Se läget →",
    href: "/elskatt",
  },
  {
    text: "Elpris historik: så har elpriset varierat sedan 2021 →",
    href: "/elpris-historik",
  },
];
