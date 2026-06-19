"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  MousePointer,
  Hand,
  Square,
  Circle,
  Diamond,
  ArrowRight,
  Pencil,
  Type,
  Undo2,
  Redo2,
  Trash2,
  Moon,
  Sun,
  Sparkles,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize,
  StickyNote,
  Triangle,
  Minus,
  Star,
  ChevronUp,
  ChevronDown,
  Frame,
  Eraser,
  Highlighter,
  Scan,
  Image,
  Link,
  Copy,
  Clipboard,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalJustifyCenter,
  FlipHorizontal,
  FlipVertical,
  GripVertical,
  Group,
  Ungroup,
  BringToFront,
  SendToBack,
  Type as FontIcon,
} from "lucide-react";
import {
  GeoShapeGeoStyle,
  DefaultColorStyle,
  DefaultSizeStyle,
  DefaultFillStyle,
  DefaultDashStyle,
} from "@tldraw/tldraw";

interface FloatingToolbarProps {
  editor: any;
  currentTool: string;
  isDark: boolean;
  onToolClick: (toolId: string) => void;
  onToggleDark: () => void;
  onToggleAI: () => void;
  onToggleExport: () => void;
  onToggleFonts: () => void;
  showFonts: boolean;
}

const DRAW_TOOLS = [
  { id: "select", icon: MousePointer, label: "Select", shortcut: "V" },
  { id: "hand", icon: Hand, label: "Hand / Pan", shortcut: "H" },
  { id: "eraser", icon: Eraser, label: "Eraser", shortcut: "" },
  { id: "draw", icon: Pencil, label: "Freehand", shortcut: "D" },
  { id: "highlight", icon: Highlighter, label: "Highlighter", shortcut: "" },
  { id: "text", icon: Type, label: "Text", shortcut: "T" },
  { id: "arrow", icon: ArrowRight, label: "Arrow", shortcut: "A" },
  { id: "laser", icon: Scan, label: "Laser Pointer", shortcut: "" },
  { id: "frame", icon: Frame, label: "Frame", shortcut: "F" },
  { id: "note", icon: StickyNote, label: "Sticky Note", shortcut: "" },
];

const SHAPE_TOOLS = [
  {
    id: "rectangle",
    icon: Square,
    label: "Rectangle",
    shortcut: "R",
    geo: "rectangle",
  },
  {
    id: "ellipse",
    icon: Circle,
    label: "Ellipse",
    shortcut: "",
    geo: "ellipse",
  },
  {
    id: "diamond",
    icon: Diamond,
    label: "Diamond",
    shortcut: "",
    geo: "diamond",
  },
  {
    id: "triangle",
    icon: Triangle,
    label: "Triangle",
    shortcut: "",
    geo: "triangle",
  },
  { id: "star", icon: Star, label: "Star", shortcut: "", geo: "star" },
  { id: "line", icon: Minus, label: "Line", shortcut: "L", geo: null },
];

const COLORS = [
  { id: "black", hex: "#1d1d1d" },
  { id: "grey", hex: "#adb5bd" },
  { id: "red", hex: "#e03131" },
  { id: "orange", hex: "#f76707" },
  { id: "yellow", hex: "#f59f00" },
  { id: "green", hex: "#2f9e44" },
  { id: "blue", hex: "#1971c2" },
  { id: "violet", hex: "#7048e8" },
  { id: "light-red", hex: "#ffc9c9" },
  { id: "light-green", hex: "#b2f2bb" },
  { id: "light-blue", hex: "#a5d8ff" },
  { id: "light-violet", hex: "#d0bfff" },
];

const SIZES = [
  { id: "s", label: "S" },
  { id: "m", label: "M" },
  { id: "l", label: "L" },
  { id: "xl", label: "XL" },
];
const FILLS = [
  { id: "none", label: "None" },
  { id: "solid", label: "Solid" },
  { id: "semi", label: "Semi" },
  { id: "pattern", label: "Pattern" },
];
const DASHES = [
  { id: "draw", label: "Draw" },
  { id: "solid", label: "Solid" },
  { id: "dashed", label: "Dashed" },
  { id: "dotted", label: "Dotted" },
];

// ─── Draggable Hook ───────────────────────────────────────────────────────────
function useDraggable(initialPos: { x: number; y: number }) {
  const [pos, setPos] = useState(initialPos);
  const [dragging, setDrag] = useState(false);
  const offset = useRef({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-drag-handle]")) return;
      e.preventDefault();
      setDrag(true);
      offset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    },
    [pos],
  );

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      setPos({
        x: Math.max(
          0,
          Math.min(
            e.clientX - offset.current.x,
            window.innerWidth - el.offsetWidth,
          ),
        ),
        y: Math.max(
          0,
          Math.min(
            e.clientY - offset.current.y,
            window.innerHeight - el.offsetHeight,
          ),
        ),
      });
    };
    const onUp = () => setDrag(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging]);

  return { pos, ref, onMouseDown, dragging };
}

// ─── Tooltip ──────────────────────────────────────────────────────────────────
function Tip({ label, shortcut, isDark, children }: any) {
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  return (
    <div
      style={{ position: "relative" }}
      onMouseEnter={() => {
        timer.current = setTimeout(() => setShow(true), 500);
      }}
      onMouseLeave={() => {
        setShow(false);
        if (timer.current) clearTimeout(timer.current);
      }}
    >
      {children}
      {show && (
        <div
          style={{
            position: "absolute",
            bottom: "calc(100% + 8px)",
            left: "50%",
            transform: "translateX(-50%)",
            background: isDark ? "#0f172a" : "#1e293b",
            color: "#f8fafc",
            fontSize: "11px",
            padding: "4px 8px",
            borderRadius: "6px",
            whiteSpace: "nowrap",
            pointerEvents: "none",
            zIndex: 9999,
            display: "flex",
            gap: "6px",
            alignItems: "center",
            boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
          }}
        >
          {label}
          {shortcut && (
            <span
              style={{
                background: "rgba(255,255,255,0.2)",
                padding: "1px 5px",
                borderRadius: "4px",
                fontSize: "10px",
                fontFamily: "monospace",
              }}
            >
              {shortcut}
            </span>
          )}
          <span
            style={{
              position: "absolute",
              bottom: "-5px",
              left: "50%",
              transform: "translateX(-50%)",
              borderLeft: "5px solid transparent",
              borderRight: "5px solid transparent",
              borderTop: `5px solid ${isDark ? "#0f172a" : "#1e293b"}`,
            }}
          />
        </div>
      )}
    </div>
  );
}

// ─── Icon Button ──────────────────────────────────────────────────────────────
function IconBtn({
  icon,
  label,
  shortcut = "",
  isActive,
  isDark,
  onClick,
  color,
  size = 32,
}: any) {
  const [hovered, setHovered] = useState(false);
  const hover = isDark ? "#2a2a4a" : "#f0f0f5";
  const active = isDark ? "#6366f1" : "#4f46e5";
  return (
    <Tip label={label} shortcut={shortcut} isDark={isDark}>
      <button
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width: size,
          height: size,
          borderRadius: "8px",
          border: "none",
          cursor: "pointer",
          background: isActive ? active : hovered ? hover : "transparent",
          color: color || (isActive ? "#fff" : isDark ? "#e2e8f0" : "#374151"),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.12s",
          transform: hovered && !isActive ? "translateY(-1px)" : "none",
          flexShrink: 0,
        }}
      >
        {icon}
      </button>
    </Tip>
  );
}

function Divider({ isDark }: { isDark: boolean }) {
  return (
    <div
      style={{
        width: 1,
        height: 22,
        background: isDark ? "#2d2d4e" : "#e5e7eb",
        margin: "0 3px",
        flexShrink: 0,
      }}
    />
  );
}

function SectionLabel({ label, isDark }: any) {
  return (
    <span
      style={{
        fontSize: "9px",
        fontWeight: 700,
        letterSpacing: "0.08em",
        color: isDark ? "#475569" : "#94a3b8",
        textTransform: "uppercase",
        padding: "0 2px",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function FloatingToolbar({
  editor,
  currentTool,
  isDark,
  onToolClick,
  onToggleDark,
  onToggleAI,
  onToggleExport,
  onToggleFonts,
  showFonts,
}: FloatingToolbarProps) {
  const initX =
    typeof window !== "undefined" ? window.innerWidth / 2 - 420 : 200;
  const { pos, ref, onMouseDown, dragging } = useDraggable({
    x: initX,
    y: window.innerHeight - 130,
  });

  const [collapsed, setCollapsed] = useState(false);
  const [activeColor, setActiveColor] = useState("black");
  const [activeSize, setActiveSize] = useState("m");
  const [activeFill, setActiveFill] = useState("none");
  const [activeDash, setActiveDash] = useState("draw");
  const [zoom, setZoom] = useState(100);
  const [selCount, setSelCount] = useState(0);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editor) return;
    const unsub = editor.store.listen(() => {
      setZoom(Math.round(editor.getZoomLevel() * 100));
      setSelCount(editor.getSelectedShapeIds().length);
    });
    return () => unsub();
  }, [editor]);

  const applyStyle = (
    styleClass: any,
    value: string,
    setter: (v: string) => void,
  ) => {
    setter(value);
    editor.setStyleForNextShapes(styleClass, value);
    if (editor.getSelectedShapeIds().length > 0) {
      editor.setStyleForSelectedShapes(styleClass, value);
    }
  };

  // ── Image helpers ─────────────────────────────────────────────────────────
  const insertImage = (
    dataUrl: string,
    mimeType: string,
    cx: number,
    cy: number,
  ) => {
    const img = new window.Image();
    img.onload = () => {
      const maxW = 600;
      const scale = img.width > maxW ? maxW / img.width : 1;
      const w = img.width * scale;
      const h = img.height * scale;
      const assetId = `asset:${Date.now()}` as any;
      editor.createAssets([
        {
          id: assetId,
          type: "image",
          typeName: "asset",
          props: {
            name: "image",
            src: dataUrl,
            w: img.width,
            h: img.height,
            mimeType,
            isAnimated: false,
          },
          meta: {},
        },
      ]);
      editor.createShape({
        type: "image",
        x: cx - w / 2,
        y: cy - h / 2,
        props: { w, h, assetId },
      });
    };
    img.src = dataUrl;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        if (!dataUrl) return;
        const vp = editor.getViewportPageBounds();
        insertImage(dataUrl, file.type, vp.x + vp.w / 2, vp.y + vp.h / 2);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const handleImageUrl = () => {
    const url = window.prompt("Enter image URL:");
    if (!url) return;
    fetch(url)
      .then((r) => r.blob())
      .then((blob) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const dataUrl = ev.target?.result as string;
          if (!dataUrl) return;
          const vp = editor.getViewportPageBounds();
          insertImage(
            dataUrl,
            blob.type || "image/png",
            vp.x + vp.w / 2,
            vp.y + vp.h / 2,
          );
        };
        reader.readAsDataURL(blob);
      })
      .catch(() => {
        const assetId = `asset:${Date.now()}` as any;
        editor.createAssets([
          {
            id: assetId,
            type: "image",
            typeName: "asset",
            props: {
              name: "image",
              src: url,
              w: 400,
              h: 300,
              mimeType: "image/png",
              isAnimated: false,
            },
            meta: {},
          },
        ]);
        const vp = editor.getViewportPageBounds();
        editor.createShape({
          type: "image",
          x: vp.x + vp.w / 2 - 200,
          y: vp.y + vp.h / 2 - 150,
          props: { w: 400, h: 300, assetId },
        });
      });
  };

  // ── Advanced actions ──────────────────────────────────────────────────────
  const getIds = () => editor.getSelectedShapeIds();
  const handleGroup = () => {
    const ids = getIds();
    if (ids.length > 1) editor.groupShapes(ids);
  };
  const handleUngroup = () => {
    const ids = getIds();
    if (ids.length) editor.ungroupShapes(ids);
  };
  const handleBringFront = () => {
    const ids = getIds();
    if (ids.length) editor.bringToFront(ids);
  };
  const handleSendBack = () => {
    const ids = getIds();
    if (ids.length) editor.sendToBack(ids);
  };
  const handleFlipH = () => {
    const ids = getIds();
    if (ids.length) editor.flipShapes(ids, "horizontal");
  };
  const handleFlipV = () => {
    const ids = getIds();
    if (ids.length) editor.flipShapes(ids, "vertical");
  };
  const handleAlignLeft = () => {
    const ids = getIds();
    if (ids.length > 1) editor.alignShapes(ids, "left");
  };
  const handleAlignCenter = () => {
    const ids = getIds();
    if (ids.length > 1) editor.alignShapes(ids, "center-horizontal");
  };
  const handleAlignRight = () => {
    const ids = getIds();
    if (ids.length > 1) editor.alignShapes(ids, "right");
  };
  const handleAlignMiddle = () => {
    const ids = getIds();
    if (ids.length > 1) editor.alignShapes(ids, "center-vertical");
  };

  const bg = isDark ? "rgba(13,13,26,0.97)" : "rgba(255,255,255,0.98)";
  const border = isDark ? "#252540" : "#e2e8f0";
  const text = isDark ? "#e2e8f0" : "#374151";
  const muted = isDark ? "#475569" : "#9ca3af";
  const selBg = isDark ? "#6366f1" : "#4f46e5";

  const panelStyle: React.CSSProperties = {
    background: bg,
    border: `1px solid ${border}`,
    borderRadius: "14px",
    boxShadow: dragging
      ? "0 20px 60px rgba(0,0,0,0.35)"
      : isDark
        ? "0 8px 32px rgba(0,0,0,0.5)"
        : "0 8px 32px rgba(0,0,0,0.12)",
    backdropFilter: "blur(16px)",
    userSelect: "none",
    transition: dragging ? "none" : "box-shadow 0.2s",
  };

  if (collapsed) {
    return (
      <div
        ref={ref}
        onMouseDown={onMouseDown}
        style={{ position: "fixed", left: pos.x, top: pos.y, zIndex: 1000 }}
      >
        <div
          style={{
            ...panelStyle,
            borderRadius: "50px",
            padding: "6px 14px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            cursor: "grab",
          }}
        >
          <span
            data-drag-handle
            style={{
              display: "flex",
              alignItems: "center",
              cursor: "grab",
              color: muted,
            }}
          >
            <GripVertical size={14} />
          </span>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 600,
              color: text,
              fontFamily: "system-ui",
            }}
          >
            Toolbar
          </span>
          <button
            onClick={() => setCollapsed(false)}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: muted,
              display: "flex",
            }}
          >
            <ChevronUp size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      onMouseDown={onMouseDown}
      style={{
        position: "fixed",
        left: pos.x,
        top: pos.y,
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        gap: "5px",
        cursor: dragging ? "grabbing" : "default",
      }}
    >
      {/* ── ROW 1: Style controls ── */}
      <div
        style={{
          ...panelStyle,
          padding: "5px 10px",
          display: "flex",
          alignItems: "center",
          gap: "5px",
          flexWrap: "wrap",
          maxWidth: "880px",
        }}
      >
        <span
          data-drag-handle
          style={{
            display: "flex",
            alignItems: "center",
            cursor: dragging ? "grabbing" : "grab",
            color: muted,
            padding: "0 4px",
            flexShrink: 0,
          }}
        >
          <GripVertical size={14} />
        </span>

        <SectionLabel label="Color" isDark={isDark} />
        {COLORS.map((c) => (
          <Tip key={c.id} label={c.id} isDark={isDark}>
            <button
              onClick={() =>
                applyStyle(DefaultColorStyle, c.id, setActiveColor)
              }
              style={{
                width: 19,
                height: 19,
                borderRadius: "50%",
                border:
                  activeColor === c.id
                    ? `3px solid ${isDark ? "#a5b4fc" : "#4f46e5"}`
                    : "2px solid transparent",
                background: c.hex,
                cursor: "pointer",
                flexShrink: 0,
                transition: "all 0.12s",
                outline: activeColor === c.id ? `2px solid ${bg}` : "none",
                outlineOffset: "-4px",
              }}
            />
          </Tip>
        ))}

        <Divider isDark={isDark} />
        <SectionLabel label="Size" isDark={isDark} />
        {SIZES.map((s) => (
          <button
            key={s.id}
            onClick={() => applyStyle(DefaultSizeStyle, s.id, setActiveSize)}
            style={{
              minWidth: 26,
              height: 26,
              padding: "0 5px",
              borderRadius: "7px",
              border: "none",
              background: activeSize === s.id ? selBg : "transparent",
              color: activeSize === s.id ? "#fff" : text,
              fontSize: "11px",
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "monospace",
              transition: "all 0.12s",
            }}
          >
            {s.label}
          </button>
        ))}

        <Divider isDark={isDark} />
        <SectionLabel label="Fill" isDark={isDark} />
        {FILLS.map((f) => (
          <button
            key={f.id}
            onClick={() => applyStyle(DefaultFillStyle, f.id, setActiveFill)}
            style={{
              height: 26,
              padding: "0 7px",
              borderRadius: "7px",
              border: "none",
              background: activeFill === f.id ? selBg : "transparent",
              color: activeFill === f.id ? "#fff" : text,
              fontSize: "10px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "system-ui",
              transition: "all 0.12s",
              whiteSpace: "nowrap",
            }}
          >
            {f.label}
          </button>
        ))}

        <Divider isDark={isDark} />
        <SectionLabel label="Dash" isDark={isDark} />
        {DASHES.map((d) => (
          <button
            key={d.id}
            onClick={() => applyStyle(DefaultDashStyle, d.id, setActiveDash)}
            style={{
              height: 26,
              padding: "0 7px",
              borderRadius: "7px",
              border: "none",
              background: activeDash === d.id ? selBg : "transparent",
              color: activeDash === d.id ? "#fff" : text,
              fontSize: "10px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "system-ui",
              transition: "all 0.12s",
              whiteSpace: "nowrap",
            }}
          >
            {d.label}
          </button>
        ))}

        <Divider isDark={isDark} />
        <IconBtn
          icon={<ZoomOut size={14} />}
          label="Zoom Out"
          isDark={isDark}
          isActive={false}
          onClick={() => editor.zoomOut()}
        />
        <Tip label={`${zoom}% — click to reset`} isDark={isDark}>
          <button
            onClick={() => editor.resetZoom()}
            style={{
              minWidth: 44,
              height: 28,
              padding: "0 5px",
              borderRadius: "7px",
              border: "none",
              background: "transparent",
              color: muted,
              fontSize: "11px",
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "monospace",
            }}
          >
            {zoom}%
          </button>
        </Tip>
        <IconBtn
          icon={<ZoomIn size={14} />}
          label="Zoom In"
          isDark={isDark}
          isActive={false}
          onClick={() => editor.zoomIn()}
        />
        <IconBtn
          icon={<Maximize size={14} />}
          label="Fit to Screen"
          isDark={isDark}
          isActive={false}
          onClick={() => editor.zoomToFit({ animation: { duration: 300 } })}
        />
      </div>

      {/* ── ROW 2: Tools + actions ── */}
      <div
        style={{
          ...panelStyle,
          padding: "5px 10px",
          display: "flex",
          alignItems: "center",
          gap: "2px",
        }}
      >
        <span
          data-drag-handle
          style={{
            display: "flex",
            alignItems: "center",
            cursor: dragging ? "grabbing" : "grab",
            color: muted,
            padding: "0 4px",
            marginRight: "2px",
            flexShrink: 0,
          }}
        >
          <GripVertical size={14} />
        </span>

        {DRAW_TOOLS.map((t) => (
          <IconBtn
            key={t.id}
            icon={<t.icon size={15} />}
            label={t.label}
            shortcut={t.shortcut}
            isActive={currentTool === t.id}
            isDark={isDark}
            onClick={() => onToolClick(t.id)}
          />
        ))}
        <Divider isDark={isDark} />
        {SHAPE_TOOLS.map((t) => (
          <IconBtn
            key={t.id}
            icon={<t.icon size={15} />}
            label={t.label}
            shortcut={t.shortcut}
            isActive={currentTool === t.id}
            isDark={isDark}
            onClick={() => onToolClick(t.id)}
          />
        ))}
        <Divider isDark={isDark} />

        {/* Image */}
        <IconBtn
          icon={<Image size={15} />}
          label="Upload Image"
          isDark={isDark}
          isActive={false}
          onClick={() => imageInputRef.current?.click()}
          color={isDark ? "#60a5fa" : "#2563eb"}
        />
        <IconBtn
          icon={<Link size={15} />}
          label="Image from URL"
          isDark={isDark}
          isActive={false}
          onClick={handleImageUrl}
          color={isDark ? "#60a5fa" : "#2563eb"}
        />
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: "none" }}
          onChange={handleImageUpload}
        />
        <Divider isDark={isDark} />

        {/* Edit */}
        <IconBtn
          icon={<Copy size={15} />}
          label="Copy"
          isDark={isDark}
          isActive={false}
          onClick={() => editor.copy()}
        />
        <IconBtn
          icon={<Clipboard size={15} />}
          label="Paste"
          isDark={isDark}
          isActive={false}
          onClick={() => editor.paste()}
        />
        <IconBtn
          icon={<Undo2 size={15} />}
          label="Undo"
          shortcut="⌘Z"
          isDark={isDark}
          isActive={false}
          onClick={() => onToolClick("undo")}
        />
        <IconBtn
          icon={<Redo2 size={15} />}
          label="Redo"
          shortcut="⌘⇧Z"
          isDark={isDark}
          isActive={false}
          onClick={() => onToolClick("redo")}
        />
        <IconBtn
          icon={<Trash2 size={15} />}
          label="Delete"
          shortcut="Del"
          isDark={isDark}
          isActive={false}
          onClick={() => onToolClick("delete")}
          color={isDark ? "#f87171" : "#ef4444"}
        />
        <Divider isDark={isDark} />

        {/* Arrange */}
        <IconBtn
          icon={<Group size={15} />}
          label="Group"
          isDark={isDark}
          isActive={false}
          onClick={handleGroup}
        />
        <IconBtn
          icon={<Ungroup size={15} />}
          label="Ungroup"
          isDark={isDark}
          isActive={false}
          onClick={handleUngroup}
        />
        <IconBtn
          icon={<BringToFront size={15} />}
          label="Bring to Front"
          isDark={isDark}
          isActive={false}
          onClick={handleBringFront}
        />
        <IconBtn
          icon={<SendToBack size={15} />}
          label="Send to Back"
          isDark={isDark}
          isActive={false}
          onClick={handleSendBack}
        />
        <IconBtn
          icon={<FlipHorizontal size={15} />}
          label="Flip Horizontal"
          isDark={isDark}
          isActive={false}
          onClick={handleFlipH}
        />
        <IconBtn
          icon={<FlipVertical size={15} />}
          label="Flip Vertical"
          isDark={isDark}
          isActive={false}
          onClick={handleFlipV}
        />
        <Divider isDark={isDark} />

        {/* Align */}
        <IconBtn
          icon={<AlignLeft size={15} />}
          label="Align Left"
          isDark={isDark}
          isActive={false}
          onClick={handleAlignLeft}
          color={selCount < 2 ? muted : undefined}
        />
        <IconBtn
          icon={<AlignCenter size={15} />}
          label="Align Center"
          isDark={isDark}
          isActive={false}
          onClick={handleAlignCenter}
          color={selCount < 2 ? muted : undefined}
        />
        <IconBtn
          icon={<AlignRight size={15} />}
          label="Align Right"
          isDark={isDark}
          isActive={false}
          onClick={handleAlignRight}
          color={selCount < 2 ? muted : undefined}
        />
        <IconBtn
          icon={<AlignVerticalJustifyCenter size={15} />}
          label="Align Middle"
          isDark={isDark}
          isActive={false}
          onClick={handleAlignMiddle}
          color={selCount < 2 ? muted : undefined}
        />
        <Divider isDark={isDark} />

        {/* Fonts button — highlighted when panel open */}
        <IconBtn
          icon={<FontIcon size={15} />}
          label="Font Picker"
          isDark={isDark}
          isActive={showFonts}
          onClick={onToggleFonts}
          color={showFonts ? undefined : isDark ? "#f59e0b" : "#d97706"}
        />
        <Divider isDark={isDark} />

        {/* Extras */}
        <IconBtn
          icon={<Sparkles size={15} />}
          label="AI Generate"
          isDark={isDark}
          isActive={false}
          onClick={onToggleAI}
          color={isDark ? "#a78bfa" : "#7c3aed"}
        />
        <IconBtn
          icon={<Download size={15} />}
          label="Export"
          isDark={isDark}
          isActive={false}
          onClick={onToggleExport}
          color={isDark ? "#34d399" : "#059669"}
        />
        <IconBtn
          icon={isDark ? <Sun size={15} /> : <Moon size={15} />}
          label={isDark ? "Light mode" : "Dark mode"}
          isDark={isDark}
          isActive={false}
          onClick={onToggleDark}
        />
        <Divider isDark={isDark} />
        <IconBtn
          icon={<ChevronDown size={14} />}
          label="Collapse"
          isDark={isDark}
          isActive={false}
          onClick={() => setCollapsed(true)}
        />
      </div>

      {/* Selection badge */}
      {selCount > 0 && (
        <div
          style={{
            alignSelf: "flex-start",
            padding: "3px 10px",
            background: isDark ? "#1e1b4b" : "#eff6ff",
            border: `1px solid ${isDark ? "#4338ca" : "#bfdbfe"}`,
            borderRadius: "8px",
            fontSize: "11px",
            fontWeight: 600,
            color: isDark ? "#a5b4fc" : "#1d4ed8",
            fontFamily: "system-ui",
          }}
        >
          {selCount} shape{selCount !== 1 ? "s" : ""} selected
        </div>
      )}
    </div>
  );
}
