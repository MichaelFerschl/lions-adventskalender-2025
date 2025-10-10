'use client';

import { useState } from 'react';
import { ExcelImport } from '@/components/ExcelImport';
import { DndProvider } from '@/components/DndProvider';
import { CalendarDayCard } from '@/components/CalendarDayCard';
import { SponsorDistributionTable } from '@/components/SponsorDistributionTable';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Shuffle, RotateCcw, Package, Calendar, Award, Layers, Grid3x3, List, Sparkles, Eye, Dices, Download, Zap, Info, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import DrawDialog from '@/components/draw-dialog';
import { formatWinnersForExport, downloadTextFile } from '@/lib/draw-winners';

export default function Home() {
  const { prizes, calendarDays, autoDistribute, reset, compressCalendar, optimizeCalendar, unassignedPrizes, updateAllPrizes, autoDistributeComplete, processingStep, setProcessingStep } = useStore();
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [showDrawDialog, setShowDrawDialog] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();

  // Kapazitäts-Berechnung - UNTERSCHEIDE zwischen Einträgen und Mengen!
  const maxCapacity = calendarDays.reduce((sum, day) => sum + day.maxZeilen, 0);

  // Zähle nur EINTRÄGE (OHNE quantity!) für die Hauptstatistik
  const totalEntries = calendarDays.reduce((sum, day) => sum + day.zugewiesenePreise.length, 0);

  // Berechne freie Plätze basierend auf EINTRÄGEN
  const freeSlots = maxCapacity - totalEntries;
  const overfilledEntries = Math.max(0, totalEntries - maxCapacity);

  // Für interne Statistik: Zähle die tatsächliche Belegung (MIT quantity/anzahl)
  const usedCapacity = calendarDays.reduce((sum, day) => {
    return sum + day.zugewiesenePreise.reduce((daySum, prize) => daySum + prize.anzahl, 0);
  }, 0);
  const availableCapacity = maxCapacity - usedCapacity;

  const filledDays = calendarDays.filter(d => d.zugewiesenePreise.length > 0).length;

  // Debug-Ausgabe für Statistik
  console.log('📊 Platz-Statistik:', {
    uniqueEinträge: totalEntries,
    verfügbarePlätze: maxCapacity,
    freiePlätze: freeSlots,
    überfüllteEinträge: overfilledEntries,
    // Zusätzliche Info für Mengen-Analyse
    tatsächlicheMenge: usedCapacity,
    mengenDifferenz: availableCapacity,
    auslastung: maxCapacity > 0 ? `${Math.round((totalEntries / maxCapacity) * 100)}%` : '0%'
  });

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

  // Handler für den kombinierten Prozess
  const handleCompleteDistribution = async () => {
    setIsProcessing(true);
    setProcessingStep('Starte automatische Verteilung...');

    // Kurze Verzögerung für visuelle Feedback
    await new Promise(resolve => setTimeout(resolve, 500));

    setProcessingStep('Verteile Preise...');
    await new Promise(resolve => setTimeout(resolve, 300));

    setProcessingStep('Komprimiere Einträge...');
    await new Promise(resolve => setTimeout(resolve, 300));

    setProcessingStep('Optimiere Verteilung...');
    await new Promise(resolve => setTimeout(resolve, 300));

    // Führe alle drei Funktionen aus
    autoDistributeComplete();

    setIsProcessing(false);
    setProcessingStep(null);
  };

  // Debug-Funktion für detaillierte Platz-Analyse
  const handleDebugAnalysis = () => {
    console.log('🔍 DETAILLIERTE PLATZ-ANALYSE:');
    console.log('════════════════════════════════════════');

    // Pro-Tag Analyse
    let totalOverfilledPerDay = 0;
    calendarDays.forEach(day => {
      const dayEntries = day.zugewiesenePreise.length;  // Anzahl EINTRÄGE
      const dayUsedSlots = day.zugewiesenePreise.reduce((sum, p) => sum + p.anzahl, 0);  // TATSÄCHLICHE Belegung
      const status = dayUsedSlots === day.maxZeilen ? '✅' :
                     dayUsedSlots > day.maxZeilen ? '⚠️' : '❌';

      // Überfüllung pro Tag (Einträge-basiert)
      const dayOverfilled = Math.max(0, dayEntries - day.maxZeilen);
      if (dayOverfilled > 0) totalOverfilledPerDay += dayOverfilled;

      console.log(`${status} Tag ${day.tag.toString().padStart(2)}: ${dayUsedSlots}/${day.maxZeilen} Plätze (${dayEntries} Einträge)`);

      if (dayUsedSlots !== day.maxZeilen || dayOverfilled > 0) {
        const diff = day.maxZeilen - dayUsedSlots;
        console.log(`  → Platz-Differenz: ${diff > 0 ? '+' : ''}${diff} Plätze`);
        if (dayOverfilled > 0) {
          console.log(`  → ⚠️ ÜBERFÜLLT: ${dayOverfilled} Einträge zu viel!`);
        }

        if (day.zugewiesenePreise.length > 0 && day.zugewiesenePreise.length <= 5) {
          day.zugewiesenePreise.forEach(p => {
            console.log(`    - ${p.firma}: ${p.anzahl}× ${p.wert}€`);
          });
        } else if (day.zugewiesenePreise.length > 5) {
          console.log(`    ... ${day.zugewiesenePreise.length} Einträge (zu viele zum Anzeigen)`);
        }
      }
    });

    console.log('');
    console.log('📊 GESAMT-STATISTIK:');
    console.log('────────────────────────────────────────');
    console.log(`  📦 Unique Einträge: ${totalEntries}`);
    console.log(`  🔢 Tatsächliche Belegung: ${usedCapacity} (mit Mengen)`);
    console.log(`  📍 Verfügbare Plätze: ${maxCapacity}`);
    console.log(`  ✅ Freie Plätze: ${availableCapacity >= 0 ? availableCapacity : 0}`);
    console.log(`  📈 Auslastung: ${maxCapacity > 0 ? Math.round((usedCapacity / maxCapacity) * 100) : 0}%`);

    console.log('');
    console.log('🎯 ÜBERFÜLLUNGS-ANALYSE:');
    console.log('────────────────────────────────────────');
    console.log(`  Methode A (Gesamt): ${overfilledEntries} Einträge überfüllt`);
    console.log(`  Methode B (Pro-Tag): ${totalOverfilledPerDay} Einträge überfüllt`);
    console.log(`  → Wir verwenden Methode A (Gesamt-Betrachtung)`);

    if (overfilledEntries > 0) {
      console.log('');
      console.log(`⚠️ WARNUNG: ${overfilledEntries} Einträge müssen entfernt werden!`);
    } else if (availableCapacity === 0 && totalEntries === maxCapacity) {
      console.log('');
      console.log('✨ PERFEKT! Genau passende Anzahl Einträge!');
    } else if (availableCapacity > 0) {
      console.log('');
      console.log(`💡 INFO: Noch ${Math.abs(availableCapacity)} Plätze frei für weitere Preise.`);
    }
    console.log('════════════════════════════════════════');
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

            <div className={`glass-card rounded-2xl p-5 shadow-premium hover:shadow-premium-lg transition-all ${overfilledEntries > 0 ? 'border-2 border-red-300' : ''}`}>
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${overfilledEntries > 0 ? 'from-red-500 to-rose-500' : 'from-purple-500 to-pink-500'} flex items-center justify-center shadow-lg`}>
                  <Layers className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-600 mb-1">
                    {overfilledEntries > 0 ? 'Einträge überfüllt' : 'Plätze frei'}
                  </div>
                  <div className={`text-2xl font-bold ${overfilledEntries > 0 ? 'text-red-700' : 'text-purple-700'}`}>
                    {overfilledEntries > 0 ? overfilledEntries : Math.max(0, freeSlots)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Smart Distribution Info */}
        {prizes.length > 0 && !filledDays && (
          <div className="max-w-2xl mx-auto mb-4 animate-slide-up" style={{ animationDelay: '120ms' }}>
            <div className="glass-card rounded-2xl p-5 shadow-premium border border-lions-gold/20">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-lions-gold to-amber-500 flex items-center justify-center shadow-lg">
                  <Info className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white mb-2">Smart Distribution - Alles in einem Schritt!</h3>
                  <p className="text-white/80 text-sm">
                    Der Smart Distribution Button führt automatisch drei Optimierungsschritte aus:
                  </p>
                  <ul className="mt-2 space-y-1 text-white/70 text-sm">
                    <li className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-lions-gold" />
                      <span><strong>1. Verteilung:</strong> Preise intelligent auf alle Tage verteilen</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-purple-400" />
                      <span><strong>2. Komprimierung:</strong> Mehrfach-Einträge zusammenfassen</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-400" />
                      <span><strong>3. Optimierung:</strong> Maximale Sponsor-Präsenz sicherstellen</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 justify-center flex-wrap animate-slide-up" style={{ animationDelay: '150ms' }}>
          <Button
            onClick={handleCompleteDistribution}
            disabled={isProcessing || prizes.length === 0}
            size="lg"
            className="
              bg-gradient-to-r from-lions-gold via-purple-600 to-blue-600
              hover:from-lions-gold/90 hover:via-purple-600/90 hover:to-blue-600/90
              text-white shadow-premium-lg hover:shadow-xl
              transition-all duration-300
              px-10 h-14 text-lg font-bold
              disabled:opacity-50 disabled:cursor-not-allowed
              relative overflow-hidden
            "
          >
            {isProcessing ? (
              <>
                <div className="absolute inset-0 bg-white/10 animate-pulse" />
                <div className="relative flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span className="animate-pulse">
                    {processingStep || 'Verarbeite...'}
                  </span>
                </div>
              </>
            ) : (
              <>
                <Sparkles className="w-6 h-6 mr-2" />
                Smart Distribution
                <span className="ml-2 text-sm opacity-90">(3-in-1)</span>
              </>
            )}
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

          {/* Debug-Button für Platz-Analyse */}
          {filledDays > 0 && (
            <Button
              onClick={handleDebugAnalysis}
              variant="outline"
              size="lg"
              className="
                glass-card hover:glass-card-dark
                border-white/30 hover:border-blue-400/50
                text-white hover:text-blue-400
                shadow-premium hover:shadow-premium-lg
                transition-all duration-300
                px-6 h-12 text-base font-semibold
              "
              title="Detaillierte Platz-Analyse in der Konsole anzeigen"
            >
              <Search className="w-5 h-5 mr-2" />
              Platz-Analyse
            </Button>
          )}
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
