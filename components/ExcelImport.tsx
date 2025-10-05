'use client';

import { useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { importPrizesFromExcel } from '@/lib/excel-import';
import { useStore } from '@/lib/store';

export function ExcelImport() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [importStats, setImportStats] = useState<{
    total: number;
    hauptpreise: number;
    wendler: number;
    hinundhair: number;
  } | null>(null);
  const { setPrizes, initializeCalendar } = useStore();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setSuccess(false);
    setImportStats(null);

    try {
      console.log('🔄 Starte Import von:', file.name);
      const prizes = await importPrizesFromExcel(file);

      // Statistiken
      const stats = {
        total: prizes.length,
        hauptpreise: prizes.filter(p => p.isHauptpreis).length,
        wendler: prizes.filter(p => p.specialPlacement === 'wendler_week1').length,
        hinundhair: prizes.filter(p => p.specialPlacement === 'hinundhair_distributed').length
      };

      setImportStats(stats);

      // Validierung
      if (stats.hauptpreise < 2) {
        setError(`⚠️ Nur ${stats.hauptpreise} Hauptpreise gefunden. Mindestens 2 erwartet.`);
      }

      if (stats.total < 150) {
        setError(`⚠️ Nur ${stats.total} Preise importiert. Erwartet ca. 190-200.`);
      }

      if (stats.total > 250) {
        setError(`⚠️ ${stats.total} Preise importiert. Das scheint zu viel zu sein (erwartet ca. 190-200).`);
      }

      setPrizes(prizes);
      initializeCalendar();
      setSuccess(true);

      console.log('✅ Import erfolgreich abgeschlossen!');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unbekannter Fehler';
      console.error('❌ Import fehlgeschlagen:', errorMsg);
      setError('Fehler beim Importieren: ' + errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl shadow-premium-lg overflow-hidden">
      <div className="h-1.5 bg-gradient-to-r from-lions-blue to-lions-gold" />

      <div className="p-8 space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-lions-blue to-blue-600 shadow-lg mb-4">
            <FileSpreadsheet className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-lions-blue mb-2">
            Excel-Datei importieren
          </h2>
          <p className="text-gray-600">
            Liste kompakt 28 09 2025.xlsx
          </p>
        </div>

        <div className={`
          relative border-2 border-dashed rounded-2xl p-12 text-center
          transition-all duration-300
          ${isLoading ? 'border-lions-blue bg-lions-blue/5' : 'border-lions-gold hover:border-lions-blue hover:bg-lions-blue/5'}
        `}>
          <div className={`
            mx-auto w-24 h-24 rounded-2xl bg-gradient-to-br mb-6
            flex items-center justify-center shadow-lg
            ${isLoading ? 'from-lions-blue to-blue-600 animate-pulse' :
              success ? 'from-green-500 to-emerald-500' :
              'from-lions-gold to-amber-500'}
          `}>
            {isLoading ? (
              <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
            ) : success ? (
              <CheckCircle className="w-12 h-12 text-white" />
            ) : (
              <Upload className="w-12 h-12 text-white" />
            )}
          </div>

          <label htmlFor="file-upload" className="cursor-pointer">
            <Button
              disabled={isLoading}
              size="lg"
              className="bg-gradient-to-r from-lions-gold to-amber-500 hover:from-lions-gold/90 hover:to-amber-500/90 text-white shadow-lg px-8 h-12"
              asChild
            >
              <span>
                {isLoading ? 'Importiere...' : success ? '✓ Erfolgreich!' : 'Datei auswählen'}
              </span>
            </Button>
            <input
              id="file-upload"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <p className="text-sm text-gray-500 mt-4">
            Oder Datei hier ablegen
          </p>
        </div>

        {/* Statistiken nach Import */}
        {importStats && (
          <div className="grid grid-cols-2 gap-4 p-4 glass-card rounded-xl">
            <div className="text-center">
              <div className="text-2xl font-bold text-lions-blue">{importStats.total}</div>
              <div className="text-xs text-gray-600">Preise geladen</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-lions-gold">{importStats.hauptpreise}</div>
              <div className="text-xs text-gray-600">Hauptpreise</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{importStats.wendler}</div>
              <div className="text-xs text-gray-600">Wendler</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{importStats.hinundhair}</div>
              <div className="text-xs text-gray-600">HINUNDHAIR</div>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm animate-slide-up">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && !error && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm animate-slide-up">
            <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>Import erfolgreich! Öffne die Browser-Konsole (F12) für Details.</span>
          </div>
        )}
      </div>
    </div>
  );
}
