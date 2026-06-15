import { type NextRequest, NextResponse } from "next/server";
import {
  checkWebsite,
  checkSSL,
  resolveDNS,
  resolveIP,
} from "@/lib/monitor";
import { MONITORED_SITES } from "@/lib/config/sites";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, siteId } = body as { url: string; siteId: string };

    if (!url || !siteId) {
      return NextResponse.json({ error: "url and siteId required" }, { status: 400 });
    }

    const site = MONITORED_SITES.find((s) => s.id === siteId);
    if (!site) {
      return NextResponse.json({ error: "Unknown siteId" }, { status: 404 });
    }

    const hostname = new URL(url).hostname;

    // Run all checks in parallel
    const [httpResult, ssl, dns, ip] = await Promise.all([
      checkWebsite(url, siteId),
      checkSSL(hostname),
      resolveDNS(hostname),
      resolveIP(hostname),
    ]);

    return NextResponse.json({
      ...httpResult,
      ssl,
      dns,
      ip,
    });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
