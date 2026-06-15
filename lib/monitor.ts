import type {
  CheckResult,
  DNSRecord,
  ResponseHistoryPoint,
  SSLInfo,
  SiteStatus,
  UptimeStats,
} from "@/lib/types";

// ────────────────────────────────────────────────────────────
// HTTP / Status Check
// ────────────────────────────────────────────────────────────

export async function checkWebsite(
  url: string,
  siteId: string
): Promise<CheckResult> {
  const start = Date.now();
  const checkedAt = new Date().toISOString();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "manual",
      headers: { "User-Agent": "WebMonitor/1.0 (+https://feragabut.my.id)" },
      cache: "no-store",
    });
    clearTimeout(timeout);

    const latencyMs = Date.now() - start;
    const httpCode = res.status;

    let status: SiteStatus = "online";
    let redirectUrl: string | null = null;

    if (httpCode >= 300 && httpCode < 400) {
      status = "redirect";
      redirectUrl = res.headers.get("location");
    } else if (httpCode >= 400 && httpCode < 500) {
      status = "offline";
    } else if (httpCode >= 500) {
      status = "offline";
    } else {
      status = "online";
    }

    const headers: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      headers[key] = value;
    });

    return {
      siteId,
      url,
      status,
      httpCode,
      latencyMs,
      checkedAt,
      ssl: null,
      dns: null,
      ip: null,
      headers,
      redirectUrl,
    };
  } catch (err: unknown) {
    const latencyMs = Date.now() - start;
    const errMsg = err instanceof Error ? err.message : String(err);

    let status: SiteStatus = "offline";
    if (errMsg.includes("abort") || errMsg.includes("timeout")) {
      status = "timeout";
    } else if (errMsg.includes("SSL") || errMsg.includes("certificate")) {
      status = "ssl_error";
    }

    return {
      siteId,
      url,
      status,
      httpCode: null,
      latencyMs: status === "timeout" ? latencyMs : null,
      checkedAt,
      ssl: null,
      dns: null,
      ip: null,
      headers: null,
      redirectUrl: null,
      error: errMsg,
    };
  }
}

// ────────────────────────────────────────────────────────────
// SSL Certificate Check (Node.js only)
// ────────────────────────────────────────────────────────────

export async function checkSSL(hostname: string): Promise<SSLInfo> {
  try {
    // Dynamic import to avoid bundler issues
    const tls = await import("tls");
    const net = await import("net");

    return new Promise((resolve) => {
      const socket = tls.connect(
        {
          host: hostname,
          port: 443,
          servername: hostname,
          rejectUnauthorized: false,
        },
        () => {
          const cert = socket.getPeerCertificate();
          socket.destroy();

          if (!cert || !cert.valid_to) {
            resolve({
              valid: false,
              validFrom: null,
              validTo: null,
              issuer: null,
              daysRemaining: null,
              error: "No certificate found",
            });
            return;
          }

          const validFrom = new Date(cert.valid_from).toISOString();
          const validTo = new Date(cert.valid_to).toISOString();
          const now = Date.now();
          const expiry = new Date(cert.valid_to).getTime();
          const daysRemaining = Math.floor((expiry - now) / (1000 * 60 * 60 * 24));
          const rawO = cert.issuer?.O;
          const rawCN = cert.issuer?.CN;
          const issuer: string =
            (Array.isArray(rawO) ? rawO[0] : rawO) ??
            (Array.isArray(rawCN) ? rawCN[0] : rawCN) ??
            "Unknown";

          resolve({
            valid: daysRemaining > 0,
            validFrom,
            validTo,
            issuer,
            daysRemaining,
          });
        }
      );

      socket.on("error", (err) => {
        resolve({
          valid: false,
          validFrom: null,
          validTo: null,
          issuer: null,
          daysRemaining: null,
          error: err.message,
        });
      });

      socket.setTimeout(8000, () => {
        socket.destroy();
        resolve({
          valid: false,
          validFrom: null,
          validTo: null,
          issuer: null,
          daysRemaining: null,
          error: "SSL check timed out",
        });
      });

      // avoid unused import warning
      void net;
    });
  } catch (err) {
    return {
      valid: false,
      validFrom: null,
      validTo: null,
      issuer: null,
      daysRemaining: null,
      error: String(err),
    };
  }
}

// ────────────────────────────────────────────────────────────
// DNS Lookup (Node.js only)
// ────────────────────────────────────────────────────────────

export async function resolveDNS(hostname: string): Promise<DNSRecord[]> {
  try {
    const dns = await import("dns/promises");
    const records: DNSRecord[] = [];

    const types: Array<"A" | "AAAA" | "CNAME" | "MX" | "TXT" | "NS"> = [
      "A",
      "AAAA",
      "CNAME",
      "MX",
      "TXT",
      "NS",
    ];

    await Promise.allSettled(
      types.map(async (type) => {
        try {
          switch (type) {
            case "A": {
              const result = await dns.resolve4(hostname, { ttl: true });
              result.forEach((r) =>
                records.push({ type: "A", value: r.address, ttl: r.ttl })
              );
              break;
            }
            case "AAAA": {
              const result = await dns.resolve6(hostname, { ttl: true });
              result.forEach((r) =>
                records.push({ type: "AAAA", value: r.address, ttl: r.ttl })
              );
              break;
            }
            case "CNAME": {
              const result = await dns.resolveCname(hostname);
              result.forEach((r) =>
                records.push({ type: "CNAME", value: r })
              );
              break;
            }
            case "MX": {
              const result = await dns.resolveMx(hostname);
              result.forEach((r) =>
                records.push({
                  type: "MX",
                  value: r.exchange,
                  priority: r.priority,
                })
              );
              break;
            }
            case "TXT": {
              const result = await dns.resolveTxt(hostname);
              result.forEach((r) =>
                records.push({ type: "TXT", value: r.join(" ") })
              );
              break;
            }
            case "NS": {
              const result = await dns.resolveNs(hostname);
              result.forEach((r) =>
                records.push({ type: "NS", value: r })
              );
              break;
            }
          }
        } catch {
          // Record type not available for this domain
        }
      })
    );

    return records;
  } catch {
    return [];
  }
}

// ────────────────────────────────────────────────────────────
// IP Resolver
// ────────────────────────────────────────────────────────────

export async function resolveIP(hostname: string): Promise<string | null> {
  try {
    const dns = await import("dns/promises");
    const addresses = await dns.resolve4(hostname);
    return addresses[0] ?? null;
  } catch {
    try {
      const dns = await import("dns/promises");
      const addresses = await dns.resolve6(hostname);
      return addresses[0] ?? null;
    } catch {
      return null;
    }
  }
}

// ────────────────────────────────────────────────────────────
// Generate mock history (used when no DB is configured)
// ────────────────────────────────────────────────────────────

export function generateMockHistory(
  currentLatency: number | null
): ResponseHistoryPoint[] {
  const points: ResponseHistoryPoint[] = [];
  const now = Date.now();
  const intervalMs = (24 * 60 * 60 * 1000) / 30; // 30 points over 24h

  for (let i = 29; i >= 0; i--) {
    const time = new Date(now - i * intervalMs).toISOString();
    const base = currentLatency ?? 200;
    // Simulate realistic variance (±30% of base)
    const variance = (Math.random() - 0.5) * base * 0.6;
    const latency = Math.max(10, Math.round(base + variance));

    points.push({
      time,
      latency,
      status: "online",
    });
  }

  return points;
}

// ────────────────────────────────────────────────────────────
// Generate mock uptime stats
// ────────────────────────────────────────────────────────────

export function generateMockUptime(status: SiteStatus): UptimeStats {
  if (status === "online") {
    return {
      h24: 99.7 + Math.random() * 0.3,
      d7: 99.5 + Math.random() * 0.5,
      d30: 99.0 + Math.random() * 1.0,
      totalChecks: 5760,
      successChecks: 5743,
    };
  }

  return {
    h24: 60 + Math.random() * 30,
    d7: 85 + Math.random() * 10,
    d30: 90 + Math.random() * 8,
    totalChecks: 5760,
    successChecks: 4000,
  };
}
