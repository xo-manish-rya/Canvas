import {
  CircleArrowOutUpRight,
  Trash2,
  LayoutGrid,
  Clock,
  MoreVertical,
  FolderMinus,
} from "lucide-react";
import { Canvas } from "@/interface";

type Props = {
  doc: Canvas;
  isHovered: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onDelete: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onRemoveFromFolder?: (e: React.MouseEvent) => void;
};

const CanvasCard = ({
  doc,
  isHovered,
  onMouseEnter,
  onMouseLeave,
  onDelete,
  onContextMenu,
  onRemoveFromFolder,
}: Props) => {
  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`group relative transition-opacity`}
    >
      <button
        onClick={onContextMenu}
        className="absolute top-2 right-2 z-20 retro-button w-8 h-8 bg-white hover:bg-yellow-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {doc.folderId && onRemoveFromFolder && (
        <button
          onClick={onRemoveFromFolder}
          className="absolute top-2 left-2 z-20 retro-button w-8 h-8 bg-white hover:bg-orange-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          title="Remove from folder"
        >
          <FolderMinus />
        </button>
      )}

      <div className="retro-card bg-white overflow-hidden">
        <div className="relative h-40 bg-neutral-200 border-b-3 border-black overflow-hidden">
          {doc.thumbnail ? (
            <img
              src={doc.thumbnail}
              alt={doc.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <LayoutGrid
                size={40}
                className="text-neutral-400"
                strokeWidth={2}
              />
            </div>
          )}

          <div
            className={`absolute inset-0 bg-yellow-400 flex items-center justify-center gap-3 transition-all duration-200 ${isHovered ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          >
            <button
              onClick={onDelete}
              className="retro-button cursor-pointer w-12 h-12 bg-white hover:bg-red-500 hover:text-white flex items-center justify-center"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button
              className="retro-button cursor-pointer w-12 h-12 bg-white hover:bg-red-500 hover:text-white flex items-center justify-center"
              onClick={(e) => {
                e.stopPropagation();
                window.open(`/Editor?id=${doc.id}`, "_blank");
              }}
            >
              <CircleArrowOutUpRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="p-4 bg-white">
          <h3 className=" font-neueUltraBold uppercase truncate mb-2 text-sm">
            {doc.title || "UNTITLED.CANVAS"}
          </h3>

          {/* show folder name if inside one */}
          {doc.folder?.name && (
            <div className="flex *:**:items-center gap-1 text-yellow-600 text-xs font-bold mb-1">
              <LayoutGrid className="w-5 h-5" />
              <span>{doc.folder.name}</span>
            </div>
          )}

          <div className="flex items-center gap-2 text-neutral-600 text-xs">
            <Clock className="w-3 h-3" />

            <span className="font-neueRegular">
              {new Date(doc.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CanvasCard;
