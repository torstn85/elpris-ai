// Aktuellt-rutan på startsidan: 1–3 rader, visas i den här ordningen.
// Raderna uppdateras för hand. En rad kan tidsstyras med from/until (svenskt
// datum), t.ex. för att byta text vid midnatt när en ny nivå börjar gälla.

export interface AktuelltItem {
  /** Visas före texten, t.ex. "15 dec". Utelämnas för rader utan datum. */
  date?: string;
  text: string;
  href: string;
  /** Visas från och med detta datum ("YYYY-MM-DD", svensk tid). */
  from?: string;
  /** Visas till och med dagen före detta datum ("YYYY-MM-DD", svensk tid). */
  until?: string;
}

const AKTUELLT: AktuelltItem[] = [
  {
    date: "21 dec",
    text: "Elskatten: 36,2 öre från nyår – regeringen föreslår 36,0 öre igen från 1 februari. Se läget →",
    href: "/elskatt",
    until: "2027-01-01",
  },
  {
    date: "1 jan",
    text: "Elskatten är nu 36,2 öre/kWh – regeringen föreslår 36,0 öre från 1 februari. Se läget →",
    href: "/elskatt",
    from: "2027-01-01",
  },
  {
    text: "Elpris historik: så har elpriset varierat sedan 2021 →",
    href: "/elpris-historik",
  },
];

/** Raderna som gäller `date` ("YYYY-MM-DD", svensk tid), högst tre. */
export function aktuellt(date: string): AktuelltItem[] {
  return AKTUELLT.filter((i) => (!i.from || i.from <= date) && (!i.until || date < i.until)).slice(0, 3);
}
