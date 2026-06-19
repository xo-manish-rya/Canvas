"use client";

import * as React from "react";
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
  MousePointer,
  Square,
  Circle,
  ArrowRight,
  Pencil,
  Type,
  Hand,
  Group,
  Ungroup,
  Trash2,
  Undo,
  Redo,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";

import { NavUser } from "./nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

// Sample user data
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
};

// ─── Reactive selected-shape counter ────────────────────────────────────────
function SelectedShapesCount({ editor }: { editor: any }) {
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    if (!editor) return;

    // Update immediately on mount
    setCount(editor.getSelectedShapeIds().length);

    // Subscribe to store changes to stay reactive
    const unsub = editor.store.listen(() => {
      setCount(editor.getSelectedShapeIds().length);
    });

    return () => unsub();
  }, [editor]);

  if (count === 0) return null;

  return (
    <div className="mt-3 px-2 py-1.5 rounded-md bg-sky-50 border border-sky-200 text-xs text-sky-700 font-medium">
      {count} shape{count !== 1 ? "s" : ""} selected
    </div>
  );
}

// ─── Tool definitions ────────────────────────────────────────────────────────
type ToolItem =
  | {
      type?: never;
      id: string;
      icon: React.ElementType;
      label: string;
      shortcut: string;
    }
  | {
      type: "separator";
      id?: never;
      icon?: never;
      label?: never;
      shortcut?: never;
    };

const tools: ToolItem[] = [
  // Selection
  { id: "select", icon: MousePointer, label: "Select", shortcut: "V" },
  { id: "hand", icon: Hand, label: "Hand", shortcut: "H" },
  { type: "separator" },

  // Shapes
  { id: "rectangle", icon: Square, label: "Rectangle", shortcut: "R" },
  { id: "ellipse", icon: Circle, label: "Circle", shortcut: "E" },
  { id: "arrow", icon: ArrowRight, label: "Arrow", shortcut: "A" },
  { id: "draw", icon: Pencil, label: "Draw", shortcut: "D" },
  { id: "text", icon: Type, label: "Text", shortcut: "T" },
  { type: "separator" },

  // Actions (these don't change the active tool highlight)
  { id: "undo", icon: Undo, label: "Undo", shortcut: "⌘Z" },
  { id: "redo", icon: Redo, label: "Redo", shortcut: "⌘⇧Z" },
  { id: "group", icon: Group, label: "Group", shortcut: "⌘G" },
  { id: "ungroup", icon: Ungroup, label: "Ungroup", shortcut: "⌘⇧G" },
  { id: "delete", icon: Trash2, label: "Delete", shortcut: "Del" },
];

// Action tool IDs — these never highlight as "active tool"
const ACTION_TOOLS = new Set(["undo", "redo", "group", "ungroup", "delete"]);

// ─── AppSidebar ──────────────────────────────────────────────────────────────
export function AppSidebar({
  editor,
  currentTool,
  onToolClick,
}: {
  editor?: any;
  currentTool?: string;
  onToolClick?: (toolId: string) => void;
}) {
  return (
    <TooltipProvider delayDuration={300}>
      <Sidebar>
        <SidebarHeader className="border-b px-4 py-3">
          <h2 className="text-base font-semibold tracking-tight">Whiteboard</h2>
        </SidebarHeader>

        <SidebarContent>
          <div className="px-3 py-4">
            <h3 className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
              Design Tools
            </h3>

            <div className="space-y-0.5">
              {tools.map((tool, index) => {
                // Render separator
                if (tool.type === "separator") {
                  return (
                    <div
                      key={`sep-${index}`}
                      className="h-px bg-gray-200 my-2"
                    />
                  );
                }

                const Icon = tool.icon;
                const isActive =
                  !ACTION_TOOLS.has(tool.id) && currentTool === tool.id;

                return (
                  <Tooltip key={tool.id}>
                    <TooltipTrigger asChild>
                      <Button
                        variant={isActive ? "default" : "ghost"}
                        size="sm"
                        className={`w-full justify-start gap-2 h-9 ${
                          isActive
                            ? "bg-sky-600 text-white hover:bg-sky-700"
                            : "hover:bg-gray-100 text-gray-700"
                        }`}
                        onClick={() => onToolClick?.(tool.id)}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="flex-1 text-left text-sm">
                          {tool.label}
                        </span>
                        {tool.shortcut && (
                          <span
                            className={`text-[10px] font-mono px-1 py-0.5 rounded ${
                              isActive
                                ? "bg-sky-500 text-sky-100"
                                : "bg-gray-100 text-gray-400"
                            }`}
                          >
                            {tool.shortcut}
                          </span>
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="text-xs">
                      {tool.label}
                      {tool.shortcut && (
                        <span className="ml-1 opacity-60">
                          ({tool.shortcut})
                        </span>
                      )}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>

            {/* Reactive selection count */}
            {editor && <SelectedShapesCount editor={editor} />}
          </div>
        </SidebarContent>

        <SidebarFooter>
          <NavUser user={data.user} />
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>
    </TooltipProvider>
  );
}
