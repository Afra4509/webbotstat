"use client";

import { useState } from "react";
import { ExternalLink, Globe } from "lucide-react";

interface PreviewCardProps {
  url: string;
  name: string;
  /** "thumbnail" = favicon badge in table, "full" = screenshot in modal */
  size?: "thumbnail" | "full";
}

function getFaviconUrl(pageUrl: string) {
  try {
    const hostname = new URL(pageUrl).hostname;
    return `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`;
  } catch {
    return null;
  }
}

function getScreenshotUrl(pageUrl: string) {
  // Routed through our server-side proxy to bypass CORS & ad-blockers
  return `/api/screenshot?url=${encodeURIComponent(pageUrl)}`;
}

// ── Thumbnail (table column) ─────────────────────────────────────────────────
// Simple favicon badge — always loads instantly, no external dependency.

function ThumbnailPreview({ url, name }: { url: string; name: string }) {
  const [faviconError, setFaviconError] = useState(false);
  const faviconSrc = getFaviconUrl(url);
  const hostname = (() => { try { return new URL(url).hostname; } catch { return url; } })();

  return (
    <div
      style={{
        width: 76,
        height: 48,
        borderRadius: "8px",
        overflow: "hidden",
        border: "1px solid var(--border-subtle)",
        background: "rgba(255,255,255,0.03)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "4px",
        flexShrink: 0,
      }}
    >
      {faviconSrc && !faviconError ? (
        <img
          src={faviconSrc}
          alt={name}
          width={22}
          height={22}
          style={{ borderRadius: "4px" }}
          onError={() => setFaviconError(true)}
          loading="lazy"
        />
      ) : (
        <Globe size={16} color="var(--text-muted)" />
      )}
      <span
        style={{
          fontSize: "8px",
          color: "var(--text-muted)",
          textAlign: "center",
          lineHeight: 1.2,
          padding: "0 4px",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          maxWidth: "100%",
        }}
      >
        {hostname.replace("www.", "")}
      </span>
    </div>
  );
}

// ── Full screenshot (diagnostic modal Preview tab) ────────────────────────────

function FullPreview({ url, name }: { url: string; name: string }) {
  const [imgState, setImgState] = useState<"loading" | "loaded" | "error">("loading");
  const screenshotSrc = getScreenshotUrl(url);
  const faviconSrc = getFaviconUrl(url);
  const hostname = (() => { try { return new URL(url).hostname; } catch { return url; } })();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
      {/* Screenshot container */}
      <div
        style={{
          width: "100%",
          aspectRatio: "16/9",
          borderRadius: "14px",
          overflow: "hidden",
          border: "1px solid var(--border-default)",
          background: "rgba(255,255,255,0.03)",
          position: "relative",
        }}
      >
        {/* Skeleton while loading */}
        {imgState === "loading" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
            }}
          >
            <div
              className="skeleton"
              style={{ position: "absolute", inset: 0, borderRadius: "14px" }}
            />
            <span style={{ position: "relative", fontSize: "0.8rem", color: "var(--text-muted)", zIndex: 1 }}>
              Capturing screenshot…
            </span>
          </div>
        )}

        {/* Error state */}
        {imgState === "error" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
            }}
          >
            {faviconSrc && (
              <img
                src={faviconSrc}
                alt={name}
                width={40}
                height={40}
                style={{ borderRadius: "10px", opacity: 0.5 }}
              />
            )}
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center" }}>
              Preview unavailable
              <br />
              <span style={{ fontSize: "0.7rem" }}>{hostname}</span>
            </div>
          </div>
        )}

        {/* The screenshot image */}
        <img
          src={screenshotSrc}
          alt={`Screenshot of ${name}`}
          onLoad={() => setImgState("loaded")}
          onError={() => setImgState("error")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            borderRadius: "14px",
            display: imgState === "loaded" ? "block" : "none",
          }}
        />
      </div>

      {/* Site info row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          padding: "10px 14px",
          background: "rgba(255,255,255,0.03)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "10px",
        }}
      >
        {faviconSrc && (
          <img
            src={faviconSrc}
            alt={name}
            width={20}
            height={20}
            style={{ borderRadius: "5px", flexShrink: 0 }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "var(--text-primary)" }}>{name}</div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{url}</div>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "7px 14px",
            background: "rgba(99,102,241,0.12)",
            border: "1px solid rgba(99,102,241,0.2)",
            borderRadius: "8px",
            color: "#a5b4fc",
            fontSize: "0.8rem",
            fontWeight: 600,
            textDecoration: "none",
            flexShrink: 0,
          }}
        >
          <ExternalLink size={13} />
          Open
        </a>
      </div>
    </div>
  );
}

// ── Public export ─────────────────────────────────────────────────────────────

export function PreviewCard({ url, name, size = "thumbnail" }: PreviewCardProps) {
  if (size === "full") return <FullPreview url={url} name={name} />;
  return <ThumbnailPreview url={url} name={name} />;
}
