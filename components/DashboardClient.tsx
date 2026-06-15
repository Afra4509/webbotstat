"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Globe, Wifi, WifiOff, Zap, Activity, RefreshCw,
  Shield, AlertTriangle, Clock, ExternalLink,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import type { DashboardStats, MonitoredSite } from "@/lib/types";
import { CHECK_INTERVAL_MS } from "@/lib/config/sites";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import { StatCard } from "@/components/StatCard";
import { SiteTable } from "@/components/SiteTable";
import { SiteCard } from "@/components/SiteCard";
import { ResponseChart } from "@/components/ResponseChart";
import { DiagnosticModal } from "@/components/DiagnosticModal";
import { BottomNav } from "@/components/BottomNav";
import { StatusDot } from "@/components/StatusDot";

const SITE_COLORS: Record<string, string> = {
  "aefera-low": "#6366f1",
  "fera-gabut": "#8b5cf6",
  "api-fera-gabut": "#06b6d4",
  aefera: "#10b981",
};

type MobileView = "dashboard" | "monitor";

function computeStats(sites: MonitoredSite[]): DashboardStats {
  const online  = sites.filter((s) => s.latestCheck?.status === "online").length;
  const offline = sites.filter((s) =>
    ["offline", "timeout", "ssl_error"].includes(s.latestCheck?.status ?? "")
  ).length;
  const latencies = sites
    .map((s) => s.latestCheck?.latencyMs)
    .filter((l): l is number => typeof l === "number");
  const avgResponseMs =
    latencies.length > 0
      ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
      : null;
  return { total: sites.length, online, offline, avgResponseMs };
}

function formatTime(date: Date) {
  return date.toLocaleTimeString([], {
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
}

function timeSince(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

// ── Mobile: Monitor view — live wall of all sites ────────────────────────────
function MobileMonitorView({
  sites,
  loading,
  checkingSiteId,
  onRefresh,
  onDiagnostic,
}: {
  sites: MonitoredSite[];
  loading: boolean;
  checkingSiteId: string | null;
  onRefresh: (id: string) => void;
  onDiagnostic: (id: string) => void;
}) {
  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card" style={{ padding: "16px" }}>
            <div className="skeleton" style={{ width: "50%", height: 14, marginBottom: 10 }} />
            <div className="skeleton" style={{ width: "100%", height: 90, borderRadius: 10 }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {sites.map((site) => {
        const color    = SITE_COLORS[site.id] ?? "#6366f1";
        const check    = site.latestCheck;
        const isChecking = checkingSiteId === site.id;
        const latency  = check?.latencyMs;
        const status   = check?.status ?? "unknown";

        return (
          <div
            key={site.id}
            className="glass-card"
            style={{
              padding: "16px",
              borderLeft: `3px solid ${color}`,
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {/* Site header */}
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: "0.9375rem", color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {site.name}
                </div>
                <div style={{ fontSize: "0.725rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {new URL(site.url).hostname}
                </div>
              </div>

              {/* Right: status + latency + actions */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                {isChecking ? (
                  <RefreshCw size={13} className="spinner" color="var(--text-muted)" />
                ) : (
                  <StatusDot status={status} />
                )}
                {latency != null && (
                  <span style={{ fontFamily: "monospace", fontSize: "0.8125rem", fontWeight: 700, color: latency < 300 ? "#22c55e" : latency < 1000 ? "#f59e0b" : "#ef4444" }}>
                    {latency}ms
                  </span>
                )}
                <button
                  onClick={() => onRefresh(site.id)}
                  disabled={isChecking}
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid var(--border-default)", borderRadius: "8px", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", width: 30, height: 30 }}
                >
                  <RefreshCw size={12} className={isChecking ? "spinner" : ""} />
                </button>
                <button
                  onClick={() => onDiagnostic(site.id)}
                  style={{ background: `${color}14`, border: `1px solid ${color}28`, borderRadius: "8px", color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", width: 30, height: 30 }}
                >
                  <Activity size={12} />
                </button>
              </div>
            </div>

            {/* Mini chart */}
            <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: "10px", padding: "8px 4px 0", overflow: "hidden" }}>
              {site.history.length > 0 ? (
                <ResponseChart
                  history={site.history}
                  siteColor={color}
                  height={90}
                />
              ) : (
                <div style={{ height: 90, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "0.8rem" }}>
                  No data yet
                </div>
              )}
            </div>

            {/* Stats row */}
            <div style={{ display: "flex", gap: "8px" }}>
              {[
                { label: "HTTP", value: check?.httpCode ? String(check.httpCode) : "—", color: check?.httpCode && check.httpCode < 400 ? "#22c55e" : "#ef4444" },
                { label: "SSL", value: check?.ssl ? `${check.ssl.daysRemaining}d` : "—", color: check?.ssl?.valid ? "#22c55e" : "#ef4444" },
                { label: "Uptime", value: site.uptime ? `${site.uptime.h24.toFixed(1)}%` : "—", color: site.uptime && site.uptime.h24 >= 99 ? "#22c55e" : "#f59e0b" },
                { label: "Last", value: check ? timeSince(check.checkedAt) : "—", color: "var(--text-muted)" },
              ].map((m) => (
                <div
                  key={m.label}
                  style={{ flex: 1, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", borderRadius: "8px", padding: "7px 6px", textAlign: "center" }}
                >
                  <div style={{ fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--text-muted)", marginBottom: "3px" }}>{m.label}</div>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, color: m.color }}>{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function DashboardClient() {
  const [sites, setSites]                   = useState<MonitoredSite[]>([]);
  const [loading, setLoading]               = useState(true);
  const [checkingSiteId, setCheckingSiteId] = useState<string | null>(null);
  const [refreshingAll, setRefreshingAll]   = useState(false);
  const [searchQuery, setSearchQuery]       = useState("");
  const [activeSiteId, setActiveSiteId]     = useState<string | null>(null);
  const [diagnosticSiteId, setDiagnosticSiteId] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated]       = useState<string | null>(null);
  const [mobileView, setMobileView]         = useState<MobileView>("dashboard");

  const prevStatusRef = useRef<Record<string, string>>({});
  const intervalRef   = useRef<ReturnType<typeof setInterval> | null>(null);
  const isFirstLoad   = useRef(true);
  const bp            = useBreakpoint();

  const isMobile = bp === "mobile";
  const isTablet = bp === "tablet";

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchAll = useCallback(async (isBackground = false) => {
    if (!isBackground) setRefreshingAll(true);
    try {
      const res  = await fetch("/api/websites", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: MonitoredSite[] = await res.json();

      data.forEach((site) => {
        const prev = prevStatusRef.current[site.id];
        const next = site.latestCheck?.status;
        if (prev && next && prev !== next) {
          if (next === "online")
            toast.success(`${site.name} is back online! ✅`, { id: `status-${site.id}`, duration: 5000 });
          else if (["offline", "timeout", "ssl_error"].includes(next))
            toast.error(`${site.name} is ${next === "ssl_error" ? "SSL error" : next}! ⚠️`, { id: `status-${site.id}`, duration: 8000 });
        }
        if (next) prevStatusRef.current[site.id] = next;
      });

      if (isFirstLoad.current) {
        isFirstLoad.current = false;
        setSites(data);
      } else {
        setSites((prev) =>
          data.map((incoming) => {
            const existing = prev.find((p) => p.id === incoming.id);
            if (!existing || !incoming.latestCheck) return incoming;
            const newPt = {
              time: incoming.latestCheck.checkedAt,
              latency: incoming.latestCheck.latencyMs,
              status: incoming.latestCheck.status,
            };
            return {
              ...incoming,
              history: [...existing.history.slice(-59), newPt],
              uptime: incoming.uptime ?? existing.uptime,
            };
          })
        );
      }

      setLastUpdated(formatTime(new Date()));
      if (!activeSiteId && data.length > 0) setActiveSiteId(data[0].id);
    } catch {
      if (!isBackground) toast.error("Failed to fetch website status");
    } finally {
      setLoading(false);
      setRefreshingAll(false);
    }
  }, [activeSiteId]);

  useEffect(() => { fetchAll(false); }, []);
  useEffect(() => {
    intervalRef.current = setInterval(() => fetchAll(true), CHECK_INTERVAL_MS);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [fetchAll]);

  const handleRefreshSite = useCallback(async (siteId: string) => {
    const site = sites.find((s) => s.id === siteId);
    if (!site) return;
    setCheckingSiteId(siteId);
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: site.url, siteId }),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const r = await res.json();
      setSites((prev) =>
        prev.map((s) => {
          if (s.id !== siteId) return s;
          const hist = [
            ...s.history.slice(-29),
            { time: r.checkedAt, latency: r.latencyMs, status: r.status },
          ];
          return { ...s, latestCheck: r, history: hist };
        })
      );
      setLastUpdated(formatTime(new Date()));
      toast.success(`${site.name} checked`, { duration: 2000 });
    } catch {
      toast.error(`Failed to check ${site.name}`);
    } finally {
      setCheckingSiteId(null);
    }
  }, [sites]);

  const filteredSites = searchQuery
    ? sites.filter((s) =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.url.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : sites;

  const stats        = computeStats(sites);
  const activeSite   = sites.find((s) => s.id === activeSiteId);
  const diagnosticSite = sites.find((s) => s.id === diagnosticSiteId);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-default)",
            color: "var(--text-primary)",
            borderRadius: "12px",
            fontSize: "0.875rem",
          },
        }}
      />

      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", position: "relative", zIndex: 1 }}>
        <Navbar
          onSearch={setSearchQuery}
          onRefreshAll={() => fetchAll(false)}
          refreshing={refreshingAll}
          lastUpdated={lastUpdated}
          breakpoint={bp}
        />

        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* Sidebar — desktop & tablet only */}
          {!isMobile && (
            <Sidebar
              sites={sites}
              activeSiteId={activeSiteId}
              onSelectSite={setActiveSiteId}
              loading={loading}
              collapsed={isTablet}
            />
          )}

          {/* ── Main content ── */}
          <main
            style={{
              flex: 1,
              overflowY: "auto",
              overflowX: "hidden",
              padding: isMobile ? "20px 16px 96px" : "28px 24px 48px",
              display: "flex",
              flexDirection: "column",
              gap: isMobile ? "20px" : "28px",
            }}
          >
            {/* ───────────────────────────────────────────────────── */}
            {/* MOBILE: Monitor view                                   */}
            {/* ───────────────────────────────────────────────────── */}
            {isMobile && mobileView === "monitor" && (
              <>
                <div className="fade-in">
                  <h1 style={{ fontSize: "1.25rem", fontWeight: 700, letterSpacing: "-0.02em", color: "var(--text-primary)", marginBottom: "4px", display: "flex", alignItems: "center", gap: "10px" }}>
                    Live Monitor
                    <span style={{ display: "inline-flex", alignItems: "center", fontSize: "0.6875rem", fontWeight: 500, padding: "3px 10px", borderRadius: "999px", background: "rgba(6,182,212,0.12)", color: "#67e8f9", border: "1px solid rgba(6,182,212,0.2)" }}>
                      Real-time
                      <span className="dot-online" style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", marginLeft: "6px", background: "#06b6d4", boxShadow: "0 0 6px #06b6d4" }} />
                    </span>
                  </h1>
                  <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    Response time charts for all {sites.length} websites
                  </p>
                </div>
                <MobileMonitorView
                  sites={sites}
                  loading={loading}
                  checkingSiteId={checkingSiteId}
                  onRefresh={handleRefreshSite}
                  onDiagnostic={setDiagnosticSiteId}
                />
              </>
            )}

            {/* ───────────────────────────────────────────────────── */}
            {/* MOBILE: Dashboard view  OR  Desktop/Tablet: always    */}
            {/* ───────────────────────────────────────────────────── */}
            {(!isMobile || mobileView === "dashboard") && (
              <>
                {/* Page header */}
                <div className="fade-in">
                  <h1
                    style={{
                      fontSize: isMobile ? "1.25rem" : "1.5rem",
                      fontWeight: 700,
                      letterSpacing: "-0.02em",
                      color: "var(--text-primary)",
                      marginBottom: "4px",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    Website Monitor
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        fontSize: "0.6875rem",
                        fontWeight: 500,
                        padding: "3px 10px",
                        borderRadius: "999px",
                        background: "rgba(99,102,241,0.12)",
                        color: "#a5b4fc",
                        border: "1px solid rgba(99,102,241,0.2)",
                      }}
                    >
                      Live
                      <span className="dot-online" style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", marginLeft: "6px" }} />
                    </span>
                  </h1>
                  <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
                    {sites.length} websites monitored • Auto-refresh every 15s
                    {lastUpdated && !isMobile && ` • Updated ${lastUpdated}`}
                  </p>
                </div>

                {/* Stat cards */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: isMobile ? "10px" : "16px",
                  }}
                >
                  <StatCard label="Total"       value={stats.total}                                                            icon={<Globe size={16} />}   accent="#6366f1" loading={loading} animDelay={0}   />
                  <StatCard label="Online"       value={<span style={{ color: "#22c55e" }}>{stats.online}</span>}               icon={<Wifi size={16} />}    accent="#22c55e" loading={loading} animDelay={80}  />
                  <StatCard label="Offline"      value={<span style={{ color: stats.offline > 0 ? "#ef4444" : "var(--text-primary)" }}>{stats.offline}</span>} icon={<WifiOff size={16} />} accent="#ef4444" loading={loading} animDelay={160} />
                  <StatCard
                    label="Avg Response"
                    value={
                      stats.avgResponseMs !== null ? (
                        <span style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
                          {stats.avgResponseMs}
                          <span style={{ fontSize: "1rem", fontWeight: 400, color: "var(--text-muted)" }}>ms</span>
                        </span>
                      ) : "—"
                    }
                    icon={<Zap size={16} />}
                    accent="#f59e0b"
                    loading={loading}
                    animDelay={240}
                  />
                </div>

                {/* Active site chart */}
                {activeSite && !loading && (
                  <div className="glass-card fade-in-delay-3" style={{ padding: isMobile ? "16px" : "20px 24px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px", gap: "12px" }}>
                      <div>
                        <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {activeSite.name} — Response Time
                        </div>
                        <div style={{ fontSize: "0.725rem", color: "var(--text-muted)" }}>Last 24 hours</div>
                      </div>
                      <button
                        id={`view-diagnostic-${activeSite.id}`}
                        onClick={() => setDiagnosticSiteId(activeSite.id)}
                        style={{
                          background: `${SITE_COLORS[activeSite.id] ?? "#6366f1"}14`,
                          border: `1px solid ${SITE_COLORS[activeSite.id] ?? "#6366f1"}28`,
                          borderRadius: "10px",
                          color: SITE_COLORS[activeSite.id] ?? "#6366f1",
                          cursor: "pointer",
                          fontSize: "0.8rem",
                          padding: "6px 12px",
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        Diagnostic →
                      </button>
                    </div>
                    <ResponseChart
                      history={activeSite.history}
                      siteColor={SITE_COLORS[activeSite.id]}
                      height={isMobile ? 130 : 160}
                    />
                  </div>
                )}

                {/* Sites list */}
                <div className="fade-in-delay-4">
                  <div style={{ marginBottom: "12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--text-primary)" }}>All Websites</div>
                      {searchQuery && (
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "2px" }}>
                          {filteredSites.length} of {sites.length} results
                        </div>
                      )}
                    </div>
                  </div>

                  {isMobile ? (
                    /* Mobile card grid */
                    loading ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {Array.from({ length: 4 }).map((_, i) => (
                          <div key={i} className="glass-card" style={{ padding: "16px", height: 180 }}>
                            <div className="skeleton" style={{ width: "60%", height: 16, marginBottom: 8 }} />
                            <div className="skeleton" style={{ width: "40%", height: 12, marginBottom: 16 }} />
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                              {[1,2,3].map(j => <div key={j} className="skeleton" style={{ height: 50, borderRadius: 10 }} />)}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {filteredSites.map((site) => (
                          <SiteCard
                            key={site.id}
                            site={site}
                            isChecking={checkingSiteId === site.id}
                            onRefresh={() => handleRefreshSite(site.id)}
                            onDiagnostic={() => setDiagnosticSiteId(site.id)}
                            color={SITE_COLORS[site.id] ?? "#6366f1"}
                          />
                        ))}
                      </div>
                    )
                  ) : (
                    /* Desktop/tablet table */
                    <SiteTable
                      sites={filteredSites}
                      loading={loading}
                      checkingSiteId={checkingSiteId}
                      onRefreshSite={handleRefreshSite}
                      onOpenDiagnostic={setDiagnosticSiteId}
                    />
                  )}
                </div>

                {/* Empty search state */}
                {!loading && filteredSites.length === 0 && searchQuery && (
                  <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
                    <Globe size={40} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
                    <div style={{ fontSize: "1rem", fontWeight: 600 }}>No websites found</div>
                    <div style={{ fontSize: "0.875rem", marginTop: "4px" }}>
                      No results for &quot;{searchQuery}&quot;
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile bottom nav */}
      {isMobile && (
        <BottomNav
          sites={sites}
          activeSiteId={activeSiteId}
          onSelectSite={(id) => { setActiveSiteId(id); setMobileView("dashboard"); }}
          activeView={mobileView}
          onViewChange={setMobileView}
        />
      )}

      {/* Diagnostic Modal */}
      {diagnosticSite && (
        <DiagnosticModal
          site={diagnosticSite}
          onClose={() => setDiagnosticSiteId(null)}
          onRefresh={handleRefreshSite}
        />
      )}
    </>
  );
}
