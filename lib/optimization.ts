import { CalendarDay, Prize } from './types';

interface OptimizationResult {
  days: CalendarDay[];
  improvements: string[];
}

/**
 * Optimiert die Verteilung der Preise über den Kalender
 *
 * Ziele:
 * 1. Sponsoren auf möglichst weit verteilte Tage (nicht aufeinanderfolgend)
 * 2. Kapazität ausgleichen (von überfüllten Tagen auf freie Tage umverteilen)
 */
export function optimizeDistribution(calendarDays: CalendarDay[]): OptimizationResult {
  console.log('\n🔧 STARTE OPTIMIERUNG\n');

  const days = calendarDays.map(day => ({
    ...day,
    zugewiesenePreise: [...day.zugewiesenePreise]
  }));

  const improvements: string[] = [];

  // PHASE 1: Sponsor-Spread Optimierung
  console.log('📌 PHASE 1: Optimiere Sponsor-Verteilung über Tage');

  // Gruppiere Preise nach Sponsor
  const sponsorMap = new Map<string, { prizes: Prize[], days: number[] }>();

  days.forEach(day => {
    day.zugewiesenePreise.forEach(prize => {
      if (!sponsorMap.has(prize.firma)) {
        sponsorMap.set(prize.firma, { prizes: [], days: [] });
      }
      const info = sponsorMap.get(prize.firma)!;
      info.prizes.push(prize);
      if (!info.days.includes(day.tag)) {
        info.days.push(day.tag);
      }
    });
  });

  // Finde Sponsoren mit aufeinanderfolgenden Tagen
  sponsorMap.forEach((info, sponsor) => {
    if (info.days.length <= 1) return;

    const sortedDays = [...info.days].sort((a, b) => a - b);

    // Prüfe ob Tage aufeinanderfolgend sind
    let hasConsecutive = false;
    for (let i = 0; i < sortedDays.length - 1; i++) {
      if (sortedDays[i + 1] - sortedDays[i] === 1) {
        hasConsecutive = true;
        break;
      }
    }

    if (hasConsecutive) {
      console.log(`  ⚠️  ${sponsor} auf aufeinanderfolgenden Tagen: ${sortedDays.join(', ')}`);

      // Versuche Preise auf weiter entfernte Tage zu verteilen
      const targetSpread = Math.floor(24 / info.days.length);

      for (let i = 1; i < info.days.length; i++) {
        const currentDay = sortedDays[i];
        const previousDay = sortedDays[i - 1];

        // Wenn zu nah beieinander (< 3 Tage Abstand)
        if (currentDay - previousDay < 3) {
          // Finde besseren Ziel-Tag (weiter entfernt)
          let bestTargetDay = -1;
          let bestDistance = 0;

          for (let targetTag = 1; targetTag <= 23; targetTag++) { // Nicht Tag 24
            if (sortedDays.includes(targetTag)) continue; // Sponsor bereits dort

            const targetDay = days.find(d => d.tag === targetTag);
            if (!targetDay || targetDay.zugewiesenePreise.length >= targetDay.maxZeilen) continue;

            // Berechne minimalen Abstand zu allen anderen Tagen des Sponsors
            const minDistance = Math.min(...sortedDays.map(d => Math.abs(d - targetTag)));

            if (minDistance > bestDistance) {
              bestDistance = minDistance;
              bestTargetDay = targetTag;
            }
          }

          if (bestTargetDay > 0 && bestDistance >= 3) {
            // Verschiebe einen Preis von currentDay zu bestTargetDay
            const sourceDay = days.find(d => d.tag === currentDay)!;
            const targetDay = days.find(d => d.tag === bestTargetDay)!;

            const prizeToMove = sourceDay.zugewiesenePreise.find(p => p.firma === sponsor);

            if (prizeToMove) {
              sourceDay.zugewiesenePreise = sourceDay.zugewiesenePreise.filter(p => p !== prizeToMove);
              targetDay.zugewiesenePreise.push(prizeToMove);

              sortedDays[i] = bestTargetDay;
              improvements.push(`✅ ${sponsor}: Tag ${currentDay} → Tag ${bestTargetDay} (Abstand verbessert)`);
              console.log(`    ✅ Verschoben: Tag ${currentDay} → Tag ${bestTargetDay}`);
            }
          }
        }
      }
    }
  });

  // PHASE 2: Kapazitäts-Ausgleich
  console.log('\n📌 PHASE 2: Gleiche Kapazität aus');

  // Finde überfüllte und freie Tage
  const overfullDays = days.filter(d => d.zugewiesenePreise.length > d.idealeAnzahl && d.tag !== 24);
  const underfullDays = days.filter(d => d.zugewiesenePreise.length < d.idealeAnzahl && d.tag !== 24);

  console.log(`  Überfüllte Tage: ${overfullDays.length}`);
  console.log(`  Unterbesetzte Tage: ${underfullDays.length}`);

  // Sortiere nach Priorität
  overfullDays.sort((a, b) => b.zugewiesenePreise.length - a.zugewiesenePreise.length);
  underfullDays.sort((a, b) => a.zugewiesenePreise.length - b.zugewiesenePreise.length);

  let moved = 0;

  for (const sourceDay of overfullDays) {
    if (sourceDay.zugewiesenePreise.length <= sourceDay.idealeAnzahl) break;

    // Versuche Preise zu verschieben
    const prizesToMove = sourceDay.zugewiesenePreise.slice(sourceDay.idealeAnzahl);

    for (const prize of prizesToMove) {
      // Finde besten Ziel-Tag
      const targetDay = underfullDays.find(day => {
        // Prüfe ob Kapazität vorhanden
        if (day.zugewiesenePreise.length >= day.idealeAnzahl) return false;

        // Prüfe ob Sponsor bereits auf diesem Tag ist
        const sponsorAlreadyThere = day.zugewiesenePreise.some(p => p.firma === prize.firma);

        // Erlaube Verschiebung auch wenn Sponsor bereits dort ist (wird dann anzahl erhöht)
        return true;
      });

      if (targetDay) {
        // Prüfe ob gleicher Preis bereits existiert
        const existingPrize = targetDay.zugewiesenePreise.find(p =>
          p.firma === prize.firma &&
          p.wert === prize.wert &&
          p.bezeichnung === prize.bezeichnung
        );

        if (existingPrize) {
          // Erhöhe Anzahl
          existingPrize.anzahl += prize.anzahl;
          improvements.push(`✅ Kapazität: ${prize.firma} (${prize.wert}€) Tag ${sourceDay.tag} → Tag ${targetDay.tag} (Anzahl erhöht)`);
        } else {
          // Füge neuen Preis hinzu
          targetDay.zugewiesenePreise.push(prize);
          improvements.push(`✅ Kapazität: ${prize.firma} (${prize.wert}€) Tag ${sourceDay.tag} → Tag ${targetDay.tag}`);
        }

        // Entferne von Quell-Tag
        sourceDay.zugewiesenePreise = sourceDay.zugewiesenePreise.filter(p => p !== prize);
        moved++;

        console.log(`    ✅ Verschoben: ${prize.firma} (Tag ${sourceDay.tag} → ${targetDay.tag})`);
      }
    }
  }

  console.log(`  Verschobene Preise: ${moved}`);

  // PHASE 3: Maximiere Sponsor-Präsenz durch Aufteilen von Preisen mit anzahl > 1
  console.log('\n📌 PHASE 3: Maximiere Sponsor-Präsenz (Teile Preise mit Anzahl > 1 auf)');

  let split = 0;

  // Finde Tage mit freien Plätzen
  const daysWithSpace = days.filter(d =>
    d.zugewiesenePreise.length < d.idealeAnzahl && d.tag !== 24
  ).sort((a, b) => a.zugewiesenePreise.length - b.zugewiesenePreise.length);

  console.log(`  Tage mit freien Plätzen: ${daysWithSpace.length}`);

  // Durchlaufe alle Tage und finde Preise mit anzahl > 1
  for (const sourceDay of days) {
    if (sourceDay.tag === 24) continue; // Tag 24 nicht anfassen

    for (const prize of [...sourceDay.zugewiesenePreise]) {
      if (prize.anzahl <= 1) continue; // Nur Preise mit anzahl > 1

      // Finde passende Ziel-Tage (mit freien Plätzen)
      for (const targetDay of daysWithSpace) {
        if (targetDay.zugewiesenePreise.length >= targetDay.idealeAnzahl) continue; // Kein Platz mehr

        // Prüfe ob Sponsor bereits auf diesem Tag ist
        const existingPrize = targetDay.zugewiesenePreise.find(p =>
          p.firma === prize.firma &&
          p.wert === prize.wert &&
          p.bezeichnung === prize.bezeichnung
        );

        if (existingPrize) {
          // Gleicher Preis existiert bereits - erhöhe Anzahl
          existingPrize.anzahl += 1;
          prize.anzahl -= 1;
          split++;
          improvements.push(`✅ Präsenz: ${prize.firma} (${prize.wert}€) aufgeteilt: Tag ${sourceDay.tag} → Tag ${targetDay.tag}`);
          console.log(`    ✅ Aufgeteilt: ${prize.firma} auf Tag ${targetDay.tag} (Anzahl erhöht)`);
        } else {
          // Sponsor noch nicht auf diesem Tag - prüfe ob wir ihn dorthin verschieben wollen
          const sponsorDaysCount = days.filter(d =>
            d.zugewiesenePreise.some(p => p.firma === prize.firma)
          ).length;

          // Nur aufteilen wenn Sponsor noch nicht zu oft vorkommt (max 5 Tage)
          if (sponsorDaysCount < 5) {
            // Erstelle neuen Preis mit anzahl = 1
            const newPrize: Prize = {
              ...prize,
              anzahl: 1
            };

            targetDay.zugewiesenePreise.push(newPrize);
            prize.anzahl -= 1;
            split++;
            improvements.push(`✅ Präsenz: ${prize.firma} (${prize.wert}€) aufgeteilt: Tag ${sourceDay.tag} → Tag ${targetDay.tag} (neu)`);
            console.log(`    ✅ Aufgeteilt: ${prize.firma} auf Tag ${targetDay.tag} (neuer Eintrag)`);
          }
        }

        // Wenn Quell-Preis anzahl = 0, entfernen
        if (prize.anzahl === 0) {
          sourceDay.zugewiesenePreise = sourceDay.zugewiesenePreise.filter(p => p !== prize);
        }

        // Nur 1 Preis pro Durchlauf aufteilen
        if (prize.anzahl <= 1) break;
      }
    }
  }

  console.log(`  Aufgeteilte Preise: ${split}`);

  // PHASE 4: Update Warnungen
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

  console.log('\n📊 OPTIMIERUNG ABGESCHLOSSEN');
  console.log(`  Verbesserungen: ${improvements.length}`);

  return {
    days,
    improvements
  };
}
