'use client';

import { useState } from 'react';
import { ExcelImport } from '@/components/ExcelImport';
import { DndProvider } from '@/components/DndProvider';
import { CalendarDayCard } from '@/components/CalendarDayCard';
import { SponsorDistributionTable } from '@/components/SponsorDistributionTable';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Shuffle, RotateCcw, Package, Calendar, Award, Layers, Grid3x3, List, Sparkles, Eye, Dices, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import DrawDialog from '@/components/draw-dialog';
import { formatWinnersForExport, downloadTextFile } from '@/lib/draw-winners';

export default function Home() {
  const { prizes, calendarDays, autoDistribute, reset, compressCalendar, optimizeCalendar, unassignedPrizes, updateAllPrizes } = useStore();
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [showDrawDialog, setShowDrawDialog] = useState(false);
  const router = useRouter();

  // Kapazitäts-Berechnung
  const maxCapacity = calendarDays.reduce((sum, day) => sum + day.maxZeilen, 0);
  const usedCapacity = calendarDays.reduce((sum, day) => sum + day.zugewiesenePreise.length, 0);
  const availableCapacity = maxCapacity - usedCapacity;
  const filledDays = calendarDays.filter(d => d.zugewiesenePreise.length > 0).length;

  // Gewinner-Status
  const allPrizes = calendarDays.flatMap(d => d.zugewiesenePreise);
  const hasDrawnWinners = allPrizes.some(p => p.winnerNumbers && p.winnerNumbers.length > 0);

  // Gewinner-Ziehung Handler
  const handleDrawComplete = (updatedPrizes: typeof prizes) => {
    updateAllPrizes(updatedPrizes);
  };

  const handleExportWinners = () => {
    const formattedText = formatWinnersForExport(calendarDays);
    const filename = `adventskalender-gewinner-${new Date().toISOString().split('T')[0]}.txt`;
    downloadTextFile(formattedText, filename);
  };

  if (prizes.length === 0) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-2xl animate-scale-in">
          {/* Logo/Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-lions-blue to-blue-600 shadow-premium-lg mb-4">
              <span className="text-4xl">🦁</span>
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Lions Club Lauf
            </h1>
            <p className="text-xl text-white/80">
              Adventskalender 2025 - Preisverwaltung
            </p>
          </div>

          <ExcelImport />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Premium Header */}
        <header className="text-center space-y-4 mb-8 animate-slide-up">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-lions-blue to-blue-600 shadow-premium-lg">
            <span className="text-3xl">🦁</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white">
            Lions Club Lauf
          </h1>
          <p className="text-lg text-white/90">
            Adventskalender 2025 - Preisverwaltung
          </p>
        </header>

        {/* Statistics Cards */}
        {filledDays > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
            <div className="glass-card rounded-2xl p-5 shadow-premium hover:shadow-premium-lg transition-all">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-lions-blue to-blue-600 flex items-center justify-center shadow-lg">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-600 mb-1">Tage befüllt</div>
                  <div className="text-2xl font-bold text-lions-blue">{filledDays}/24</div>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5 shadow-premium hover:shadow-premium-lg transition-all">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-600 mb-1">Preise verteilt</div>
                  <div className="text-2xl font-bold text-green-700">{usedCapacity}</div>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5 shadow-premium hover:shadow-premium-lg transition-all">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-lions-gold to-amber-500 flex items-center justify-center shadow-lg">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-600 mb-1">Hauptpreise</div>
                  <div className="text-2xl font-bold text-lions-gold">{prizes.filter(p => p.isHauptpreis).length}</div>
                </div>
              </div>
            </div>

            <div className={`glass-card rounded-2xl p-5 shadow-premium hover:shadow-premium-lg transition-all ${availableCapacity < 0 ? 'border-2 border-red-300' : ''}`}>
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${availableCapacity >= 0 ? 'from-purple-500 to-pink-500' : 'from-red-500 to-rose-500'} flex items-center justify-center shadow-lg`}>
                  <Layers className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-600 mb-1">{availableCapacity >= 0 ? 'Plätze frei' : 'Überfüllt'}</div>
                  <div className={`text-2xl font-bold ${availableCapacity >= 0 ? 'text-purple-700' : 'text-red-700'}`}>
                    {Math.abs(availableCapacity)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 justify-center flex-wrap animate-slide-up" style={{ animationDelay: '150ms' }}>
          <Button
            onClick={autoDistribute}
            size="lg"
            className="
              bg-gradient-to-r from-lions-gold to-amber-500
              hover:from-lions-gold/90 hover:to-amber-500/90
              text-white shadow-premium-lg hover:shadow-xl
              transition-all duration-300
              px-8 h-12 text-base font-semibold
            "
          >
            <Shuffle className="w-5 h-5 mr-2" />
            Automatisch verteilen
          </Button>

          <Button
            onClick={compressCalendar}
            disabled={!calendarDays.some(d => d.zugewiesenePreise.length > 0)}
            size="lg"
            className="
              bg-gradient-to-r from-purple-600 to-pink-600
              hover:from-purple-600/90 hover:to-pink-600/90
              text-white shadow-premium-lg hover:shadow-xl
              transition-all duration-300
              px-8 h-12 text-base font-semibold
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            <Package className="w-5 h-5 mr-2" />
            Komprimieren
          </Button>

          <Button
            onClick={optimizeCalendar}
            disabled={!calendarDays.some(d => d.zugewiesenePreise.length > 0)}
            size="lg"
            className="
              bg-gradient-to-r from-blue-600 to-cyan-600
              hover:from-blue-600/90 hover:to-cyan-600/90
              text-white shadow-premium-lg hover:shadow-xl
              transition-all duration-300
              px-8 h-12 text-base font-semibold
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Optimieren
          </Button>

          <Button
            onClick={() => router.push('/preview')}
            disabled={!calendarDays.some(d => d.zugewiesenePreise.length > 0)}
            size="lg"
            className="
              bg-gradient-to-r from-green-600 to-emerald-600
              hover:from-green-600/90 hover:to-emerald-600/90
              text-white shadow-premium-lg hover:shadow-xl
              transition-all duration-300
              px-8 h-12 text-base font-semibold
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            <Eye className="w-5 h-5 mr-2" />
            Preview
          </Button>

          <Button
            onClick={() => setShowDrawDialog(true)}
            disabled={!calendarDays.some(d => d.zugewiesenePreise.length > 0)}
            size="lg"
            className="
              bg-gradient-to-r from-red-600 to-rose-600
              hover:from-red-600/90 hover:to-rose-600/90
              text-white shadow-premium-lg hover:shadow-xl
              transition-all duration-300
              px-8 h-12 text-base font-semibold
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            <Dices className="w-5 h-5 mr-2" />
            Gewinner ziehen
          </Button>

          {hasDrawnWinners && (
            <Button
              onClick={handleExportWinners}
              size="lg"
              className="
                bg-gradient-to-r from-teal-600 to-cyan-600
                hover:from-teal-600/90 hover:to-cyan-600/90
                text-white shadow-premium-lg hover:shadow-xl
                transition-all duration-300
                px-8 h-12 text-base font-semibold
              "
            >
              <Download className="w-5 h-5 mr-2" />
              Export Gewinner
            </Button>
          )}

          <Button
            onClick={reset}
            variant="outline"
            size="lg"
            className="
              glass-card hover:glass-card-dark
              border-white/30 hover:border-lions-gold/50
              text-white hover:text-lions-gold
              shadow-premium hover:shadow-premium-lg
              transition-all duration-300
              px-8 h-12 text-base font-semibold
            "
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Zurücksetzen
          </Button>
        </div>

        {/* Draw Dialog */}
        {showDrawDialog && (
          <DrawDialog
            prizes={allPrizes}
            onComplete={handleDrawComplete}
            onClose={() => setShowDrawDialog(false)}
          />
        )}

        {/* View Toggle */}
        {filledDays > 0 && (
          <div className="flex justify-center gap-2 animate-slide-up" style={{ animationDelay: '200ms' }}>
            <Button
              onClick={() => setViewMode('grid')}
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              className={`
                transition-all duration-300
                ${viewMode === 'grid'
                  ? 'bg-lions-blue text-white shadow-premium'
                  : 'glass-card border-white/30 text-white hover:border-lions-blue/50'}
              `}
            >
              <Grid3x3 className="w-4 h-4 mr-2" />
              Kalenderansicht
            </Button>
            <Button
              onClick={() => setViewMode('table')}
              variant={viewMode === 'table' ? 'default' : 'outline'}
              size="sm"
              className={`
                transition-all duration-300
                ${viewMode === 'table'
                  ? 'bg-lions-blue text-white shadow-premium'
                  : 'glass-card border-white/30 text-white hover:border-lions-blue/50'}
              `}
            >
              <List className="w-4 h-4 mr-2" />
              Listenansicht
            </Button>
          </div>
        )}

        {/* Calendar Grid or Table View */}
        {viewMode === 'grid' ? (
          <DndProvider>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {calendarDays.map(day => (
                <CalendarDayCard key={day.tag} day={day} />
              ))}
            </div>
          </DndProvider>
        ) : (
          <SponsorDistributionTable calendarDays={calendarDays} />
        )}
      </div>
    </main>
  );
}
