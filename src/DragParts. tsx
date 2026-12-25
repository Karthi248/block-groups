import type { ReactNode } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";

type DraggableItemProps = {
  name: string;
  children: ReactNode;
  onClick: () => void;
  onHover: (hovering: boolean) => void;
};

// one food that can be picked up with the mouse or a finger
export function DraggableItem({ name, children, onClick, onHover }: DraggableItemProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `item:${name}` });
  return (
    <div
      ref={setNodeRef}
      className="dg-draggable"
      style={{ opacity: isDragging ? 0.3 : 1 }}
      onClick={onClick}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      {...attributes}
      {...listeners}
    >
      {children}
    </div>
  );
}

type DropZoneProps = { id: string; className: string; children: ReactNode };

// a place where foods can be dropped
export function DropZone({ id, className, children }: DropZoneProps) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={isOver ? `${className} dg-over` : className}>
      {children}
    </div>
  );
}
