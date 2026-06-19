import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Canvas } from "@/interface";
import CanvasCard from "../CanvasCard";

type Props = {
  doc: Canvas;
  isHovered: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onDelete: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onRemoveFromFolder?: (e: React.MouseEvent) => void;
};

const DraggableCanvasCard = (props: Props) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: props.doc.id,
      data: { canvasId: props.doc.id },
    });

  const style = {
    transform: transform ? CSS.Transform.toString(transform) : undefined,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : "auto",
    position: "relative" as const,
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <CanvasCard {...props} />
    </div>
  );
};

export default DraggableCanvasCard;
