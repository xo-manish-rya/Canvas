"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  LayoutGrid,
  Plus,
  Folder,
  FolderOpen,
  Star,
  FolderInput,
  Trash2,
  Sparkle,
  Menu,
  X,
} from "lucide-react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  pointerWithin,
  MouseSensor,
  useSensor,
  useSensors,
  TouchSensor,
} from "@dnd-kit/core";
import Header from "@/components/Layout/Header/Header";
import CanvasCard from "@/components/custom/CanvasCard";
import DraggableCanvasCard from "@/components/custom/DraggableCanvasCard/DraggableCanvasCard";
import DroppableFolder from "@/components/custom/DroppableFolder/DroppableFolder";
import DroppableAllFiles from "@/components/custom/DroppableAllFiles/DroppableAllFiles";
import { useFolders } from "@/hooks/useFolders";
import { useCanvases } from "@/hooks/useCanvases";
import { Canvas } from "@/interface";
import Loader2 from "@/components/custom/Loader2/Loader2";

const Dashboard = () => {
  const { data: session } = useSession();
  const router = useRouter();

  const [currentFolderId, setCurrentFolderId] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isHovered, setIsHovered] = useState<string | null>(null);
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [activeCanvas, setActiveCanvas] = useState<Canvas | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    canvasId: string;
  } | null>(null);

  const {
    folders,
    loading: foldersLoading,
    createFolder,
    deleteFolder,
  } = useFolders();
  const {
    canvases,
    loading: canvasesLoading,
    createCanvas,
    deleteCanvas,
    moveToFolder,
    removeFromFolder,
  } = useCanvases();

  const isLoading = foldersLoading || canvasesLoading;

  // const canvases: Canvas[] = useSelector((state: RootState) =>
  //   state.dataSlice.folders
  //     .filter((f) => f.id !== "all")
  //     .flatMap((f) => f.canvases),
  // );

  const currentFolder = folders.find((f) => f.id === currentFolderId);

  const filteredDocs = canvases.filter((doc) => {
    const matchesSearch = doc.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesFolder =
      currentFolderId === "all" || doc.folderId === currentFolderId;
    return matchesSearch && matchesFolder;
  });

  const getCanvasCount = (folderId: string) =>
    folderId === "all"
      ? canvases.length
      : canvases.filter((d) => d.folderId === folderId).length;

  const handleNewCanvas = async () => {
    if (!session) {
      sessionStorage.setItem("openNewCanvas", "true");
      sessionStorage.setItem("newCanvasFolderId", currentFolderId);
      router.push("/login");
      return;
    }
    const id = await createCanvas(currentFolderId);
    if (id) window.open(`/Editor?id=${id}`, "_blank");
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    await createFolder(newFolderName);
    setNewFolderName("");
    setShowNewFolderInput(false);
  };

  const handleDeleteFolder = async (folderId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    if (!confirm("Delete this folder? Canvases will move to 'All Canvases'"))
      return;
    await deleteFolder(folderId);
    setCurrentFolderId("all");
  };

  //* dnd-kit handlers
  const handleDragStart = (event: DragStartEvent) => {
    const canvas = canvases.find((c) => c.id === event.active.id);
    setActiveCanvas(canvas || null);
  };
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCanvas(null);

    if (!over) return;
    if (active.id === over.id) return;

    const canvasId = active.id as string;
    const targetFolderId = over.id as string;

    await moveToFolder(canvasId, targetFolderId);
  };

  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: {
      distance: 8,
    },
  });
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: {
      distance: 200,
      tolerance: 5,
    },
  });
  const sensors = useSensors(mouseSensor, touchSensor);

  const SidebarContent = () => {
    return (
      <>
        <div className="bg-yellow-400 retro-border p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="font-neueUltraBold uppercase text-sm">
              System Info
            </span>
            <div className="w-2 h-2 bg-green-500 rounded-full blink" />
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between font-neueRegular border-b-2 border-black pb-1">
              <span>TOTAL:</span>
              <span className="bg-black text-yellow-400 px-2">
                {canvases.length}
              </span>
            </div>
            <div className="flex justify-between font-neueRegular">
              <span>FOLDERS:</span>
              <span className="bg-black text-yellow-400 px-2">
                {folders.length - 1}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white retro-border p-4">
          <h2 className="uppercase font-neueUltraBold text-sm mb-4 border-b-2 border-black pb-2">
            [ DIRECTORIES ]
          </h2>

          <DroppableAllFiles
            isActive={currentFolderId === "all"}
            count={canvases.length}
            onClick={() => {
              setCurrentFolderId("all");
              setSidebarOpen(false);
            }}
          />

          <button className="w-full flex items-center justify-between px-3 py-2 mb-4 font-neueLight uppercase text-sm bg-neutral-100 hover:bg-neutral-200 border-2 border-black transition-all">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4" />
              <span>STARRED</span>
            </div>
            <span className="bg-yellow-400 text-black px-2 text-xs">
              {canvases.filter((d) => d.isFavorite).length}
            </span>
          </button>

          <div className="border-t-2 border-dashed border-black my-4" />

          {folders
            .filter((f) => f.id !== "all")
            .map((folder) => (
              <DroppableFolder
                key={folder.id}
                id={folder.id}
                name={folder.name}
                isActive={currentFolderId === folder.id}
                count={getCanvasCount(folder.id)}
                onClick={() => {
                  setCurrentFolderId(folder.id);
                  setSidebarOpen(false);
                }}
                onDelete={(e) => handleDeleteFolder(folder.id, e)}
              />
            ))}

          {showNewFolderInput ? (
            <input
              type="text"
              placeholder="FOLDER NAME..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateFolder();
                if (e.key === "Escape") setShowNewFolderInput(false);
              }}
              onBlur={handleCreateFolder}
              autoFocus
              className="w-full px-3 py-2 border-2 border-black bg-white text-sm uppercase placeholder-neutral-400 focus:outline-none focus:bg-yellow-100"
            />
          ) : (
            <button
              onClick={() => setShowNewFolderInput(true)}
              className="w-full flex items-center gap-2 px-3 py-2 font-neueUltraBold uppercase text-sm bg-yellow-500 border-2 border-black transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>NEW FOLDER</span>
            </button>
          )}
        </div>
      </>
    );
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="min-h-screen bg-neutral-100">
        <style>{`
        .retro-border { border: 3px solid #000; box-shadow: 6px 6px 0 #000; }
        .retro-button { border: 2px solid #000; box-shadow: 4px 4px 0 #000; transition: all 0.1s; }
        .retro-button:hover { transform: translate(2px, 2px); box-shadow: 2px 2px 0 #000; }
        .retro-button:active { transform: translate(4px, 4px); box-shadow: 0 0 0 #000; }
        .retro-card { border: 3px solid #000; box-shadow: 6px 6px 0 #000; transition: all 0.2s; }
        .retro-card:hover { transform: translate(-2px, -2px); box-shadow: 8px 8px 0 #000; }
        @keyframes blink { 0%,50%,100%{opacity:1;} 25%,75%{opacity:0;} }
        .blink { animation: blink 1s infinite; }
      `}</style>
        <Header
          onChange={(value) => setSearchQuery(value)}
          onClick={() => setCurrentFolderId("all")}
          value={searchQuery}
          searchBar={true}
          currentFolder={currentFolder}
        />

        <div className="lg:hidden fixed bottom-24 right-4 z-50">
          <button
            onClick={() => setSidebarOpen(true)}
            className="retro-button bg-white w-12 h-12 flex items-center justify-center"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg-hidden">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setSidebarOpen(false)}
            />

            {/* drawer */}
            <div className="absolute left-0 top-0 h-full w-[300px] bg-neutral-100 overflow-y-auto p-4 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-neueUltraBold uppercase text-sm">
                  Directories
                </span>
                <button className="retro-button w-8 h-8 bg-white flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <SidebarContent />
            </div>
          </div>
        )}

        <div className="max-w-[1600px] mx-auto px-8 py-8mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="lg:grid lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr] gap-8">
            {/* SIDEBAR */}

            <aside className="hidden lg:block space-y-4">
              <SidebarContent />
            </aside>

            {/* MAIN CONTENT */}
            <main>
              <div className="flex items-center justify-between mb-6 bg-neutral-200 border-2 border-black px-4 py-3">
                <div>
                  <h2 className="text-2xl font-neueRegular">
                    {currentFolder?.name || "ALL CANVASES"}
                  </h2>
                  <p className="text-xs text-neutral-600 font-neueRegular mt-1">
                    {filteredDocs.length}{" "}
                    {filteredDocs.length === 1 ? "ITEM" : "ITEMS"} FOUND
                  </p>
                </div>
              </div>

              {activeCanvas && (
                <div className="flex items-center gap-2 text-xs font-neueRegular bg-yellow-400 border-2 border-black px-3 py-2 animate-pulse">
                  <FolderInput className="w-4 h-4" />
                  <span>Drag to a folder in the sidebar</span>
                </div>
              )}

              {isLoading ? (
                <div className="h-full flex items-center justify-center py-20 bg-white">
                  {/* <div className="w-full h-full bg-red-600"> */}
                  <Loader2 />
                  {/* </div> */}
                </div>
              ) : filteredDocs.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredDocs.map((doc) => (
                    <DraggableCanvasCard
                      key={doc.id}
                      doc={doc}
                      isHovered={isHovered === doc.id}
                      onMouseEnter={() => setIsHovered(doc.id)}
                      onMouseLeave={() => setIsHovered(null)}
                      onDelete={(e) => {
                        e.stopPropagation();
                        if (confirm("Delete this canvas?"))
                          deleteCanvas(doc.id);
                      }}
                      onContextMenu={(e) => {
                        e.stopPropagation();
                        setContextMenu({
                          x: e.clientX,
                          y: e.clientY,
                          canvasId: doc.id,
                        });
                      }}
                      onRemoveFromFolder={
                        doc.folderId
                          ? (e) => {
                              e.stopPropagation();
                              if (confirm("Remove from folder?"))
                                removeFromFolder(doc.id);
                            }
                          : undefined
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white retro-border">
                  <div className="w-24 h-24 mx-auto mb-6 bg-yellow-400 border-4 border-black flex items-center justify-center">
                    <Folder size={40} className="text-black" strokeWidth={3} />
                  </div>
                  <h3 className="text-2xl font-neueRegular uppercase mb-2">
                    {searchQuery ? "NO RESULTS" : "EMPTY DIRECTORY"}
                  </h3>
                  <p className="text-neutral-600 font-neueRegular uppercase text-sm">
                    {searchQuery
                      ? "// TRY DIFFERENT KEYWORDS"
                      : "// CREATE YOUR FIRST CANVAS"}
                  </p>
                </div>
              )}
            </main>
          </div>
        </div>

        {/* CONTEXT MENU */}
        {contextMenu && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setContextMenu(null)}
          >
            <div
              style={{ top: contextMenu.y, left: contextMenu.x }}
              className="fixed z-50 bg-white retro-border p-2 min-w-[200px]"
            >
              <div className="font-neueUltraBold uppercase text-xs mb-2 pb-2 border-b-2 border-black flex items-center gap-2">
                <FolderInput className="w-4 h-4" />
                MOVE TO FOLDER
              </div>
              {folders.map((folder) => (
                <button
                  key={folder.id}
                  onClick={() => {
                    moveToFolder(contextMenu.canvasId, folder.id);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-yellow-400 font-neueRegular uppercase text-xs flex items-center gap-2 transition-colors"
                >
                  {folder.id === "all" ? (
                    <LayoutGrid className="w-4 h-4" />
                  ) : (
                    <Folder className="w-4 h-4" />
                  )}
                  <span className="">{folder.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <DragOverlay>
          {activeCanvas ? (
            <div className="opacity-50 rotate-2 scale-105">
              <CanvasCard
                doc={activeCanvas}
                isHovered={false}
                onMouseEnter={() => {}}
                onMouseLeave={() => {}}
                onDelete={() => {}}
                onContextMenu={() => {}}
              />
            </div>
          ) : null}
        </DragOverlay>

        <button
          onClick={handleNewCanvas}
          className="cursor-pointer fixed bottom-8 right-8 retro-button bg-yellow-400 hover:bg-yellow-500 px-8 py-4 font-neueUltraBold flex items-center gap-3 text-lg z-50"
        >
          <Plus className="w-6 h-6" strokeWidth={3} />
          <span>
            {currentFolderId !== "all"
              ? `New Canvas in ${currentFolder?.name}`
              : "New Canvas"}
          </span>
          <Sparkle className="w-5 h-5" />
        </button>
      </div>
    </DndContext>
  );
};

export default Dashboard;
