"use client";

import type { SiteStatus } from "@/lib/types";

interface StatusDotProps {
  status: SiteStatus;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: "8px",
  md: "10px",
  lg: "12px",
};

const dotClassMap: Record<SiteStatus, string> = {
  online: "dot-online",
  offline: "dot-offline",
  timeout: "dot-timeout",
  ssl_error: "dot-offline",
  redirect: "dot-redirect",
  checking: "dot-timeout",
  unknown: "dot-offline",
};

const labelMap: Record<SiteStatus, string> = {
  online: "Online",
  offline: "Offline",
  timeout: "Timeout",
  ssl_error: "SSL Error",
  redirect: "Redirect",
  checking: "Checking...",
  unknown: "Unknown",
};

const colorMap: Record<SiteStatus, string> = {
  online: "#22c55e",
  offline: "#ef4444",
  timeout: "#f59e0b",
  ssl_error: "#f97316",
  redirect: "#3b82f6",
  checking: "#f59e0b",
  unknown: "#6b7280",
};

export function StatusDot({ status, size = "md" }: StatusDotProps) {
  const dotSize = sizeMap[size];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <span
        className={dotClassMap[status]}
        style={{
          display: "inline-block",
          width: dotSize,
          height: dotSize,
          borderRadius: "50%",
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontSize: "0.8125rem",
          fontWeight: 500,
          color: colorMap[status],
        }}
      >
        {labelMap[status]}
      </span>
    </div>
  );
}
