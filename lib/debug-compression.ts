import { useStore } from './store';

export function debugCalendarPrizes() {
  const { calendarDays } = useStore.getState();

  console.log('🔍 DEBUG: Analysiere Kalender-Preise...\n');

  // Sammle alle Preise über alle Tage
  const allPrizes: any[] = [];

  calendarDays.forEach(day => {
    day.zugewiesenePreise.forEach(prize => {
      allPrizes.push({
        tag: day.tag,
        firma: prize.firma,
        wert: prize.wert,
        bezeichnung: prize.bezeichnung,
        anzahl: prize.anzahl,
        id: prize.id
      });
    });
  });

  console.log(`📊 Total: ${allPrizes.length} Preise im Kalender\n`);

  // Gruppiere nach Firma
  const byFirma = new Map<string, any[]>();
  allPrizes.forEach(p => {
    if (!byFirma.has(p.firma)) {
      byFirma.set(p.firma, []);
    }
    byFirma.get(p.firma)!.push(p);
  });

  console.log('🏢 Preise pro Firma (Top 20):\n');

  const sorted = Array.from(byFirma.entries())
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 20);

  sorted.forEach(([firma, prizes]) => {
    console.log(`\n${firma}: ${prizes.length} Preise`);

    // Gruppiere nach Tag
    const byTag = new Map<number, any[]>();
    prizes.forEach(p => {
      if (!byTag.has(p.tag)) {
        byTag.set(p.tag, []);
      }
      byTag.get(p.tag)!.push(p);
    });

    // Zeige Tage mit mehreren Preisen
    const duplicateDays = Array.from(byTag.entries())
      .filter(([tag, ps]) => ps.length > 1)
      .sort((a, b) => a[0] - b[0]);

    if (duplicateDays.length > 0) {
      console.log(`  🎯 Duplikate gefunden an ${duplicateDays.length} Tag(en):`);
      duplicateDays.forEach(([tag, ps]) => {
        console.log(`    Tag ${tag}: ${ps.length}×`);
        ps.slice(0, 3).forEach(p => {
          console.log(`      - ${p.anzahl}× ${p.wert}€ "${p.bezeichnung}"`);
        });
      });
    } else {
      console.log(`  ➡️  Keine Duplikate (alle an verschiedenen Tagen)`);
    }
  });

  // Suche identische Preise am gleichen Tag
  console.log('\n\n🔍 DETAILSUCHE: Identische Preise am gleichen Tag\n');

  let totalDuplicates = 0;

  calendarDays.forEach(day => {
    if (day.zugewiesenePreise.length === 0) return;

    const grouped = new Map<string, any[]>();

    day.zugewiesenePreise.forEach(prize => {
      const key = `${prize.firma}|||${prize.wert}|||${prize.bezeichnung}`;
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(prize);
    });

    const duplicates = Array.from(grouped.entries())
      .filter(([key, prizes]) => prizes.length > 1);

    if (duplicates.length > 0) {
      console.log(`Tag ${day.tag}:`);
      duplicates.forEach(([key, prizes]) => {
        const first = prizes[0];
        console.log(`  ${first.firma}: ${prizes.length}× "${first.bezeichnung}" (${first.wert}€)`);
        totalDuplicates += prizes.length - 1;
      });
    }
  });

  if (totalDuplicates === 0) {
    console.log('❌ KEINE identischen Preise am gleichen Tag gefunden!');
    console.log('\nMögliche Gründe:');
    console.log('1. Alle Preise haben unterschiedliche Bezeichnungen');
    console.log('2. Alle Preise haben unterschiedliche Werte');
    console.log('3. Sponsoren sind bereits optimal verteilt');
  } else {
    console.log(`\n✅ ${totalDuplicates} komprimierbare Preise gefunden`);
  }
}
