"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import {
  Tldraw,
  loadSnapshot,
  Editor,
  getSnapshot,
  TLComponents,
} from "@tldraw/tldraw";
import "@tldraw/tldraw/tldraw.css";
import { useRouter, useSearchParams } from "next/navigation";
import { shallowEqual, useDispatch, useSelector } from "react-redux";
import { setCanvas, updateCanvasInList } from "@/libs/dataslice";
import { useSaveCanvas } from "@/hooks/useSaveCanvas";
import generateThumbnail from "@/utils/generateThumbnail";
import FontButton from "@/components/custom/FontButton";
import AlertDialogBox from "@/components/custom/AlertDialog/AlertDialog";
import { RootState } from "@/libs/store";
import ErrorToast from "@/components/custom/Toast/ErrorToast";
import RichTextToolbar from "./RichTextToolbar";
import { tldrawTextOptions } from "./tldrawTextOptions";
import { extensionFontFamilies } from "./fonts";

const components: TLComponents = {
  RichTextToolbar,
};
const options = { text: tldrawTextOptions };

const EditorPage = () => {
  const searchParams = useSearchParams();
  const canvasId = useRef(searchParams.get("id") || "");
  const router = useRouter();
  const dispatch = useDispatch();

  const canvasFromStore = useSelector(
    (state: RootState) => state.dataSlice.canvas,
    shallowEqual,
  );
  const [editor, setEditor] = useState<Editor | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [title, setTitle] = useState("Untitled canvas");
  const [isDeleted, setIsDeleted] = useState(false);
  const [showDeletedAlert, setShowDeletedAlert] = useState(false);

  const { saveCanvas, currentContentRef, isReadyRef } = useSaveCanvas(
    canvasId.current,
  );

  useEffect(() => {
    if (!canvasId.current) return;

    const load = async () => {
      if (canvasFromStore?.id === canvasId.current) {
        setTitle(canvasFromStore.title);
        return;
      }
      try {
        const res = await fetch(`/api/canvases/get-one?id=${canvasId.current}`);
        if (!res.ok) {
          setShowDeletedAlert(true);
          return;
        }
        const data = await res.json();
        dispatch(setCanvas(data));
        setTitle(data.title);
      } catch {
        setShowDeletedAlert(true);
      }
    };
    load();
  }, [canvasId, canvasFromStore, dispatch]);

  const handleMount = useCallback(
    (mountedEditor: Editor) => {
      setEditor(mountedEditor);

      const fontFaces = Object.values(extensionFontFamilies)
        .map((f) => f.normal?.normal)
        .filter(Boolean);
      mountedEditor.fonts.requestFonts(fontFaces as any);

      const loadContent = async () => {
        try {
          const content =
            canvasFromStore?.id === canvasId.current
              ? canvasFromStore.content
              : await fetch(`/api/canvases/get-one?id=${canvasId.current}`)
                  .then((res) => res.json())
                  .then((d) => d.content);

          if (content) {
            loadSnapshot(mountedEditor.store, JSON.parse(content));
            currentContentRef.current = content;
          }
        } catch (error) {
          console.warn("Failed to load snapshot:", error);
        } finally {
          isReadyRef.current = true;
        }
      };
      loadContent();

      let timeout: NodeJS.Timeout | undefined;
      let isFirstLoad = true;

      const unsubscribe = mountedEditor.store.listen(() => {
        if (isFirstLoad) {
          isFirstLoad = false;
          return;
        }
        if (timeout) clearTimeout(timeout);

        timeout = setTimeout(() => {
          saveCanvas(mountedEditor);
        }, 2000);
      });

      // const unsubscribe = mountedEditor.store.listen(() => {
      //   if (timeout) {
      //     clearTimeout(timeout);
      //   }
      //   timeout = setTimeout(() => saveCanvas(mountedEditor), 2000);
      // });
      return () => {
        clearTimeout(timeout);
        unsubscribe();
      };
    },
    [saveCanvas, currentContentRef, isReadyRef, canvasFromStore],
  );

  //todo:-   Listen for deletion from other tabs
  useEffect(() => {
    const channel = new BroadcastChannel("editor-events");
    channel.onmessage = (event) => {
      if (event.data?.type === "CANVAS_UPDATED") {
        dispatch(updateCanvasInList(event.data.canvas));
      }
      if (
        event.data?.type === "DOC_DELETED" &&
        event.data.id === canvasId.current
      ) {
        setIsDeleted(true);
      }
    };
    return () => channel.close();
  }, []);

  const handleGoHome = () => {
    setShowDeletedAlert(false);
    // router.push("/");
    window.close();
  };

  const handleMakeCopy = async () => {
    try {
      const thumbnail = editor ? await generateThumbnail(editor) : "";
      const content = currentContentRef.current;

      const res = await fetch("/api/canvases/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${title} (Copy)`,
          content,
          thumbnail,
        }),
      });
      if (!res.ok) {
        return ErrorToast("Failed to create a copy. Please try again.");
      }
      const newCanvas = await res.json();

      //   store the copy in Redux too
      dispatch(setCanvas(newCanvas));
      window.location.href = `/Editor?id=${newCanvas.id}`;
      setIsDeleted(false);
    } catch (error) {
      console.error("Failed to create copy:", error);
      alert("Failed to create a copy. Please try again.");
    }
  };

  return (
    <section className="relative w-full h-screen overflow-hidden">
      <Tldraw
        onMount={handleMount}
        autoFocus
        components={components}
        textOptions={tldrawTextOptions}
      />
      {/* {editor && <FontButton editor={editor} isDark={isDark} />} */}

      {(isDeleted || showDeletedAlert) && (
        <AlertDialogBox
          open={true}
          onGoHome={handleGoHome}
          onMakeCopy={handleMakeCopy}
        />
      )}
    </section>
  );
};

export default EditorPage;
