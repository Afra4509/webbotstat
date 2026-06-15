"use client";

export function SkeletonRow() {
  return (
    <tr>
      {/* Site name */}
      <td style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            className="skeleton"
            style={{ width: 36, height: 36, borderRadius: "10px", flexShrink: 0 }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div className="skeleton" style={{ width: 120, height: 14 }} />
            <div className="skeleton" style={{ width: 160, height: 12 }} />
          </div>
        </div>
      </td>

      {/* Preview */}
      <td style={{ padding: "14px 16px" }}>
        <div
          className="skeleton"
          style={{ width: 80, height: 50, borderRadius: "8px" }}
        />
      </td>

      {/* Status */}
      <td style={{ padding: "14px 16px" }}>
        <div className="skeleton" style={{ width: 80, height: 20 }} />
      </td>

      {/* Ping */}
      <td style={{ padding: "14px 16px" }}>
        <div className="skeleton" style={{ width: 60, height: 20 }} />
      </td>

      {/* HTTP Code */}
      <td style={{ padding: "14px 16px" }}>
        <div className="skeleton" style={{ width: 50, height: 24, borderRadius: "6px" }} />
      </td>

      {/* SSL */}
      <td style={{ padding: "14px 16px" }}>
        <div className="skeleton" style={{ width: 90, height: 20 }} />
      </td>

      {/* Last Check */}
      <td style={{ padding: "14px 16px" }}>
        <div className="skeleton" style={{ width: 70, height: 14 }} />
      </td>

      {/* Actions */}
      <td style={{ padding: "14px 16px" }}>
        <div className="skeleton" style={{ width: 32, height: 32, borderRadius: "8px" }} />
      </td>
    </tr>
  );
}
