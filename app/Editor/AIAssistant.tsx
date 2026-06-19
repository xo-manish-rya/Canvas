"use client";
import React, { useState } from "react";
import { X, Sparkles, Loader2, Wand2 } from "lucide-react";
import { createShapeId } from "@tldraw/tldraw";

interface AIAssistantProps {
  editor: any;
  isDark: boolean;
  onClose: () => void;
}

async function generateFlowchart(prompt: string): Promise<any[]> {
  const systemPrompt = `You are a flowchart generator. The user will describe a process or diagram.
You must respond with ONLY a valid JSON array of shape objects. No explanation, no markdown, no backticks.

Each shape object has this structure:
{
  "type": "rectangle" | "ellipse" | "diamond" | "text" | "arrow",
  "label": "text to show inside shape",
  "x": number (pixel position),
  "y": number (pixel position),
  "w": number (width in pixels),
  "h": number (height in pixels),
  "from": "shapeLabel" (only for arrow type - source shape label),
  "to": "shapeLabel" (only for arrow type - target shape label)
}

Rules:
- Start shapes at x:100, y:100 and space them ~120px apart vertically
- Rectangles for processes (w:160, h:60)
- Ellipses for start/end (w:140, h:60)
- Diamonds for decisions (w:140, h:80)
- Arrows connect shapes using "from" and "to" labels
- Keep diagrams to 3-8 shapes maximum
- Always include at least one arrow

Example output for "login flow":
[
  {"type":"ellipse","label":"Start","x":200,"y":80,"w":140,"h":60},
  {"type":"rectangle","label":"Enter credentials","x":200,"y":200,"w":160,"h":60},
  {"type":"diamond","label":"Valid?","x":200,"y":320,"w":140,"h":80},
  {"type":"ellipse","label":"Access granted","x":80,"y":460,"w":160,"h":60},
  {"type":"ellipse","label":"Show error","x":320,"y":460,"w":160,"h":60},
  {"type":"arrow","label":"","from":"Start","to":"Enter credentials","x":0,"y":0,"w":0,"h":0},
  {"type":"arrow","label":"Yes","from":"Valid?","to":"Access granted","x":0,"y":0,"w":0,"h":0},
  {"type":"arrow","label":"No","from":"Valid?","to":"Show error","x":0,"y":0,"w":0,"h":0}
]`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  const raw = data.content?.[0]?.text ?? "[]";

  // Strip any accidental markdown fences
  const clean = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}
// Draw shapes onto the tlDraw canvas
function drawFlowchartOnCanvas(editor: any, shapes: any[]) {
  // Build a map: label → shapeId for arrows
  const labelToId: Record<string, string> = {};

  const nonArrowShapes = shapes.filter((s) => s.type !== "arrow");
  const arrowShapes = shapes.filter((s) => s.type === "arrow");

  for (const s of nonArrowShapes) {
    const id = createShapeId();
    labelToId[s.label] = id;

    if (s.type === "text") {
      editor.createShape({
        id,
        type: "text",
        x: s.x,
        y: s.y,
        props: { text: s.label, size: "m", font: "sans" },
      });
    } else {
      const geoMap: Record<string, string> = {
        rectangle: "rectangle",
        ellipse: "ellipse",
        diamond: "diamond",
      };
      editor.createShape({
        id,
        type: "geo",
        x: s.x,
        y: s.y,
        props: {
          geo: geoMap[s.type] ?? "rectangle",
          text: s.label,
          w: s.w,
          h: s.h,
          size: "m",
          font: "sans",
          align: "middle",
          verticalAlign: "middle",
          fill: "solid",
          color: "blue",
        },
      });
    }
  }
  for (const a of arrowShapes) {
    const fromId = labelToId[a.from];
    const toId = labelToId[a.to];
    if (!fromId || !toId) continue;

    const id = createShapeId();
    editor.createShape({
      id,
      type: "arrow",
      x: 0,
      y: 0,
      props: {
        text: a.label ?? "",
        start: {
          type: "binding",
          boundShapeId: fromId,
          normalizedAnchor: { x: 0.5, y: 1 },
          isPrecise: false,
          isExact: false,
        },
        end: {
          type: "binding",
          boundShapeId: toId,
          normalizedAnchor: { x: 0.5, y: 0 },
          isPrecise: false,
          isExact: false,
        },
        color: "blue",
        size: "m",
        font: "sans",
        arrowheadEnd: "arrow",
        arrowheadStart: "none",
      },
    });
  }

  // 3. Zoom to fit all new shapes
  editor.zoomToFit({ animation: { duration: 400 } });
}

// ── Quick prompt suggestions ────────>
const SUGGESTIONS = [
  "User login flow",
  "E-commerce checkout",
  "Bug report lifecycle",
  "API request handling",
  "Employee onboarding",
  "Order fulfillment",
];

export default function AIAssistant({
  editor,
  isDark,
  onClose,
}: AIAssistantProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const bg = isDark ? "#1a1a2e" : "#ffffff";
  const border = isDark ? "#2d2d4e" : "#e5e7eb";
  const text = isDark ? "#e2e8f0" : "#1e293b";
  const muted = isDark ? "#64748b" : "#94a3b8";
  const inputBg = isDark ? "#0f172a" : "#f8fafc";
  const tagBg = isDark ? "#2d2d4e" : "#f1f5f9";
  const tagText = isDark ? "#94a3b8" : "#475569";

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const shapes = await generateFlowchart(prompt);
      if (!shapes.length) throw new Error("No shapes generated");
      drawFlowchartOnCanvas(editor, shapes);
      setSuccess(
        `✓ Generated ${shapes.filter((s) => s.type !== "arrow").length} shapes!`,
      );
      setPrompt("");
    } catch (err: any) {
      setError("Failed to generate. Try a simpler description.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "90px",
        right: "24px",
        width: "340px",
        zIndex: 999,
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: "16px",
        boxShadow: isDark
          ? "0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.2)"
          : "0 20px 60px rgba(0,0,0,0.15)",
        overflow: "hidden",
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
            ? "linear-gradient(135deg, #1e1b4b 0%, #1a1a2e 100%)"
            : "linear-gradient(135deg, #ede9fe 0%, #f8fafc 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Sparkles size={18} color={isDark ? "#a78bfa" : "#7c3aed"} />
          <span style={{ fontWeight: 600, fontSize: "14px", color: text }}>
            AI Flowchart Generator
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
            padding: "2px",
            borderRadius: "4px",
          }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Body */}
      <div style={{ padding: "16px 20px" }}>
        <p
          style={{
            fontSize: "12px",
            color: muted,
            marginBottom: "12px",
            lineHeight: 1.6,
          }}
        >
          Describe a process and AI will draw the flowchart on your canvas.
        </p>

        {/* Prompt input */}
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleGenerate();
          }}
          placeholder="e.g. User registration with email verification..."
          rows={3}
          style={{
            width: "100%",
            padding: "10px 12px",
            background: inputBg,
            border: `1px solid ${border}`,
            borderRadius: "10px",
            color: text,
            fontSize: "13px",
            lineHeight: 1.5,
            resize: "none",
            outline: "none",
            fontFamily: "system-ui, sans-serif",
            boxSizing: "border-box",
          }}
        />

        {/* Quick suggestions */}
        <div style={{ marginTop: "10px" }}>
          <p style={{ fontSize: "11px", color: muted, marginBottom: "6px" }}>
            Quick ideas:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => setPrompt(s)}
                style={{
                  padding: "3px 8px",
                  fontSize: "11px",
                  background: tagBg,
                  color: tagText,
                  border: `1px solid ${border}`,
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontFamily: "system-ui, sans-serif",
                  transition: "all 0.15s",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <p style={{ fontSize: "12px", color: "#f87171", marginTop: "8px" }}>
            {error}
          </p>
        )}
        {success && (
          <p style={{ fontSize: "12px", color: "#34d399", marginTop: "8px" }}>
            {success}
          </p>
        )}
        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt.trim()}
          style={{
            marginTop: "12px",
            width: "100%",
            padding: "10px",
            background:
              loading || !prompt.trim()
                ? isDark
                  ? "#2d2d4e"
                  : "#e5e7eb"
                : "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
            color: loading || !prompt.trim() ? muted : "#ffffff",
            border: "none",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: 600,
            cursor: loading || !prompt.trim() ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            transition: "all 0.15s",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          {loading ? (
            <>
              <Loader2
                size={14}
                style={{ animation: "spin 1s linear infinite" }}
              />
              Generating...
            </>
          ) : (
            <>
              <Wand2 size={14} />
              Generate Flowchart
            </>
          )}
        </button>

        <p
          style={{
            fontSize: "10px",
            color: muted,
            textAlign: "center",
            marginTop: "8px",
          }}
        >
          ⌘ + Enter to generate
        </p>
      </div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
