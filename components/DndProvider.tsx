'use client';

import { DndContext, DragEndEvent } from '@dnd-kit/core';
import { useStore } from '@/lib/store';

interface DndProviderProps {
  children: React.ReactNode;
}

export function DndProvider({ children }: DndProviderProps) {
  const { movePrize } = useStore();

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const prizeId = active.id as string;
    const targetId = over.id as string;

    // Extract day number from "day-X" format
    if (targetId.startsWith('day-')) {
      const dayTag = parseInt(targetId.replace('day-', ''), 10);
      movePrize(prizeId, dayTag);
    }
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      {children}
    </DndContext>
  );
}
