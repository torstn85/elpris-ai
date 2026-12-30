// Aktuellt-rutan under hero-blocket på startsidan. Serverkomponent: skickas in
// till HomeClient som prop, så raderna finns i server-HTML och datafilen inte
// hamnar i startsidans JavaScript.

import Link from "next/link";
import { aktuellt } from "@/content/aktuellt";
import { stockholmISODate } from "@/lib/time";

const NB = " ";

export default function Aktuellt() {
  const items = aktuellt(stockholmISODate());
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="aktuellt-rubrik" className="max-w-3xl mx-auto w-full">
      <div className="bg-[#0F3460] border border-[#1E4976] rounded-2xl px-5 py-4">
        <h2 id="aktuellt-rubrik" className="text-sm font-semibold text-white mb-2">
          Aktuellt
        </h2>
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.href} className="text-sm leading-relaxed">
              <Link href={item.href} className="text-[#e2eaf4] hover:text-[#00E5FF] transition-colors">
                {item.date && <span className="text-[#8fafc9]">{item.date.replace(" ", NB)} · </span>}
                {item.text}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
