import { useEffect, useState } from 'react';
import type { UnitSystem, WaterDiagnostics } from '../types';
import { formatWaterFlow } from '../data/initialData';
import { Icon } from './Icon';

interface WaterDiagnosticsModalProps {
  open: boolean;
  diagnostics: WaterDiagnostics;
  activeFlowLpm: number;
  units: UnitSystem;
  isChecking: boolean;
  onClose: () => void;
  onRunCheck: () => void;
  onToggleValve: (openNext: boolean) => void;
}

export function WaterDiagnosticsModal({
  open,
  diagnostics,
  activeFlowLpm,
  units,
  isChecking,
  onClose,
  onRunCheck,
  onToggleValve,
}: WaterDiagnosticsModalProps) {
  const [confirmShutoff, setConfirmShutoff] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmShutoff(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-on-surface/40 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="water-diag-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sheet-enter w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-surface-container-lowest p-6 sm:p-7 shadow-xl space-y-6 max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl water-alert-card shrink-0">
              <Icon name={diagnostics.valveOpen ? 'water_drop' : 'valve'} className="text-[24px]" />
            </div>
            <div>
              <h2 id="water-diag-title" className="font-headline text-xl font-bold text-on-surface">
                Water Line Diagnostics
              </h2>
              <p className="text-xs text-outline">Last checked {diagnostics.lastChecked}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close water diagnostics"
            className="w-10 h-10 rounded-full flex items-center justify-center text-outline hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-surface-container-low">
            <div className="text-[11px] font-bold uppercase tracking-tighter text-outline">
              Status
            </div>
            <div className="font-headline text-lg font-bold text-on-surface mt-1">
              {isChecking ? 'Checking' : diagnostics.valveOpen ? 'Secure' : 'Closed'}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-surface-container-low">
            <div className="text-[11px] font-bold uppercase tracking-tighter text-outline">
              Flow
            </div>
            <div className="font-headline text-lg font-bold text-secondary tabular-nums mt-1">
              {diagnostics.valveOpen ? formatWaterFlow(activeFlowLpm, units) : formatWaterFlow(0, units)}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-surface-container-low">
            <div className="text-[11px] font-bold uppercase tracking-tighter text-outline">
              Pressure
            </div>
            <div className="font-headline text-lg font-bold text-on-surface tabular-nums mt-1">
              {diagnostics.valveOpen ? `${diagnostics.pressurePsi} PSI` : '0 PSI'}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-tighter text-outline block">
            Monitored Zones
          </span>
          <div className="divide-y divide-outline-variant/20 rounded-2xl bg-surface-container-low px-4">
            {diagnostics.zones.map((zone) => (
              <div key={zone.id} className="py-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-on-surface">{zone.name}</div>
                  <div className="text-xs text-outline tabular-nums">
                    {diagnostics.valveOpen ? `${zone.pressurePsi} PSI` : 'Isolated'}
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    !diagnostics.valveOpen
                      ? 'text-outline'
                      : zone.status === 'Active Flow'
                        ? 'text-secondary'
                        : 'text-primary'
                  }`}
                >
                  {isChecking ? 'Testing…' : diagnostics.valveOpen ? zone.status : 'Valve Closed'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <button
            type="button"
            disabled={isChecking || !diagnostics.valveOpen}
            onClick={onRunCheck}
            className="w-full py-3 rounded-xl water-alert-card font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            {isChecking ? 'Running Pressure & Flow Check…' : 'Run Diagnostic Check'}
          </button>

          {diagnostics.valveOpen ? (
            confirmShutoff ? (
              <div className="p-4 rounded-xl bg-error-container/50 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-on-error-container">
                  Shut off the main water valve now?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onToggleValve(false);
                      setConfirmShutoff(false);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-error text-on-error text-xs font-semibold cursor-pointer"
                  >
                    Shut Off
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmShutoff(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-on-surface cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmShutoff(true)}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-error hover:bg-error-container/40 transition-colors cursor-pointer"
              >
                Emergency Shut-Off Valve
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => onToggleValve(true)}
              className="w-full py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Reopen Main Water Valve
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
