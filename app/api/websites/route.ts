import { NextResponse } from "next/server";
import {
  checkWebsite,
  checkSSL,
  generateMockHistory,
  generateMockUptime,
} from "@/lib/monitor";
import { MONITORED_SITES } from "@/lib/config/sites";
import type { MonitoredSite } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const results = await Promise.all(
      MONITORED_SITES.map(async (site): Promise<MonitoredSite> => {
        const hostname = new URL(site.url).hostname;

        const [httpResult, ssl] = await Promise.all([
          checkWebsite(site.url, site.id),
          checkSSL(hostname),
        ]);

        const fullResult = { ...httpResult, ssl };
        const history = generateMockHistory(fullResult.latencyMs);
        const uptime = generateMockUptime(fullResult.status);

        return {
          id: site.id,
          name: site.name,
          url: site.url,
          description: site.description,
          latestCheck: fullResult,
          uptime,
          history,
        };
      })
    );

    return NextResponse.json(results);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
