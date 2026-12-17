import { useMemo, useState } from 'react';
import type { Appliance, UnitSystem } from '../types';
import { formatWaterFlow } from '../data/initialData';
import { ApplianceCard } from './ApplianceCard';
import { Icon } from './Icon';

interface AppliancesViewProps {
  appliances: Appliance[];
  units: UnitSystem;
  valveClosed: boolean;
  onBack: () => void;
  onToggleAppliance: (id: string, nextState: boolean) => void;
  onSelectAppliance: (appliance: Appliance) => void;
  onOpenAddModal: () => void;
}

type ApplianceFilter = 'all' | 'active' | 'energy' | 'water';

const FILTERS: { id: ApplianceFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'energy', label: 'Energy' },
  { id: 'water', label: 'Water' },
];

export function AppliancesView({
  appliances,
  units,
  valveClosed,
  onBack,
  onToggleAppliance,
  onSelectAppliance,
  onOpenAddModal,
}: AppliancesViewProps) {
  const [filter, setFilter] = useState<ApplianceFilter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appliances.filter((a) => {
      if (filter === 'active' && !(a.isOn && !(a.type === 'water' && valveClosed))) return false;
      if (filter === 'energy' && a.type !== 'energy') return false;
      if (filter === 'water' && a.type !== 'water') return false;
      if (q && !a.name.toLowerCase().includes(q) && !a.room.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [appliances, filter, query, valveClosed]);

  const totalKw = appliances
    .filter((a) => a.isOn && a.type === 'energy')
    .reduce((sum, a) => sum + a.currentDraw, 0);
  const totalFlow = appliances
    .filter((a) => a.isOn && a.type === 'water' && !valveClosed)
    .reduce((sum, a) => sum + a.currentDraw, 0);

  return (
    <div className="max-w-5xl mx-auto px-6 pt-8 space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline cursor-pointer"
          >
            <Icon name="arrow_back" className="text-[18px]" />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="font-headline text-3xl font-bold tracking-tight text-on-surface">
            All Appliances
          </h1>
          <p className="text-body-sm text-outline tabular-nums">
            {appliances.length} connected · {totalKw.toFixed(1)} kW draw ·{' '}
            {formatWaterFlow(totalFlow, units)} flow
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-on-primary font-semibold rounded-lg hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Icon name="add" className="text-[20px]" />
          <span>Add Device</span>
        </button>
      </section>

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-container self-start"
          role="tablist"
          aria-label="Filter appliances"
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

        <div className="relative w-full sm:w-64">
          <Icon
            name="search"
            className="text-[18px] text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search devices or rooms"
            aria-label="Search devices or rooms"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/40 border border-transparent focus:border-primary/40 transition-colors"
          />
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="p-12 rounded-2xl bg-surface-container-low text-center space-y-3">
          <Icon name="devices_off" className="text-[36px] text-outline" />
          <h2 className="font-headline text-lg font-bold text-on-surface">No matching devices</h2>
          <p className="text-body-sm text-outline">
            Try clearing your search or switching the active filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="mt-2 px-5 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((appliance) => (
            <ApplianceCard
              key={appliance.id}
              appliance={appliance}
              units={units}
              variant="grid"
              valveClosed={valveClosed}
              onToggle={onToggleAppliance}
              onSelect={onSelectAppliance}
            />
          ))}
        </section>
      )}
    </div>
  );
}
