"use client";

import {
  Globe,
  ExternalLink,
  RefreshCw,
  Shield,
  AlertTriangle,
  Clock,
  Activity,
} from "lucide-react";
import type { MonitoredSite } from "@/lib/types";
import { StatusDot } from "./StatusDot";

interface SiteCardProps {
  site: MonitoredSite;
  isChecking: boolean;
  onRefresh: () => void;
  onDiagnostic: () => void;
  color: string;
}

function SSLChip({ daysRemaining, valid }: { daysRemaining: number | null; valid: boolean }) {
  if (daysRemaining === null) return null;
  if (!valid || daysRemaining <= 0)
    return <span style={{ fontSize: "0.7rem", color: "#ef4444", display: "flex", alignItems: "center", gap: "3px" }}><AlertTriangle size={11} />Expired</span>;
  if (daysRemaining <= 30)
    return <span style={{ fontSize: "0.7rem", color: "#f59e0b", display: "flex", alignItems: "center", gap: "3px" }}><Clock size={11} />{daysRemaining}d</span>;
  return <span style={{ fontSize: "0.7rem", color: "#22c55e", display: "flex", alignItems: "center", gap: "3px" }}><Shield size={11} />{daysRemaining}d</span>;
}

function HttpBadge({ code }: { code: number | null }) {
  if (!code) return null;
  let cls = "badge-unknown";
  if (code >= 200 && code < 300) cls = "badge-200";
  else if (code === 301 || code === 302) cls = "badge-301";
  else if (code === 403) cls = "badge-403";
  else if (code === 404) cls = "badge-404";
  else if (code >= 500) cls = "badge-500";
  return <span className={`badge ${cls}`}>{code}</span>;
}

function timeSince(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}

export function SiteCard({ site, isChecking, onRefresh, onDiagnostic, color }: SiteCardProps) {
  const check = site.latestCheck;
  const hostname = (() => { try { return new URL(site.url).hostname; } catch { return site.url; } })();

  return (
    <div
      className="glass-card"
      style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "14px" }}
    >
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ width: 38, height: 38, borderRadius: "11px", background: `${color}14`, border: `1px solid ${color}28`, display: "flex", alignItems: "center", justifyContent: "center", color, flexShrink: 0 }}>
          <Globe size={16} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: "0.9375rem", color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {site.name}
          </div>
          <div style={{ fontSize: "0.725rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {hostname}
          </div>
        </div>
        {/* Status */}
        {isChecking ? (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", fontSize: "0.75rem" }}>
            <RefreshCw size={12} className="spinner" />
          </div>
        ) : check ? (
          <StatusDot status={check.status} />
        ) : null}
      </div>

      {/* Metrics row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
        {/* Ping */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", borderRadius: "10px", padding: "10px 12px" }}>
          <div style={{ fontSize: "0.6rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "4px" }}>Ping</div>
          {check?.latencyMs != null ? (
            <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: "0.9rem", color: check.latencyMs < 300 ? "#22c55e" : check.latencyMs < 1000 ? "#f59e0b" : "#ef4444" }}>
              {check.latencyMs}<span style={{ fontSize: "0.65rem", fontWeight: 400, color: "var(--text-muted)" }}>ms</span>
            </div>
          ) : (
            <div style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>—</div>
          )}
        </div>

        {/* HTTP */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", borderRadius: "10px", padding: "10px 12px" }}>
          <div style={{ fontSize: "0.6rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "4px" }}>HTTP</div>
          {check?.httpCode ? <HttpBadge code={check.httpCode} /> : <div style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>—</div>}
        </div>

        {/* SSL */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", borderRadius: "10px", padding: "10px 12px" }}>
          <div style={{ fontSize: "0.6rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "4px" }}>SSL</div>
          {check?.ssl ? <SSLChip daysRemaining={check.ssl.daysRemaining} valid={check.ssl.valid} /> : <div style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>—</div>}
        </div>
      </div>

      {/* Action row */}
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          id={`card-refresh-${site.id}`}
          onClick={onRefresh}
          disabled={isChecking}
          style={{ flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-default)", borderRadius: "10px", color: "var(--text-secondary)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", padding: "9px", fontSize: "0.8rem" }}
        >
          <RefreshCw size={13} className={isChecking ? "spinner" : ""} />
          Refresh
        </button>
        <button
          id={`card-diagnostic-${site.id}`}
          onClick={onDiagnostic}
          style={{ flex: 1, background: `${color}12`, border: `1px solid ${color}28`, borderRadius: "10px", color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", padding: "9px", fontSize: "0.8rem", fontWeight: 600 }}
        >
          <Activity size={13} />
          Diagnostic
        </button>
        <a
          href={site.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-subtle)", borderRadius: "10px", color: "var(--text-muted)", display: "flex", alignItems: "center", justifyContent: "center", padding: "9px 10px", textDecoration: "none" }}
        >
          <ExternalLink size={13} />
        </a>
      </div>

      {/* Last check */}
      {check && (
        <div style={{ fontSize: "0.725rem", color: "var(--text-muted)", textAlign: "right" }}>
          Last checked {timeSince(check.checkedAt)}
        </div>
      )}
    </div>
  );
}
