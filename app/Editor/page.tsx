// "use client";
// import { useEffect, useState, useCallback, useRef } from "react";
// import {
//   Tldraw,
//   getSnapshot,
//   loadSnapshot,
//   Editor,
//   TLShape,
//   TLGeoShape,
//   TLDefaultColorStyle,
// } from "@tldraw/tldraw";
// import "@tldraw/tldraw/tldraw.css";
// import FontPicker from "./FontPicker";
// import { useRouter, useSearchParams } from "next/navigation";
// import { saveLayout, getLayout } from "@/utils/layoutStorage";
// import AlertDialogBox from "@/components/custom/AlertDialog/AlertDialog";
// import { SketchPicker } from "react-color";

// const EditorPage = () => {
//   const searchParams = useSearchParams();
//   const layoutId = useRef(searchParams.get("id") || crypto.randomUUID());
//   const router = useRouter();

//   const [editor, setEditor] = useState<Editor | null>(null);
//   const [showFonts, setShowFonts] = useState(false);
//   const [isDark, setIsDark] = useState(false);
//   const [title, setTitle] = useState("Untitled canvas");
//   const [isDeleted, setIsDeleted] = useState(false);
//   const [showDeletedAlert, setShowDeletedAlert] = useState(false);
//   const [showColorPicker, setShowColorPicker] = useState(false);
//   const [color, setColor] = useState("red");

//   const currentContentRef = useRef<string>("");

//   //! Load existing title and data on mount
//   useEffect(() => {
//     if (typeof window === "undefined") return;
//     const existing = getLayout(layoutId.current);

//     if (!existing) {
//       // Document doesn't exist, show deleted alert
//       setShowDeletedAlert(true);
//     } else {
//       if (existing?.title) setTitle(existing.title);
//     }
//   }, []);

//   //! Dark mode sync
//   // useEffect(() => {
//   //   if (!editor) return;
//   //   editor.user.updateUserPreferences({
//   //     colorScheme: isDark ? "dark" : "light",
//   //   });
//   // }, [isDark, editor]);

//   //! Helper to get Title
//   const getTitleFromStore = (editorInstance: Editor) => {
//     const docName = editorInstance.getDocumentSettings()?.name;
//     if (docName && docName.trim()) return docName;

//     const pageName = editorInstance.getCurrentPage()?.name;
//     if (pageName && pageName.trim()) return pageName;

//     return "Untitled canvas";
//   };

//   // FIXED: Generate Thumbnail Function
//   const generateThumbnail = async (editorInstance: Editor): Promise<string> => {
//     try {
//       const shapeIds = Array.from(editorInstance.getCurrentPageShapeIds());

//       // If no shapes, return empty thumbnail
//       if (shapeIds.length === 0) {
//         return "";
//       }

//       // Method 1: Using exportToBlob (recommended)
//       const blob = await editorInstance.exportToBlob({
//         shapeIds: shapeIds,
//         format: "png",
//         opts: {
//           scale: 0.25, // 25% scale for smaller file size
//           background: true,
//         },
//       });

//       // Convert blob to data URL
//       return new Promise((resolve, reject) => {
//         const reader = new FileReader();
//         reader.onloadend = () => resolve(reader.result as string);
//         reader.onerror = reject;
//         reader.readAsDataURL(blob);
//       });
//     } catch (error) {
//       console.error("Thumbnail generation failed:", error);

//       // Fallback Method 2: Using getSvgString
//       try {
//         const svg = await editorInstance.getSvgString(
//           Array.from(editorInstance.getCurrentPageShapeIds()),
//           {
//             scale: 1,
//             background: true,
//           },
//         );

//         if (svg) {
//           // Convert SVG to data URL
//           const svgBlob = new Blob([svg.svg], { type: "image/svg+xml" });
//           return new Promise((resolve) => {
//             const reader = new FileReader();
//             reader.onloadend = () => resolve(reader.result as string);
//             reader.readAsDataURL(svgBlob);
//           });
//         }
//       } catch (svgError) {
//         console.error("SVG fallback failed:", svgError);
//       }

//       return "";
//     }
//   };

//   // Save Canvas Function with Fixed Thumbnail
//   const saveCanvas = useCallback(
//     async (editorInstance: Editor) => {
//       if (!editorInstance) return;

//       try {
//         // Get Snapshot and Title
//         const snapshot = getSnapshot(editorInstance.store);
//         const currentTitle = getTitleFromStore(editorInstance);
//         console.log(currentTitle);

//         // Generate Thumbnail
//         const thumbnailDataUrl = await generateThumbnail(editorInstance);
//         const contentString = JSON.stringify(snapshot);
//         currentContentRef.current = contentString;

//         console.log(
//           "Saving with thumbnail:",
//           thumbnailDataUrl ? "Generated" : "Empty",
//         );

//         // Save to localStorage
//         saveLayout(
//           layoutId.current,
//           currentTitle,
//           contentString,
//           thumbnailDataUrl,
//         );

//         // Update local UI state if title changed
//         if (currentTitle !== title) setTitle(currentTitle);
//       } catch (error) {
//         console.error("Auto-save failed:", error);
//       }
//     },
//     [title],
//   );

//   // Editor Mount Logic
//   const handleMount = useCallback(
//     (mountedEditor: Editor) => {
//       setEditor(mountedEditor);

//       const existing = getLayout(layoutId.current);
//       if (existing?.content) {
//         try {
//           loadSnapshot(mountedEditor.store, JSON.parse(existing.content));
//           currentContentRef.current = existing.content; //? Store initial content
//         } catch (error) {
//           console.warn("Corrupted snapshot");
//         }
//       }

//       // Auto-save with Debounce
//       let timeout: NodeJS.Timeout;
//       const unsubscribe = mountedEditor.store.listen(() => {
//         clearTimeout(timeout);
//         timeout = setTimeout(() => saveCanvas(mountedEditor), 1000);
//       });

//       return () => {
//         clearTimeout(timeout);
//         unsubscribe();
//       };
//     },
//     [saveCanvas],
//   );
//   //! Listen for deletion events
//   useEffect(() => {
//     if (!layoutId) return;
//     const channel = new BroadcastChannel("editor-events");
//     channel.onmessage = (event) => {
//       if (
//         event.data?.type === "DOC_DELETED" &&
//         event.data.id === layoutId.current
//       ) {
//         setIsDeleted(true);
//       }
//     };
//     return () => {
//       channel.close();
//     };
//   }, [layoutId]);

//   //! Handle Go Home - FIXED
//   const handleGoHome = () => {
//     setShowDeletedAlert(false);
//     router.push("/dashboard");
//   };

//   const handleMakeCopy = async () => {
//     try {
//       const newId = crypto.randomUUID();
//       const newTitle = `${title} (Copy)`;

//       let contentToCopy = currentContentRef.current;
//       if (editor) {
//         const snapshot = getSnapshot(editor.store);
//         contentToCopy = JSON.stringify(snapshot);

//         // Generate new thumbnail for the copy
//         const thumbnailDataUrl = await generateThumbnail(editor);
//         // Save the copy
//         saveLayout(newId, newTitle, contentToCopy, thumbnailDataUrl);
//       } else {
//         // Fallback: copy without new thumbnail
//         const existing = getLayout(layoutId.current);
//         saveLayout(newId, newTitle, contentToCopy, existing?.thumbnail || "");
//       }
//       // Navigate to the new copy
//       // router.push(`/editor?id=${newId}`);
//       window.location.href = `/editor?id=${newId}`;

//       // Close the dialog
//       setIsDeleted(false);
//     } catch (error) {
//       console.error("Failed to create copy:", error);
//       alert("Failed to create a copy. Please try again.");
//     }
//   };

//   //! Font button styles
//   const fontButtonStyles: React.CSSProperties = {
//     position: "fixed",
//     bottom: 72,
//     left: "50%",
//     transform: "translateX(-50%)",
//     zIndex: 1000,
//     display: "flex",
//     alignItems: "center",
//     gap: 6,
//     padding: "8px 18px",
//     background: showFonts
//       ? "linear-gradient(135deg, #4f46e5, #7c3aed)"
//       : isDark
//         ? "#1e1b4b"
//         : "#ede9fe",
//     color: showFonts ? "#fff" : isDark ? "#a78bfa" : "#4f46e5",
//     border: `1px solid ${showFonts ? "transparent" : isDark ? "#4c1d95" : "#c4b5fd"}`,
//     borderRadius: 999,
//     fontSize: 14,
//     fontWeight: 600,
//     cursor: "pointer",
//     boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
//     transition: "all 0.2s",
//   };

//   return (
//     <section className="relative w-full h-screen overflow-hidden">
//       <Tldraw onMount={handleMount} autoFocus />

//       {editor && (
//         <>
//           <button
//             onClick={() => setShowFonts((v) => !v)}
//             style={fontButtonStyles}
//           >
//             🔤 {showFonts ? "Close Fonts" : "Fonts"}
//           </button>

//           {/* New Fill Button */}

//           {showFonts && (
//             <FontPicker
//               editor={editor}
//               isDark={isDark}
//               onClose={() => setShowFonts(false)}
//             />
//           )}
//         </>
//       )}

//       {isDeleted && (
//         <AlertDialogBox
//           open={isDeleted}
//           onGoHome={() => {
//             window.close();
//           }}
//           onMakeCopy={handleMakeCopy}
//         />
//       )}
//     </section>
//   );
// };

// export default EditorPage;

import React from "react";
import EditorPage from "./EditorPage";

const page = () => {
  return (
    <>
      <EditorPage />
    </>
  );
};

export default page;
