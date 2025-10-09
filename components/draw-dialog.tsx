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
  const [endNumber, setEndNumber] = useState(3000);
  const [isDrawing, setIsDrawing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Berechne benötigte Nummern (ohne Hauptpreise)
  const totalPrizesNeeded = prizes
    .filter(p => !p.isHauptpreis)
    .reduce((sum, p) => sum + p.anzahl, 0);
  const availableNumbers = Math.max(0, endNumber - startNumber + 1);

  const handleDraw = async () => {
    setError(null);
    setIsDrawing(true);

    try {
      // Kleine Verzögerung für Animation
      await new Promise(resolve => setTimeout(resolve, 500));

      const updatedPrizes = drawAllWinners(prizes, startNumber, endNumber);

      onComplete(updatedPrizes);

      // Zeige Erfolgs-Nachricht
      alert(`✅ Ziehung erfolgreich!\n\n${totalPrizesNeeded} Gewinnernummern wurden gezogen.`);

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler bei der Ziehung');
    } finally {
      setIsDrawing(false);
    }
  };

  const canDraw = availableNumbers >= totalPrizesNeeded && startNumber < endNumber;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg mx-4 bg-white rounded-2xl shadow-2xl overflow-hidden">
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
            <p className="text-sm text-blue-900">
              📊 <strong>{totalPrizesNeeded} Gewinnnummern</strong> werden benötigt
            </p>
            <p className="text-xs text-blue-700 mt-1">
              (aus {prizes.length} Preisen mit unterschiedlichen Mengen)
            </p>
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
                Endnummer
              </label>
              <input
                type="number"
                value={endNumber}
                onChange={(e) => setEndNumber(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min={startNumber + 1}
              />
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
                  {availableNumbers} Nummern verfügbar
                </p>
                {!canDraw && (
                  <p className="text-xs text-red-700 mt-1">
                    Mindestens {totalPrizesNeeded} Nummern werden benötigt!
                  </p>
                )}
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
