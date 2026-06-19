"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Tldraw, getSnapshot, loadSnapshot } from "@tldraw/tldraw";
import "@tldraw/tldraw/tldraw.css";
import debounce from "lodash.debounce";
import { saveLayout, getLayout } from "@/utils/layoutStorage";
import { useSearchParams } from "next/navigation";

interface TlDrawCanvasProps {
  onTitleChange?: (title: string) => void;
}
export const TLDrawCanvas = ({ onTitleChange }: TlDrawCanvasProps) => {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const [editor, setEditor] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const initialLoadDone = useRef(false);

  //!   Load saved canvas data
  useEffect(() => {
    if (!id || !editor || initialLoadDone.current) return;

    const saved = getLayout(id);

    if (saved?.content) {
      try {
        const snapshot = JSON.parse(saved.content);
        loadSnapshot(editor.store, snapshot);
        onTitleChange?.(saved.title);
      } catch (error) {
        console.error("Failed to load canvas:", error);
      }
    }
    initialLoadDone.current = true;
  }, [id, editor, onTitleChange]);

  //! Debounced save function
  const debouncedSave = useCallback(
    debounce(
      async (editorInstance: any, canvasId: string, canvasTitle: string) => {
        if (!editorInstance || !canvasId) return;

        setIsSaving(true);

        try {
          const snapshot = getSnapshot(editorInstance.store);
          const content = JSON.stringify(snapshot);

          saveLayout(canvasId, canvasTitle, content);
          setLastSaved(new Date());
        } catch (error) {
          console.error("Failed to save:", error);
        } finally {
          setIsSaving(false);
        }
      },
      1000,
    ),
    [],
  );

  //! Handle Editor mount
  const handleEditorMount = (mountedEditor: any) => {
    setEditor(mountedEditor);
    mountedEditor.setCurrentTool("select");

    //* Set up change listener for auto-save
    const unsubscribe = mountedEditor.store.listen(
      () => {
        if (!id) return;

        // Get current title from localStorage or use default
        const saved = getLayout(id);
        const currentTitle = saved?.title || "Untitled";

        debouncedSave(mountedEditor, id, currentTitle);
      },
      { source: "user" },
    );
    //? Cleanup on unmount
    return () => {
      unsubscribe();
      debouncedSave.cancel();
    };
  };

  //! Get saved status text
  const getSavedStatus = () => {
    if (isSaving) return "Saving...";
    if (lastSaved) {
      const secondsAgo = Math.floor((Date.now() - lastSaved.getTime()) / 1000);
      if (secondsAgo < 60) return `Saved ${secondsAgo}s ago`;
      return `Saved ${lastSaved.toLocaleTimeString()}`;
    }
    return "Not saved yet";
  };

  return (
    <div className="relative w-full h-full">
      <Tldraw
        onMount={handleEditorMount}
        autoFocus
        hideUi={false} //* Set to true if you want to hide tldraw's default UI
      />

      {/* Optional: Add a small status indicator */}
      {id && (
        <div className="absolute bottom-4 right-4 z-10">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full shadow-lg border border-gray-200">
            <div
              className={`h-2 w-2 rounded-full ${isSaving ? "bg-amber-500 animate-pulse" : "bg-green-500"}`}
            />
            <span className="text-xs text-gray-600">{getSavedStatus()}</span>
          </div>
        </div>
      )}
    </div>
  );
};
