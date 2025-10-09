import { Prize } from './types';

/**
 * Zieht Gewinnernummern für alle Preise im Kalender
 */
export function drawAllWinners(
  prizes: Prize[],
  startNumber: number,
  endNumber: number
): Prize[] {
  // Validierung
  if (startNumber >= endNumber) {
    throw new Error('Startnummer muss kleiner als Endnummer sein');
  }

  // Berechne Gesamtanzahl benötigter Nummern (OHNE Hauptpreise!)
  const totalNeeded = prizes
    .filter(p => !p.isHauptpreis)  // Hauptpreise überspringen
    .reduce((sum, p) => sum + p.anzahl, 0);
  const availableNumbers = endNumber - startNumber + 1;

  if (totalNeeded > availableNumbers) {
    throw new Error(
      `Nicht genug Nummern verfügbar! Benötigt: ${totalNeeded}, Verfügbar: ${availableNumbers}`
    );
  }

  console.log('🎲 Starte Gewinner-Ziehung:', {
    bereich: `${startNumber} - ${endNumber}`,
    verfügbar: availableNumbers,
    benötigt: totalNeeded
  });

  // Erstelle Pool aller verfügbaren Nummern
  const availablePool = Array.from(
    { length: availableNumbers },
    (_, i) => startNumber + i
  );

  // Mische den Pool
  shuffleArray(availablePool);

  // Ziehe Nummern für jeden Preis
  let currentIndex = 0;
  const updatedPrizes = prizes.map(prize => {
    // Hauptpreise bekommen keine Gewinnnummern
    if (prize.isHauptpreis) {
      console.log(`  🏆 ${prize.firma}: HAUPTPREIS - keine Nummer gezogen`);
      return prize;
    }

    const winnerNumbers: number[] = [];

    // Ziehe so viele Nummern wie die Menge des Preises
    for (let i = 0; i < prize.anzahl; i++) {
      winnerNumbers.push(availablePool[currentIndex]);
      currentIndex++;
    }

    // Sortiere Gewinnnummern aufsteigend für bessere Lesbarkeit
    winnerNumbers.sort((a, b) => a - b);

    console.log(
      `  ✓ ${prize.firma}: ${winnerNumbers.join(', ')}`
    );

    return {
      ...prize,
      winnerNumbers
    };
  });

  console.log('✅ Ziehung abgeschlossen:', {
    gezogen: currentIndex,
    preise: updatedPrizes.length
  });

  return updatedPrizes;
}

/**
 * Zieht Gewinnernummern nur für einen bestimmten Tag
 */
export function drawWinnersForDay(
  prizes: Prize[],
  dayNumber: number,
  startNumber: number,
  endNumber: number,
  existingNumbers: number[] = []
): Prize[] {
  // Finde alle Preise für den angegebenen Tag (basierend auf originalIndex)
  const dayPrizes = prizes.filter(p => {
    // Hier müsste die Logik angepasst werden basierend auf wie Tage identifiziert werden
    // Placeholder für jetzt
    return true;
  });

  const totalNeeded = dayPrizes.reduce((sum, p) => sum + p.anzahl, 0);
  const availableNumbers = endNumber - startNumber + 1;

  if (totalNeeded + existingNumbers.length > availableNumbers) {
    throw new Error('Nicht genug Nummern für diesen Tag verfügbar');
  }

  // Pool ohne bereits gezogene Nummern
  const availablePool = Array.from(
    { length: availableNumbers },
    (_, i) => startNumber + i
  ).filter(num => !existingNumbers.includes(num));

  shuffleArray(availablePool);

  let currentIndex = 0;
  const updatedDayPrizes = dayPrizes.map(prize => {
    const winnerNumbers: number[] = [];

    for (let i = 0; i < prize.anzahl; i++) {
      winnerNumbers.push(availablePool[currentIndex]);
      currentIndex++;
    }

    winnerNumbers.sort((a, b) => a - b);

    return {
      ...prize,
      winnerNumbers
    };
  });

  return updatedDayPrizes;
}

/**
 * Fisher-Yates Shuffle Algorithmus
 */
function shuffleArray<T>(array: T[]): void {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

/**
 * Exportiert Gewinner als formatierter Text
 */
export function formatWinnersForExport(
  calendarDays: Array<{ tag: number; datum: string; zugewiesenePreise: Prize[] }>
): string {
  let output = '🎄 ADVENTSKALENDER GEWINNER 2025 🎄\n\n';

  for (const day of calendarDays) {
    output += `═══════════════════════════════════════\n`;
    output += `📅 ${day.tag}. Dezember 2025\n`;
    output += `═══════════════════════════════════════\n\n`;

    for (const prize of day.zugewiesenePreise) {
      output += `🏆 ${prize.firma}\n`;
      output += `   ${prize.bezeichnung} (${prize.wert}€)\n`;

      // Prüfe ob Hauptpreis
      if (prize.isHauptpreis) {
        output += `   🎁 HAUPTPREIS - Ziehung am 24.12. live\n`;
      } else if (prize.winnerNumbers && prize.winnerNumbers.length > 0) {
        output += `   🎫 Gewinner: ${prize.winnerNumbers.join(' | ')}\n`;
      } else {
        output += `   ⚠️ Noch nicht gezogen\n`;
      }

      output += `\n`;
    }

    output += `\n`;
  }

  return output;
}

/**
 * Hilfsfunktion zum Download einer Text-Datei
 */
export function downloadTextFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
