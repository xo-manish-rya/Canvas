import { useDroppable } from "@dnd-kit/core";
import { Folder, FolderOpen, Trash2, LayoutGrid } from "lucide-react";

type Props = {
  id: string;
  name: string;
  isActive: boolean;
  count: number;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
};

const DroppableFolder = ({
  id,
  name,
  isActive,
  count,
  onClick,
  onDelete,
}: Props) => {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      className={`group flex items-center justify-between px-3 py-2 mb-2 uppercase text-sm cursor-pointer transition-all
        ${isActive ? "bg-black text-yellow-400" : "bg-neutral-100 hover:bg-neutral-200 border-2 border-black"}
        ${isOver ? "border-2 border-dashed border-yellow-500 bg-yellow-100 scale-[1.02]" : ""}
      `}
    >
      <div className="flex items-center gap-2">
        {isOver ? (
          <FolderOpen className="w-4 h-4 text-yellow-600" />
        ) : isActive ? (
          <FolderOpen className="w-4 h-4" />
        ) : (
          <Folder className="w-4 h-4" />
        )}

        <span className="text-xs font-neueLight">{name}</span>
        {isOver && (
          <span className="text-xs font-neueBold text-yellow-600 animate-pulse">
            DROP HERE
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        <span
          className={`px-2 text-xs ${isActive ? "bg-yellow-400 text-black" : "bg-yellow-400 text-black"}`}
        >
          {count}
        </span>
        {onDelete && (
          <button
            onClick={onDelete}
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500 p-1 hover:bg-red-500 hover:text-white transition-all"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};

export default DroppableFolder;
