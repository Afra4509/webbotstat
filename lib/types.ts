export type SiteStatus =
  | "online"
  | "offline"
  | "timeout"
  | "ssl_error"
  | "redirect"
  | "checking"
  | "unknown";

export interface SSLInfo {
  valid: boolean;
  validFrom: string | null;
  validTo: string | null;
  issuer: string | null;
  daysRemaining: number | null;
  error?: string;
}

export interface DNSRecord {
  type: "A" | "AAAA" | "CNAME" | "MX" | "TXT" | "NS";
  value: string;
  ttl?: number;
  priority?: number;
}

export interface CheckResult {
  siteId: string;
  url: string;
  status: SiteStatus;
  httpCode: number | null;
  latencyMs: number | null;
  checkedAt: string;
  ssl: SSLInfo | null;
  dns: DNSRecord[] | null;
  ip: string | null;
  headers: Record<string, string> | null;
  redirectUrl: string | null;
  error?: string;
}

export interface UptimeStats {
  h24: number;
  d7: number;
  d30: number;
  totalChecks: number;
  successChecks: number;
}

export interface ResponseHistoryPoint {
  time: string;
  latency: number | null;
  status: SiteStatus;
}

export interface MonitoredSite {
  id: string;
  name: string;
  url: string;
  description?: string;
  latestCheck: CheckResult | null;
  uptime: UptimeStats | null;
  history: ResponseHistoryPoint[];
}

export interface DashboardStats {
  total: number;
  online: number;
  offline: number;
  avgResponseMs: number | null;
}
