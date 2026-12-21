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
    date: "21 dec",
    text: "Elskatten: 36,2 öre från nyår – regeringen föreslår 36,0 öre igen från 1 februari. Se läget →",
    href: "/elskatt",
  },
  {
    text: "Elpris historik: så har elpriset varierat sedan 2021 →",
    href: "/elpris-historik",
  },
];
