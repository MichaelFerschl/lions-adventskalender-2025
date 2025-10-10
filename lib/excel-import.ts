import * as XLSX from 'xlsx';
import { v4 as uuidv4 } from 'uuid';
import { Prize } from './types';

export async function importPrizesFromExcel(file: File): Promise<Prize[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });

        // Sheet "Preise" lesen
        const preiseSheet = workbook.Sheets['Preise'];
        if (!preiseSheet) {
          throw new Error('Sheet "Preise" nicht gefunden!');
        }

        const jsonData = XLSX.utils.sheet_to_json(preiseSheet, {
          header: 1,
          defval: '',
          blankrows: false
        });

        const prizes: Prize[] = [];
        let uniqueRows = 0;
        let totalSinglePrizes = 0;

        console.log(`📊 Excel hat ${jsonData.length} Zeilen (inkl. Header)`);

        // Ab Zeile 2 (Index 1), da Zeile 1 = Headers
        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i] as any[];

          const firma = String(row[0] || '').trim();

          // WICHTIG: Nur Zeilen mit Firma verarbeiten
          if (!firma || firma === '') {
            console.log(`⏭️  Zeile ${i + 1}: Übersprungen (leer)`);
            continue;
          }

          const anzahl = parseInt(row[1]) || 1;
          const wert = parseFloat(row[2]) || 0;
          const bezeichnung = String(row[4] || '').trim();

          // Validierung
          if (wert === 0) {
            console.log(`⚠️  Zeile ${i + 1}: ${firma} - Wert ist 0, übersprungen`);
            continue;
          }

          uniqueRows++;

          // Hauptpreis-Erkennung: Gesamtwert >= 500€
          const gesamtwert = anzahl * wert;
          const isHauptpreis = gesamtwert >= 500;

          // Platzhalter-Erkennung: "Sachpreis" in Bezeichnung
          const isPlaceholder = bezeichnung.toLowerCase().includes('sachpreis');

          // Spezial-Platzierungen
          let specialPlacement: 'wendler_week1' | 'hinundhair_distributed' | null = null;
          const firmaLower = firma.toLowerCase();

          if (firmaLower.includes('partyservice') && firmaLower.includes('wendler')) {
            specialPlacement = 'wendler_week1';
          } else if (firmaLower.includes('hinundhair') || firmaLower.includes('hinundher')) {
            specialPlacement = 'hinundhair_distributed';
          }

          // WICHTIG: Erstelle separate Preise für maximale Verteilung über verschiedene Tage
          // Nur bei Platzmangel werden sie später durch Komprimierung zusammengefasst
          for (let j = 0; j < anzahl; j++) {
            prizes.push({
              id: uuidv4(),  // ✅ UUID garantiert global eindeutige IDs!
              firma,
              anzahl: 1, // Jeder als Einzelpreis für max. Verteilung
              wert,
              bezeichnung,
              isHauptpreis,
              isPlaceholder,
              specialPlacement,
              originalIndex: i
            });
          }

          if (anzahl > 1) {
            console.log(`🔢 Zeile ${i + 1}: ${firma} - ${anzahl}x ${wert}€ (separate Objekte für max. Verteilung)`);
          }
        }

        const totalQuantity = prizes.reduce((sum, p) => sum + p.anzahl, 0);

        console.log('\n📊 IMPORT-STATISTIK:');
        console.log(`✅ Verarbeitete Zeilen (unique): ${uniqueRows}`);
        console.log(`✅ Prize-Objekte erstellt: ${prizes.length}`);
        console.log(`✅ Gesamt-Menge (mit Anzahl): ${totalQuantity}`);
        console.log(`📊 Hauptpreise: ${prizes.filter(p => p.isHauptpreis).length}`);
        console.log(`🎯 Wendler: ${prizes.filter(p => p.specialPlacement === 'wendler_week1').length}`);
        console.log(`💇 HINUNDHAIR: ${prizes.filter(p => p.specialPlacement === 'hinundhair_distributed').length}`);
        console.log(`📦 Platzhalter: ${prizes.filter(p => p.isPlaceholder).length}`);

        // Zusätzliche Validierung
        if (prizes.length > 400) {
          console.warn('⚠️  WARNUNG: Sehr viele Preise (>400). Prüfe auf Duplikate!');
        }

        if (prizes.length < 150) {
          console.warn('⚠️  WARNUNG: Wenige Preise (<150). Evtl. wurden viele übersprungen!');
        }

        resolve(prizes);
      } catch (error) {
        console.error('❌ Import-Fehler:', error);
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error('Fehler beim Lesen der Datei'));
    };

    reader.readAsBinaryString(file);
  });
}
