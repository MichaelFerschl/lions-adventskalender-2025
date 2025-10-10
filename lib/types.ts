export interface Prize {
  id: string;
  firma: string;
  anzahl: number;
  wert: number;
  bezeichnung: string;
  isHauptpreis: boolean;
  isPlaceholder: boolean;
  originalIndex?: number;
  specialPlacement?: 'wendler_week1' | 'hinundhair_distributed' | null;
  winnerNumbers?: number[];  // Array mit Gewinnnummern
}

export interface CalendarDay {
  tag: number;
  datum: string;
  maxZeilen: number;
  idealeAnzahl: number;
  zugewiesenePreise: Prize[];
  warnung?: 'ok' | 'voll' | 'ueberfuellt';
}

export interface AppState {
  prizes: Prize[];
  calendarDays: CalendarDay[];
  unassignedPrizes: Prize[];
  warnings: string[];
  processingStep: string | null;
}

export interface DrawSettings {
  startNumber: number;
  endNumber: number;
  drawnAt?: Date;
}

export const CALENDAR_CAPACITIES: { tag: number; maxZeilen: number; idealeAnzahl: number }[] = [
  { tag: 1, maxZeilen: 10, idealeAnzahl: 9 },
  { tag: 2, maxZeilen: 11, idealeAnzahl: 10 },
  { tag: 3, maxZeilen: 13, idealeAnzahl: 12 },
  { tag: 4, maxZeilen: 12, idealeAnzahl: 11 },
  { tag: 5, maxZeilen: 11, idealeAnzahl: 10 },
  { tag: 6, maxZeilen: 11, idealeAnzahl: 10 },
  { tag: 7, maxZeilen: 12, idealeAnzahl: 11 },
  { tag: 8, maxZeilen: 11, idealeAnzahl: 10 },
  { tag: 9, maxZeilen: 12, idealeAnzahl: 11 },
  { tag: 10, maxZeilen: 12, idealeAnzahl: 11 },
  { tag: 11, maxZeilen: 10, idealeAnzahl: 9 },
  { tag: 12, maxZeilen: 11, idealeAnzahl: 10 },
  { tag: 13, maxZeilen: 12, idealeAnzahl: 11 },
  { tag: 14, maxZeilen: 12, idealeAnzahl: 11 },
  { tag: 15, maxZeilen: 12, idealeAnzahl: 11 },
  { tag: 16, maxZeilen: 12, idealeAnzahl: 11 },
  { tag: 17, maxZeilen: 11, idealeAnzahl: 10 },
  { tag: 18, maxZeilen: 13, idealeAnzahl: 12 },
  { tag: 19, maxZeilen: 13, idealeAnzahl: 12 },
  { tag: 20, maxZeilen: 11, idealeAnzahl: 10 },
  { tag: 21, maxZeilen: 11, idealeAnzahl: 10 },
  { tag: 22, maxZeilen: 12, idealeAnzahl: 11 },
  { tag: 23, maxZeilen: 12, idealeAnzahl: 11 },
  { tag: 24, maxZeilen: 2, idealeAnzahl: 2 }
];
