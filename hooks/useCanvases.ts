import { useState, useEffect, useCallback } from "react";
import z from "zod";
import { Canvas } from "@/interface";
import { RootState } from "@/libs/store";
import { setCanvas, setCanvases, updateCanvasInList } from "@/libs/dataslice";
import { BodySchema } from "@/Schemas/canvas-body";
import { useSelector, useDispatch } from "react-redux";
import ErrorToast from "@/components/custom/Toast/ErrorToast";
import { tr } from "zod/v4/locales";

export const useCanvases = () => {
  const dispatch = useDispatch();
  const canvases = useSelector(
    (state: RootState) => state.dataSlice.canvases ?? [],
  );

  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/canvases/get-all");
      if (!res.ok) {
        return ErrorToast("Failed to fetch canvases");
      }
      const data: Canvas[] = await res.json();
      dispatch(setCanvases(data));
    } catch (error) {
      console.error("Load canvases error:", error);
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    load();

    const channel = new BroadcastChannel("editor-events");
    channel.onmessage = (event) => {
      if (event.data?.type === "CANVAS_UPDATED") {
        dispatch(updateCanvasInList(event.data.canvas));
      }
      if (event.data?.type === "DOC_DELETED") {
        load(); //refresh list after delete
      }
    };

    return () => channel.close();
  }, [load, dispatch]);

  // const [loading, setLoading] = useState(true);

  const createCanvas = async (folderId?: string): Promise<string | null> => {
    const payload: z.infer<typeof BodySchema> = {
      title: "Untitled Canvas",
      content: JSON.stringify({ document: {}, session: {} }),
      folderId: folderId && folderId !== "all" ? folderId : undefined,
      isFavorite: false,
      thumbnail: undefined,
    };

    const validated = BodySchema.safeParse(payload);
    if (!validated.success) {
      console.error("Validation failed", validated.error.issues);
      return null;
    }
    try {
      const res = await fetch("/api/canvases/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated.data),
      });
      if (!res.ok) {
        ErrorToast("Failed to create canvas");
        return null;
      }
      const canvas: Canvas = await res.json();
      dispatch(setCanvases([canvas, ...canvases]));
      dispatch(setCanvas(canvas));
      await load();
      return canvas.id;
    } catch (error) {
      console.error("Create canvas error:", error);
      return null;
    }
  };

  const deleteCanvas = async (id: string) => {
    const previous = canvases;
    dispatch(setCanvases(canvases.filter((c) => c.id !== id)));

    try {
      const res = await fetch(`/api/canvases/delete?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        dispatch(setCanvases(previous));
        ErrorToast("Failed to delete canvas");
        return;
      }

      //* notify editor tab if open
      const channel = new BroadcastChannel("editor-events");
      channel.postMessage({ type: "DOC_DELETED", id });
      channel.close();
    } catch (error) {
      dispatch(setCanvases(previous));
      console.error("Delete canvas error:", error);
    }
  };
  const moveToFolder = async (canvasId: string, folderId: string) => {
    const previous = canvases;
    dispatch(
      setCanvases(
        canvases.map((c) =>
          c.id === canvasId
            ? { ...c, folderId: folderId === "all" ? null : folderId }
            : c,
        ),
      ),
    );

    try {
      const res = await fetch("/api/canvases/move-to-folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          canvasId,
          folderId: folderId === "all" ? null : folderId,
        }),
      });
      if (!res.ok) {
        dispatch(setCanvases(previous));
        ErrorToast("Failed to move canvas");
        return;
      }
      const updated: Canvas = await res.json();
      dispatch(updateCanvasInList(updated));
      // const updated: Canvas = await res.json();
      // dispatch(setCanvas(updated));
      await load();
    } catch (error) {
      dispatch(setCanvases(previous));
      console.error("Move canvas error:", error);
    }
  };

  const removeFromFolder = async (canvasId: string) => {
    const previous = canvases;
    dispatch(
      setCanvases(
        canvases.map((c) =>
          c.id === canvasId ? { ...c, folderId: null, folder: null } : c,
        ),
      ),
    );

    try {
      const res = await fetch("/api/folders/remove-from-folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ canvasId }),
      });
      if (!res.ok) {
        dispatch(setCanvases(previous));
        ErrorToast("Failed to remove canvas from folder");
        return;
      }
      const updated: Canvas = await res.json();

      await load();
    } catch (error) {
      console.error("Remove from folder error:", error);
    }
  };

  return {
    canvases,
    loading,
    createCanvas,
    deleteCanvas,
    moveToFolder,
    removeFromFolder,
  };
};
