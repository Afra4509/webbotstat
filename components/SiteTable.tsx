"use client";

import { useState, useCallback, useRef } from "react";
import {
  ExternalLink,
  Copy,
  CheckCircle,
  RefreshCw,
  MoreVertical,
  Activity,
  Shield,
  Database,
  FileText,
  Zap,
  Globe,
  AlertTriangle,
  Clock,
} from "lucide-react";
import type { MonitoredSite } from "@/lib/types";
import { StatusDot } from "./StatusDot";
import { PreviewCard } from "./PreviewCard";
import { SkeletonRow } from "./SkeletonRow";

interface SiteTableProps {
  sites: MonitoredSite[];
  loading: boolean;
  checkingSiteId: string | null;
  onRefreshSite: (siteId: string) => Promise<void>;
  onOpenDiagnostic: (siteId: string) => void;
}

const SITE_COLORS: Record<string, string> = {
  "aefera-low": "#6366f1",
  "fera-gabut": "#8b5cf6",
  "api-fera-gabut": "#06b6d4",
  "aefera": "#10b981",
};

function HttpBadge({ code }: { code: number | null }) {
  if (!code) return <span style={{ color: "var(--text-muted)", fontSize: "0.8125rem" }}>—</span>;
  let cls = "badge-unknown";
  if (code >= 200 && code < 300) cls = "badge-200";
  else if (code === 301 || code === 302) cls = "badge-301";
  else if (code === 403) cls = "badge-403";
  else if (code === 404) cls = "badge-404";
  else if (code >= 500) cls = "badge-500";
  return <span className={`badge ${cls}`}>{code}</span>;
}

function SSLBadge({
  daysRemaining,
  valid,
}: {
  daysRemaining: number | null;
  valid: boolean;
}) {
  if (daysRemaining === null) {
    return (
      <span style={{ color: "var(--text-muted)", fontSize: "0.8125rem" }}>—</span>
    );
  }

  if (!valid || daysRemaining <= 0) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <AlertTriangle size={13} color="#ef4444" />
        <span style={{ fontSize: "0.8rem", color: "#ef4444" }}>Expired</span>
      </div>
    );
  }

  if (daysRemaining <= 30) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <Clock size={13} color="#f59e0b" />
        <span style={{ fontSize: "0.8rem", color: "#f59e0b" }}>{daysRemaining}d</span>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
      <Shield size={13} color="#22c55e" />
      <span style={{ fontSize: "0.8rem", color: "#86efac" }}>{daysRemaining}d</span>
    </div>
  );
}

function ActionMenu({
  site,
  isChecking,
  onRefresh,
  onDiagnostic,
}: {
  site: MonitoredSite;
  isChecking: boolean;
  onRefresh: () => void;
  onDiagnostic: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [copied, setCopied] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Estimated dropdown height (6 items + 1 divider + padding)
  const DROPDOWN_HEIGHT = 260;

  const handleToggle = () => {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < DROPDOWN_HEIGHT + 16);
    }
    setOpen((p) => !p);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(site.url);
    setCopied(true);
    setOpen(false);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ position: "relative" }}>
      <button
        ref={triggerRef}
        id={`action-menu-${site.id}`}
        onClick={handleToggle}
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid var(--border-default)",
          borderRadius: "8px",
          color: "var(--text-muted)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 32,
          height: 32,
          transition: "all 0.15s ease",
        }}
      >
        <MoreVertical size={14} />
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            style={{ position: "fixed", inset: 0, zIndex: 50 }}
            onClick={() => setOpen(false)}
          />
          {/* Dropdown — flips upward when near bottom of viewport */}
          <div
            style={{
              position: "absolute",
              right: 0,
              ...(openUpward
                ? { bottom: "calc(100% + 6px)", top: "auto" }
                : { top: "calc(100% + 6px)", bottom: "auto" }),
              zIndex: 100,
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-default)",
              borderRadius: "12px",
              minWidth: 200,
              boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
              overflow: "hidden",
              padding: "4px",
            }}
          >
            {[
              {
                id: `action-refresh-${site.id}`,
                icon: <RefreshCw size={14} className={isChecking ? "spinner" : ""} />,
                label: isChecking ? "Checking..." : "Refresh",
                onClick: () => {
                  onRefresh();
                  setOpen(false);
                },
                disabled: isChecking,
              },
              {
                id: `action-open-${site.id}`,
                icon: <ExternalLink size={14} />,
                label: "Open Website",
                onClick: () => {
                  window.open(site.url, "_blank", "noopener,noreferrer");
                  setOpen(false);
                },
              },
              {
                id: `action-copy-${site.id}`,
                icon: copied ? <CheckCircle size={14} color="#22c55e" /> : <Copy size={14} />,
                label: copied ? "Copied!" : "Copy URL",
                onClick: handleCopy,
              },
              null,
              {
                id: `action-diagnostic-${site.id}`,
                icon: <Activity size={14} />,
                label: "Full Diagnostic",
                onClick: () => {
                  onDiagnostic();
                  setOpen(false);
                },
                accent: true,
              },
              {
                id: `action-dns-${site.id}`,
                icon: <Database size={14} />,
                label: "DNS Lookup",
                onClick: () => {
                  onDiagnostic();
                  setOpen(false);
                },
              },
              {
                id: `action-headers-${site.id}`,
                icon: <FileText size={14} />,
                label: "View Headers",
                onClick: () => {
                  onDiagnostic();
                  setOpen(false);
                },
              },
            ].map((item, i) => {
              if (item === null) {
                return (
                  <div
                    key={`divider-${i}`}
                    style={{
                      height: 1,
                      background: "var(--border-subtle)",
                      margin: "4px 0",
                    }}
                  />
                );
              }
              return (
                <button
                  key={item.id}
                  id={item.id}
                  onClick={item.onClick}
                  disabled={item.disabled}
                  style={{
                    width: "100%",
                    background: "none",
                    border: "none",
                    borderRadius: "8px",
                    color: item.accent
                      ? "var(--accent-primary-hover)"
                      : "var(--text-secondary)",
                    cursor: item.disabled ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "9px 12px",
                    fontSize: "0.8125rem",
                    textAlign: "left",
                    transition: "all 0.1s ease",
                    opacity: item.disabled ? 0.5 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!item.disabled) {
                      (e.currentTarget as HTMLButtonElement).style.background =
                        "rgba(255,255,255,0.05)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background = "none";
                  }}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}


function timeSince(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
}

export function SiteTable({
  sites,
  loading,
  checkingSiteId,
  onRefreshSite,
  onOpenDiagnostic,
}: SiteTableProps) {
  return (
    <div
      className="glass-card"
      style={{ overflow: "hidden" }}
    >
      <div style={{ overflowX: "auto" }}>
        <table className="monitor-table">
          <thead>
            <tr>
              {[
                "Website",
                "Preview",
                "Status",
                "Ping",
                "HTTP Code",
                "SSL",
                "Last Check",
                "Actions",
              ].map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonRow key={i} />
                ))
              : sites.map((site, index) => {
                  const color = SITE_COLORS[site.id] ?? "#6366f1";
                  const check = site.latestCheck;
                  const isChecking = checkingSiteId === site.id;
                  const hostname = (() => {
                    try {
                      return new URL(site.url).hostname;
                    } catch {
                      return site.url;
                    }
                  })();

                  return (
                    <tr
                      key={site.id}
                      style={{
                        animationDelay: `${index * 60}ms`,
                      }}
                    >
                      {/* Website name */}
                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                          }}
                        >
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: "10px",
                              background: `${color}14`,
                              border: `1px solid ${color}28`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color,
                              flexShrink: 0,
                            }}
                          >
                            <Globe size={15} />
                          </div>
                          <div>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: "0.875rem",
                                color: "var(--text-primary)",
                              }}
                            >
                              {site.name}
                            </div>
                            <div
                              style={{
                                fontSize: "0.75rem",
                                color: "var(--text-muted)",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                maxWidth: "180px",
                              }}
                            >
                              {hostname}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Preview */}
                      <td>
                        <PreviewCard url={site.url} name={site.name} />
                      </td>

                      {/* Status */}
                      <td>
                        {isChecking ? (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              color: "var(--text-muted)",
                              fontSize: "0.8125rem",
                            }}
                          >
                            <RefreshCw size={12} className="spinner" />
                            Checking...
                          </div>
                        ) : check ? (
                          <StatusDot status={check.status} />
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontSize: "0.8125rem" }}>—</span>
                        )}
                      </td>

                      {/* Ping */}
                      <td>
                        {isChecking ? (
                          <div className="skeleton" style={{ width: 50, height: 16 }} />
                        ) : check?.latencyMs !== null &&
                          check?.latencyMs !== undefined ? (
                          <span
                            style={{
                              fontFamily: "Geist Mono, monospace",
                              fontSize: "0.875rem",
                              fontWeight: 600,
                              color:
                                check.latencyMs < 300
                                  ? "#22c55e"
                                  : check.latencyMs < 1000
                                  ? "#f59e0b"
                                  : "#ef4444",
                            }}
                          >
                            {check.latencyMs}
                            <span
                              style={{
                                fontSize: "0.7rem",
                                fontWeight: 400,
                                color: "var(--text-muted)",
                                marginLeft: "2px",
                              }}
                            >
                              ms
                            </span>
                          </span>
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontSize: "0.8125rem" }}>—</span>
                        )}
                      </td>

                      {/* HTTP Code */}
                      <td>
                        {isChecking ? (
                          <div
                            className="skeleton"
                            style={{ width: 40, height: 22, borderRadius: "6px" }}
                          />
                        ) : (
                          <HttpBadge code={check?.httpCode ?? null} />
                        )}
                      </td>

                      {/* SSL */}
                      <td>
                        {isChecking ? (
                          <div className="skeleton" style={{ width: 60, height: 16 }} />
                        ) : check?.ssl ? (
                          <SSLBadge
                            daysRemaining={check.ssl.daysRemaining}
                            valid={check.ssl.valid}
                          />
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontSize: "0.8125rem" }}>—</span>
                        )}
                      </td>

                      {/* Last Check */}
                      <td>
                        <span
                          style={{
                            fontSize: "0.8rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          {check ? timeSince(check.checkedAt) : "—"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td>
                        <ActionMenu
                          site={site}
                          isChecking={isChecking}
                          onRefresh={() => onRefreshSite(site.id)}
                          onDiagnostic={() => onOpenDiagnostic(site.id)}
                        />
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
