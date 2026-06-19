"use client";
import { useState } from "react";
import {
  X,
  Download,
  Image,
  FileCode,
  Loader2,
  CheckCircle,
} from "lucide-react";

interface ExportPanelProps {
  editor: any;
  isDark: boolean;
  onClose: () => void;
}

type Format = "png" | "svg";
type ExportScope = "all" | "selected";

const ExportPanel = ({ editor, isDark, onClose }: ExportPanelProps) => {
  const [format, setFormat] = useState<Format>("png");
  const [scope, setScope] = useState<ExportScope>("all");
  const [scale, setScale] = useState(2);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const bg = isDark ? "#1a1a2e" : "#ffffff";
  const border = isDark ? "#2d2d4e" : "#e5e7eb";
  const text = isDark ? "#e2e8f0" : "#1e293b";
  const muted = isDark ? "#64748b" : "#94a3b8";
  const optBg = isDark ? "#0f172a" : "#f8fafc";
  const selBg = isDark ? "#1e1b4b" : "#eff6ff";
  const selBord = isDark ? "#6366f1" : "#3b82f6";

  const handleExport = async () => {
    setLoading(true);
    setDone(false);

    try {
      // Get shape IDs based on scope
      const selectedIds = editor.getSelectedShapeIds();
      const allIds = [...editor.getCurrentPageShapeIds()];

      const idsArray =
        scope === "selected" && selectedIds.length > 0 ? selectedIds : allIds;

      if (!idsArray.length) {
        alert("Nothing to export! Draw something first.");
        return;
      }

      // ✅ New API: editor.toImage() replaces deprecated exportToBlob
      const result = await editor.toImage(idsArray, {
        format: format === "png" ? "png" : "svg",
        background: true,
        ...(format === "png" ? { scale } : {}),
      });
      const blob = result.blob;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `canvas-${Date.now()}.${format}`;
      a.click();
      URL.revokeObjectURL(url);

      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch (err) {
      console.error("Export failed:", err);
      alert("Export failed. Make sure there are shapes on the canvas.");
    } finally {
      setLoading(false);
    }
  };

  // ── Format card ───────────────────────────────────────────────────────────
  const FormatCard = ({
    id,
    label,
    icon: Icon,
    desc,
  }: {
    id: Format;
    label: string;
    icon: any;
    desc: string;
  }) => {
    const selected = format === id;
    return (
      <button
        onClick={() => setFormat(id)}
        style={{
          flex: 1,
          padding: "10px",
          background: selected ? selBg : optBg,
          border: `2px solid ${selected ? selBord : border}`,
          borderRadius: "10px",
          cursor: "pointer",
          textAlign: "left",
          transition: "all 0.15s",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <Icon size={14} color={selected ? selBord : muted} />
          <span
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: text,
              fontFamily: "system-ui",
            }}
          >
            {label}
          </span>
        </div>
        <span
          style={{ fontSize: "11px", color: muted, fontFamily: "system-ui" }}
        >
          {desc}
        </span>
      </button>
    );
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "90px",
        right: "24px",
        width: "300px",
        zIndex: 999,
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: isDark
          ? "0 20px 60px rgba(0,0,0,0.6)"
          : "0 20px 60px rgba(0,0,0,0.15)",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px 20px",
          borderBottom: `1px solid ${border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: isDark
            ? "linear-gradient(135deg, #064e3b 0%, #1a1a2e 100%)"
            : "linear-gradient(135deg, #d1fae5 0%, #f8fafc 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Download size={18} color={isDark ? "#34d399" : "#059669"} />
          <span
            style={{
              fontWeight: 600,
              fontSize: "14px",
              color: text,
              fontFamily: "system-ui",
            }}
          >
            Export Canvas
          </span>
        </div>
        <button
          onClick={onClose}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: muted,
            display: "flex",
          }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Body */}
      <div
        style={{
          padding: "16px 20px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        {/* Format */}
        <div>
          <p
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: muted,
              marginBottom: "8px",
              fontFamily: "system-ui",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Format
          </p>
          <div style={{ display: "flex", gap: "8px" }}>
            <FormatCard id="png" label="PNG" icon={Image} desc="Raster image" />
            <FormatCard
              id="svg"
              label="SVG"
              icon={FileCode}
              desc="Vector graphic"
            />
          </div>
        </div>

        {/* Scope */}
        <div>
          <p
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: muted,
              marginBottom: "8px",
              fontFamily: "system-ui",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            What to export
          </p>
          <div style={{ display: "flex", gap: "6px" }}>
            {(["all", "selected"] as ExportScope[]).map((s) => (
              <button
                key={s}
                onClick={() => setScope(s)}
                style={{
                  flex: 1,
                  padding: "7px",
                  background: scope === s ? selBg : optBg,
                  border: `2px solid ${scope === s ? selBord : border}`,
                  borderRadius: "8px",
                  fontSize: "12px",
                  fontWeight: scope === s ? 600 : 400,
                  color: scope === s ? (isDark ? "#93c5fd" : "#1d4ed8") : muted,
                  cursor: "pointer",
                  fontFamily: "system-ui",
                  textTransform: "capitalize",
                  transition: "all 0.15s",
                }}
              >
                {s === "all" ? "Entire canvas" : "Selection only"}
              </button>
            ))}
          </div>
        </div>

        {/* Scale — PNG only */}
        {format === "png" && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <p
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  color: muted,
                  fontFamily: "system-ui",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Scale
              </p>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: text,
                  fontFamily: "monospace",
                }}
              >
                {scale}×
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              style={{ width: "100%", accentColor: selBord, cursor: "pointer" }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "2px",
              }}
            >
              {[1, 2, 3, 4].map((v) => (
                <span
                  key={v}
                  style={{
                    fontSize: "10px",
                    color: muted,
                    fontFamily: "system-ui",
                  }}
                >
                  {v}×
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Export button */}
        <button
          onClick={handleExport}
          disabled={loading}
          style={{
            width: "100%",
            padding: "11px",
            background: done
              ? "linear-gradient(135deg, #059669 0%, #047857 100%)"
              : "linear-gradient(135deg, #059669 0%, #0d9488 100%)",
            color: "#ffffff",
            border: "none",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            transition: "all 0.2s",
            opacity: loading ? 0.7 : 1,
            fontFamily: "system-ui, sans-serif",
          }}
        >
          {loading ? (
            <>
              <Loader2
                size={14}
                style={{ animation: "spin 1s linear infinite" }}
              />{" "}
              Exporting...
            </>
          ) : done ? (
            <>
              <CheckCircle size={14} /> Downloaded!
            </>
          ) : (
            <>
              <Download size={14} /> Download {format.toUpperCase()}
            </>
          )}
        </button>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default ExportPanel;
