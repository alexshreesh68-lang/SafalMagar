import { useEffect, useState } from 'react';
import type { Appliance, ResourceType } from '../types';
import { DEVICE_ICON_OPTIONS } from '../data/initialData';
import { Icon } from './Icon';

interface AddApplianceModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (appliance: Omit<Appliance, 'id'>) => void;
}

export function AddApplianceModal({ open, onClose, onAdd }: AddApplianceModalProps) {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('Living Room');
  const [type, setType] = useState<ResourceType>('energy');
  const [icon, setIcon] = useState('lightbulb');
  const [ratedDraw, setRatedDraw] = useState('0.8');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName('');
    setRoom('Living Room');
    setType('energy');
    setIcon('lightbulb');
    setRatedDraw('0.8');
    setError('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const iconChoices = DEVICE_ICON_OPTIONS.filter((opt) => opt.type === type);

  const handleTypeChange = (nextType: ResourceType) => {
    setType(nextType);
    const first = DEVICE_ICON_OPTIONS.find((opt) => opt.type === nextType);
    if (first) setIcon(first.icon);
    setRatedDraw(nextType === 'water' ? '6' : '0.8');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const drawNum = parseFloat(ratedDraw);
    if (!trimmed) {
      setError('Enter a device name.');
      return;
    }
    if (Number.isNaN(drawNum) || drawNum <= 0) {
      setError('Enter a valid rated draw greater than zero.');
      return;
    }

    onAdd({
      name: trimmed,
      room: room.trim() || 'Home',
      icon,
      type,
      isOn: false,
      currentDraw: drawNum,
      maxDraw: +(drawNum * 1.4).toFixed(1),
      dailyUsage: 0,
      featured: false,
      mode: type === 'water' ? 'Normal' : 'Standard',
      availableModes: type === 'water' ? ['Eco', 'Normal', 'High'] : ['Eco', 'Standard', 'Boost'],
      timerMinutes: null,
      isCustom: true,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-on-surface/40 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-device-title"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="sheet-enter w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-surface-container-lowest p-6 sm:p-7 shadow-xl space-y-5 max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="add-device-title" className="font-headline text-xl font-bold text-on-surface">
              Add Device
            </h2>
            <p className="text-xs text-outline mt-0.5">
              Connect a smart energy or water appliance to EcoSync.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add device modal"
            className="w-10 h-10 rounded-full flex items-center justify-center text-outline hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-surface-container">
          <button
            type="button"
            onClick={() => handleTypeChange('energy')}
            className={`py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              type === 'energy'
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            Energy
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('water')}
            className={`py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              type === 'water'
                ? 'bg-surface-container-lowest text-secondary shadow-sm'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            Water
          </button>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-outline">Device Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={type === 'water' ? 'e.g. Dishwasher' : 'e.g. Studio Lights'}
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface border border-transparent focus:border-primary focus:bg-surface-container-lowest"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-outline">Room</span>
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface border border-transparent focus:border-primary focus:bg-surface-container-lowest"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-outline">
              Rated Draw ({type === 'water' ? 'L/m' : 'kW'})
            </span>
            <input
              type="number"
              min={0.1}
              max={50}
              step={0.1}
              value={ratedDraw}
              onChange={(e) => setRatedDraw(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface tabular-nums border border-transparent focus:border-primary focus:bg-surface-container-lowest"
            />
          </label>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-outline block">Icon</span>
          <div className="grid grid-cols-4 gap-2">
            {iconChoices.map((opt) => {
              const selected = icon === opt.icon;
              return (
                <button
                  key={opt.icon}
                  type="button"
                  onClick={() => setIcon(opt.icon)}
                  className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                    selected
                      ? type === 'water'
                        ? 'bg-secondary text-on-secondary'
                        : 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-outline hover:text-on-surface'
                  }`}
                >
                  <Icon name={opt.icon} className="text-[20px]" />
                  <span className="text-[10px] font-medium truncate max-w-full">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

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
            Add Device
          </button>
        </div>
      </form>
    </div>
  );
}
