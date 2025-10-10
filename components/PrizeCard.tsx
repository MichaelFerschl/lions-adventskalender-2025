'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Award, Calendar, Sparkles, Package, Ticket } from 'lucide-react';
import { Prize } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/format';

interface PrizeCardProps {
  prize: Prize;
  isDragging?: boolean;
}

export function PrizeCard({ prize, isDragging = false }: PrizeCardProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: prize.id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        group relative overflow-hidden rounded-xl
        glass-card shadow-premium
        hover:shadow-premium-lg hover:scale-[1.02]
        transition-all duration-300 ease-out
        ${isDragging ? 'opacity-50 scale-95 rotate-3' : ''}
      `}
      title="Preise können nur verschoben werden. Nutzen Sie Drag & Drop zum Verschieben."
      {...attributes}
    >
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-lions-blue/5 via-transparent to-lions-gold/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Content */}
      <div className="relative p-4">
        <div className="flex items-start gap-3">
          {/* Drag Handle - NUR dieser Bereich ist draggable! */}
          <div
            {...listeners}
            className="flex-shrink-0 mt-1 p-1 rounded-lg bg-gray-100/50 group-hover:bg-lions-gold/20 transition-colors cursor-grab active:cursor-grabbing"
            title="Hier ziehen zum Verschieben"
          >
            <GripVertical className="w-4 h-4 text-gray-400 group-hover:text-lions-gold transition-colors" />
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            {/* Firma */}
            <div className="font-bold text-sm text-lions-blue truncate group-hover:text-lions-blue/80 transition-colors">
              {prize.firma}
            </div>

            {/* Bezeichnung */}
            <div className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
              {prize.bezeichnung}
            </div>

            {/* Footer: Wert & Badges */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              {/* Wert */}
              <div className="inline-flex items-center px-2.5 py-1 rounded-lg bg-gradient-to-r from-lions-gold/20 to-lions-gold/10 border border-lions-gold/30">
                <span className="text-sm font-bold text-lions-gold">
                  {formatCurrency(prize.wert)}
                </span>
              </div>

              {/* Anzahl Badge (wenn > 1) */}
              {prize.anzahl > 1 && (
                <Badge className="bg-lions-blue text-white border-0 text-xs px-2 py-0.5">
                  {prize.anzahl}×
                </Badge>
              )}

              {/* Hauptpreis Badge */}
              {prize.isHauptpreis && (
                <Badge className="bg-gradient-to-r from-lions-gold to-amber-500 text-white border-0 shadow-lg shadow-lions-gold/30 text-xs px-2 py-0.5">
                  <Award className="w-3 h-3 mr-1" />
                  Hauptpreis
                </Badge>
              )}

              {/* Wendler Badge */}
              {(prize.specialPlacement === 'wendler_week1' ||
                (prize.firma.toLowerCase().includes('wendler') && prize.firma.toLowerCase().includes('partyservice'))) && (
                <Badge variant="outline" className="text-xs border-red-300 text-red-700 bg-red-50 px-2 py-0.5">
                  <Calendar className="w-3 h-3 mr-1" />
                  Muss in Woche 1
                </Badge>
              )}

              {/* HINUNDHAIR Badge */}
              {prize.specialPlacement === 'hinundhair_distributed' && (
                <Badge variant="outline" className="text-xs border-purple-300 text-purple-700 bg-purple-50 px-2 py-0.5">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Verteilt
                </Badge>
              )}

              {/* Platzhalter Badge */}
              {prize.isPlaceholder && (
                <Badge variant="outline" className="text-xs text-gray-500 border-gray-300 px-2 py-0.5">
                  <Package className="w-3 h-3 mr-1" />
                  Platzhalter
                </Badge>
              )}
            </div>

            {/* Gewinnnummern */}
            {prize.winnerNumbers && prize.winnerNumbers.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-200/50">
                <div className="flex items-center gap-2 mb-2">
                  <Ticket className="w-3.5 h-3.5 text-lions-gold" />
                  <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                    Gewinner
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {prize.winnerNumbers.map((num, idx) => (
                    <span
                      key={idx}
                      className="
                        inline-flex items-center justify-center
                        min-w-[52px] px-2 py-1
                        text-xs font-bold text-white
                        bg-gradient-to-br from-lions-gold to-amber-500
                        rounded-md shadow-sm
                        border border-lions-gold/30
                      "
                    >
                      {num}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hover Border Effect */}
      <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-lions-gold/20 transition-colors pointer-events-none" />
    </div>
  );
}
