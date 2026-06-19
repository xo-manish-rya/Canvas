"use client";
import { useEffect, useState } from "react";
import { DefaultFontStyle } from "@tldraw/tldraw";
import { FONT_REGISTRY, FontDef, FontSlot } from "@/helper/fonts";

// ─── CSS injection
// ────────────────────────────────────────────────────────────

function applyFontToCanvas(family: string, slot: FontSlot) {
  const id = `tl-font-slot-${slot}`;
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("style");
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = `:root { --tl-font-${slot}: "${family}", sans-serif !important; }
    [data-font="${slot}"] * { font-family: "${family}", sans-serif !important; }
    .tl-text { font-family: "${family}", sans-serif !important; }`;
}

interface FontPickerProps {
  editor: any;
  isDark: boolean;
  onClose: () => void;
}
type TabFilter = "all" | FontSlot;

const TABS: { id: TabFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "sans", label: "Sans" },
  { id: "serif", label: "Serif" },
  { id: "draw", label: "Display" },
  { id: "mono", label: "Mono" },
];

export default function FontPicker({
  editor,
  isDark,
  onClose,
}: FontPickerProps) {
  const [activeFont, setActiveFont] = useState("");
  const [search, setSearch] = useState("");
  const [openGroup, setOpenGroup] = useState<string | null>(
    FONT_REGISTRY[0]?.group ?? null,
  );
  const [tab, setTab] = useState<TabFilter>("all");

  const handleApply = (font: FontDef) => {
    setActiveFont(font.name);
    applyFontToCanvas(font.family, font.slot);
    editor.setStyleForNextShapes(DefaultFontStyle, font.slot);
    const ids = editor.getSelectedShapeIds();
    if (ids.length > 0)
      editor.setStyleForSelectedShapes(DefaultFontStyle, font.slot);

    onClose()

  };

  //* Flatten all fonts
  const allFonts = FONT_REGISTRY.flatMap((g) => g.fonts);
  const totalCount = allFonts.length;

  //* Filter by tab
  const tabFiltered = FONT_REGISTRY.map((g) => ({
    ...g,
    fonts: tab === "all" ? g.fonts : g.fonts.filter((f) => f.slot === tab),
  })).filter((g) => g.fonts.length > 0);

  //* Filter by search (across tab-filtered)
  const searchResults = search
    ? tabFiltered
        .flatMap((g) => g.fonts)
        .filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
    : null;

  //* ── Colors ───────────────────────────────────────────────────────────────
  const bg = isDark ? "#111122" : "#ffffff";
  const border = isDark ? "#2a2a45" : "#e5e7eb";
  const text = isDark ? "#e2e8f0" : "#1e293b";
  const muted = isDark ? "#64748b" : "#94a3b8";
  const inputBg = isDark ? "#0f0f1e" : "#f8fafc";
  const hoverBg = isDark ? "#1e1b4b" : "#f0f4ff";
  const actBg = isDark ? "#312e81" : "#e0e7ff";
  const accent = isDark ? "#818cf8" : "#4f46e5";
  const subBg = isDark ? "#0a0a18" : "#fafafa";
  const tabActBg = isDark ? "#4f46e5" : "#4f46e5";

  return (
    <div
      style={{
        position: "fixed",
        bottom: 150,
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(320px, 92vw)",
        maxHeight: "65vh",
        zIndex: 1000,
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: 16,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: isDark
          ? "0 20px 60px rgba(0,0,0,0.7)"
          : "0 20px 60px rgba(0,0,0,0.15)",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          padding: "12px 16px",

          borderBottom: `1px solid ${border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: isDark
            ? "linear-gradient(135deg,#1e1b4b,#111122)"
            : "linear-gradient(135deg,#e0e7ff,#f8fafc)",
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: text }}>
            🔤 Font Picker
          </div>
          <div style={{ fontSize: 10, color: muted, marginTop: 1 }}>
            {activeFont ? (
              <span>
                Active: <strong style={{ color: accent }}>{activeFont}</strong>
              </span>
            ) : (
              "Select shapes → pick font to apply"
            )}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              fontSize: 10,
              padding: "2px 7px",
              borderRadius: 20,
              background: isDark ? "#1e1b4b" : "#e0e7ff",
              color: accent,
              fontWeight: 600,
            }}
          >
            {totalCount} fonts
          </span>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: muted,
              fontSize: 20,
              lineHeight: 1,
              padding: "0 2px",
            }}
          >
            ×
          </button>
        </div>
      </div>

      {/* ── Search ── */}
      <div
        style={{
          padding: "8px 12px",
          borderBottom: `1px solid ${border}`,
          flexShrink: 0,
        }}
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search fonts..."
          style={{
            width: "100%",
            padding: "7px 10px",
            background: inputBg,
            border: `1px solid ${border}`,
            borderRadius: 8,
            color: text,
            fontSize: 12,
            outline: "none",
            boxSizing: "border-box",
            fontFamily: "system-ui",
          }}
        />
      </div>

      {/* ── Tabs ── */}
      <div
        style={{
          display: "flex",
          gap: 4,
          padding: "6px 10px",
          borderBottom: `1px solid ${border}`,
          flexShrink: 0,
          overflowX: "auto",
        }}
      >
        {TABS.map((t) => {
          const count =
            t.id === "all"
              ? totalCount
              : allFonts.filter((f) => f.slot === t.id).length;
          const isActive = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setTab(t.id);
                setOpenGroup(null);
              }}
              style={{
                padding: "3px 10px",
                borderRadius: 20,
                border: "none",
                background: isActive
                  ? tabActBg
                  : isDark
                    ? "#1e1b4b"
                    : "#f1f5f9",
                color: isActive ? "#fff" : muted,
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.12s",
                flexShrink: 0,
              }}
            >
              {t.label}
              <span
                style={{
                  marginLeft: 4,
                  fontSize: 9,
                  opacity: isActive ? 0.8 : 0.6,
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Tip ── */}
      <div
        style={{
          padding: "4px 14px",
          background: subBg,
          borderBottom: `1px solid ${border}`,
          fontSize: 10,
          color: muted,
          flexShrink: 0,
        }}
      >
        💡 Select shapes first → pick font. Or pick to set default for next
        shapes.
      </div>

      {/* ── Font list ── */}
      <div style={{ overflowY: "auto", flex: 1 }}>
        {/* Search results */}
        {searchResults ? (
          <div style={{ padding: "6px 8px" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.07em",
                color: muted,
                padding: "6px 6px 4px",
              }}
            >
              {searchResults.length} result
              {searchResults.length !== 1 ? "s" : ""}
            </div>
            {searchResults.length === 0 && (
              <div style={{ padding: "12px 6px", fontSize: 12, color: muted }}>
                No fonts found for "{search}"
              </div>
            )}
            {searchResults.map((font) => (
              <FontRow
                key={font.name}
                font={font}
                isActive={activeFont === font.name}
                isDark={isDark}
                text={text}
                muted={muted}
                hoverBg={hoverBg}
                actBg={actBg}
                accent={accent}
                onApply={handleApply}
              />
            ))}
          </div>
        ) : /* Grouped list */
        tabFiltered.length === 0 ? (
          <div
            style={{
              padding: "20px",
              textAlign: "center",
              fontSize: 12,
              color: muted,
            }}
          >
            No fonts in this category.
          </div>
        ) : (
          tabFiltered.map(({ group, fonts }) => (
            <div key={group}>
              {/* Group header */}
              <button
                onClick={() =>
                  setOpenGroup((g) => (g === group ? null : group))
                }
                style={{
                  width: "100%",
                  padding: "8px 14px",
                  background: isDark ? "#0d0d20" : "#f8fafc",
                  border: "none",
                  borderBottom: `1px solid ${border}`,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: text,
                    textAlign: "left",
                  }}
                >
                  {group}
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 400,
                      color: muted,
                      marginLeft: 6,
                    }}
                  >
                    {fonts.length} {fonts.length === 1 ? "weight" : "weights"}
                  </span>
                </span>
                <span style={{ fontSize: 10, color: muted }}>
                  {openGroup === group ? "▲" : "▼"}
                </span>
              </button>

              {/* Fonts */}
              {openGroup === group && (
                <div style={{ padding: "4px 8px" }}>
                  {fonts.map((font) => (
                    <FontRow
                      key={font.name}
                      font={font}
                      isActive={activeFont === font.name}
                      isDark={isDark}
                      text={text}
                      muted={muted}
                      hoverBg={hoverBg}
                      actBg={actBg}
                      accent={accent}
                      onApply={handleApply}
                    />
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* ── Footer ── */}
      <div
        style={{
          padding: "6px 14px",
          borderTop: `1px solid ${border}`,
          fontSize: 10,
          color: muted,
          background: subBg,
          flexShrink: 0,
        }}
      >
        Add new fonts in <code style={{ fontSize: 9 }}>fonts.ts</code> →
        auto-appears here.
      </div>
    </div>
  );
}

// ─── Font row ─────────────────────────────────────────────────────────────────
function FontRow({
  font,
  isActive,
  isDark,
  text,
  muted,
  hoverBg,
  actBg,
  accent,
  onApply,
}: {
  font: FontDef;
  isActive: boolean;
  isDark: boolean;
  text: string;
  muted: string;
  hoverBg: string;
  actBg: string;
  accent: string;
  onApply: (f: FontDef) => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={() => onApply(font)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: "100%",
        padding: "8px 8px",
        marginBottom: 2,
        background: isActive ? actBg : hovered ? hoverBg : "transparent",
        border: `1px solid ${isActive ? accent : "transparent"}`,
        borderRadius: 8,
        cursor: "pointer",
        textAlign: "left",
        transition: "all 0.1s",
      }}
    >
      {/* Name rendered in its own font */}
      <div
        style={{
          fontFamily: `${font.family}, sans-serif`,
          fontSize: 17,
          color: text,
          lineHeight: 1.2,
        }}
      >
        {font.name}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 2,
        }}
      >
        <span
          style={{
            fontFamily: `${font.family}, sans-serif`,
            fontSize: 10,
            color: muted,
          }}
        >
          The quick brown fox jumps
        </span>
        <span
          style={{
            fontSize: 9,
            padding: "1px 5px",
            borderRadius: 4,
            background: isDark ? "#1e1b4b" : "#f1f5f9",
            color: muted,
          }}
        >
          {font.slot}
        </span>
      </div>
    </button>
  );
}
