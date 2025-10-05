'use client';

import { useState } from 'react';
import { Info, Calendar, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useStore } from '@/lib/store';

export function CapacityDialog() {
  const { calendarDays } = useStore();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs text-lions-blue hover:text-lions-gold transition-colors"
        >
          <Info className="w-4 h-4 mr-1" />
          Details anzeigen
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-lions-blue" />
            Kalender-Kapazität (24 Tage)
          </DialogTitle>
          <DialogDescription>
            Übersicht der verfügbaren Plätze pro Tag
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-lions-blue/20 scrollbar-track-transparent">
          <div className="space-y-2">
            {calendarDays.map((day) => {
              const count = day.zugewiesenePreise.length;
              const available = day.maxZeilen - count;
              const percentage = (count / day.idealeAnzahl) * 100;

              let statusIcon = CheckCircle;
              let statusColor = 'text-green-600';
              let statusBg = 'bg-green-50';
              let statusBorder = 'border-green-200';

              if (count > day.maxZeilen) {
                statusIcon = XCircle;
                statusColor = 'text-red-600';
                statusBg = 'bg-red-50';
                statusBorder = 'border-red-200';
              } else if (count > day.idealeAnzahl) {
                statusIcon = AlertTriangle;
                statusColor = 'text-orange-600';
                statusBg = 'bg-orange-50';
                statusBorder = 'border-orange-200';
              }

              const StatusIcon = statusIcon;

              return (
                <div
                  key={day.tag}
                  className={`
                    p-4 rounded-xl border-2 transition-all
                    ${statusBg} ${statusBorder}
                    hover:shadow-md
                  `}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`
                        flex items-center justify-center w-10 h-10 rounded-lg
                        ${day.tag === 24 ? 'bg-gradient-to-br from-lions-gold to-amber-500' : 'bg-gradient-to-br from-lions-blue to-blue-600'}
                        shadow-md
                      `}>
                        <span className="text-white font-bold text-sm">
                          {day.tag}
                        </span>
                      </div>
                      <div>
                        <div className="font-bold text-sm text-gray-800">
                          {day.tag}. Dezember 2025
                        </div>
                        {day.tag === 24 && (
                          <div className="text-xs text-lions-gold font-semibold">
                            🎄 Heiligabend
                          </div>
                        )}
                      </div>
                    </div>

                    <StatusIcon className={`w-5 h-5 ${statusColor}`} />
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-lions-blue">
                        {count}
                      </div>
                      <div className="text-xs text-gray-600">Belegt</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-lions-gold">
                        {day.idealeAnzahl}
                      </div>
                      <div className="text-xs text-gray-600">Ideal</div>
                    </div>
                    <div>
                      <div className={`text-2xl font-bold ${available >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {available}
                      </div>
                      <div className="text-xs text-gray-600">Verfügbar</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                      <span>Auslastung</span>
                      <span>{Math.round(percentage)}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`
                          h-full transition-all duration-500
                          ${count > day.maxZeilen ? 'bg-gradient-to-r from-red-500 to-rose-500' :
                            count > day.idealeAnzahl ? 'bg-gradient-to-r from-orange-500 to-amber-500' :
                            'bg-gradient-to-r from-green-500 to-emerald-500'}
                        `}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
