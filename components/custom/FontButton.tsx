import { useState } from "react";
import { Editor } from "@tldraw/tldraw";
import FontPicker from "@/app/Editor/FontPicker";

type Props = {
  editor: Editor;
  isDark: boolean;
};

const FontButton = ({ editor, isDark }: Props) => {
  const [showFonts, setShowFonts] = useState(false);

  const buttonStyles: React.CSSProperties = {
    position: "fixed",
    bottom: 72,
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 18px",
    background: showFonts
      ? "linear-gradient(135deg, #4f46e5, #7c3aed)"
      : isDark
        ? "#1e1b4b"
        : "#ede9fe",
    color: showFonts ? "#fff" : isDark ? "#a78bfa" : "#4f46e5",
    border: `1px solid ${showFonts ? "transparent" : isDark ? "#4c1d95" : "#c4b5fd"}`,
    borderRadius: 999,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    transition: "all 0.2s",
  };

  return (
    <div>
      <button onClick={() => setShowFonts((v) => !v)} style={buttonStyles}>
        🔤 {showFonts ? "Close Fonts" : "Fonts"}
      </button>
      {showFonts && (
        <FontPicker
          editor={editor}
          isDark={isDark}
          onClose={() => setShowFonts(false)}
        />
      )}
    </div>
  );
};

export default FontButton;
