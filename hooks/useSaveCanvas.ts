import { useCallback, useRef } from "react";
import { Editor, getSnapshot } from "@tldraw/tldraw";
import { Canvas } from "@/interface";
import { setCanvas, setCanvases, updateCanvasInList } from "@/libs/dataslice";
import { BodySchema } from "@/Schemas/canvas-body";
import generateThumbnail from "@/utils/generateThumbnail";
import { useDispatch } from "react-redux";
import ErrorToast from "@/components/custom/Toast/ErrorToast";
import { id } from "zod/v4/locales";

const getTitleFromStore = (editor: Editor): string => {
  const docName = editor.getDocumentSettings()?.name;
  if (docName?.trim()) return docName;

  const pageName = editor.getCurrentPage()?.name;
  if (pageName?.trim() && pageName !== "Page 1") return pageName;
  return "Untitled Canvas";
};

// const title = getTitleFromStore();

export const useSaveCanvas = (canvasId: string) => {
  const dispatch = useDispatch();
  const currentContentRef = useRef<string>("");
  const isReadyRef = useRef(false);

  const saveCanvas = useCallback(
    async (editor: Editor) => {
      if (!editor || !isReadyRef.current) return;

      try {
        const snapshot = getSnapshot(editor.store);
        const title = getTitleFromStore(editor);
        const thumbnail = await generateThumbnail(editor);
        const content = JSON.stringify(snapshot);

        const validated = BodySchema.safeParse({
          title,
          content,
          thumbnail,
        });

        if (!validated.success) {
          ErrorToast("Validation failed");
          console.error("Validation failed", validated.error.issues);
          return;
        }

        currentContentRef.current = content;

        const res = await fetch("/api/canvases/update", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: canvasId,
            ...validated.data,
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          console.log("Save failed:", err);
          ErrorToast("Failed to save canvas");
          return;
        }
        const updated: Canvas = await res.json();
        dispatch(setCanvas(updated));
        dispatch(updateCanvasInList(updated));

        const channel = new BroadcastChannel("editor-events");
        channel.postMessage({ type: "CANVAS_UPDATED", canvas: updated });
        channel.close();
      } catch (error) {
        console.error("Auto-save failed:", error);
      }
    },
    [canvasId, dispatch],
  );

  return { saveCanvas, currentContentRef, isReadyRef };
};
