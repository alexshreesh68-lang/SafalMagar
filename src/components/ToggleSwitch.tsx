import type { MouseEvent } from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
  tone?: 'primary' | 'secondary';
  disabled?: boolean;
}

export function ToggleSwitch({
  checked,
  onChange,
  ariaLabel,
  tone = 'primary',
  disabled = false,
}: ToggleSwitchProps) {
  const activeTrack = tone === 'secondary' ? 'peer-checked:bg-secondary' : 'peer-checked:bg-primary';

  const handleContainerClick = (event: MouseEvent<HTMLLabelElement>) => {
    event.stopPropagation();
  };

  return (
    <label
      onClick={handleContainerClick}
      className={`relative inline-flex items-center select-none ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <div
        className={`w-11 h-6 bg-surface-container-highest rounded-full peer transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-outline-variant/50 after:border after:rounded-full after:h-5 after:w-5 after:transition-transform peer-checked:after:translate-x-full peer-checked:after:border-white ${activeTrack}`}
      />
    </label>
  );
}
