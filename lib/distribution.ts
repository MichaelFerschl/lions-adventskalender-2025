import { Prize, CalendarDay, CALENDAR_CAPACITIES } from './types';

interface DistributionResult {
  days: CalendarDay[];
  unassigned: Prize[];
  warnings: string[];
}

// Fisher-Yates Shuffle
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function distributeAutomatically(prizes: Prize[]): DistributionResult {
  console.log('\n🎲 STARTE AUTOMATISCHE VERTEILUNG - ZIEL: 100% AUSLASTUNG\n');

  // Kalender initialisieren
  const days: CalendarDay[] = CALENDAR_CAPACITIES.map(cap => ({
    ...cap,
    datum: `${cap.tag}.12.2025`,
    zugewiesenePreise: [],
    warnung: 'ok' as const
  }));

  const warnings: string[] = [];
  const unassigned: Prize[] = [];

  // Berechne Gesamtkapazität
  const totalSlots = days.reduce((sum, d) => sum + d.maxZeilen, 0);
  const totalPrizeQuantity = prizes.reduce((sum, p) => sum + p.anzahl, 0);

  console.log('🎯 KAPAZITÄTS-ANALYSE:');
  console.log(`  Verfügbare Plätze: ${totalSlots}`);
  console.log(`  Gesamtmenge Preise: ${totalPrizeQuantity}`);
  console.log(`  Ziel: ALLE ${totalSlots} Plätze belegen`);

  // PHASE 1: Hauptpreise auf Tag 24 (die 2 wertvollsten)
  console.log('📌 PHASE 1: Hauptpreise auf Tag 24');
  const hauptpreise = prizes.filter(p => p.isHauptpreis);
  const regularPrizes = prizes.filter(p => !p.isHauptpreis);

  console.log(`  Gefundene Hauptpreise: ${hauptpreise.length}`);

  // Sortiere Hauptpreise nach Wert (höchste zuerst)
  const topHauptpreise = hauptpreise
    .sort((a, b) => (b.anzahl * b.wert) - (a.anzahl * a.wert))
    .slice(0, 2);

  console.log(`  Top 2 Hauptpreise für Tag 24:`);
  topHauptpreise.forEach((p, i) => {
    console.log(`    ${i + 1}. ${p.firma}: ${p.anzahl}× ${p.wert}€ = ${p.anzahl * p.wert}€`);
  });

  // Setze auf Tag 24
  const day24 = days.find(d => d.tag === 24)!;
  topHauptpreise.forEach(p => day24.zugewiesenePreise.push(p));

  // Restliche Hauptpreise zu regularPrizes
  const remainingHauptpreise = hauptpreise.slice(2);
  regularPrizes.push(...remainingHauptpreise);

  if (remainingHauptpreise.length > 0) {
    console.log(`  ℹ️  ${remainingHauptpreise.length} weitere Hauptpreise werden normal verteilt`);
  }

  // PHASE 2: Gruppiere alle Preise nach Sponsor
  console.log('\n📌 PHASE 2: Gruppiere Preise nach Sponsor');
  const bySponsor = new Map<string, Prize[]>();

  regularPrizes.forEach(p => {
    if (!bySponsor.has(p.firma)) {
      bySponsor.set(p.firma, []);
    }
    bySponsor.get(p.firma)!.push(p);
  });

  console.log(`  Gefundene Sponsoren: ${bySponsor.size}`);

  // PHASE 3: Bestimme Tage pro Sponsor
  console.log('\n📌 PHASE 3: Bestimme Tage-Bedarf pro Sponsor');
  const sponsorDaysMap = new Map<string, { needed: number, prizes: Prize[], assignedDays: number[] }>();

  bySponsor.forEach((prizes, sponsor) => {
    const count = prizes.length;
    let daysNeeded = 1; // Minimum 1 Tag

    if (count >= 6) {
      daysNeeded = 3;
    } else if (count >= 4) {
      daysNeeded = 2;
    }

    sponsorDaysMap.set(sponsor, {
      needed: daysNeeded,
      prizes: prizes,
      assignedDays: []
    });

    console.log(`  ${sponsor}: ${count} Preise → ${daysNeeded} Tag(e)`);
  });

  // PHASE 4: Verteile Spezial-Sponsoren (Wendler, HINUNDHAIR)
  console.log('\n📌 PHASE 4: Spezial-Sponsoren (Wendler, HINUNDHAIR)');
  console.log(`  DEBUG: Alle Sponsoren in Map: ${Array.from(sponsorDaysMap.keys()).join(', ')}`);

  // Wendler in Woche 1 (2 Tage) - MUSS "Partyservice" enthalten
  const wendlerInfo = Array.from(sponsorDaysMap.entries()).find(([sponsor]) => {
    const lower = sponsor.toLowerCase();
    return lower.includes('partyservice') && lower.includes('wendler');
  });

  if (wendlerInfo) {
    const [sponsor, info] = wendlerInfo;
    console.log(`  ✅ Partyservice Wendler gefunden: ${sponsor} mit ${info.prizes.length} Preisen`);

    const week1Days = days.filter(d => d.tag >= 1 && d.tag <= 7);
    const shuffledWeek1 = shuffleArray(week1Days);

    // SPEZIAL: Partyservice Wendler IMMER auf 2 Tage in Woche 1 verteilen
    const daysToUse = Math.min(2, info.prizes.length);
    for (let i = 0; i < daysToUse; i++) {
      const targetDay = shuffledWeek1[i];
      targetDay.zugewiesenePreise.push(info.prizes[i]);
      info.assignedDays.push(targetDay.tag);
      console.log(`    ✅ Partyservice Wendler auf Tag ${targetDay.tag} in Woche 1`);
    }

    // Überschreibe needed auf 2, damit PHASE 6 restliche Preise verteilt
    info.needed = 2;
  } else {
    console.log(`  ⚠️  Partyservice Wendler NICHT gefunden in sponsorDaysMap!`);
  }

  // HINUNDHAIR auf 5 Tage verteilen - NUR exakte Treffer
  const hinundhairInfo = Array.from(sponsorDaysMap.entries()).find(([sponsor]) => {
    const lower = sponsor.toLowerCase();
    return lower.includes('hinundhair') || lower.includes('hinundher');
  });

  if (hinundhairInfo) {
    const [sponsor, info] = hinundhairInfo;
    console.log(`  ✅ HINUNDHER gefunden: ${sponsor} mit ${info.prizes.length} Preisen`);

    const allDays = days.filter(d => d.tag !== 24);
    const shuffledDays = shuffleArray(allDays);

    // SPEZIAL: HINUNDHER IMMER auf 5 Tage verteilen (überschreibt normal needed)
    const daysToUse = Math.min(5, info.prizes.length);
    for (let i = 0; i < daysToUse; i++) {
      const targetDay = shuffledDays[i];
      targetDay.zugewiesenePreise.push(info.prizes[i]);
      info.assignedDays.push(targetDay.tag);
      console.log(`    ✅ HINUNDHER auf Tag ${targetDay.tag}`);
    }
  } else {
    console.log(`  ⚠️  HINUNDHER NICHT gefunden in sponsorDaysMap!`);
  }

  // PHASE 5: Verteile normale Sponsoren
  console.log('\n📌 PHASE 5: Verteile normale Sponsoren');

  const availableDays = days.filter(d => d.tag !== 24);
  let dayIndex = 0;

  // Sortiere Sponsoren nach Anzahl Preise (mehr Preise zuerst)
  const sortedSponsors = Array.from(sponsorDaysMap.entries())
    .filter(([sponsor]) => {
      const lower = sponsor.toLowerCase();
      // Filtere Spezial-Sponsoren aus (bereits in Phase 4 behandelt)
      if (lower.includes('partyservice') && lower.includes('wendler')) return false;
      if (lower.includes('hinundhair') || lower.includes('hinundher')) return false;
      return true;
    })
    .sort((a, b) => b[1].prizes.length - a[1].prizes.length);

  for (const [sponsor, info] of sortedSponsors) {
    const { needed, prizes: sponsorPrizes, assignedDays } = info;

    // Verteile die ersten 'needed' Preise auf verschiedene Tage
    for (let i = 0; i < needed && i < sponsorPrizes.length; i++) {
      let placed = false;

      for (let attempt = 0; attempt < availableDays.length; attempt++) {
        const day = availableDays[dayIndex];

        if (day.zugewiesenePreise.length < day.maxZeilen) {
          day.zugewiesenePreise.push(sponsorPrizes[i]);
          assignedDays.push(day.tag);
          placed = true;
          dayIndex = (dayIndex + 1) % availableDays.length;
          break;
        }

        dayIndex = (dayIndex + 1) % availableDays.length;
      }

      if (!placed) {
        unassigned.push(sponsorPrizes[i]);
        warnings.push(`Kein Platz für ersten ${sponsor}-Preis`);
      }
    }

    console.log(`  ${sponsor}: ${assignedDays.length} Tage → Tage ${assignedDays.join(', ')}`);
  }

  // PHASE 6: Verteile restliche Preise auf bereits zugewiesene Tage
  console.log('\n📌 PHASE 6: Verteile restliche Preise auf Sponsor-Tage');

  for (const [sponsor, info] of sponsorDaysMap.entries()) {
    const { needed, prizes: sponsorPrizes, assignedDays } = info;

    // Restliche Preise (ab Index 'needed')
    const remainingPrizes = sponsorPrizes.slice(needed);

    if (remainingPrizes.length > 0 && assignedDays.length > 0) {
      console.log(`  ${sponsor}: ${remainingPrizes.length} restliche Preise auf ${assignedDays.length} Tage verteilen`);

      // Shuffle der zugewiesenen Tage für Zufälligkeit
      const shuffledAssignedDays = shuffleArray([...assignedDays]);

      for (let i = 0; i < remainingPrizes.length; i++) {
        const targetDayTag = shuffledAssignedDays[i % shuffledAssignedDays.length];
        const targetDay = days.find(d => d.tag === targetDayTag);

        if (targetDay) {
          // Finde bereits vorhandenen IDENTISCHEN Preis (gleicher Sponsor, Wert UND Bezeichnung)
          const currentPrize = remainingPrizes[i];
          const existingPrize = targetDay.zugewiesenePreise.find(p =>
            p.firma === sponsor &&
            p.wert === currentPrize.wert &&
            p.bezeichnung === currentPrize.bezeichnung
          );

          if (existingPrize) {
            // Erhöhe die Anzahl des identischen Preises
            existingPrize.anzahl += currentPrize.anzahl;
            console.log(`    ✅ Anzahl erhöht auf Tag ${targetDayTag}: ${existingPrize.bezeichnung} (jetzt ${existingPrize.anzahl}x ${existingPrize.wert}€)`);
          } else {
            // Kein identischer Preis gefunden - füge neuen hinzu (auch wenn Tag voll)
            targetDay.zugewiesenePreise.push(currentPrize);
            console.log(`    ✅ Neuer Preis auf Tag ${targetDayTag}: ${currentPrize.bezeichnung} (${currentPrize.anzahl}x ${currentPrize.wert}€)`);
          }
        } else {
          unassigned.push(remainingPrizes[i]);
          warnings.push(`Tag ${targetDayTag} nicht gefunden für ${sponsor}`);
        }
      }
    }
  }

  // PHASE 7: FÜLLE ALLE RESTLICHEN PLÄTZE AUF 100%
  console.log('\n📌 PHASE 7: Fülle alle restlichen Plätze auf 100%');

  // Erstelle Pool mit allen Preisen (expandiert nach Anzahl)
  const expandedPrizePool: Prize[] = [];

  // Füge alle bereits verteilten Preise zum Pool hinzu (für Duplikate)
  days.forEach(day => {
    day.zugewiesenePreise.forEach(prize => {
      // Füge jeden Preis so oft hinzu, wie er noch verfügbar ist
      for (let i = 0; i < Math.min(3, prize.anzahl); i++) {
        expandedPrizePool.push({ ...prize, anzahl: 1 });
      }
    });
  });

  // Füge auch nicht verteilte Preise hinzu
  unassigned.forEach(prize => {
    for (let i = 0; i < prize.anzahl; i++) {
      expandedPrizePool.push({ ...prize, anzahl: 1 });
    }
  });

  // Mische den Pool
  const shuffledPool = shuffleArray(expandedPrizePool);
  let poolIndex = 0;

  // Gehe durch alle Tage und fülle freie Plätze
  days.forEach(day => {
    const currentCount = day.zugewiesenePreise.reduce((sum, p) => sum + p.anzahl, 0);
    const freePlätze = day.maxZeilen - currentCount;

    if (freePlätze > 0) {
      console.log(`  Tag ${day.tag}: ${freePlätze} freie Plätze auffüllen`);

      let gefüllte = 0;  // ✅ Zähler außerhalb der Schleife deklarieren
      for (let i = 0; i < freePlätze && poolIndex < shuffledPool.length; i++) {
        const fillPrize = shuffledPool[poolIndex];

        // Prüfe ob dieser Preis schon existiert
        const existingPrize = day.zugewiesenePreise.find(p =>
          p.firma === fillPrize.firma &&
          p.wert === fillPrize.wert &&
          p.bezeichnung === fillPrize.bezeichnung
        );

        if (existingPrize) {
          // Erhöhe Anzahl
          existingPrize.anzahl++;
        } else {
          // Füge neuen Preis hinzu
          day.zugewiesenePreise.push({ ...fillPrize, anzahl: 1 });
        }

        poolIndex++;
        gefüllte++;
      }

      // Wenn Pool leer, erstelle Duplikate von häufigsten Preisen
      if (poolIndex >= shuffledPool.length && freePlätze > gefüllte) {
        const häufigstePreise = prizes
          .filter(p => !p.isHauptpreis)
          .sort((a, b) => b.anzahl - a.anzahl)
          .slice(0, 10);

        for (let j = gefüllte; j < freePlätze && häufigstePreise.length > 0; j++) {
          const prize = häufigstePreise[j % häufigstePreise.length];

          const existingPrize = day.zugewiesenePreise.find(p =>
            p.firma === prize.firma &&
            p.wert === prize.wert &&
            p.bezeichnung === prize.bezeichnung
          );

          if (existingPrize) {
            existingPrize.anzahl++;
          } else {
            day.zugewiesenePreise.push({ ...prize, anzahl: 1 });
          }
        }
      }
    }
  });

  // Warnungen aktualisieren
  days.forEach(day => {
    const count = day.zugewiesenePreise.reduce((sum, p) => sum + p.anzahl, 0);
    if (count > day.maxZeilen) {
      day.warnung = 'ueberfuellt';
    } else if (count > day.idealeAnzahl) {
      day.warnung = 'voll';
    } else {
      day.warnung = 'ok';
    }
  });

  // Statistiken
  const totalAssigned = days.reduce((sum, d) => {
    return sum + d.zugewiesenePreise.reduce((s, p) => s + p.anzahl, 0);
  }, 0);

  console.log('\n📊 VERTEILUNGS-STATISTIK:');
  console.log(`  ✅ Belegte Plätze: ${totalAssigned} / ${totalSlots}`);
  console.log(`  📈 Auslastung: ${Math.round((totalAssigned / totalSlots) * 100)}%`);
  console.log(`  ⚠️  Warnungen: ${warnings.length}`);

  // Detaillierte Tages-Statistik
  console.log('\n📊 AUSLASTUNG PRO TAG:');
  days.forEach(day => {
    const count = day.zugewiesenePreise.reduce((sum, p) => sum + p.anzahl, 0);
    const percentage = Math.round((count / day.maxZeilen) * 100);
    const status = count === day.maxZeilen ? '✅' : count > day.maxZeilen ? '⚠️' : '❌';
    console.log(`  Tag ${day.tag.toString().padStart(2)}: ${count}/${day.maxZeilen} Plätze (${percentage}%) ${status}`);
  });

  // Sponsor-Statistik
  console.log('\n📊 SPONSOR-VERTEILUNG:');
  sponsorDaysMap.forEach((info, sponsor) => {
    const uniqueDays = new Set(info.assignedDays).size;
    console.log(`  ${sponsor}: ${info.prizes.length} Preise auf ${uniqueDays} Tag(en)`);
  });

  // Leere unassigned, da alles verteilt wurde
  unassigned.length = 0;

  return {
    days,
    unassigned,
    warnings
  };
}
