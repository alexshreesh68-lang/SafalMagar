import { useMemo, useState } from 'react';
import type { Appliance, Automation } from '../types';
import { formatDaysSummary, formatTime12h } from '../data/initialData';
import { Icon } from './Icon';
import { ToggleSwitch } from './ToggleSwitch';

interface AutomationsViewProps {
  automations: Automation[];
  appliances: Appliance[];
  onToggleAutomation: (id: string, enabled: boolean) => void;
  onRunAutomation: (automation: Automation) => void;
  onEditAutomation: (automation: Automation) => void;
  onDeleteAutomation: (id: string) => void;
  onCreateAutomation: () => void;
}

type AutoFilter = 'all' | 'active' | 'energy' | 'water';

const FILTERS: { id: AutoFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'energy', label: 'Energy' },
  { id: 'water', label: 'Water' },
];

export function AutomationsView({
  automations,
  appliances,
  onToggleAutomation,
  onRunAutomation,
  onEditAutomation,
  onDeleteAutomation,
  onCreateAutomation,
}: AutomationsViewProps) {
  const [filter, setFilter] = useState<AutoFilter>('all');

  const enabledCount = automations.filter((a) => a.enabled).length;
  const totalSavings = automations
    .filter((a) => a.enabled)
    .reduce((sum, a) => sum + a.estimatedSavingsPerMonth, 0);

  const filtered = useMemo(() => {
    return automations.filter((a) => {
      if (filter === 'active') return a.enabled;
      if (filter === 'energy') return a.type === 'energy';
      if (filter === 'water') return a.type === 'water';
      return true;
    });
  }, [automations, filter]);

  const getApplianceName = (id: string) =>
    appliances.find((a) => a.id === id)?.name ?? 'Connected Device';

  const getApplianceIcon = (id: string, type: Automation['type']) =>
    appliances.find((a) => a.id === id)?.icon ?? (type === 'water' ? 'water_drop' : 'bolt');

  return (
    <div className="max-w-5xl mx-auto px-6 pt-8 space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight text-on-surface">
            Automations
          </h1>
          <p className="text-body-sm text-outline mt-1 tabular-nums">
            {enabledCount} of {automations.length} routines active · Est. ${totalSavings}/mo saved
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateAutomation}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-on-primary font-semibold rounded-lg hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Icon name="add" className="text-[20px]" />
          <span>New Routine</span>
        </button>
      </section>

      <section>
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-container"
          role="tablist"
          aria-label="Filter automations"
        >
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                filter === f.id
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="p-12 rounded-2xl bg-surface-container-low text-center space-y-3">
          <Icon name="schedule" className="text-[36px] text-outline" />
          <h2 className="font-headline text-lg font-bold text-on-surface">No routines here yet</h2>
          <p className="text-body-sm text-outline">
            Create an automated schedule to shift energy loads or control water usage.
          </p>
          <button
            type="button"
            onClick={filter === 'all' ? onCreateAutomation : () => setFilter('all')}
            className="mt-2 px-5 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            {filter === 'all' ? 'Create Routine' : 'Show All Routines'}
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((routine) => {
            const isWater = routine.type === 'water';
            return (
              <article
                key={routine.id}
                className="p-6 rounded-2xl bg-surface-container-low flex flex-col justify-between gap-6 transition-colors hover:bg-surface-container-high/70"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className={`p-3 rounded-lg ${
                        isWater
                          ? 'bg-secondary-container/10 text-secondary'
                          : 'bg-primary-container/20 text-primary'
                      }`}
                    >
                      <Icon
                        name={getApplianceIcon(routine.applianceId, routine.type)}
                        className="text-[22px]"
                      />
                    </div>
                    <ToggleSwitch
                      checked={routine.enabled}
                      tone={isWater ? 'secondary' : 'primary'}
                      ariaLabel={`${routine.enabled ? 'Pause' : 'Enable'} ${routine.name}`}
                      onChange={(next) => onToggleAutomation(routine.id, next)}
                    />
                  </div>

                  <div>
                    <h2 className="font-headline text-xl font-bold text-on-surface">
                      {routine.name}
                    </h2>
                    <p className="text-body-sm text-outline mt-1">
                      {getApplianceName(routine.applianceId)} · {routine.action}
                    </p>
                    {routine.note && (
                      <p className="text-xs text-outline/90 mt-2">{routine.note}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-outline-variant/25 space-y-1 text-xs text-outline tabular-nums">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-on-surface font-medium">
                        {formatTime12h(routine.startTime)} – {formatTime12h(routine.endTime)}
                      </span>
                      <span>{formatDaysSummary(routine.days)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={routine.enabled ? 'text-primary font-medium' : 'text-outline'}>
                        {routine.enabled ? 'Active' : 'Paused'}
                        {routine.lastRun ? ` · Last run ${routine.lastRun}` : ''}
                      </span>
                      <span>Saves ~${routine.estimatedSavingsPerMonth}/mo</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onRunAutomation(routine)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-lowest text-on-surface text-xs font-semibold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <Icon name="play_arrow" className="text-[16px]" />
                    <span>Run Now</span>
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditAutomation(routine)}
                      aria-label={`Edit ${routine.name}`}
                      className="px-3 py-2 rounded-lg text-xs font-semibold text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAutomation(routine.id)}
                      aria-label={`Delete ${routine.name}`}
                      className="px-3 py-2 rounded-lg text-xs font-semibold text-outline hover:text-error hover:bg-error-container/40 transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
