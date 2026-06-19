// "use client";
// import React, { useState, useEffect, useCallback } from "react";
// import {
//   CircleArrowOutUpRight,
//   LayoutGrid,
//   Trash2,
//   Plus,
//   Clock,
//   Folder,
//   FolderOpen,
//   Star,
//   Zap,
//   Sparkles,
//   MoreVertical,
//   FolderInput,
// } from "lucide-react";
// // import "./style/style.css";
// import Header from "@/components/Layout/Header/Header";

// type CanvasDoc = {
//   id: string;
//   title: string;
//   content: string;
//   thumbnail?: string;
//   updateAt: number;
//   folderId?: string;
//   isFavorite?: boolean;
// };

// type Folder = {
//   id: string;
//   name: string;
//   createdAt: number;
// };

// const DashboardWithFolders = () => {
//   const [documents, setDocuments] = useState<CanvasDoc[]>([]);
//   const [folders, setFolders] = useState<Folder[]>([
//     { id: "all", name: "All Canvases", createdAt: Date.now() },
//   ]);
//   const [currentFolderId, setCurrentFolderId] = useState<string>("all");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [isHovered, setIsHovered] = useState<string | null>(null);
//   const [showNewFolderInput, setShowNewFolderInput] = useState(false);
//   const [newFolderName, setNewFolderName] = useState("");
//   const [contextMenu, setContextMenu] = useState<{
//     x: number;
//     y: number;
//     canvasId: string;
//   } | null>(null);

//   // Load documents function - memoized to prevent recreating
//   const loadDocuments = useCallback(() => {
//     const docs: CanvasDoc[] = [];
//     for (let i = 0; i < localStorage.length; i++) {
//       const key = localStorage.key(i);
//       if (key?.startsWith("active-layout-")) {
//         try {
//           const item = JSON.parse(localStorage.getItem(key)!);
//           docs.push(item);
//         } catch (error) {
//           console.error("Failed to parse document", key);
//         }
//       }
//     }
//     setDocuments(docs.sort((a, b) => b.updateAt - a.updateAt));
//   }, []);

//   useEffect(() => {
//     // Load folders from localStorage
//     const savedFolders = localStorage.getItem("canvas-folders");
//     if (savedFolders) {
//       setFolders(JSON.parse(savedFolders));
//     }

//     // Initial load
//     loadDocuments();

//     // Listen for storage events (works across tabs)
//     const handleStorageChange = (e: StorageEvent) => {
//       // Reload when any active-layout key changes
//       if (e.key?.startsWith("active-layout-")) {
//         console.log("Storage change detected:", e.key);
//         loadDocuments();
//       }
//     };

//     // Listen for custom storage events (same tab)
//     const handleCustomStorageEvent = () => {
//       console.log("Custom storage event detected");
//       loadDocuments();
//     };

//     // BroadcastChannel for cross-tab communication
//     const channel = new BroadcastChannel("editor-events");

//     channel.onmessage = (event) => {
//       console.log("BroadcastChannel message:", event.data);

//       if (
//         event.data.type === "DOC_CREATED" ||
//         event.data.type === "DOC_UPDATED"
//       ) {
//         // New document created or updated in another tab
//         loadDocuments();
//       } else if (event.data.type === "DOC_DELETED") {
//         // Document deleted in another tab
//         setDocuments((prev) => prev.filter((d) => d.id !== event.data.id));
//       }
//     };
//     // Add all event listeners
//     window.addEventListener("storage", handleStorageChange);
//     window.addEventListener("localStorageUpdate", handleCustomStorageEvent);

//     //todo:   Polling as fallback (checks every 2 seconds
//     const pollInterval = setInterval(() => {
//       loadDocuments();
//     }, 2000);

//     // Cleanup
//     return () => {
//       window.removeEventListener("storage", handleStorageChange);
//       window.removeEventListener(
//         "localStorageUpdate",
//         handleCustomStorageEvent,
//       );
//       channel.close();
//       clearInterval(pollInterval);
//     };
//   }, [loadDocuments]);

//   //todo  <----------- COMPUTED VALUES ------------>

//   const currentFolder = folders.find((f) => f.id === currentFolderId);

//   const filteredDocs = documents.filter((doc) => {
//     const matchesSearch = doc.title
//       .toLowerCase()
//       .includes(searchQuery.toLowerCase());
//     const matchesFolder =
//       currentFolderId === "all" || doc.folderId === currentFolderId;
//     return matchesSearch && matchesFolder;
//   });

//   const getCanvasCount = (folderId: string) => {
//     if (folderId === "all") return documents.length;
//     return documents.filter((doc) => doc.folderId === folderId).length;
//   };

//   //* FOLDER FUNCTION
//   const handleCreateFolder = () => {
//     if (!newFolderName.trim()) return;

//     const newFolder: Folder = {
//       id: crypto.randomUUID(),
//       name: newFolderName,
//       createdAt: Date.now(),
//     };

//     const updatedFolders = [...folders, newFolder];
//     setFolders(updatedFolders);
//     localStorage.setItem("canvas-folders", JSON.stringify(updatedFolders));

//     setNewFolderName("");
//     setShowNewFolderInput(false);
//   };

//   const handleDeleteFolder = (folderId: string, e: React.MouseEvent) => {
//     e.stopPropagation();
//     if (!confirm("Delete this folder? Canvases will move to 'All Canvases'"))
//       return;

//     documents.forEach((doc) => {
//       if (doc.folderId === folderId) {
//         const updatedDoc = { ...doc, folderId: undefined };
//         localStorage.setItem(
//           `active-layout-${doc.id}`,
//           JSON.stringify(updatedDoc),
//         );
//       }
//     });

//     // const updatedDocs = documents.map((doc) =>
//     //   doc.folderId === folderId ? { ...doc, folderId:  } : doc,
//     // );undefined
//     // setDocuments(updatedDocs);

//     const updatedFolders = folders.filter((f) => f.id !== folderId);
//     setFolders(updatedFolders);
//     localStorage.setItem("canvas-folders", JSON.stringify(updatedFolders));

//     setCurrentFolderId("all");
//     loadDocuments();
//   };

//   //todo    <-------- MOVE TO FOLDER FUNCTION -------->
//   const moveToFolder = (canvasId: string, folderId: string) => {
//     const canvasKey = `active-layout-${canvasId}`;
//     const canvasData = localStorage.getItem(canvasKey);
//     if (!canvasData) return;

//     const canvas = JSON.parse(canvasData);
//     canvas.folderId = folderId === "all" ? undefined : folderId;

//     localStorage.setItem(canvasKey, JSON.stringify(canvas));
//     loadDocuments();
//     setContextMenu(null);
//   };

//   //todo  <--------- CANVAS FUNCTIONS --------->
//   const handleTab = () => {
//     const newId = crypto.randomUUID();
//     window.open(`/Editor?id=${newId}`, "_blank");

//     // Immediately refresh to show the new canvas (even with empty title)
//     setTimeout(() => {
//       loadDocuments();
//     }, 500);
//   };

//   // const handleTab = async () => {
//   //   try {
//   //     const res = await fetch("/api/canvases/create", {
//   //       method: "POST",
//   //       headers: {
//   //         "Content-Type": "application/json",
//   //       },
//   //       body: JSON.stringify({
//   //         id: crypto.randomUUID(),
//   //         title: "",
//   //         content: "",
//   //         thumbnail: "",
//   //         updateAt: Date.now(),
//   //         folderId: "all",
//   //         isFavorite: false,
//   //       }),
//   //     });
//   //   } catch {}
//   // };

//   const handleDeleteDocument = (docId: string, e: React.MouseEvent) => {
//     e.stopPropagation();
//     if (!confirm("Delete this canvas?")) return;

//     localStorage.removeItem(`active-layout-${docId}`);
//     setDocuments((prev) => prev.filter((d) => d.id !== docId));

//     // Notify other tabs
//     const channel = new BroadcastChannel("editor-events");
//     channel.postMessage({ type: "DOC_DELETED", id: docId });
//     channel.close();
//   };

//   return (
//     <div className="min-h-screen bg-neutral-100 font-mono">
//       {/* Retro CSS Styles */}
//       <style>{`
//         .retro-border {
//           border: 3px solid #000;
//           box-shadow: 6px 6px 0 #000;
//         }
//         .retro-border-thin {
//           border: 2px solid #000;
//           box-shadow: 4px 4px 0 #000;
//         }
//         .retro-button {
//           border: 2px solid #000;
//           box-shadow: 4px 4px 0 #000;
//           transition: all 0.1s;
//         }
//         .retro-button:hover {
//           transform: translate(2px, 2px);
//           box-shadow: 2px 2px 0 #000;
//         }
//         .retro-button:active {
//           transform: translate(4px, 4px);
//           box-shadow: 0 0 0 #000;
//         }
//         .retro-card {
//           border: 3px solid #000;
//           box-shadow: 6px 6px 0 #000;
//           transition: all 0.2s;
//         }
//         .retro-card:hover {
//           transform: translate(-2px, -2px);
//           box-shadow: 8px 8px 0 #000;
//         }
//         @keyframes blink {
//           0%,
//           50%,
//           100% {
//             opacity: 1;
//           }
//           25%,
//           75% {
//             opacity: 0;
//           }
//         }
//         .blink {
//           animation: blink 1s infinite;
//         }
//       `}</style>

//       {/* Header */}
//       <Header
//         onChange={(value) => setSearchQuery(value)}
//         onClick={() => setCurrentFolderId("all")}
//         value={searchQuery}
//         searchBar={true}
//         currentFolder={currentFolder}
//       />

//       {/* Main Content */}
//       <div className="max-w-[1600px] mx-auto px-8 py-8">
//         <div className="grid grid-cols-[300px_1fr] gap-8">
//           {/* LEFT SIDEBAR */}
//           <aside className="space-y-4">
//             <div className="bg-yellow-400 retro-border p-4">
//               <div className="flex items-center justify-between mb-3">
//                 <span className="font-black uppercase text-sm">
//                   System Info
//                 </span>
//                 <div className="w-2 h-2 bg-green-500 rounded-full blink" />
//               </div>
//               <div className="space-y-2 text-sm font-bold">
//                 <div className="flex justify-between border-b-2 border-black pb-1">
//                   <span>TOTAL:</span>
//                   <span className="bg-black text-yellow-400 px-2">
//                     {documents.length}
//                   </span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span>FOLDERS:</span>
//                   <span className="bg-black text-yellow-400 px-2">
//                     {folders.length - 1}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             <div className="bg-white retro-border p-4">
//               <h2 className="font-black uppercase text-sm mb-4 border-b-2 border-black pb-2">
//                 [ DIRECTORIES ]
//               </h2>

//               <button
//                 onClick={() => setCurrentFolderId("all")}
//                 className={`w-full flex items-center justify-between px-3 py-2 mb-2 font-bold uppercase text-sm transition-all ${
//                   currentFolderId === "all"
//                     ? "bg-black text-yellow-400"
//                     : "bg-neutral-100 hover:bg-neutral-200 border-2 border-black"
//                 }`}
//               >
//                 <div className="flex items-center gap-2">
//                   <span>&gt;</span>
//                   <span>ALL FILES</span>
//                 </div>
//                 <span className="bg-yellow-400 text-black px-2 text-xs">
//                   {documents.length}
//                 </span>
//               </button>

//               <button className="w-full flex items-center justify-between px-3 py-2 mb-4 font-bold uppercase text-sm bg-neutral-100 hover:bg-neutral-200 border-2 border-black transition-all">
//                 <div className="flex items-center gap-2">
//                   <Star className="w-4 h-4" />
//                   <span>STARRED</span>
//                 </div>
//                 <span className="bg-yellow-400 text-black px-2 text-xs">
//                   {documents.filter((d) => d.isFavorite).length}
//                 </span>
//               </button>

//               <div className="border-t-2 border-dashed border-black my-4" />

//               {folders
//                 .filter((f) => f.id !== "all")
//                 .map((folder) => (
//                   <div
//                     key={folder.id}
//                     className={`group flex items-center justify-between px-3 py-2 mb-2 font-bold uppercase text-sm cursor-pointer transition-all ${
//                       currentFolderId === folder.id
//                         ? "bg-black text-yellow-400"
//                         : "bg-neutral-100 hover:bg-neutral-200 border-2 border-black"
//                     }`}
//                     onClick={() => setCurrentFolderId(folder.id)}
//                   >
//                     <div className="flex items-center gap-2">
//                       {currentFolderId === folder.id ? (
//                         <FolderOpen className="w-4 h-4" />
//                       ) : (
//                         <Folder className="w-4 h-4" />
//                       )}
//                       <span className="text-xs">{folder.name}</span>
//                     </div>
//                     <div className="flex items-center gap-1">
//                       <span className="bg-yellow-400 text-black px-2 text-xs">
//                         {getCanvasCount(folder.id)}
//                       </span>
//                       <button
//                         onClick={(e) => handleDeleteFolder(folder.id, e)}
//                         className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500 hover:text-white transition-all"
//                       >
//                         <Trash2 className="w-3 h-3" />
//                       </button>
//                     </div>
//                   </div>
//                 ))}

//               {showNewFolderInput ? (
//                 <input
//                   type="text"
//                   placeholder="FOLDER NAME..."
//                   value={newFolderName}
//                   onChange={(e) => setNewFolderName(e.target.value)}
//                   onKeyDown={(e) => {
//                     if (e.key === "Enter") handleCreateFolder();
//                     if (e.key === "Escape") setShowNewFolderInput(false);
//                   }}
//                   onBlur={handleCreateFolder}
//                   autoFocus
//                   className="w-full px-3 py-2 border-2 border-black bg-white text-sm font-bold uppercase placeholder-neutral-400 focus:outline-none focus:bg-yellow-100"
//                 />
//               ) : (
//                 <button
//                   onClick={() => setShowNewFolderInput(true)}
//                   className="w-full flex items-center gap-2 px-3 py-2 font-bold uppercase text-sm bg-yellow-400 hover:bg-yellow-500 border-2 border-black transition-all"
//                 >
//                   <Plus className="w-4 h-4" />
//                   <span>NEW FOLDER</span>
//                 </button>
//               )}
//             </div>
//           </aside>

//           {/* RIGHT CONTENT */}
//           <main>
//             <div className="flex items-center justify-between mb-6 bg-neutral-200 border-2 border-black px-4 py-3">
//               <div>
//                 <h2 className="text-2xl font-black uppercase">
//                   {currentFolder?.name || "ALL CANVASES"}
//                 </h2>
//                 <p className="text-xs text-neutral-600 uppercase font-bold mt-1">
//                   // {filteredDocs.length}{" "}
//                   {filteredDocs.length === 1 ? "ITEM" : "ITEMS"} FOUND
//                 </p>
//               </div>
//             </div>

//             {filteredDocs.length > 0 ? (
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
//                 {filteredDocs.map((doc) => {
//                   return (
//                     <div
//                       key={doc.id}
//                       onMouseEnter={() => setIsHovered(doc.id)}
//                       onMouseLeave={() => setIsHovered(null)}
//                       className="group relative"
//                     >
//                       <button
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           setContextMenu({
//                             x: e.clientX,
//                             y: e.clientY,
//                             canvasId: doc.id,
//                           });
//                         }}
//                         className="absolute top-2 right-2 z-20 retro-button w-8 h-8 bg-white hover:bg-yellow-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
//                       >
//                         <MoreVertical className="w-4 h-4" />
//                       </button>

//                       <div className="retro-card bg-white overflow-hidden">
//                         {/* Thumbnail */}
//                         <div className="relative h-40 bg-neutral-200 border-b-3 border-black overflow-hidden">
//                           {doc.thumbnail ? (
//                             <img
//                               src={doc.thumbnail}
//                               alt={doc.title}
//                               className="w-full h-full object-cover"
//                             />
//                           ) : (
//                             <div className="flex items-center justify-center h-full">
//                               <LayoutGrid
//                                 size={40}
//                                 className="text-neutral-400"
//                                 strokeWidth={2}
//                               />
//                             </div>
//                           )}

//                           <div
//                             className={`absolute inset-0 bg-yellow-400 flex items-center justify-center gap-3 transition-all duration-200 ${
//                               isHovered === doc.id
//                                 ? "opacity-100"
//                                 : "opacity-0 pointer-events-none"
//                             }`}
//                           >
//                             <button
//                               onClick={(e) => handleDeleteDocument(doc.id, e)}
//                               className="retro-button w-12 h-12 bg-white hover:bg-red-500 hover:text-white flex items-center justify-center"
//                             >
//                               <Trash2 className="w-5 h-5" />
//                             </button>
//                             <button
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 window.open(`/Editor?id=${doc.id}`, "_blank");
//                               }}
//                               className="retro-button w-12 h-12 bg-black text-yellow-400 hover:bg-yellow-500 hover:text-black flex items-center justify-center"
//                             >
//                               <CircleArrowOutUpRight className="w-5 h-5" />
//                             </button>
//                           </div>
//                         </div>

//                         <div className="p-4 bg-white">
//                           <h3 className="font-black uppercase truncate mb-2 text-sm">
//                             {doc.title || "UNTITLED.CANVAS"}
//                           </h3>
//                           <div className="flex items-center gap-2 text-neutral-600 text-xs font-bold">
//                             <Clock className="w-3 h-3" />
//                             <span>
//                               {new Date(doc.updateAt).toLocaleDateString()}
//                             </span>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             ) : (
//               <div className="text-center py-20 bg-white retro-border">
//                 <div className="w-24 h-24 mx-auto mb-6 bg-yellow-400 border-4 border-black flex items-center justify-center">
//                   <Folder size={40} className="text-black" strokeWidth={3} />
//                 </div>
//                 <h3 className="text-2xl font-black uppercase mb-2">
//                   {searchQuery ? "NO RESULTS" : "EMPTY DIRECTORY"}
//                 </h3>
//                 <p className="text-neutral-600 font-bold uppercase text-sm">
//                   {searchQuery
//                     ? "// TRY DIFFERENT KEYWORDS"
//                     : "// CREATE YOUR FIRST CANVAS"}
//                 </p>
//               </div>
//             )}
//           </main>
//         </div>
//       </div>

//       {/* CONTEXT MENU FOR MOVING TO FOLDER */}
//       {contextMenu && (
//         <>
//           <div
//             className="fixed inset-0 z-40"
//             onClick={() => setContextMenu(null)}
//           >
//             <div
//               style={{ top: contextMenu.y, left: contextMenu.x }}
//               className="fixed z-50 bg-white retro-border p-2 min-w-[200px]"
//             >
//               <div className="font-black uppercase text-xs mb-2 pb-2 border-b-2 border-black flex items-center gap-2">
//                 <FolderInput className="w-4 h-4" />
//                 MOVE TO FOLDER
//               </div>
//               {folders.map((folder) => (
//                 <button
//                   key={folder.id}
//                   onClick={() => moveToFolder(contextMenu.canvasId, folder.id)}
//                   className="w-full text-left px-3 py-2 hover:bg-yellow-400 font-bold uppercase text-sm flex items-center gap-2 transition-colors"
//                 >
//                   {folder.id === "all" ? (
//                     <LayoutGrid className="w-4 h-4" />
//                   ) : (
//                     <Folder className="w-4 h-4" />
//                   )}
//                   <span className="">{folder.name}</span>
//                 </button>
//               ))}
//             </div>
//           </div>
//         </>
//       )}

//       <button
//         onClick={handleTab}
//         className="

//         fixed bottom-8 right-8 retro-button bg-yellow-400 hover:bg-yellow-500 px-8 py-4 font-black uppercase flex items-center gap-3 text-lg z-50"
//       >
//         <Plus className="w-6 h-6" strokeWidth={3} />
//         <span>NEW CANVAS</span>
//         <Sparkles className="w-5 h-5" />
//       </button>
//     </div>
//   );
// };

// export default DashboardWithFolders;

import Dashboard from "./Dashboard/Dashboard";

const page = () => {
  return (
    <>
      <Dashboard />
    </>
  );
};

export default page;
