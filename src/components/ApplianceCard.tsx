import type { Appliance, UnitSystem } from '../types';
import { formatTemp, formatWaterFlow } from '../data/initialData';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';
import { ToggleSwitch } from './ToggleSwitch';

interface ApplianceCardProps {
  appliance: Appliance;
  units: UnitSystem;
  variant?: 'carousel' | 'grid';
  valveClosed?: boolean;
  onToggle: (id: string, nextState: boolean) => void;
  onSelect: (appliance: Appliance) => void;
}

export function ApplianceCard({
  appliance,
  units,
  variant = 'carousel',
  valveClosed = false,
  onToggle,
  onSelect,
}: ApplianceCardProps) {
  const isWater = appliance.type === 'water';
  const disabledByValve = isWater && valveClosed;
  const isActive = appliance.isOn && !disabledByValve;
  const liveDraw = isActive ? appliance.currentDraw : 0;

  const drawLabel = isWater ? 'Water Flow' : 'Current Draw';
  const drawValue = isWater
    ? formatWaterFlow(liveDraw, units)
    : `${liveDraw === 0 ? '0' : liveDraw.toFixed(1)} kW`;

  const setpointSummary =
    appliance.setpoint !== undefined && appliance.setpointKind
      ? appliance.setpointKind === 'temp'
        ? formatTemp(appliance.setpoint, units)
        : appliance.setpointKind === 'percent'
          ? `Target ${appliance.setpoint}%`
          : `${appliance.setpoint} min`
      : null;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(appliance)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(appliance);
        }
      }}
      className={`${
        variant === 'carousel' ? 'snap-start flex-shrink-0 w-64' : 'w-full'
      } p-6 rounded-xl bg-surface-container-low shadow-sm transition-colors hover:bg-surface-container-high cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
    >
      <div className="flex justify-between items-start mb-8">
        <div
          className={`p-3 rounded-lg ${
            isWater
              ? 'bg-secondary-container/10 text-secondary'
              : 'bg-primary-container/20 text-primary'
          }`}
        >
          <Icon name={appliance.icon} className="text-[24px]" />
        </div>
        <ToggleSwitch
          checked={isActive}
          disabled={disabledByValve}
          tone={isWater ? 'secondary' : 'primary'}
          ariaLabel={`Toggle ${appliance.name} ${isActive ? 'off' : 'on'}`}
          onChange={(next) => onToggle(appliance.id, next)}
        />
      </div>

      <h3 className="font-headline text-lg font-bold text-on-surface truncate">{appliance.name}</h3>

      {variant === 'grid' && (
        <p className="text-xs text-outline mt-0.5 truncate">
          {appliance.room}
          {appliance.mode ? ` · ${appliance.mode}` : ''}
          {setpointSummary ? ` · ${setpointSummary}` : ''}
        </p>
      )}

      <div className="mt-2 space-y-1">
        <div className="flex justify-between text-sm gap-2">
          <span className="text-outline whitespace-nowrap">{drawLabel}</span>
          <span className="font-headline font-bold text-on-surface tabular-nums whitespace-nowrap">
            {disabledByValve ? 'Shut' : drawValue}
          </span>
        </div>
        <ProgressBar
          value={liveDraw}
          max={appliance.maxDraw}
          tone={isWater ? 'secondary' : 'primary'}
          label={`${appliance.name} ${drawLabel}`}
        />
      </div>
    </div>
  );
}
