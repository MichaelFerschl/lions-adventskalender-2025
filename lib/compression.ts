import { v4 as uuidv4 } from 'uuid';
import { Prize, CalendarDay } from './types';

interface CompressionResult {
  compressedDays: CalendarDay[];
  stats: {
    beforeCount: number;
    afterCount: number;
    savedSlots: number;
    compressedSponsors: string[];
  };
}

export function compressDistribution(days: CalendarDay[]): CompressionResult {
  const compressedDays: CalendarDay[] = [];
  let totalSavedSlots = 0;
  const compressedSponsors = new Set<string>();
  let totalBeforeCount = 0;
  let totalAfterCount = 0;

  console.log('🔄 Starte Komprimierung...\n');

  days.forEach(day => {
    const beforeCount = day.zugewiesenePreise.length;
    totalBeforeCount += beforeCount;

    if (beforeCount === 0) {
      compressedDays.push({ ...day });
      return;
    }

    console.log(`\n📅 Tag ${day.tag}: ${beforeCount} Preise`);

    // Gruppiere Preise nach Firma + Wert + Bezeichnung
    const grouped = new Map<string, Prize[]>();

    day.zugewiesenePreise.forEach(prize => {
      // WICHTIG: Erstelle Key aus Firma + Wert + Bezeichnung
      // So werden identische Preise erkannt (auch wenn alle anzahl=1 haben)
      const key = `${prize.firma}|||${prize.wert}|||${prize.bezeichnung}`;

      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(prize);
    });

    console.log(`  Gruppiert in ${grouped.size} verschiedene Preistypen`);

    // Erstelle komprimierte Preisliste
    const compressedPrizes: Prize[] = [];

    grouped.forEach((prizes, key) => {
      const firstPrize = prizes[0];
      const count = prizes.length;

      // Debug-Ausgabe
      if (count > 1) {
        console.log(`  🔍 ${firstPrize.firma}: ${count} identische Preise gefunden`);
      }

      // SPEZIALREGEL 1: Wendler muss an 2 verschiedenen Tagen bleiben
      if (firstPrize.specialPlacement === 'wendler_week1') {
        // Nur 1 Wendler-Preis pro Tag behalten
        const wendlerPrize = {
          ...firstPrize,
          anzahl: 1,
          id: uuidv4()  // ✅ UUID garantiert global eindeutige IDs!
        };
        compressedPrizes.push(wendlerPrize);

        if (count > 1) {
          console.log(`  ⚠️  Wendler: ${count} → 1 (Regel: max 1 pro Tag, muss an 2 Tagen sein)`);
        }
        return;
      }

      // SPEZIALREGEL 2: HINUNDHAIR muss an 5 verschiedenen Tagen bleiben
      if (firstPrize.specialPlacement === 'hinundhair_distributed') {
        // Nur 1 HINUNDHAIR-Preis pro Tag behalten
        const hinundhairPrize = {
          ...firstPrize,
          anzahl: 1,
          id: uuidv4()  // ✅ UUID garantiert global eindeutige IDs!
        };
        compressedPrizes.push(hinundhairPrize);

        if (count > 1) {
          console.log(`  ⚠️  HINUNDHAIR: ${count} → 1 (Regel: max 1 pro Tag, muss an 5 Tagen sein)`);
        }
        return;
      }

      // SPEZIALREGEL 3: Hauptpreise bleiben alle einzeln
      if (firstPrize.isHauptpreis) {
        prizes.forEach(p => compressedPrizes.push(p));
        if (count > 1) {
          console.log(`  💎 Hauptpreis: ${count} Preise bleiben einzeln`);
        }
        return;
      }

      // NORMAL: Komprimiere zu einem Preis mit anzahl = count
      if (count > 1) {
        const compressedPrize: Prize = {
          ...firstPrize,
          anzahl: count,
          id: uuidv4()  // ✅ UUID garantiert global eindeutige IDs!
        };

        compressedPrizes.push(compressedPrize);
        compressedSponsors.add(firstPrize.firma);

        console.log(`  ✅ ${firstPrize.firma}: ${count} Einträge → 1 Eintrag (${count}× ${firstPrize.wert}€)`);
      } else {
        // Nur 1 Preis, bleibt wie er ist
        compressedPrizes.push(firstPrize);
      }
    });

    const afterCount = compressedPrizes.length;
    totalAfterCount += afterCount;
    const saved = beforeCount - afterCount;
    totalSavedSlots += saved;

    if (saved > 0) {
      console.log(`  💾 Tag ${day.tag}: ${beforeCount} → ${afterCount} Preise (${saved} Plätze gespart)`);
    } else {
      console.log(`  ➡️  Tag ${day.tag}: ${beforeCount} → ${afterCount} Preise (keine Komprimierung möglich)`);
    }

    // Warnung aktualisieren
    let warnung: 'ok' | 'voll' | 'ueberfuellt' = 'ok';
    if (afterCount > day.maxZeilen) {
      warnung = 'ueberfuellt';
    } else if (afterCount > day.idealeAnzahl) {
      warnung = 'voll';
    }

    compressedDays.push({
      ...day,
      zugewiesenePreise: compressedPrizes,
      warnung
    });
  });

  console.log('\n📊 KOMPRIMIERUNGS-STATISTIK:');
  console.log(`  Vorher: ${totalBeforeCount} Einträge im Kalender`);
  console.log(`  Nachher: ${totalAfterCount} Einträge im Kalender`);
  console.log(`  Gespart: ${totalSavedSlots} Plätze`);
  console.log(`  Komprimierte Sponsoren: ${compressedSponsors.size}`);

  if (compressedSponsors.size > 0) {
    console.log(`  Liste: ${Array.from(compressedSponsors).slice(0, 10).join(', ')}${compressedSponsors.size > 10 ? '...' : ''}`);
  }

  // Validiere Spezial-Regeln
  console.log('\n✅ VALIDIERUNG DER SPEZIAL-REGELN:');

  const wendlerDays = new Set<number>();
  const hinundhairDays = new Set<number>();
  let wendlerCount = 0;
  let hinundhairCount = 0;

  compressedDays.forEach(day => {
    day.zugewiesenePreise.forEach(prize => {
      if (prize.specialPlacement === 'wendler_week1') {
        wendlerDays.add(day.tag);
        wendlerCount++;
      }
      if (prize.specialPlacement === 'hinundhair_distributed') {
        hinundhairDays.add(day.tag);
        hinundhairCount++;
      }
    });
  });

  console.log(`  Wendler: ${wendlerCount} Preise an ${wendlerDays.size} Tagen (Soll: an 2 Tagen)`);
  console.log(`    Tage: ${Array.from(wendlerDays).sort((a, b) => a - b).join(', ')}`);

  console.log(`  HINUNDHAIR: ${hinundhairCount} Preise an ${hinundhairDays.size} Tagen (Soll: an 5 Tagen)`);
  console.log(`    Tage: ${Array.from(hinundhairDays).sort((a, b) => a - b).join(', ')}`);

  if (wendlerDays.size < 2) {
    console.warn(`  ⚠️  WARNUNG: Wendler sollte an 2 Tagen sein, ist aber nur an ${wendlerDays.size} Tag(en)!`);
  } else if (wendlerDays.size > 2) {
    console.warn(`  ⚠️  WARNUNG: Wendler sollte an 2 Tagen sein, ist aber an ${wendlerDays.size} Tagen!`);
  } else {
    console.log(`  ✅ Wendler-Regel eingehalten`);
  }

  if (hinundhairDays.size < 5) {
    console.warn(`  ⚠️  WARNUNG: HINUNDHAIR sollte an 5 Tagen sein, ist aber nur an ${hinundhairDays.size} Tag(en)!`);
  } else if (hinundhairDays.size > 5) {
    console.warn(`  ⚠️  WARNUNG: HINUNDHAIR sollte an 5 Tagen sein, ist aber an ${hinundhairDays.size} Tagen!`);
  } else {
    console.log(`  ✅ HINUNDHAIR-Regel eingehalten`);
  }

  return {
    compressedDays,
    stats: {
      beforeCount: totalBeforeCount,
      afterCount: totalAfterCount,
      savedSlots: totalSavedSlots,
      compressedSponsors: Array.from(compressedSponsors)
    }
  };
}
