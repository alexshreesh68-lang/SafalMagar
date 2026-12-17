import { useEffect } from 'react';
import type { Appliance, UnitSystem } from '../types';
import { formatCurrency, formatTemp, formatWaterFlow } from '../data/initialData';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';
import { ToggleSwitch } from './ToggleSwitch';

interface ApplianceDetailModalProps {
  appliance: Appliance | null;
  units: UnitSystem;
  ratePerKwh: number;
  waterRatePer100L: number;
  valveClosed: boolean;
  onClose: () => void;
  onToggle: (id: string, nextState: boolean) => void;
  onUpdate: (id: string, patch: Partial<Appliance>) => void;
  onSchedule: (appliance: Appliance) => void;
  onDelete: (id: string) => void;
}

const TIMER_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'Off', value: null },
  { label: '30m', value: 30 },
  { label: '1h', value: 60 },
  { label: '2h', value: 120 },
];

function computeModeDraw(appliance: Appliance, mode: string): number {
  if (appliance.id === 'hvac') {
    if (mode === 'Eco Cool') return 1.2;
    if (mode === 'Cool') return 1.6;
    if (mode === 'Heat') return 1.7;
    if (mode === 'Fan Only') return 0.3;
  }
  if (appliance.id === 'ev-charger') {
    if (mode === 'Eco Solar') return 4.2;
    if (mode === 'Standard') return 7.4;
    if (mode === 'Fast') return 8.6;
  }
  if (appliance.id === 'sprinkler') {
    if (mode === 'Garden Drip') return 4;
    if (mode === 'Front Lawn') return 9;
    if (mode === 'Zones 1 & 2') return 12;
    if (mode === 'All Zones') return 18;
  }
  if (appliance.id === 'fridge') {
    if (mode === 'Eco') return 0.15;
    if (mode === 'Normal') return 0.2;
    if (mode === 'Quick Chill') return 0.45;
  }
  if (appliance.id === 'water-heater') {
    if (mode === 'Heat Pump') return 0.9;
    if (mode === 'Hybrid') return 1.6;
    if (mode === 'Vacation') return 0.2;
  }
  if (appliance.id === 'washer') {
    if (mode === 'Cold Eco') return 8.5;
    if (mode === 'Normal') return 11;
    if (mode === 'Quick Wash') return 13;
  }
  return appliance.currentDraw;
}

export function ApplianceDetailModal({
  appliance,
  units,
  ratePerKwh,
  waterRatePer100L,
  valveClosed,
  onClose,
  onToggle,
  onUpdate,
  onSchedule,
  onDelete,
}: ApplianceDetailModalProps) {
  useEffect(() => {
    if (!appliance) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [appliance, onClose]);

  if (!appliance) return null;

  const isWater = appliance.type === 'water';
  const disabledByValve = isWater && valveClosed;
  const isActive = appliance.isOn && !disabledByValve;
  const liveDraw = isActive ? appliance.currentDraw : 0;
  const hourlyCost = isWater
    ? ((liveDraw * 60) / 100) * waterRatePer100L
    : liveDraw * ratePerKwh;

  const setpointLabel =
    appliance.setpointKind === 'temp'
      ? 'Target Temperature'
      : appliance.setpointKind === 'percent'
        ? 'Charge Limit'
        : 'Run Duration';

  const setpointDisplay =
    appliance.setpoint === undefined
      ? ''
      : appliance.setpointKind === 'temp'
        ? formatTemp(appliance.setpoint, units)
        : appliance.setpointKind === 'percent'
          ? `${appliance.setpoint}%`
          : `${appliance.setpoint} min`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-on-surface/40 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="appliance-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sheet-enter w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-surface-container-lowest p-6 sm:p-7 shadow-xl space-y-6 max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`p-3 rounded-xl shrink-0 ${
                isWater
                  ? 'bg-secondary-container/10 text-secondary'
                  : 'bg-primary-container/20 text-primary'
              }`}
            >
              <Icon name={appliance.icon} className="text-[24px]" />
            </div>
            <div className="min-w-0">
              <h2
                id="appliance-modal-title"
                className="font-headline text-xl font-bold text-on-surface truncate"
              >
                {appliance.name}
              </h2>
              <p className="text-xs text-outline">
                {appliance.room} · {isWater ? 'Water System' : 'Energy System'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close appliance details"
            className="w-10 h-10 rounded-full flex items-center justify-center text-outline hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer shrink-0"
          >
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>

        {/* Power & Live Draw */}
        <div className="p-5 rounded-2xl bg-surface-container-low space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-tighter text-outline">
                {disabledByValve ? 'Main Valve Closed' : isActive ? 'Running' : 'Standby'}
              </div>
              <div className="font-headline text-2xl font-bold text-on-surface tabular-nums mt-0.5">
                {isWater ? formatWaterFlow(liveDraw, units) : `${liveDraw.toFixed(1)} kW`}
              </div>
            </div>
            <ToggleSwitch
              checked={isActive}
              disabled={disabledByValve}
              tone={isWater ? 'secondary' : 'primary'}
              ariaLabel={`Toggle ${appliance.name}`}
              onChange={(next) => onToggle(appliance.id, next)}
            />
          </div>
          <ProgressBar
            value={liveDraw}
            max={appliance.maxDraw}
            tone={isWater ? 'secondary' : 'primary'}
            height="md"
            label={`${appliance.name} load`}
          />
          <div className="flex items-center justify-between text-xs text-outline tabular-nums">
            <span>
              Rated max:{' '}
              {isWater ? formatWaterFlow(appliance.maxDraw, units) : `${appliance.maxDraw.toFixed(1)} kW`}
            </span>
            <span>{isActive ? `~${formatCurrency(hourlyCost)}/hr` : '$0.00/hr'}</span>
          </div>
        </div>

        {/* Operating Mode */}
        {appliance.availableModes && appliance.availableModes.length > 0 && (
          <div className="space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-tighter text-outline block">
              Mode
            </span>
            <div className="grid grid-cols-2 gap-2">
              {appliance.availableModes.map((mode) => {
                const selected = appliance.mode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() =>
                      onUpdate(appliance.id, {
                        mode,
                        currentDraw: computeModeDraw(appliance, mode),
                      })
                    }
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer text-left truncate ${
                      selected
                        ? isWater
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Setpoint */}
        {appliance.setpoint !== undefined &&
          appliance.setpointMin !== undefined &&
          appliance.setpointMax !== undefined && (
            <label className="block space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold uppercase tracking-tighter text-outline">
                  {setpointLabel}
                </span>
                <span
                  className={`font-headline text-lg font-bold tabular-nums ${
                    isWater ? 'text-secondary' : 'text-primary'
                  }`}
                >
                  {setpointDisplay}
                </span>
              </div>
              <input
                type="range"
                min={appliance.setpointMin}
                max={appliance.setpointMax}
                step={appliance.setpointKind === 'percent' ? 5 : 1}
                value={appliance.setpoint}
                onChange={(e) =>
                  onUpdate(appliance.id, { setpoint: parseInt(e.target.value, 10) })
                }
                className={`w-full cursor-pointer ${isWater ? 'accent-secondary' : 'accent-primary'}`}
              />
            </label>
          )}

        {/* Auto Shut-off Timer */}
        <div className="space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-tighter text-outline block">
            Auto Shut-Off Timer
          </span>
          <div className="grid grid-cols-4 gap-2">
            {TIMER_OPTIONS.map((opt) => {
              const selected = (appliance.timerMinutes ?? null) === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onUpdate(appliance.id, { timerMinutes: opt.value })}
                  className={`py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-on-surface text-surface'
                      : 'bg-surface-container-low text-outline hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-outline-variant/20">
          <button
            type="button"
            onClick={() => {
              onClose();
              onSchedule(appliance);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface text-sm font-semibold transition-colors cursor-pointer"
          >
            <Icon name="schedule" className="text-[18px]" />
            <span>Schedule Routine</span>
          </button>

          {appliance.isCustom ? (
            <button
              type="button"
              onClick={() => {
                onDelete(appliance.id);
                onClose();
              }}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold text-error hover:bg-error-container/40 transition-colors cursor-pointer"
            >
              Remove
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
