'use client';

import { useState } from 'react';
import { Prize } from '@/lib/types';
import { drawAllWinners } from '@/lib/draw-winners';

interface DrawDialogProps {
  prizes: Prize[];
  onComplete: (updatedPrizes: Prize[]) => void;
  onClose: () => void;
}

export default function DrawDialog({ prizes, onComplete, onClose }: DrawDialogProps) {
  const [startNumber, setStartNumber] = useState(1000);
  const [calendarCount, setCalendarCount] = useState(2000); // Anzahl Kalender
  const [isDrawing, setIsDrawing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Automatische Berechnung der Endnummer
  const endNumber = startNumber + calendarCount - 1;

  // Berechne benötigte Nummern (ohne Hauptpreise)
  const totalPrizesNeeded = prizes
    .filter(p => !p.isHauptpreis)
    .reduce((sum, p) => sum + p.anzahl, 0);
  const availableNumbers = Math.max(0, calendarCount);

  const handleDraw = async () => {
    setError(null);
    setIsDrawing(true);

    try {
      // Kurze Animation für visuelles Feedback
      await new Promise(resolve => setTimeout(resolve, 800));

      const updatedPrizes = drawAllWinners(prizes, startNumber, endNumber);

      // Callback BEVOR Dialog schließt
      onComplete(updatedPrizes);

      // Kurze Pause damit User die Animation sieht
      await new Promise(resolve => setTimeout(resolve, 200));

      // ✅ Dialog schließt automatisch, keine Alert-Meldung
      onClose();

      console.log('✅ Ziehung erfolgreich:', {
        bereich: `${startNumber} - ${endNumber}`,
        kalender: calendarCount,
        gezogeneNummern: totalPrizesNeeded
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler bei der Ziehung');
    } finally {
      setIsDrawing(false);
    }
  };

  const canDraw = availableNumbers >= totalPrizesNeeded && startNumber < endNumber;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg mx-4 bg-white rounded-2xl shadow-2xl overflow-hidden relative">
        {/* Loading Animation Overlay */}
        {isDrawing && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center z-10 rounded-2xl">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-4"></div>
              <p className="text-lg font-semibold text-gray-900">Ziehe Gewinnernummern...</p>
              <p className="text-sm text-gray-600 mt-1">Bitte warten</p>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            🎲 Gewinner-Ziehung
          </h2>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 text-2xl">🎲</div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-900">
                  {totalPrizesNeeded} Gewinnnummern werden gezogen
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  Aus {prizes.length} Preisen (ohne Hauptpreise vom 24.12.)
                </p>
              </div>
            </div>
          </div>

          {/* Number Range Inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Startnummer
              </label>
              <input
                type="number"
                value={startNumber}
                onChange={(e) => setStartNumber(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Anzahl Kalender
              </label>
              <input
                type="number"
                value={calendarCount}
                onChange={(e) => setCalendarCount(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min={1}
                placeholder="z.B. 2000"
              />
              <p className="text-xs text-gray-500 mt-1">
                Endnummer: {endNumber.toLocaleString('de-DE')} (wird automatisch berechnet)
              </p>
            </div>
          </div>

          {/* Validation Info */}
          <div className={`p-4 rounded-lg ${
            canDraw
              ? 'bg-green-50 border border-green-200'
              : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-start gap-2">
              <span className="text-lg">{canDraw ? '✅' : '❌'}</span>
              <div className="flex-1">
                <p className={`text-sm font-medium ${
                  canDraw ? 'text-green-900' : 'text-red-900'
                }`}>
                  Bereich: {startNumber} bis {endNumber}
                </p>
                <p className={`text-xs ${canDraw ? 'text-green-700' : 'text-red-700'} mt-1`}>
                  {canDraw
                    ? `${calendarCount} Kalender → ${availableNumbers} Nummern verfügbar (${totalPrizesNeeded} benötigt)`
                    : `Nur ${availableNumbers} Nummern verfügbar, aber ${totalPrizesNeeded} benötigt!`
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-900">⚠️ {error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            disabled={isDrawing}
          >
            Abbrechen
          </button>
          <button
            onClick={handleDraw}
            disabled={!canDraw || isDrawing}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
          >
            {isDrawing ? '🎲 Ziehe...' : '🎲 Gewinner ziehen'}
          </button>
        </div>
      </div>
    </div>
  );
}
