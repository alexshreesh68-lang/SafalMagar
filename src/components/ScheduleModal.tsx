import { useEffect, useState } from 'react';
import type { Appliance, Automation, AutomationAction, DayOfWeek, UserSettings } from '../types';
import { ALL_DAYS } from '../data/initialData';
import { Icon } from './Icon';

interface ScheduleModalProps {
  open: boolean;
  appliances: Appliance[];
  settings: UserSettings;
  editingAutomation: Automation | null;
  presetApplianceId?: string;
  onClose: () => void;
  onSave: (automation: Omit<Automation, 'id'> & { id?: string }) => void;
}

const ACTIONS: AutomationAction[] = ['Charge to 80%', 'Turn On', 'Turn Off', 'Eco Mode'];

export function ScheduleModal({
  open,
  appliances,
  settings,
  editingAutomation,
  presetApplianceId,
  onClose,
  onSave,
}: ScheduleModalProps) {
  const [name, setName] = useState('');
  const [applianceId, setApplianceId] = useState('ev-charger');
  const [startTime, setStartTime] = useState(settings.offPeakStart);
  const [endTime, setEndTime] = useState(settings.offPeakEnd);
  const [days, setDays] = useState<DayOfWeek[]>([...ALL_DAYS]);
  const [action, setAction] = useState<AutomationAction>('Charge to 80%');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingAutomation) {
      setName(editingAutomation.name);
      setApplianceId(editingAutomation.applianceId);
      setStartTime(editingAutomation.startTime);
      setEndTime(editingAutomation.endTime);
      setDays([...editingAutomation.days]);
      setAction(editingAutomation.action);
      setNote(editingAutomation.note ?? '');
    } else {
      const targetId = presetApplianceId ?? appliances[0]?.id ?? 'ev-charger';
      const target = appliances.find((a) => a.id === targetId);
      setApplianceId(targetId);
      setName(target ? `${target.name} Off-Peak` : 'New Eco Routine');
      setStartTime(settings.offPeakStart);
      setEndTime(settings.offPeakEnd);
      setDays([...ALL_DAYS]);
      setAction(targetId === 'ev-charger' ? 'Charge to 80%' : 'Eco Mode');
      setNote('');
    }
  }, [open, editingAutomation, presetApplianceId, appliances, settings.offPeakStart, settings.offPeakEnd]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const selectedAppliance = appliances.find((a) => a.id === applianceId);
  const isWater = selectedAppliance?.type === 'water';
  const rateDiff = Math.max(0.05, settings.peakRatePerKwh - settings.offPeakRatePerKwh);
  const estSavings = editingAutomation
    ? editingAutomation.estimatedSavingsPerMonth
    : isWater
      ? Math.max(6, Math.round(days.length * 3.5))
      : Math.max(8, Math.round((selectedAppliance?.currentDraw ?? 1.5) * 3.2 * rateDiff * days.length * 2.5));

  const toggleDay = (day: DayOfWeek) => {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : ALL_DAYS.filter((d) => prev.includes(d) || d === day)
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a routine name.');
      return;
    }
    if (days.length === 0) {
      setError('Select at least one day of the week.');
      return;
    }
    onSave({
      id: editingAutomation?.id,
      name: trimmed,
      applianceId,
      type: selectedAppliance?.type ?? 'energy',
      enabled: true,
      startTime,
      endTime,
      days,
      action,
      estimatedSavingsPerMonth: estSavings,
      note: note.trim() || undefined,
      lastRun: editingAutomation?.lastRun,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-on-surface/40 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="sheet-enter w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-surface-container-lowest p-6 sm:p-7 shadow-xl space-y-5 max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="schedule-modal-title" className="font-headline text-xl font-bold text-on-surface">
              {editingAutomation ? 'Edit Routine' : 'Schedule Routine'}
            </h2>
            <p className="text-xs text-outline mt-0.5 tabular-nums">
              Estimated savings ~${estSavings}/month when active
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close schedule modal"
            className="w-10 h-10 rounded-full flex items-center justify-center text-outline hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-outline">Routine Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Off-Peak EV Charging"
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface border border-transparent focus:border-primary focus:bg-surface-container-lowest"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-outline">Appliance</span>
            <select
              value={applianceId}
              onChange={(e) => setApplianceId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface border border-transparent focus:border-primary focus:bg-surface-container-lowest"
            >
              {appliances.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-outline">Action</span>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value as AutomationAction)}
              className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface border border-transparent focus:border-primary focus:bg-surface-container-lowest"
            >
              {ACTIONS.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-outline">Start Time</span>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface border border-transparent focus:border-primary focus:bg-surface-container-lowest"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-outline">End Time</span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface border border-transparent focus:border-primary focus:bg-surface-container-lowest"
            />
          </label>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-outline block">Repeat Days</span>
          <div className="grid grid-cols-7 gap-1.5">
            {ALL_DAYS.map((day) => {
              const selected = days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  aria-pressed={selected}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-outline hover:text-on-surface'
                  }`}
                >
                  {day.slice(0, 2)}
                </button>
              );
            })}
          </div>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-outline">Note (optional)</span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Short reminder about this routine"
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface border border-transparent focus:border-primary focus:bg-surface-container-lowest"
          />
        </label>

        {error && (
          <p className="text-xs font-medium text-error" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-outline-variant/20">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg text-sm font-semibold text-outline hover:text-on-surface cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            {editingAutomation ? 'Save Changes' : 'Save & Enable'}
          </button>
        </div>
      </form>
    </div>
  );
}
