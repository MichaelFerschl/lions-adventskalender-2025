'use client';

import { DndContext, DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useState } from 'react';
import { useStore } from '@/lib/store';

interface DndProviderProps {
  children: React.ReactNode;
}

export function DndProvider({ children }: DndProviderProps) {
  const { movePrize, calendarDays } = useStore();
  const [draggedPrizeId, setDraggedPrizeId] = useState<string | null>(null);
  const [originalDayTag, setOriginalDayTag] = useState<number | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    const prizeId = event.active.id as string;
    setDraggedPrizeId(prizeId);

    // Finde den Original-Tag des Preises
    for (const day of calendarDays) {
      const prize = day.zugewiesenePreise.find(p => p.id === prizeId);
      if (prize) {
        setOriginalDayTag(day.tag);
        console.log('🎯 Drag Start:', {
          preis: prize.firma,
          vonTag: day.tag
        });
        break;
      }
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    console.log('🏁 DragEnd Event:', {
      active: active?.id,
      over: over?.id,
      originalDayTag
    });

    // Reset states SOFORT am Anfang
    const currentOriginalDayTag = originalDayTag;
    setDraggedPrizeId(null);
    setOriginalDayTag(null);

    if (!over) {
      console.log('⚠️ Kein Drop-Ziel - abgebrochen');
      return;
    }

    const prizeId = active.id as string;
    const targetId = over.id as string;

    // Extract day number from "day-X" format
    if (!targetId.startsWith('day-')) {
      console.log('⚠️ Drop-Ziel ist kein Tag - ignoriert');
      return;
    }

    const targetDayTag = parseInt(targetId.replace('day-', ''), 10);

    console.log('📊 Drop-Analyse:', {
      prizeId,
      originalTag: currentOriginalDayTag,
      targetTag: targetDayTag,
      gleicherTag: currentOriginalDayTag === targetDayTag
    });

    // ✅ KRITISCH: Prüfe ob gleicher Tag BEVOR movePrize aufgerufen wird!
    if (currentOriginalDayTag === targetDayTag) {
      console.log('🚫 DROP VERHINDERT - Gleicher Tag!', {
        tag: currentOriginalDayTag
      });
      return;  // NICHTS tun - movePrize wird NICHT aufgerufen!
    }

    console.log('✅ DROP ERLAUBT - Verschiebe:', {
      von: currentOriginalDayTag,
      nach: targetDayTag
    });

    movePrize(prizeId, targetDayTag);
  };

  return (
    <DndContext
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {children}
    </DndContext>
  );
}
