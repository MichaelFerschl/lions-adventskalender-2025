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
  movePrize: (prizeId: string, targetDay: number | null) => void;
  updateAllPrizes: (prizes: Prize[]) => void;
  reset: () => void;
}

export const useStore = create<AppState & StoreActions>((set) => ({
  prizes: [],
  calendarDays: [],
  unassignedPrizes: [],
  warnings: [],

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
    const days = [...state.calendarDays];

    // Find source day and prize
    let sourceDayIndex = -1;
    let prizeIndex = -1;
    let prize: Prize | null = null;

    for (let i = 0; i < days.length; i++) {
      const idx = days[i].zugewiesenePreise.findIndex(p => p.id === prizeId);
      if (idx !== -1) {
        sourceDayIndex = i;
        prizeIndex = idx;
        prize = days[i].zugewiesenePreise[idx];
        break;
      }
    }

    if (!prize || sourceDayIndex === -1) {
      console.warn('Prize not found:', prizeId);
      return {};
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
    warnings: []
  }))
}));
