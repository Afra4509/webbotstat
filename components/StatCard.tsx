"use client";

import { type ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  accent?: string;
  loading?: boolean;
  animDelay?: number;
}

export function StatCard({
  label,
  value,
  icon,
  accent = "#6366f1",
  loading = false,
  animDelay = 0,
}: StatCardProps) {
  return (
    <div
      className="glass-card fade-in"
      style={{
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        animationDelay: `${animDelay}ms`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Glow in corner */}
      <div
        style={{
          position: "absolute",
          top: -30,
          right: -30,
          width: 100,
          height: 100,
          borderRadius: "50%",
          background: accent,
          opacity: 0.06,
          filter: "blur(30px)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          className="section-label"
          style={{ color: "var(--text-muted)" }}
        >
          {label}
        </span>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 36,
            height: 36,
            borderRadius: 10,
            background: `${accent}18`,
            color: accent,
            border: `1px solid ${accent}28`,
          }}
        >
          {icon}
        </div>
      </div>

      {loading ? (
        <div
          className="skeleton"
          style={{ height: "40px", width: "60%", borderRadius: "8px" }}
        />
      ) : (
        <div
          style={{
            fontSize: "2.25rem",
            fontWeight: 700,
            color: "var(--text-primary)",
            lineHeight: 1,
            letterSpacing: "-0.02em",
          }}
        >
          {value}
        </div>
      )}
    </div>
  );
}
