'use client';

import { useDroppable } from '@dnd-kit/core';
import { CalendarDay } from '@/lib/types';
import { PrizeCard } from './PrizeCard';
import { Calendar, Sparkles } from 'lucide-react';

interface CalendarDayCardProps {
  day: CalendarDay;
}

export function CalendarDayCard({ day }: CalendarDayCardProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `day-${day.tag}`,
  });

  // Anzahl der EINTRÄGE (nicht Summe der Mengen!)
  const entryCount = day.zugewiesenePreise.length;

  // Für Füllstand-Anzeige: Verwende Einträge vs. ideale Anzahl
  const fillPercentage = (entryCount / day.idealeAnzahl) * 100;

  // Status Logic
  let statusColor = 'from-green-500 to-emerald-500';
  let statusBg = 'bg-green-50/50';
  let statusBorder = 'border-green-200';
  let statusText = 'text-green-700';

  if (entryCount === 0) {
    statusColor = 'from-gray-400 to-gray-500';
    statusBg = 'bg-gray-50/50';
    statusBorder = 'border-gray-200';
    statusText = 'text-gray-600';
  } else if (entryCount > day.maxZeilen) {
    statusColor = 'from-red-500 to-rose-500';
    statusBg = 'bg-red-50/50';
    statusBorder = 'border-red-300';
    statusText = 'text-red-700';
  } else if (entryCount > day.idealeAnzahl) {
    statusColor = 'from-orange-500 to-amber-500';
    statusBg = 'bg-orange-50/50';
    statusBorder = 'border-orange-300';
    statusText = 'text-orange-700';
  }

  const isChristmasEve = day.tag === 24;

  return (
    <div
      ref={setNodeRef}
      className={`
        relative rounded-2xl overflow-hidden
        transition-all duration-300 ease-out
        ${isChristmasEve ? 'glass-card-dark' : 'glass-card'}
        ${isOver ? 'ring-4 ring-lions-blue/50 scale-[1.02] shadow-premium-lg' : 'shadow-premium'}
        ${isChristmasEve ? 'border-2 border-lions-gold/30' : `border ${statusBorder}`}
        animate-scale-in
        hover:shadow-premium-lg
      `}
      style={{ animationDelay: `${day.tag * 30}ms` }}
    >
      {/* Christmas Eve Sparkle Effect */}
      {isChristmasEve && (
        <div className="absolute top-2 right-2 animate-pulse">
          <Sparkles className="w-6 h-6 text-lions-gold" />
        </div>
      )}

      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gray-200/50">
        <div
          className={`h-full bg-gradient-to-r ${statusColor} transition-all duration-500 ease-out`}
          style={{ width: `${Math.min(fillPercentage, 100)}%` }}
        />
      </div>

      <div className="p-5 pt-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`
              flex items-center justify-center w-12 h-12 rounded-xl
              ${isChristmasEve
                ? 'bg-gradient-to-br from-lions-gold to-amber-500'
                : 'bg-gradient-to-br from-lions-blue to-blue-600'}
              shadow-lg
            `}>
              {isChristmasEve ? (
                <span className="text-2xl">🎄</span>
              ) : (
                <Calendar className="w-6 h-6 text-white" />
              )}
            </div>

            <div>
              <div className={`
                font-bold text-lg leading-tight
                ${isChristmasEve ? 'text-lions-gold' : 'text-lions-blue'}
              `}>
                {day.tag}. Dezember
              </div>
              {isChristmasEve && (
                <div className="text-xs font-semibold text-lions-gold/80 mt-0.5">
                  Heiligabend
                </div>
              )}
            </div>
          </div>

          {/* Capacity Badge */}
          <div className={`
            px-3 py-1.5 rounded-lg text-xs font-bold
            ${statusBg} ${statusText} border ${statusBorder}
          `}>
            {entryCount}/{day.maxZeilen}
            <span className="text-xs opacity-60 ml-1">
              (ideal {day.idealeAnzahl})
            </span>
          </div>
        </div>

        {/* Drop Zone */}
        <div className={`
          space-y-2 min-h-[120px] rounded-xl p-3
          transition-all duration-300
          ${isOver ? 'bg-lions-blue/10 border-2 border-dashed border-lions-blue' : 'bg-white/30 border-2 border-dashed border-transparent'}
        `}>
          {entryCount === 0 ? (
            <div className="flex flex-col items-center justify-center h-[120px] text-center">
              <div className={`
                w-16 h-16 rounded-full mb-3 flex items-center justify-center
                ${isOver ? 'bg-lions-blue/20' : 'bg-gray-100'}
                transition-colors duration-300
              `}>
                <Calendar className={`w-8 h-8 ${isOver ? 'text-lions-blue' : 'text-gray-400'}`} />
              </div>
              <p className="text-sm text-gray-500 font-medium">
                {isOver ? 'Hier ablegen' : 'Preise hierher ziehen'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {day.zugewiesenePreise.map((prize, index) => (
                <div
                  key={prize.id}
                  className="animate-slide-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <PrizeCard prize={prize} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
