"use client";

import { useState, useCallback } from "react";
import {
  X,
  Globe,
  Shield,
  Database,
  Server,
  FileText,
  RefreshCw,
  ExternalLink,
  Copy,
  CheckCircle,
  AlertTriangle,
  Clock,
  Loader2,
  Monitor,
} from "lucide-react";
import type { MonitoredSite } from "@/lib/types";
import { StatusDot } from "./StatusDot";
import { ResponseChart } from "./ResponseChart";
import { PreviewCard } from "./PreviewCard";

interface DiagnosticModalProps {
  site: MonitoredSite;
  onClose: () => void;
  onRefresh: (siteId: string) => Promise<void>;
}

type Tab = "overview" | "ssl" | "dns" | "headers" | "ip" | "preview";

const SITE_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
];

const SITE_COLOR_MAP: Record<string, string> = {
  "aefera-low": "#6366f1",
  "fera-gabut": "#8b5cf6",
  "api-fera-gabut": "#06b6d4",
  "aefera": "#10b981",
};

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function timeSince(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
}

function HttpBadge({ code }: { code: number | null }) {
  if (!code) return <span style={{ color: "var(--text-muted)" }}>—</span>;
  let cls = "badge-unknown";
  if (code >= 200 && code < 300) cls = "badge-200";
  else if (code === 301 || code === 302) cls = "badge-301";
  else if (code === 403) cls = "badge-403";
  else if (code === 404) cls = "badge-404";
  else if (code >= 500) cls = "badge-500";
  return <span className={`badge ${cls}`}>{code}</span>;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={handleCopy}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        color: copied ? "var(--status-online)" : "var(--text-muted)",
        display: "flex",
        alignItems: "center",
        padding: "4px",
        borderRadius: "6px",
        transition: "color 0.15s",
      }}
    >
      {copied ? <CheckCircle size={13} /> : <Copy size={13} />}
    </button>
  );
}

const TAB_DEFS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <Globe size={14} /> },
  { id: "preview", label: "Preview", icon: <Monitor size={14} /> },
  { id: "ssl", label: "SSL", icon: <Shield size={14} /> },
  { id: "dns", label: "DNS", icon: <Database size={14} /> },
  { id: "headers", label: "Headers", icon: <FileText size={14} /> },
  { id: "ip", label: "IP / Server", icon: <Server size={14} /> },
];

export function DiagnosticModal({ site, onClose, onRefresh }: DiagnosticModalProps) {
  const [tab, setTab] = useState<Tab>("overview");
  const [refreshing, setRefreshing] = useState(false);
  const siteColor = SITE_COLOR_MAP[site.id] ?? "#6366f1";
  const check = site.latestCheck;

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await onRefresh(site.id);
    setRefreshing(false);
  }, [site.id, onRefresh]);

  return (
    <div
      className="modal-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(0px, 3vw, 24px)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="glass-card"
        style={{
          width: "100%",
          maxWidth: 760,
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          border: `1px solid ${siteColor}30`,
          boxShadow: `0 0 60px ${siteColor}20, 0 25px 50px rgba(0,0,0,0.5)`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid var(--border-subtle)",
            display: "flex",
            alignItems: "center",
            gap: "16px",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "12px",
              background: `${siteColor}18`,
              border: `1px solid ${siteColor}28`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: siteColor,
              flexShrink: 0,
            }}
          >
            <Globe size={18} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontWeight: 600,
                fontSize: "1rem",
                color: "var(--text-primary)",
              }}
            >
              {site.name}
            </div>
            <div
              style={{
                fontSize: "0.8rem",
                color: "var(--text-muted)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {site.url}
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
            <button
              id={`refresh-modal-${site.id}`}
              onClick={handleRefresh}
              disabled={refreshing}
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid var(--border-default)",
                borderRadius: "10px",
                color: "var(--text-secondary)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                fontSize: "0.8125rem",
                transition: "all 0.15s ease",
              }}
            >
              <RefreshCw size={14} className={refreshing ? "spinner" : ""} />
              {refreshing ? "Checking..." : "Refresh"}
            </button>
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                background: `${siteColor}18`,
                border: `1px solid ${siteColor}28`,
                borderRadius: "10px",
                color: siteColor,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                fontSize: "0.8125rem",
                textDecoration: "none",
                transition: "all 0.15s ease",
              }}
            >
              <ExternalLink size={14} />
              Open
            </a>
            <button
              id={`close-modal-${site.id}`}
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "10px",
                color: "var(--text-muted)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 36,
                height: 36,
                transition: "all 0.15s ease",
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div
          style={{
            padding: "0 24px",
            borderBottom: "1px solid var(--border-subtle)",
            display: "flex",
            gap: "4px",
            flexShrink: 0,
          }}
        >
          {TAB_DEFS.map((t) => (
            <button
              key={t.id}
              id={`tab-${t.id}-${site.id}`}
              onClick={() => setTab(t.id)}
              style={{
                background: "none",
                border: "none",
                borderBottom: tab === t.id ? `2px solid ${siteColor}` : "2px solid transparent",
                color: tab === t.id ? siteColor : "var(--text-muted)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "12px 14px",
                fontSize: "0.8125rem",
                fontWeight: tab === t.id ? 600 : 400,
                marginBottom: "-1px",
                transition: "all 0.15s ease",
                whiteSpace: "nowrap",
              }}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
          {tab === "overview" && (
            <OverviewTab site={site} siteColor={siteColor} />
          )}
          {tab === "preview" && <PreviewTab site={site} />}
          {tab === "ssl" && <SSLTab site={site} />}
          {tab === "dns" && <DNSTab site={site} />}
          {tab === "headers" && <HeadersTab site={site} />}
          {tab === "ip" && <IPTab site={site} />}
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Overview ───────────────────────────────────────────

function OverviewTab({ site, siteColor }: { site: MonitoredSite; siteColor: string }) {
  const check = site.latestCheck;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Quick stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "12px",
        }}
      >
        {[
          {
            label: "Status",
            value: check ? <StatusDot status={check.status} /> : "—",
          },
          {
            label: "HTTP Code",
            value: check ? <HttpBadge code={check.httpCode} /> : "—",
          },
          {
            label: "Latency",
            value: check?.latencyMs !== null && check?.latencyMs !== undefined
              ? <span style={{ color: check.latencyMs < 300 ? "#22c55e" : check.latencyMs < 1000 ? "#f59e0b" : "#ef4444", fontWeight: 600 }}>{check.latencyMs} ms</span>
              : "—",
          },
          {
            label: "Last Check",
            value: check ? timeSince(check.checkedAt) : "—",
          },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "12px",
              padding: "16px",
            }}
          >
            <div
              style={{
                fontSize: "0.6875rem",
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--text-muted)",
                marginBottom: "10px",
              }}
            >
              {item.label}
            </div>
            <div style={{ fontSize: "0.9rem" }}>{item.value}</div>
          </div>
        ))}
      </div>

      {/* Uptime bars */}
      {site.uptime && (
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "12px",
            padding: "20px",
          }}
        >
          <div
            style={{
              fontSize: "0.875rem",
              fontWeight: 600,
              color: "var(--text-primary)",
              marginBottom: "16px",
            }}
          >
            Uptime Statistics
          </div>
          {[
            { label: "Last 24h", value: site.uptime.h24 },
            { label: "Last 7 days", value: site.uptime.d7 },
            { label: "Last 30 days", value: site.uptime.d30 },
          ].map((u) => (
            <div key={u.label} style={{ marginBottom: "14px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "6px",
                  fontSize: "0.8125rem",
                }}
              >
                <span style={{ color: "var(--text-secondary)" }}>{u.label}</span>
                <span
                  style={{
                    fontWeight: 600,
                    color: u.value >= 99 ? "#22c55e" : u.value >= 95 ? "#f59e0b" : "#ef4444",
                  }}
                >
                  {u.value.toFixed(2)}%
                </span>
              </div>
              <div
                style={{
                  height: "6px",
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: "999px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${u.value}%`,
                    background:
                      u.value >= 99 ? "#22c55e" : u.value >= 95 ? "#f59e0b" : "#ef4444",
                    borderRadius: "999px",
                    transition: "width 0.6s ease",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Response chart */}
      <div
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "12px",
          padding: "20px",
        }}
      >
        <div
          style={{
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "var(--text-primary)",
            marginBottom: "16px",
          }}
        >
          Response Time (24h)
        </div>
        {site.history.length > 0 ? (
          <ResponseChart history={site.history} siteColor={siteColor} />
        ) : (
          <div style={{ color: "var(--text-muted)", textAlign: "center", padding: "20px" }}>
            No history available
          </div>
        )}
      </div>

      {/* Redirect info */}
      {check?.redirectUrl && (
        <div
          style={{
            background: "rgba(59,130,246,0.08)",
            border: "1px solid rgba(59,130,246,0.2)",
            borderRadius: "12px",
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <AlertTriangle size={16} color="#93c5fd" />
          <span style={{ fontSize: "0.8125rem", color: "#93c5fd" }}>
            Redirects to:{" "}
            <a
              href={check.redirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#93c5fd", fontWeight: 600 }}
            >
              {check.redirectUrl}
            </a>
          </span>
        </div>
      )}
    </div>
  );
}

// ─── Tab: SSL ───────────────────────────────────────────────

function SSLTab({ site }: { site: MonitoredSite }) {
  const ssl = site.latestCheck?.ssl;

  if (!ssl) {
    return (
      <div style={{ color: "var(--text-muted)", textAlign: "center", padding: "40px" }}>
        No SSL data available. Run a full diagnostic.
      </div>
    );
  }

  const isExpiringSoon = ssl.daysRemaining !== null && ssl.daysRemaining <= 30;
  const isExpired = ssl.daysRemaining !== null && ssl.daysRemaining <= 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {/* Status banner */}
      <div
        style={{
          background: ssl.valid
            ? "rgba(34,197,94,0.08)"
            : "rgba(239,68,68,0.08)",
          border: `1px solid ${ssl.valid ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"}`,
          borderRadius: "12px",
          padding: "16px 20px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        {ssl.valid ? (
          <CheckCircle size={20} color="#22c55e" />
        ) : (
          <AlertTriangle size={20} color="#ef4444" />
        )}
        <div>
          <div
            style={{
              fontWeight: 600,
              color: ssl.valid ? "#86efac" : "#fca5a5",
              fontSize: "0.9375rem",
            }}
          >
            {ssl.valid ? "Certificate Valid" : "Certificate Invalid / Error"}
          </div>
          {ssl.error && (
            <div
              className="terminal-text"
              style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: "4px" }}
            >
              {ssl.error}
            </div>
          )}
        </div>
      </div>

      {/* Expiry warning */}
      {isExpiringSoon && !isExpired && (
        <div
          style={{
            background: "rgba(245,158,11,0.08)",
            border: "1px solid rgba(245,158,11,0.2)",
            borderRadius: "12px",
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <Clock size={16} color="#fcd34d" />
          <span style={{ fontSize: "0.8125rem", color: "#fcd34d" }}>
            Certificate expires in {ssl.daysRemaining} days
          </span>
        </div>
      )}

      {/* SSL Details */}
      {[
        { label: "Issuer", value: ssl.issuer },
        { label: "Valid From", value: formatDate(ssl.validFrom) },
        { label: "Valid To", value: formatDate(ssl.validTo) },
        {
          label: "Days Remaining",
          value: ssl.daysRemaining !== null ? `${ssl.daysRemaining} days` : null,
        },
      ].map((row) => (
        <div
          key={row.label}
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "14px 16px",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "10px",
            fontSize: "0.875rem",
          }}
        >
          <span style={{ color: "var(--text-muted)" }}>{row.label}</span>
          <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>
            {row.value ?? "—"}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Tab: DNS ───────────────────────────────────────────────

function DNSTab({ site }: { site: MonitoredSite }) {
  const dns = site.latestCheck?.dns;

  if (!dns || dns.length === 0) {
    return (
      <div style={{ color: "var(--text-muted)", textAlign: "center", padding: "40px" }}>
        No DNS data available. Run a full diagnostic.
      </div>
    );
  }

  const grouped = dns.reduce(
    (acc, r) => {
      if (!acc[r.type]) acc[r.type] = [];
      acc[r.type].push(r);
      return acc;
    },
    {} as Record<string, typeof dns>
  );

  const typeColors: Record<string, string> = {
    A: "#22c55e",
    AAAA: "#06b6d4",
    CNAME: "#8b5cf6",
    MX: "#f59e0b",
    TXT: "#f97316",
    NS: "#6366f1",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {Object.entries(grouped).map(([type, records]) => (
        <div
          key={type}
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "12px 16px",
              borderBottom: "1px solid var(--border-subtle)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span
              style={{
                fontFamily: "Geist Mono, monospace",
                fontSize: "0.75rem",
                fontWeight: 700,
                color: typeColors[type] ?? "#6366f1",
                background: `${typeColors[type] ?? "#6366f1"}18`,
                padding: "2px 8px",
                borderRadius: "6px",
                border: `1px solid ${typeColors[type] ?? "#6366f1"}28`,
              }}
            >
              {type}
            </span>
            <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
              {records.length} record{records.length > 1 ? "s" : ""}
            </span>
          </div>
          {records.map((r, i) => (
            <div
              key={i}
              style={{
                padding: "12px 16px",
                borderBottom:
                  i < records.length - 1 ? "1px solid var(--border-subtle)" : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div
                className="terminal-text"
                style={{
                  color: "var(--text-primary)",
                  flex: 1,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {r.priority !== undefined && (
                  <span style={{ color: "var(--text-muted)", marginRight: "8px" }}>
                    [{r.priority}]
                  </span>
                )}
                {r.value}
                {r.ttl !== undefined && (
                  <span style={{ color: "var(--text-muted)", marginLeft: "8px" }}>
                    TTL {r.ttl}
                  </span>
                )}
              </div>
              <CopyButton text={r.value} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── Tab: Headers ────────────────────────────────────────────

function HeadersTab({ site }: { site: MonitoredSite }) {
  const headers = site.latestCheck?.headers;

  if (!headers || Object.keys(headers).length === 0) {
    return (
      <div style={{ color: "var(--text-muted)", textAlign: "center", padding: "40px" }}>
        No headers data available.
      </div>
    );
  }

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "12px",
        overflow: "hidden",
      }}
    >
      {Object.entries(headers).map(([key, value], i) => (
        <div
          key={key}
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "16px",
            padding: "12px 16px",
            borderBottom:
              i < Object.keys(headers).length - 1
                ? "1px solid var(--border-subtle)"
                : "none",
          }}
        >
          <div
            className="terminal-text"
            style={{
              color: "#a5b4fc",
              minWidth: 180,
              flexShrink: 0,
              fontSize: "0.8125rem",
            }}
          >
            {key}
          </div>
          <div
            className="terminal-text"
            style={{
              color: "var(--text-secondary)",
              flex: 1,
              wordBreak: "break-all",
              fontSize: "0.8125rem",
            }}
          >
            {value}
          </div>
          <CopyButton text={value} />
        </div>
      ))}
    </div>
  );
}

// ─── Tab: IP ─────────────────────────────────────────────────

function IPTab({ site }: { site: MonitoredSite }) {
  const ip = site.latestCheck?.ip;
  const hostname = (() => {
    try {
      return new URL(site.url).hostname;
    } catch {
      return site.url;
    }
  })();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "12px",
          padding: "20px",
        }}
      >
        <div
          style={{
            fontSize: "0.6875rem",
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--text-muted)",
            marginBottom: "12px",
          }}
        >
          Hostname
        </div>
        <div
          className="terminal-text"
          style={{
            color: "var(--text-primary)",
            fontSize: "1rem",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          {hostname}
          <CopyButton text={hostname} />
        </div>
      </div>

      <div
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "12px",
          padding: "20px",
        }}
      >
        <div
          style={{
            fontSize: "0.6875rem",
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--text-muted)",
            marginBottom: "12px",
          }}
        >
          Resolved IP Address
        </div>
        {ip ? (
          <div
            className="terminal-text"
            style={{
              color: "#86efac",
              fontSize: "1.125rem",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            {ip}
            <CopyButton text={ip} />
          </div>
        ) : (
          <div style={{ color: "var(--text-muted)" }}>
            Could not resolve IP. Run full diagnostic.
          </div>
        )}
      </div>

      <div
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "12px",
          padding: "20px",
        }}
      >
        <div
          style={{
            fontSize: "0.6875rem",
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--text-muted)",
            marginBottom: "12px",
          }}
        >
          Full URL
        </div>
        <div
          className="terminal-text"
          style={{
            color: "var(--text-secondary)",
            fontSize: "0.875rem",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            wordBreak: "break-all",
          }}
        >
          {site.url}
          <CopyButton text={site.url} />
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Preview ────────────────────────────────────────────

function PreviewTab({ site }: { site: MonitoredSite }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "12px",
          padding: "16px",
        }}
      >
        <div
          style={{
            fontSize: "0.6875rem",
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--text-muted)",
            marginBottom: "12px",
          }}
        >
          Homepage Preview
        </div>
        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "16px" }}>
          Live screenshot of {site.name} homepage via image.thum.io
        </p>
        <PreviewCard url={site.url} name={site.name} size="full" />
      </div>
    </div>
  );
}
