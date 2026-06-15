"use client";

import { RefreshCw, Activity, Wifi, Search, X } from "lucide-react";
import { useState } from "react";

interface NavbarProps {
  onSearch: (q: string) => void;
  onRefreshAll: () => void;
  refreshing: boolean;
  lastUpdated: string | null;
  breakpoint?: "mobile" | "tablet" | "desktop";
}

export function Navbar({
  onSearch,
  onRefreshAll,
  refreshing,
  lastUpdated,
  breakpoint = "desktop",
}: NavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const isMobile = breakpoint === "mobile";
  const isTablet = breakpoint === "tablet";

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "rgba(7, 7, 15, 0.88)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderBottom: "1px solid var(--border-subtle)",
        padding: isMobile ? "0 16px" : "0 24px",
        height: isMobile ? "56px" : "60px",
        display: "flex",
        alignItems: "center",
        gap: isMobile ? "12px" : "16px",
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
        <div
          style={{
            width: isMobile ? 28 : 32,
            height: isMobile ? 28 : 32,
            borderRadius: "10px",
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 16px rgba(99,102,241,0.4)",
          }}
        >
          <Activity size={isMobile ? 14 : 16} color="white" />
        </div>
        {!isMobile && (
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9375rem", letterSpacing: "-0.01em", color: "var(--text-primary)" }}>
              WebMonitor
            </div>
            <div style={{ fontSize: "0.625rem", color: "var(--text-muted)", lineHeight: 1 }}>
              Real-time status
            </div>
          </div>
        )}
        {isMobile && (
          <div style={{ fontWeight: 700, fontSize: "0.9375rem", letterSpacing: "-0.01em", color: "var(--text-primary)" }}>
            WebMonitor
          </div>
        )}
      </div>

      {/* Desktop/Tablet: Search bar */}
      {!isMobile && (
        <>
          <div style={{ width: 1, height: 24, background: "var(--border-subtle)", flexShrink: 0 }} />
          <div style={{ flex: 1, maxWidth: isTablet ? 280 : 400, position: "relative" }}>
            <Search
              size={14}
              style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}
            />
            <input
              id="search-websites"
              type="text"
              placeholder="Search websites..."
              className="monitor-input"
              onChange={(e) => onSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 34px", fontSize: "0.875rem" }}
            />
          </div>
        </>
      )}

      <div style={{ flex: 1 }} />

      {/* Mobile: search icon toggle */}
      {isMobile && searchOpen && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "56px", background: "rgba(7,7,15,0.98)", display: "flex", alignItems: "center", padding: "0 12px", gap: "10px", zIndex: 10 }}>
          <Search size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
          <input
            autoFocus
            id="search-websites-mobile"
            type="text"
            placeholder="Search websites..."
            className="monitor-input"
            onChange={(e) => onSearch(e.target.value)}
            style={{ flex: 1, padding: "8px 12px", fontSize: "0.875rem" }}
          />
          <button
            onClick={() => { setSearchOpen(false); onSearch(""); }}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex" }}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Mobile: search button */}
      {isMobile && !searchOpen && (
        <button
          onClick={() => setSearchOpen(true)}
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-default)", borderRadius: "8px", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36 }}
        >
          <Search size={15} />
        </button>
      )}

      {/* Last updated — desktop only */}
      {!isMobile && lastUpdated && (
        <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.75rem", color: "var(--text-muted)", flexShrink: 0 }}>
          <Wifi size={12} />
          <span>{lastUpdated}</span>
        </div>
      )}

      {/* Refresh button */}
      <button
        id="refresh-all-btn"
        onClick={onRefreshAll}
        disabled={refreshing}
        style={{
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          color: "white",
          border: "none",
          borderRadius: "10px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: isMobile ? "8px 12px" : "8px 16px",
          fontSize: isMobile ? "0.75rem" : "0.8125rem",
          fontWeight: 600,
          flexShrink: 0,
          opacity: refreshing ? 0.7 : 1,
          boxShadow: "0 0 16px rgba(99,102,241,0.35)",
          transition: "all 0.15s ease",
        }}
      >
        <RefreshCw size={isMobile ? 13 : 14} className={refreshing ? "spinner" : ""} />
        {isMobile ? "" : refreshing ? "Refreshing..." : "Refresh All"}
      </button>
    </header>
  );
}
