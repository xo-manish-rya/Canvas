"use client";
import React, { useEffect, useState } from "react";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { saveLayout } from "@/utils/layoutStorage";
import { Editor, Tldraw, getSnapshot, loadSnapshot } from "@tldraw/tldraw";
import "@tldraw/tldraw/tldraw.css";
import {
  Type,
  Square,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Download,
  Settings,
  Save,
  Copy,
  Share2,
  MoreVertical,
  Keyboard,
  HelpCircle,
} from "lucide-react";
import { TooltipProvider } from "@radix-ui/react-tooltip";
interface EditorHeaderProps {
  editor: any | null;
  onSave?: (title: string, snapshot: any) => void;
}

const EditorHeader = ({ editor, onSave }: EditorHeaderProps) => {
  const [title, setTitle] = useState("Untitled");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [lastSaved, setLastSaved] = useState<string>("");

  useEffect(() => {
    if (!editor) return;

    const { document } = getSnapshot(editor.store);
    const docRecord = (document.store as any)["document:document"];
    const docTitle = docRecord?.name || "Untitled";
    console.log(docTitle);
  }, [editor]);

  //! Update title in editor + save
  const handleTitleSubmit = (e: React.FocusEvent<HTMLInputElement>) => {
    const newTitle = e.target.value.trim() || "Untitled";
    setTitle(newTitle);

    setIsEditingTitle(false);

    if (!editor) return;

    // Update in tldraw
    editor.updateDocumentSettings({ name: newTitle });

    // Trigger save
    const { document, session } = getSnapshot(editor.store);
    onSave?.(newTitle, { document, session });
    setLastSaved(
      new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    );
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.currentTarget.blur();
    }
    if (e.key === "Escape") {
      e.currentTarget.value = title;
      setIsEditingTitle(false);
    }
  };
  //! ── Manual save button handler ──
  const handleManualSave = () => {
    if (!editor) return;
    const { document, session } = getSnapshot(editor.store);
    onSave?.(title, { document, session });
    setLastSaved(
      new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    );
  };

  return (
    <TooltipProvider>
      <header className="sticky top-0 z-40 flex items-center justify-between h-14 px-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {/* Left - Title */}
        <div className="flex items-center gap-4">
          {isEditingTitle ? (
            <input
              defaultValue={title}
              onBlur={handleTitleSubmit}
              onKeyDown={handleKeyDown}
              autoFocus
              className="h-8 w-[300px] px-2 font-cabinetMed border rounded bg-green-800"
              placeholder="Enter document title"
            />
          ) : (
            <button
              className="h-8 px-2 text-base font-cabinetMed hover:bg-accent rounded"
              onClick={() => setIsEditingTitle(true)}
            >
              {title}
              <span className="ml-2 text-muted-foreground/50 text-sm">✎</span>
            </button>
          )}
        </div>

        {/* Right - Save status */}
        <div className="flex items-center gap-3">
          {lastSaved && (
            <span className="text-xs text-muted-foreground">
              Saved {lastSaved}
            </span>
          )}

          <button
            onClick={handleManualSave}
            disabled={!editor}
            className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded hover:opacity-90 disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </header>
    </TooltipProvider>
  );
};

export default EditorHeader;
