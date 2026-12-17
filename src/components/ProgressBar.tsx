interface ProgressBarProps {
  value: number;
  max: number;
  tone?: 'primary' | 'secondary' | 'warning' | 'error';
  height?: 'sm' | 'md';
  label?: string;
}

const TONE_CLASSES = {
  primary: 'text-primary',
  secondary: 'text-secondary',
  warning: 'text-warning',
  error: 'text-error',
};

export function ProgressBar({
  value,
  max,
  tone = 'primary',
  height = 'sm',
  label,
}: ProgressBarProps) {
  const percent = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const heightClass = height === 'md' ? 'h-2' : 'h-1.5';

  return (
    <div
      className={`w-full bg-surface-container-highest ${heightClass} rounded-full overflow-hidden`}
      role="progressbar"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <svg className={`w-full h-full block ${TONE_CLASSES[tone]}`} viewBox="0 0 100 10" preserveAspectRatio="none">
        <rect
          x="0"
          y="0"
          width={percent}
          height="10"
          rx="5"
          fill="currentColor"
          className="transition-[width] duration-300 ease-out"
        />
      </svg>
    </div>
  );
}
