import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) return new Response("Missing url", { status: 400 });

  // Fetch screenshot from image.thum.io server-side so the client never
  // makes a cross-origin request (avoids ad-blockers & CORS).
  const thumbUrl = `https://image.thum.io/get/width/1200/crop/700/noanimate/${url}`;

  try {
    const res = await fetch(thumbUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; WebMonitorBot/1.0; +https://webmonitor.app)",
        Accept: "image/jpeg,image/png,image/*",
      },
      // 20 second server-side timeout
      signal: AbortSignal.timeout(20_000),
    });

    if (!res.ok) {
      return new Response("Screenshot service error", { status: 502 });
    }

    const buffer = await res.arrayBuffer();
    const contentType = res.headers.get("Content-Type") ?? "image/jpeg";

    return new Response(buffer, {
      headers: {
        "Content-Type": contentType,
        // Cache for 1 hour so repeat views are instant
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=7200",
      },
    });
  } catch {
    return new Response("Screenshot fetch failed", { status: 502 });
  }
}
