'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowLeft, Gift, Star, Calendar, Ticket } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CalendarDay } from '@/lib/types';

export default function PreviewPage() {
  const { calendarDays } = useStore();
  const router = useRouter();
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);
  const [openedDoors, setOpenedDoors] = useState<Set<number>>(new Set());

  const handleDoorClick = (day: CalendarDay) => {
    setSelectedDay(day);
    setOpenedDoors(prev => new Set([...prev, day.tag]));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lions-blue via-blue-700 to-blue-900 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <Button
            onClick={() => router.push('/')}
            variant="outline"
            className="glass-card border-white/30 text-white hover:border-lions-gold/50 hover:text-lions-gold"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Zurück
          </Button>

          <div className="text-center">
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">
              🎄 Adventskalender 2025 🎄
            </h1>
            <p className="text-white/80 text-lg">Lions Club Lauf</p>
          </div>

          <div className="w-24"></div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
          {calendarDays.map((day, index) => {
            const hasContent = day.zugewiesenePreise.length > 0;
            const isOpened = openedDoors.has(day.tag);
            const isDay24 = day.tag === 24;

            return (
              <div
                key={day.tag}
                className={`
                  relative aspect-square cursor-pointer
                  transition-all duration-500 transform
                  ${hasContent ? 'hover:scale-105' : 'opacity-50 cursor-not-allowed'}
                  animate-scale-in
                `}
                style={{ animationDelay: `${index * 30}ms` }}
                onClick={() => hasContent && handleDoorClick(day)}
              >
                {/* Door Card */}
                <div className={`
                  absolute inset-0 rounded-2xl
                  ${isDay24
                    ? 'bg-gradient-to-br from-lions-gold via-yellow-500 to-amber-600'
                    : 'bg-gradient-to-br from-red-600 via-red-700 to-red-800'
                  }
                  shadow-xl
                  flex flex-col items-center justify-center
                  border-4 border-white/20
                  ${hasContent ? 'hover:shadow-2xl hover:border-white/40' : ''}
                  ${isOpened ? 'opacity-70' : ''}
                `}>
                  {/* Day Number */}
                  <div className={`
                    text-4xl md:text-6xl font-bold text-white mb-2
                    ${isOpened ? 'opacity-50' : ''}
                  `}>
                    {day.tag}
                  </div>

                  {/* Icon */}
                  {isDay24 ? (
                    <Star className="w-8 h-8 md:w-10 md:h-10 text-white" />
                  ) : (
                    <Gift className={`w-6 h-6 md:w-8 md:h-8 text-white ${isOpened ? 'opacity-50' : ''}`} />
                  )}

                  {/* Prize Count Badge */}
                  {hasContent && (
                    <div className="absolute top-2 right-2 bg-white/90 rounded-full w-6 h-6 md:w-8 md:h-8 flex items-center justify-center">
                      <span className="text-xs md:text-sm font-bold text-red-600">
                        {day.zugewiesenePreise.reduce((sum, p) => sum + p.anzahl, 0)}
                      </span>
                    </div>
                  )}

                  {/* Opened Indicator */}
                  {isOpened && (
                    <div className="absolute inset-0 rounded-2xl bg-black/20 flex items-center justify-center">
                      <Calendar className="w-12 h-12 text-white/50" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Prize Dialog */}
      <Dialog open={!!selectedDay} onOpenChange={() => setSelectedDay(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-3">
              <div className={`
                w-12 h-12 rounded-xl flex items-center justify-center
                ${selectedDay?.tag === 24
                  ? 'bg-gradient-to-br from-lions-gold to-amber-600'
                  : 'bg-gradient-to-br from-red-600 to-red-800'
                }
                text-white font-bold text-xl
              `}>
                {selectedDay?.tag}
              </div>
              <div>
                {selectedDay?.tag === 24 ? '🎄 Heiligabend' : `${selectedDay?.tag}. Dezember 2025`}
              </div>
            </DialogTitle>
          </DialogHeader>

          {selectedDay && (
            <div className="space-y-4 mt-4">
              {/* Statistics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="glass-card p-4 rounded-xl">
                  <div className="text-sm text-gray-600 mb-1">Anzahl Preise</div>
                  <div className="text-2xl font-bold text-lions-blue">
                    {selectedDay.zugewiesenePreise.reduce((sum, p) => sum + p.anzahl, 0)}×
                  </div>
                </div>
                <div className="glass-card p-4 rounded-xl">
                  <div className="text-sm text-gray-600 mb-1">Gesamtwert</div>
                  <div className="text-2xl font-bold text-lions-gold">
                    {selectedDay.zugewiesenePreise.reduce((sum, p) => sum + (p.anzahl * p.wert), 0)}€
                  </div>
                </div>
              </div>

              {/* Prize List */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <Gift className="w-5 h-5 text-lions-blue" />
                  Preise
                </h3>

                {selectedDay.zugewiesenePreise.map((prize, idx) => (
                  <div
                    key={idx}
                    className="glass-card rounded-xl p-4 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="font-semibold text-lg text-gray-900 mb-1">
                          {prize.bezeichnung}
                        </div>
                        <div className="text-sm text-gray-600 mb-2">
                          {prize.firma}
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="bg-lions-blue/10 text-lions-blue px-3 py-1 rounded-full font-semibold">
                            {prize.anzahl}× {prize.wert}€
                          </span>
                          {prize.anzahl > 1 && (
                            <span className="text-gray-500">
                              Gesamt: {prize.anzahl * prize.wert}€
                            </span>
                          )}
                        </div>

                        {/* Gewinnnummern */}
                        {prize.winnerNumbers && prize.winnerNumbers.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="flex items-center gap-2 mb-2">
                              <Ticket className="w-4 h-4 text-lions-gold" />
                              <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                Gewinner-Nummern
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {prize.winnerNumbers.map((num, numIdx) => (
                                <span
                                  key={numIdx}
                                  className="
                                    inline-flex items-center justify-center
                                    min-w-[60px] px-3 py-1.5
                                    text-sm font-bold text-white
                                    bg-gradient-to-br from-lions-gold to-amber-500
                                    rounded-lg shadow-md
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

                      {/* Badges */}
                      <div className="flex flex-col gap-2">
                        {prize.wert >= 500 && (
                          <div className="bg-gradient-to-r from-lions-gold to-amber-500 text-white text-xs px-2 py-1 rounded-full font-semibold whitespace-nowrap">
                            ⭐ Hauptpreis
                          </div>
                        )}
                        {prize.specialPlacement === 'wendler_week1' && (
                          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs px-2 py-1 rounded-full font-semibold whitespace-nowrap">
                            Wendler
                          </div>
                        )}
                        {prize.specialPlacement === 'hinundhair_distributed' && (
                          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-xs px-2 py-1 rounded-full font-semibold whitespace-nowrap">
                            HINUNDHAIR
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
