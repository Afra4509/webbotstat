"use client";

import { useState, useRef, useEffect } from "react";
import {
  LayoutDashboard,
  Globe,
  Activity,
  ChevronDown,
  X,
  Wifi,
  WifiOff,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import type { MonitoredSite } from "@/lib/types";

interface BottomNavProps {
  sites: MonitoredSite[];
  activeSiteId: string | null;
  onSelectSite: (id: string) => void;
  activeView: "dashboard" | "monitor";
  onViewChange: (v: "dashboard" | "monitor") => void;
}

const SITE_COLORS: Record<string, string> = {
  "aefera-low": "#6366f1",
  "fera-gabut": "#8b5cf6",
  "api-fera-gabut": "#06b6d4",
  aefera: "#10b981",
};

const STATUS_CONFIG: Record<string, { color: string; label: string }> = {
  online:    { color: "#22c55e", label: "Online" },
  offline:   { color: "#ef4444", label: "Offline" },
  timeout:   { color: "#f59e0b", label: "Timeout" },
  ssl_error: { color: "#ef4444", label: "SSL Error" },
  redirect:  { color: "#3b82f6", label: "Redirect" },
  unknown:   { color: "#6b7280", label: "Unknown" },
};

// Inject keyframes once
const KEYFRAMES = `
@keyframes bnSlideUp {
  from { opacity: 0; transform: translateY(100%); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes bnFadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes bnPop {
  0%   { transform: scale(0.92); opacity: 0; }
  60%  { transform: scale(1.04); }
  100% { transform: scale(1);    opacity: 1; }
}
@keyframes bnBadgePop {
  0%   { transform: scale(0); }
  70%  { transform: scale(1.25); }
  100% { transform: scale(1); }
}
@keyframes bnPulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.4; }
}
`;

function injectKeyframes() {
  if (typeof document === "undefined") return;
  if (document.getElementById("bn-keyframes")) return;
  const style = document.createElement("style");
  style.id = "bn-keyframes";
  style.textContent = KEYFRAMES;
  document.head.appendChild(style);
}

function timeSince(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

export function BottomNav({
  sites,
  activeSiteId,
  onSelectSite,
  activeView,
  onViewChange,
}: BottomNavProps) {
  useEffect(injectKeyframes, []);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);

  const onlineCount  = sites.filter((s) => s.latestCheck?.status === "online").length;
  const offlineCount = sites.filter((s) =>
    ["offline", "timeout", "ssl_error"].includes(s.latestCheck?.status ?? "")
  ).length;

  // Tab definitions
  const TABS: {
    id: "dashboard" | "sites" | "monitor";
    icon: typeof LayoutDashboard;
    label: string;
    glow: string;
    badge?: number | null;
  }[] = [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard", glow: "#6366f1" },
    { id: "sites",     icon: Globe,           label: "Sites",     glow: "#8b5cf6", badge: offlineCount || null },
    { id: "monitor",   icon: Activity,        label: "Monitor",   glow: "#06b6d4" },
  ];

  // Determine active tab — sites sheet beats everything when open
  const activeTabId: "dashboard" | "sites" | "monitor" =
    sheetOpen ? "sites" : activeView === "monitor" ? "monitor" : "dashboard";
  const activeIdx = TABS.findIndex((t) => t.id === activeTabId);

  // Open / close sheet with animation
  const openSheet  = () => { setSheetOpen(true);  setTimeout(() => setSheetVisible(true), 10); };
  const closeSheet = () => { setSheetVisible(false); setTimeout(() => setSheetOpen(false), 320); };

  const handleTabPress = (id: "dashboard" | "sites" | "monitor") => {
    if (id === "sites") {
      if (sheetOpen) closeSheet(); else openSheet();
    } else {
      closeSheet();
      onViewChange(id === "monitor" ? "monitor" : "dashboard");
    }
  };

  return (
    <>
      {/* ── Backdrop ─────────────────────────────────────────── */}
      {sheetOpen && (
        <div
          onClick={closeSheet}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            background: "rgba(0,0,0,0.55)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            animation: sheetVisible ? "bnFadeIn 0.25s ease forwards" : undefined,
            opacity: sheetVisible ? 1 : 0,
            transition: "opacity 0.3s ease",
          }}
        />
      )}

      {/* ── Sites Sheet ──────────────────────────────────────── */}
      {sheetOpen && (
        <div
          style={{
            position: "fixed",
            bottom: 88,
            left: 12,
            right: 12,
            zIndex: 300,
            background: "rgba(10, 10, 22, 0.96)",
            backdropFilter: "blur(32px)",
            WebkitBackdropFilter: "blur(32px)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "24px",
            overflow: "hidden",
            boxShadow: "0 -8px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05) inset",
            transform: sheetVisible ? "translateY(0)" : "translateY(110%)",
            opacity: sheetVisible ? 1 : 0,
            transition:
              "transform 0.38s cubic-bezier(0.34, 1.4, 0.64, 1), opacity 0.25s ease",
          }}
        >
          {/* Sheet header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 20px 14px",
              borderBottom: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: "1.0625rem",
                  color: "var(--text-primary)",
                  letterSpacing: "-0.01em",
                }}
              >
                Websites
              </div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  marginTop: "2px",
                }}
              >
                {sites.length} monitored · auto-refresh 15s
              </div>
            </div>

            {/* Online/offline chips */}
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              {onlineCount > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    background: "rgba(34,197,94,0.1)",
                    border: "1px solid rgba(34,197,94,0.2)",
                    borderRadius: "999px",
                    padding: "4px 10px",
                  }}
                >
                  <Wifi size={11} color="#22c55e" />
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#22c55e" }}>
                    {onlineCount}
                  </span>
                </div>
              )}
              {offlineCount > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: "999px",
                    padding: "4px 10px",
                    animation: "bnPulse 1.8s ease infinite",
                  }}
                >
                  <WifiOff size={11} color="#ef4444" />
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#ef4444" }}>
                    {offlineCount}
                  </span>
                </div>
              )}
              <button
                onClick={closeSheet}
                style={{
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "50%",
                  width: 32,
                  height: 32,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "var(--text-muted)",
                  flexShrink: 0,
                }}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Site list */}
          <div style={{ padding: "10px 12px 14px", display: "flex", flexDirection: "column", gap: "6px", maxHeight: "55vh", overflowY: "auto" }}>
            {sites.map((site, i) => {
              const color    = SITE_COLORS[site.id] ?? "#6366f1";
              const isActive = activeSiteId === site.id;
              const status   = site.latestCheck?.status ?? "unknown";
              const cfg      = STATUS_CONFIG[status] ?? STATUS_CONFIG.unknown;
              const latency  = site.latestCheck?.latencyMs;
              const lastCheck = site.latestCheck?.checkedAt;

              return (
                <button
                  key={site.id}
                  onClick={() => {
                    onSelectSite(site.id);
                    onViewChange("dashboard");
                    closeSheet();
                  }}
                  style={{
                    background: isActive
                      ? `linear-gradient(135deg, ${color}18, ${color}08)`
                      : "rgba(255,255,255,0.03)",
                    border: `1px solid ${isActive ? `${color}35` : "rgba(255,255,255,0.07)"}`,
                    borderRadius: "16px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px 14px",
                    textAlign: "left",
                    width: "100%",
                    transition: "all 0.2s ease",
                    animation: `bnPop 0.3s ease ${i * 40}ms both`,
                  }}
                >
                  {/* Site icon */}
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "12px",
                      background: `linear-gradient(135deg, ${color}22, ${color}10)`,
                      border: `1px solid ${color}30`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color,
                      flexShrink: 0,
                    }}
                  >
                    <Globe size={16} />
                  </div>

                  {/* Name + URL */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        color: "var(--text-primary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {site.name}
                    </div>
                    <div
                      style={{
                        fontSize: "0.7rem",
                        color: "var(--text-muted)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        marginTop: "2px",
                      }}
                    >
                      {lastCheck ? timeSince(lastCheck) : "Not checked yet"}
                    </div>
                  </div>

                  {/* Right side: latency + status dot */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: "4px",
                      flexShrink: 0,
                    }}
                  >
                    {latency != null && (
                      <span
                        style={{
                          fontSize: "0.8125rem",
                          fontFamily: "monospace",
                          fontWeight: 700,
                          color:
                            latency < 300
                              ? "#22c55e"
                              : latency < 1000
                              ? "#f59e0b"
                              : "#ef4444",
                        }}
                      >
                        {latency}
                        <span
                          style={{ fontSize: "0.65rem", fontWeight: 400, color: "var(--text-muted)", marginLeft: "1px" }}
                        >
                          ms
                        </span>
                      </span>
                    )}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                        background: `${cfg.color}14`,
                        border: `1px solid ${cfg.color}28`,
                        borderRadius: "999px",
                        padding: "2px 7px",
                      }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: cfg.color,
                          display: "inline-block",
                          ...(status === "online" && {
                            boxShadow: `0 0 6px ${cfg.color}`,
                            animation: "bnPulse 2s ease infinite",
                          }),
                        }}
                      />
                      <span
                        style={{ fontSize: "0.65rem", fontWeight: 600, color: cfg.color }}
                      >
                        {cfg.label}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Floating pill nav bar ────────────────────────────── */}
      <div
        style={{
          position: "fixed",
          bottom: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 150,
          width: "min(340px, calc(100vw - 32px))",
          // Glassmorphism pill
          background: "rgba(10, 10, 22, 0.88)",
          backdropFilter: "blur(28px)",
          WebkitBackdropFilter: "blur(28px)",
          border: "1px solid rgba(255,255,255,0.10)",
          borderRadius: "999px",
          boxShadow:
            "0 8px 32px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04) inset, 0 1px 0 rgba(255,255,255,0.08) inset",
          padding: "6px",
          display: "flex",
          alignItems: "center",
        }}
      >
        {/* Sliding active indicator */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            top: 6,
            left: 6,
            width: `calc((100% - 12px) / ${TABS.length})`,
            height: "calc(100% - 12px)",
            borderRadius: "999px",
            background: `linear-gradient(135deg, ${TABS[activeIdx]?.glow ?? "#6366f1"}28, ${TABS[activeIdx]?.glow ?? "#6366f1"}14)`,
            border: `1px solid ${TABS[activeIdx]?.glow ?? "#6366f1"}35`,
            boxShadow: `0 0 16px ${TABS[activeIdx]?.glow ?? "#6366f1"}30`,
            transform: `translateX(calc(${activeIdx} * 100%))`,
            transition: "transform 0.38s cubic-bezier(0.34, 1.4, 0.64, 1), background 0.3s ease, box-shadow 0.3s ease",
            pointerEvents: "none",
          }}
        />

        {/* Tab buttons */}
        {TABS.map((tab, idx) => {
          const Icon     = tab.icon;
          const isActive = activeTabId === tab.id;

          return (
            <button
              key={tab.id}
              id={`mobile-nav-${tab.id}`}
              onClick={() => handleTabPress(tab.id)}
              style={{
                flex: 1,
                background: "none",
                border: "none",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "3px",
                padding: "10px 4px",
                borderRadius: "999px",
                position: "relative",
                transition: "transform 0.15s ease",
              }}
              onMouseDown={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.9)";
              }}
              onMouseUp={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
              }}
              onTouchStart={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.9)";
              }}
              onTouchEnd={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
              }}
            >
              {/* Badge */}
              {tab.badge != null && tab.badge > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: 6,
                    right: "calc(50% - 14px)",
                    background: "#ef4444",
                    color: "white",
                    borderRadius: "999px",
                    fontSize: "9px",
                    fontWeight: 800,
                    minWidth: 16,
                    height: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 4px",
                    boxShadow: "0 0 8px rgba(239,68,68,0.6)",
                    animation: "bnBadgePop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both",
                    zIndex: 1,
                  }}
                >
                  {tab.badge}
                </div>
              )}

              {/* Icon */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: isActive ? "scale(1.18) translateY(-1px)" : "scale(1)",
                  transition: "transform 0.3s cubic-bezier(0.34, 1.4, 0.64, 1)",
                  filter: isActive
                    ? `drop-shadow(0 0 6px ${tab.glow})`
                    : "none",
                  color: isActive ? tab.glow : "rgba(255,255,255,0.38)",
                }}
              >
                <Icon size={20} />
              </div>

              {/* Label */}
              <span
                style={{
                  fontSize: "0.62rem",
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? tab.glow : "rgba(255,255,255,0.35)",
                  letterSpacing: isActive ? "0.02em" : "0em",
                  transition: "color 0.25s ease, font-weight 0.2s ease",
                  lineHeight: 1,
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Safe area spacer */}
      <div style={{ height: "env(safe-area-inset-bottom, 0px)" }} />
    </>
  );
}
