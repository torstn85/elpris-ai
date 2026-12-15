// OG-bild för /elskatt. Statisk, utan siffror (nivåerna ändras), cachas som guidebilderna.
import { renderElskattOg } from "@/lib/og/images";

export const dynamic = "force-static";

export function GET() {
  return renderElskattOg();
}
