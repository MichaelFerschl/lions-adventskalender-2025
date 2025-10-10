'use client';

import { useState } from 'react';
import { CalendarDay, Prize } from '@/lib/types';
import { Award, TrendingUp, Search, X, Package, Euro } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/format';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface SponsorDistributionTableProps {
  calendarDays: CalendarDay[];
}

interface PrizeDetailDialog {
  sponsor: string;
  day: number;
  prizes: Prize[];
}

export function SponsorDistributionTable({ calendarDays }: SponsorDistributionTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPrizes, setSelectedPrizes] = useState<PrizeDetailDialog | null>(null);

  // Sammle alle Sponsoren und ihre Verteilung
  const sponsorDistribution = new Map<string, Map<number, number>>();

  calendarDays.forEach(day => {
    day.zugewiesenePreise.forEach(prize => {
      if (!sponsorDistribution.has(prize.firma)) {
        sponsorDistribution.set(prize.firma, new Map());
      }
      const dayMap = sponsorDistribution.get(prize.firma)!;
      const currentCount = dayMap.get(day.tag) || 0;
      dayMap.set(day.tag, currentCount + prize.anzahl);
    });
  });

  // Sortiere Sponsoren nach Gesamtanzahl Preise (absteigend)
  const allSponsors = Array.from(sponsorDistribution.entries())
    .map(([sponsor, dayMap]) => {
      const totalPrizes = Array.from(dayMap.values()).reduce((sum, count) => sum + count, 0);
      const daysCount = dayMap.size;
      return { sponsor, dayMap, totalPrizes, daysCount };
    })
    .sort((a, b) => b.totalPrizes - a.totalPrizes);

  // Filtere Sponsoren nach Suchbegriff
  const filteredSponsors = searchTerm.trim()
    ? allSponsors.filter(s => s.sponsor.toLowerCase().includes(searchTerm.toLowerCase()))
    : allSponsors;

  if (allSponsors.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center">
        <p className="text-gray-500">Keine Preise verteilt. Klicke auf &quot;Automatisch verteilen&quot;.</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-6 shadow-premium animate-slide-up overflow-hidden">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-lions-blue to-blue-600 flex items-center justify-center shadow-lg">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-lions-blue">Sponsor-Verteilung</h3>
            <p className="text-sm text-gray-600">
              {filteredSponsors.length} {filteredSponsors.length !== allSponsors.length && `von ${allSponsors.length}`} Sponsoren
            </p>
          </div>
        </div>

        {/* Search Field */}
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Sponsor suchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-9 h-10 bg-white/50 border-lions-blue/20 focus:border-lions-blue"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {filteredSponsors.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">Kein Sponsor gefunden für &quot;{searchTerm}&quot;</p>
        </div>
      ) : null}

      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-lions-blue/20">
              <th className="text-left py-3 px-3 font-bold text-lions-blue sticky left-0 bg-white/80 backdrop-blur-sm z-10">
                Sponsor
              </th>
              <th className="text-center py-3 px-2 font-semibold text-lions-blue">
                Gesamt
              </th>
              <th className="text-center py-3 px-2 font-semibold text-lions-blue">
                Tage
              </th>
              {Array.from({ length: 24 }, (_, i) => i + 1).map(day => (
                <th
                  key={day}
                  className={`text-center py-3 px-2 font-semibold ${
                    day === 24 ? 'text-lions-gold bg-lions-gold/10' : 'text-gray-600'
                  }`}
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredSponsors.map(({ sponsor, dayMap, totalPrizes, daysCount }, index) => {
              const isHauptpreis = totalPrizes >= 500;

              return (
                <tr
                  key={sponsor}
                  className={`
                    border-b border-gray-200/50 hover:bg-lions-blue/5 transition-colors
                    ${index % 2 === 0 ? 'bg-white/50' : 'bg-gray-50/30'}
                  `}
                >
                  <td className="py-3 px-3 font-semibold text-lions-blue sticky left-0 bg-inherit backdrop-blur-sm z-10">
                    <div className="flex items-center gap-2">
                      {isHauptpreis && <Award className="w-4 h-4 text-lions-gold flex-shrink-0" />}
                      <span className="truncate max-w-[200px]" title={sponsor}>
                        {sponsor}
                      </span>
                    </div>
                  </td>
                  <td className="text-center py-3 px-2 font-bold text-lions-gold">
                    {totalPrizes}
                  </td>
                  <td className="text-center py-3 px-2 font-semibold text-green-600">
                    {daysCount}
                  </td>
                  {Array.from({ length: 24 }, (_, i) => i + 1).map(day => {
                    const count = dayMap.get(day) || 0;
                    const isChristmasEve = day === 24;

                    const handleClick = () => {
                      if (count > 0) {
                        // Finde alle Preise dieses Sponsors an diesem Tag
                        const dayData = calendarDays.find(d => d.tag === day);
                        const prizes = dayData?.zugewiesenePreise.filter(p => p.firma === sponsor) || [];
                        setSelectedPrizes({ sponsor, day, prizes });
                      }
                    };

                    return (
                      <td
                        key={day}
                        className={`
                          text-center py-3 px-2 font-semibold
                          ${isChristmasEve ? 'bg-lions-gold/10' : ''}
                          ${count > 0 ? 'text-lions-blue cursor-pointer hover:bg-lions-blue/10' : 'text-gray-300'}
                        `}
                        onClick={handleClick}
                      >
                        {count > 0 ? (
                          <span className={`
                            inline-flex items-center justify-center
                            min-w-[24px] h-6 rounded-md transition-all
                            ${count >= 3 ? 'bg-lions-gold text-white px-2 hover:bg-lions-gold/80' :
                              count >= 2 ? 'bg-lions-blue/20 text-lions-blue px-2 hover:bg-lions-blue/30' :
                              'text-lions-blue hover:underline'}
                          `}>
                            {count}
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legende */}
      <div className="mt-6 pt-4 border-t border-gray-200/50">
        <div className="flex items-center gap-6 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-lions-gold" />
            <span>Hauptpreis (≥{formatCurrency(500)})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-lions-gold text-white flex items-center justify-center font-bold">3</div>
            <span>≥3 Preise</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-lions-blue/20 text-lions-blue flex items-center justify-center font-bold">2</div>
            <span>2 Preise</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md text-lions-blue flex items-center justify-center font-bold">1</div>
            <span>1 Preis</span>
          </div>
          <div className="flex items-center gap-2 ml-4 text-gray-500">
            <span>💡 Klicke auf Anzahl für Details</span>
          </div>
        </div>
      </div>

      {/* Prize Details Dialog */}
      <Dialog open={!!selectedPrizes} onOpenChange={() => setSelectedPrizes(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-lions-blue flex items-center gap-2">
              <Package className="w-6 h-6" />
              {selectedPrizes?.sponsor}
            </DialogTitle>
            <DialogDescription className="text-base">
              Preise am {selectedPrizes?.day}. Dezember 2025
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 mt-4">
            {selectedPrizes?.prizes.map((prize, index) => (
              <div
                key={prize.id}
                className="glass-card rounded-xl p-4 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="font-semibold text-lions-blue mb-2">
                      {prize.bezeichnung || 'Sachpreis'}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Package className="w-4 h-4" />
                        <span>{prize.anzahl}×</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Euro className="w-4 h-4" />
                        <span>{formatCurrency(prize.wert)}</span>
                      </div>
                      {prize.anzahl > 1 && (
                        <div className="text-lions-gold font-semibold">
                          Gesamt: {formatCurrency(prize.anzahl * prize.wert)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-col gap-2">
                    {prize.isHauptpreis && (
                      <div className="px-2 py-1 rounded-md bg-lions-gold text-white text-xs font-semibold flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        Hauptpreis
                      </div>
                    )}
                    {prize.isPlaceholder && (
                      <div className="px-2 py-1 rounded-md bg-gray-200 text-gray-600 text-xs font-semibold">
                        Platzhalter
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Summary */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="text-gray-600">Gesamt-Anzahl:</span>
                <span className="text-lions-blue">
                  {selectedPrizes?.prizes.reduce((sum, p) => sum + p.anzahl, 0)}×
                </span>
              </div>
              <div className="flex items-center justify-between text-sm font-semibold mt-2">
                <span className="text-gray-600">Gesamt-Wert:</span>
                <span className="text-lions-gold">
                  {formatCurrency(selectedPrizes?.prizes.reduce((sum, p) => sum + (p.anzahl * p.wert), 0) || 0)}
                </span>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
