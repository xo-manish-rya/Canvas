import React from "react";
import { Star, FolderOpen, Folder } from "lucide-react";

type CanvasDoc = {
  id: string;
  title: string;
  content: string;
  thumbnail?: string;
  updateAt: number;
  folderId?: string;
  isFavorite?: boolean;
};

type Folder = {
  id: string;
  name: string;
  createdAt: number;
};

interface Props {
  onChange: (value: string) => void;
  onClick: () => void;
  value: string;
  documents: CanvasDoc[];
  folders: Folder[];
  currentFolderId: string;
  currentFolder: Folder | undefined;
}

const Leftbar = ({
  onChange,
  onClick,
  value,
  documents,
  folders,
  currentFolderId,
  currentFolder,
}: Props) => {
  return (
    <aside className="space-y-4">
      <div className="bg-yellow-400 retro-border p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="font-black uppercase text-sm">System Info</span>
          <div className="w-2 h-2 bg-green-500 rounded-full blink" />
        </div>
        <div className="space-y-2 text-sm font-bold">
          <div className="flex justify-between border-b-2 border-black pb-1">
            <span>TOTAL:</span>
            <span className="bg-black text-yellow-400 px-2">
              {documents.length}
            </span>
          </div>
          <div className="flex justify-between">
            <span>FOLDERS:</span>
            <span className="bg-black text-yellow-400 px-2">
              {folders.length - 1}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white retro-border p-4">
        <h2 className="font-black uppercase text-sm mb-4 border-b-2 border-black pb-2">
          [ DIRECTORIES ]
        </h2>

        <button
          onClick={onClick}
          className={`w-full flex items-center justify-between px-3 py-2 py-3 mb-2 font-bold uppercase text-sm transition-all ${
            currentFolderId === "all"
              ? "bg-black text-yellow-400"
              : "bg-neutral-100 hover:bg-neutral-200 border-2 border-black"
          } `}
        >
          <div className="flex items-center gap-2">
            <span>&gt;</span>
            <span>ALL FILES</span>
          </div>
          <span className="bg-yellow-400 text-black px-2 text-xs">
            {documents.length}
          </span>
        </button>

        <button className="w-full flex items-center justify-between px-3 py-2 mb-4 font-bold uppercase text-sm bg-neutral-100 hover:bg-neutral-200 border-2 border-black transition-all">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4" />
            <span>STARRED</span>
          </div>
          <span className="bg-yellow-400 text-black px-2 text-xs">
            {documents.filter((d) => d.isFavorite).length}
          </span>
        </button>

        <div className="border-t-2 border-dashed border-black my-4">
          {folders
            .filter((f) => f.id !== "all")
            .map((folder) => (
              <div
                key={folder.id}
                className={`group flex items-center justify-between px-3 py-2 mb-2 font-bold uppercase text-sm cursor-pointer transition-all
                    ${
                      currentFolderId === folder.id
                        ? "bg-black text-yellow-400"
                        : "bg-neutral-100 hover:bg-neutral-200 border-2 border-black"
                    } `}
                onClick={() => onClick}
              >
                <div className="flex items-center gap-2">
                  {currentFolderId === folder.id ? (
                    <Folder className="w-4 h-4" />
                  ) : (
                    <Folder className="w-4 h-4" />
                  )}
                  <span className="text-xs">{folder.name}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="bg-yellow-400 text-black px-2 text-xs"></span>
                </div>
              </div>
            ))}
        </div>
      </div>
    </aside>
  );
};

export default Leftbar;
