import React from "react";

interface ToolButtonProps {
  icon: React.ReactNode;
  label: string;
  shortcut: string;
  isActive: boolean;
  isDark: boolean;
  bg: string;
  hover: string;
  active: string;
  text: string;
  muted: string;
  onClick: () => void;
  forceColor?: string;
}

const ToolButton = ({
  icon,
  label,
  isActive,
  isDark,
  hover,
  active,
  text,
  muted,
  onClick,
  forceColor,
}: ToolButtonProps) => {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all duration-150"
      style={{
        background: isActive ? active : "transparent",
        color: forceColor ? forceColor : isActive ? "#fff" : text,
      }}
      onMouseEnter={(e) => {
        if (!isActive) e.currentTarget.style.background = hover;
      }}
      onMouseLeave={(e) => {
        if (!isActive) e.currentTarget.style.background = "transparent";
      }}
    >
      {icon}
    </button>
  );
};

export default ToolButton;
