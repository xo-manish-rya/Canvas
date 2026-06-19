import { useDroppable } from "@dnd-kit/core";
import { LayoutGrid } from "lucide-react";

type Props = {
  isActive: boolean;
  count: number;
  onClick: () => void;
};

const DroppableAllFiles = ({ isActive, count, onClick }: Props) => {
  const { setNodeRef, isOver } = useDroppable({ id: "all" });

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2 mb-2 font-neueLight uppercase text-sm transition-all cursor-pointer ${isActive ? "bg-black text-yellow-400" : "bg-neutral-100 hover:bg-neutral-200 border-2 border-black"} ${isOver ? "border-2 border-dashed border-yellow-500 bg-yellow-100" : ""}`}
    >
      <div className="flex items-center gap-2">
        <span>&gt;</span>
        <span className="uppercase font-neueLight">all files</span>

        {isOver && (
          <span className="text-xs font-neueUltraBold text-yellow-600 animate-pulse">
            Drop to remove from folder
          </span>
        )}
      </div>
      <span className="bg-yellow-400 text-black px-2 text-xs">{count}</span>
    </div>
  );
};

export default DroppableAllFiles;
