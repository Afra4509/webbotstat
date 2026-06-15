"use client";

import { Globe, Activity, ChevronRight } from "lucide-react";
import type { MonitoredSite } from "@/lib/types";

interface SidebarProps {
  sites: MonitoredSite[];
  activeSiteId: string | null;
  onSelectSite: (id: string) => void;
  loading: boolean;
  collapsed?: boolean;
}

const SITE_COLORS: Record<string, string> = {
  "aefera-low": "#6366f1",
  "fera-gabut": "#8b5cf6",
  "api-fera-gabut": "#06b6d4",
  "aefera": "#10b981",
};

const statusDotClass: Record<string, string> = {
  online: "dot-online",
  offline: "dot-offline",
  timeout: "dot-timeout",
  ssl_error: "dot-offline",
  redirect: "dot-redirect",
  checking: "dot-timeout",
  unknown: "dot-offline",
};

export function Sidebar({
  sites,
  activeSiteId,
  onSelectSite,
  loading,
  collapsed = false,
}: SidebarProps) {
  const onlineCount = sites.filter(
    (s) => s.latestCheck?.status === "online"
  ).length;
  const offlineCount = sites.filter((s) =>
    ["offline", "timeout", "ssl_error"].includes(s.latestCheck?.status ?? "")
  ).length;

  return (
    <aside
      style={{
        width: collapsed ? 64 : 240,
        flexShrink: 0,
        borderRight: "1px solid var(--border-subtle)",
        display: "flex",
        flexDirection: "column",
        gap: collapsed ? "4px" : "8px",
        padding: collapsed ? "16px 8px" : "20px 12px",
        overflowY: "auto",
        background: "rgba(7, 7, 15, 0.4)",
        transition: "width 0.2s ease",
      }}
    >
      {/* Section label + status — only in full mode */}
      {!collapsed && (
        <div style={{ padding: "4px 8px 12px" }}>
          <div className="section-label" style={{ marginBottom: "8px" }}>Monitor Status</div>
          <div style={{ display: "flex", gap: "8px" }}>
            <div style={{ flex: 1, background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.15)", borderRadius: "8px", padding: "8px 10px", textAlign: "center" }}>
              <div style={{ fontSize: "1.125rem", fontWeight: 700, color: "#22c55e" }}>{onlineCount}</div>
              <div style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>Online</div>
            </div>
            <div style={{ flex: 1, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: "8px", padding: "8px 10px", textAlign: "center" }}>
              <div style={{ fontSize: "1.125rem", fontWeight: 700, color: "#ef4444" }}>{offlineCount}</div>
              <div style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>Offline</div>
            </div>
          </div>
        </div>
      )}

      {/* Divider */}
      {!collapsed && <div style={{ height: 1, background: "var(--border-subtle)", margin: "0 8px" }} />}

      {/* Site list label */}
      {!collapsed && <div className="section-label" style={{ padding: "8px 8px 4px" }}>Websites</div>}

      {/* Site items */}
      {loading
        ? Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              style={{
                padding: "12px 10px",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <div
                className="skeleton"
                style={{ width: 28, height: 28, borderRadius: "8px", flexShrink: 0 }}
              />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ height: 12, width: "80%" }} />
              </div>
            </div>
          ))
        : sites.map((site) => {
            const color = SITE_COLORS[site.id] ?? "#6366f1";
            const isActive = activeSiteId === site.id;
            const status = site.latestCheck?.status ?? "unknown";
            const latency = site.latestCheck?.latencyMs;

            if (collapsed) {
              // Icon-only mode for tablet
              return (
                <button
                  key={site.id}
                  id={`sidebar-site-${site.id}`}
                  title={site.name}
                  onClick={() => onSelectSite(site.id)}
                  style={{
                    background: isActive ? `${color}18` : "transparent",
                    border: isActive ? `1px solid ${color}30` : "1px solid transparent",
                    borderRadius: "10px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 44,
                    height: 44,
                    margin: "0 auto",
                    position: "relative",
                    transition: "all 0.15s ease",
                    color,
                  }}
                >
                  <Globe size={16} />
                  <span
                    className={statusDotClass[status] ?? "dot-offline"}
                    style={{ position: "absolute", top: 4, right: 4, width: 7, height: 7, borderRadius: "50%", display: "inline-block" }}
                  />
                </button>
              );
            }

            return (
              <button
                key={site.id}
                id={`sidebar-site-${site.id}`}
                onClick={() => onSelectSite(site.id)}
                style={{
                  background: isActive ? `${color}14` : "transparent",
                  border: isActive ? `1px solid ${color}28` : "1px solid transparent",
                  borderRadius: "10px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 10px",
                  textAlign: "left",
                  width: "100%",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.04)";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                }}
              >
                <div style={{ width: 28, height: 28, borderRadius: "8px", background: `${color}18`, border: `1px solid ${color}28`, display: "flex", alignItems: "center", justifyContent: "center", color, flexShrink: 0 }}>
                  <Globe size={13} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "0.8125rem", fontWeight: isActive ? 600 : 400, color: isActive ? "var(--text-primary)" : "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {site.name}
                  </div>
                  {latency != null && (
                    <div style={{ fontSize: "0.7rem", color: latency < 300 ? "#22c55e" : latency < 1000 ? "#f59e0b" : "#ef4444", fontFamily: "monospace" }}>
                      {latency}ms
                    </div>
                  )}
                </div>
                <span className={statusDotClass[status] ?? "dot-offline"} style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", flexShrink: 0 }} />
              </button>
            );
          })}

      {/* Bottom spacer */}
      <div style={{ flex: 1 }} />

      {/* Footer */}
      <div
        style={{
          padding: "12px 8px 0",
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <Activity size={14} color="var(--text-muted)" />
        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
          Auto-refresh: 15s
        </span>
      </div>
    </aside>
  );
}
