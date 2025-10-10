import { create } from 'zustand';
import { AppState, Prize, CalendarDay, CALENDAR_CAPACITIES } from './types';
import { distributeAutomatically } from './distribution';
import { compressDistribution } from './compression';
import { optimizeDistribution } from './optimization';

interface StoreActions {
  setPrizes: (prizes: Prize[]) => void;
  initializeCalendar: () => void;
  autoDistribute: () => void;
  compressCalendar: () => void;
  optimizeCalendar: () => void;
  autoDistributeComplete: () => void;
  movePrize: (prizeId: string, targetDay: number | null) => void;
  updateAllPrizes: (prizes: Prize[]) => void;
  reset: () => void;
  setProcessingStep: (step: string | null) => void;
}

export const useStore = create<AppState & StoreActions>((set) => ({
  prizes: [],
  calendarDays: [],
  unassignedPrizes: [],
  warnings: [],
  processingStep: null,

  setPrizes: (prizes) => set({
    prizes,
    unassignedPrizes: prizes
  }),

  initializeCalendar: () => set(() => ({
    calendarDays: CALENDAR_CAPACITIES.map(cap => ({
      ...cap,
      datum: `${cap.tag}.12.2025`,
      zugewiesenePreise: [],
      warnung: 'ok' as const
    }))
  })),

  autoDistribute: () => set((state) => {
    const result = distributeAutomatically(state.prizes);
    return {
      calendarDays: result.days,
      unassignedPrizes: result.unassigned,
      warnings: result.warnings
    };
  }),

  compressCalendar: () => set((state) => {
    console.log('🔄 Starte Komprimierung...');

    const result = compressDistribution(state.calendarDays);

    // Erfolgs-Meldung
    const message = `✅ Komprimierung abgeschlossen! ${result.stats.savedSlots} Plätze gespart.`;
    console.log(message);

    return {
      calendarDays: result.compressedDays,
      warnings: [
        ...state.warnings.filter(w => !w.includes('Kein Platz')), // Alte Platz-Warnungen entfernen
        `✅ Komprimierung: ${result.stats.beforeCount} → ${result.stats.afterCount} Einträge`,
        `💾 ${result.stats.savedSlots} Plätze gespart durch Zusammenfassen`,
        result.stats.compressedSponsors.length > 0
          ? `🔄 Komprimierte Sponsoren: ${result.stats.compressedSponsors.slice(0, 5).join(', ')}${result.stats.compressedSponsors.length > 5 ? '...' : ''}`
          : ''
      ].filter(Boolean)
    };
  }),

  optimizeCalendar: () => set((state) => {
    console.log('🔧 Starte Optimierung...');

    const result = optimizeDistribution(state.calendarDays);

    // Erfolgs-Meldung
    const message = `✅ Optimierung abgeschlossen! ${result.improvements.length} Verbesserungen.`;
    console.log(message);

    return {
      calendarDays: result.days,
      warnings: [
        ...state.warnings.filter(w => !w.includes('Optimierung')), // Alte entfernen
        `✅ Optimierung: ${result.improvements.length} Preise neu verteilt`,
        ...result.improvements.slice(0, 5).map(imp => `   ${imp}`)
      ].filter(Boolean)
    };
  }),

  movePrize: (prizeId: string, targetDay: number | null) => set((state) => {
    console.log('🔄 movePrize aufgerufen:', { prizeId, targetDay });

    // ✅ TIEFE KOPIE statt flache Kopie - verhindert Referenz-Probleme
    const days = state.calendarDays.map(day => ({
      ...day,
      zugewiesenePreise: [...day.zugewiesenePreise]
    }));

    // Find source day and prize
    let sourceDayIndex = -1;
    let prizeIndex = -1;
    let prize: Prize | null = null;
    let sourceDay = -1;

    for (let i = 0; i < days.length; i++) {
      const idx = days[i].zugewiesenePreise.findIndex(p => p.id === prizeId);
      if (idx !== -1) {
        sourceDayIndex = i;
        prizeIndex = idx;
        prize = days[i].zugewiesenePreise[idx];
        sourceDay = days[i].tag;
        break;
      }
    }

    if (!prize || sourceDayIndex === -1) {
      console.error('❌ Prize not found:', prizeId);
      return {};
    }

    console.log('📍 Preis gefunden:', {
      preis: prize.firma,
      aufTag: sourceDay,
      zielTag: targetDay
    });

    // ✅ KRITISCH: Prüfe ob gleicher Tag (verhindert Duplikate!)
    if (targetDay === sourceDay) {
      console.error('🚫 STORE BLOCKIERT - Gleicher Tag!', {
        preis: prize.firma,
        tag: sourceDay
      });
      return {};  // NICHTS tun - kein State Update!
    }

    console.log('✅ Verschiebe Preis:', {
      preis: prize.firma,
      von: sourceDay,
      nach: targetDay
    });

    // WENDLER VALIDIERUNG: Muss in Woche 1 bleiben (Tag 1-7)
    const isWendler = prize.firma.toLowerCase().includes('wendler') &&
                      prize.firma.toLowerCase().includes('partyservice');

    if (isWendler && sourceDay >= 1 && sourceDay <= 7) {
      // Wendler ist in Woche 1, prüfe ob Ziel auch in Woche 1
      if (targetDay !== null && (targetDay < 1 || targetDay > 7)) {
        console.warn('⚠️ Partyservice Wendler muss in Woche 1 (Tag 1-7) bleiben!');
        // Füge Warnung hinzu aber verhindere die Verschiebung
        return {
          warnings: [...state.warnings, '⚠️ Partyservice Wendler muss in Woche 1 bleiben!']
        };
      }
    }

    // Remove from source
    days[sourceDayIndex].zugewiesenePreise.splice(prizeIndex, 1);

    // Add to target if specified
    if (targetDay !== null) {
      const targetDayIndex = days.findIndex(d => d.tag === targetDay);
      if (targetDayIndex !== -1) {
        days[targetDayIndex].zugewiesenePreise.push(prize);
      }
    }

    // Update warnings for each day
    days.forEach(day => {
      const count = day.zugewiesenePreise.length;
      if (count > day.maxZeilen) {
        day.warnung = 'ueberfuellt';
      } else if (count > day.idealeAnzahl) {
        day.warnung = 'voll';
      } else {
        day.warnung = 'ok';
      }
    });

    return { calendarDays: days };
  }),

  updateAllPrizes: (updatedPrizes: Prize[]) => set((state) => {
    // Erstelle Map für schnelle Lookup
    const prizeMap = new Map(updatedPrizes.map(p => [p.id, p]));

    // Update alle Preise in den Kalendertagen
    const updatedDays = state.calendarDays.map(day => ({
      ...day,
      zugewiesenePreise: day.zugewiesenePreise.map(prize =>
        prizeMap.get(prize.id) || prize
      )
    }));

    return {
      prizes: updatedPrizes,
      calendarDays: updatedDays
    };
  }),

  reset: () => set((state) => ({
    calendarDays: state.calendarDays.map(day => ({
      ...day,
      zugewiesenePreise: [],
      warnung: 'ok' as const
    })),
    unassignedPrizes: state.prizes,
    warnings: [],
    processingStep: null
  })),

  setProcessingStep: (step) => set({ processingStep: step }),

  autoDistributeComplete: () => set((state) => {
    // Schritt 1: Automatisch verteilen
    console.log('📦 Schritt 1/3: Automatische Verteilung...');
    const distributionResult = distributeAutomatically(state.prizes);

    // Schritt 2: Komprimieren
    console.log('🔄 Schritt 2/3: Komprimierung...');
    const compressionResult = compressDistribution(distributionResult.days);

    // Schritt 3: Optimieren
    console.log('✨ Schritt 3/3: Optimierung...');
    const optimizationResult = optimizeDistribution(compressionResult.compressedDays);

    // Statistiken sammeln
    const totalWarnings = [
      `✅ Automatische Verteilung abgeschlossen`,
      `📊 ${distributionResult.days.reduce((sum, d) => sum + d.zugewiesenePreise.length, 0)} Preise verteilt`,
      compressionResult.stats.savedSlots > 0
        ? `💾 ${compressionResult.stats.savedSlots} Plätze durch Komprimierung gespart`
        : null,
      optimizationResult.improvements.length > 0
        ? `⚡ ${optimizationResult.improvements.length} Optimierungen durchgeführt`
        : null,
      ...optimizationResult.improvements.slice(0, 3).map(imp => `   • ${imp}`)
    ].filter((w): w is string => w !== null);

    console.log('✅ Alle Schritte abgeschlossen!');

    return {
      calendarDays: optimizationResult.days,
      unassignedPrizes: distributionResult.unassigned,
      warnings: totalWarnings,
      processingStep: null
    };
  })
}));
