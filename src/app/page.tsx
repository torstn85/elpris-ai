import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import Aktuellt from "@/components/home/Aktuellt";
import { pageMeta } from "@/lib/seo";

// Aktuellt-rutan har tidsstyrda rader (src/content/aktuellt.ts). Sidan byggs
// om högst en gång i timmen (ISR-skrivningar delas av teamet), så en ny rad
// syns senast någon timme efter midnatt.
export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  path: "/",
  title: "elpris.ai — Realtidspriser och AI-rådgivning för svensk el",
  absoluteTitle: true,
  description:
    "Se elpriset just nu för SE1, SE2, SE3 och SE4. AI-driven rådgivning för när du bör ladda elbilen, tvätta eller använda el.",
  ogDescription:
    "Se elpriset just nu för SE1, SE2, SE3 och SE4. AI-driven rådgivning för när du bör använda el.",
  twitterDescription: "Se elpriset just nu för SE1, SE2, SE3 och SE4.",
});

// Serverskal för startsidan. Sidfoten renderas av root-layouten (på servern),
// så dess data (t.ex. CITIES) hamnar inte i startsidans JavaScript. Aktuellt-
// rutan renderas här av samma skäl och skickas in som prop.
export default function Home() {
  return <HomeClient aktuellt={<Aktuellt />} />;
}
