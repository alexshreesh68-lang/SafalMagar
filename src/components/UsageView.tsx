import { useMemo, useState } from 'react';
import type { Appliance, Automation, ResourceFilter, UsagePeriod, UserSettings } from '../types';
import {
  USAGE_SERIES,
  formatCurrency,
  formatTimeShort,
  formatWater,
} from '../data/initialData';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';
import { UsageChart } from './UsageChart';

interface UsageViewProps {
  energyToday: number;
  waterToday: number;
  appliances: Appliance[];
  automations: Automation[];
  settings: UserSettings;
  onSelectAppliance: (appliance: Appliance) => void;
  onExportCsv: (period: UsagePeriod) => void;
}

const PERIOD_OPTIONS: { id: UsagePeriod; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
];

const RESOURCE_OPTIONS: { id: ResourceFilter; label: string }[] = [
  { id: 'both', label: 'Both' },
  { id: 'energy', label: 'Energy' },
  { id: 'water', label: 'Water' },
];

export function UsageView({
  energyToday,
  waterToday,
  appliances,
  automations,
  settings,
  onSelectAppliance,
  onExportCsv,
}: UsageViewProps) {
  const [period, setPeriod] = useState<UsagePeriod>('day');
  const [resource, setResource] = useState<ResourceFilter>('both');

  const series = useMemo(() => {
    const base = USAGE_SERIES[period].map((d) => ({ ...d }));
    if (period === 'day') {
      const baseEnergySum = base.reduce((s, d) => s + d.energyKwh, 0);
      const baseWaterSum = base.reduce((s, d) => s + d.waterLiters, 0);
      const energyDelta = energyToday - baseEnergySum;
      const waterDelta = waterToday - baseWaterSum;
      if (Math.abs(energyDelta) > 0.05) {
        base[base.length - 2].energyKwh = Math.max(0, +(base[base.length - 2].energyKwh + energyDelta).toFixed(2));
      }
      if (Math.abs(waterDelta) > 0.5) {
        base[base.length - 2].waterLiters = Math.max(0, Math.round(base[base.length - 2].waterLiters + waterDelta));
      }
    } else if (period === 'week') {
      base[base.length - 1].energyKwh = +energyToday.toFixed(1);
      base[base.length - 1].waterLiters = Math.round(waterToday);
    }
    return base;
  }, [period, energyToday, waterToday]);

  const totalEnergy = series.reduce((s, d) => s + d.energyKwh, 0);
  const totalWater = series.reduce((s, d) => s + d.waterLiters, 0);

  const avgEnergyRate = settings.peakRatePerKwh * 0.55 + settings.offPeakRatePerKwh * 0.45;
  const energyCost = totalEnergy * avgEnergyRate;
  const waterCost = (totalWater / 100) * settings.waterRatePer100L;

  const monthlyAutoSavings = automations
    .filter((a) => a.enabled)
    .reduce((s, a) => s + a.estimatedSavingsPerMonth, 0);
  const periodSavings =
    period === 'day'
      ? monthlyAutoSavings / 30
      : period === 'week'
        ? monthlyAutoSavings / 4.3
        : monthlyAutoSavings;

  const deltaLabel =
    period === 'day'
      ? '-8% vs yesterday'
      : period === 'week'
        ? '-9% vs last week'
        : '-6% vs last month';
  const waterDeltaLabel =
    period === 'day'
      ? '-4% vs yesterday'
      : period === 'week'
        ? '+2% vs last week'
        : '-3% vs last month';

  const periodMultiplier = period === 'day' ? 1 : period === 'week' ? 7 : 30;
  const breakdownItems = useMemo(() => {
    return appliances
      .filter((a) => resource === 'both' || a.type === resource)
      .map((a) => {
        const usage = a.dailyUsage * periodMultiplier;
        const cost =
          a.type === 'energy'
            ? usage * avgEnergyRate
            : (usage / 100) * settings.waterRatePer100L;
        return { appliance: a, usage, cost };
      })
      .sort((a, b) => b.cost - a.cost);
  }, [appliances, resource, periodMultiplier, avgEnergyRate, settings.waterRatePer100L]);

  const totalBreakdownCost = breakdownItems.reduce((s, item) => s + item.cost, 0);

  return (
    <div className="max-w-5xl mx-auto px-6 pt-8 space-y-10">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight text-on-surface">
            Usage & Analytics
          </h1>
          <p className="text-body-sm text-outline mt-1">
            Combined estimate {formatCurrency(energyCost + waterCost)} · {deltaLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onExportCsv(period)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Icon name="download" className="text-[18px]" />
          <span>Export CSV</span>
        </button>
      </section>

      {/* Filter Controls */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-container"
          role="tablist"
          aria-label="Time period"
        >
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={period === opt.id}
              onClick={() => setPeriod(opt.id)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                period === opt.id
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-container"
          role="tablist"
          aria-label="Resource filter"
        >
          {RESOURCE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={resource === opt.id}
              onClick={() => setResource(opt.id)}
              className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                resource === opt.id
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-surface-container-low space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-tighter text-outline">
              Energy Used
            </span>
            <Icon name="bolt" className="text-[20px] text-primary" />
          </div>
          <div className="font-headline text-3xl font-bold text-on-surface tabular-nums">
            {totalEnergy.toFixed(1)}{' '}
            <span className="text-base font-medium text-outline">kWh</span>
          </div>
          <p className="text-xs text-outline tabular-nums">
            Est. {formatCurrency(energyCost)} · <span className="text-primary font-medium">{deltaLabel}</span>
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-surface-container-low space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-tighter text-outline">
              Water Used
            </span>
            <Icon name="water_drop" className="text-[20px] text-secondary" />
          </div>
          <div className="font-headline text-3xl font-bold text-on-surface tabular-nums">
            {formatWater(totalWater, settings.units)}
          </div>
          <p className="text-xs text-outline tabular-nums">
            Est. {formatCurrency(waterCost)} · {waterDeltaLabel}
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-surface-container-low space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-tighter text-outline">
              Routine Savings
            </span>
            <Icon name="savings" className="text-[20px] text-primary" />
          </div>
          <div className="font-headline text-3xl font-bold text-primary tabular-nums">
            {formatCurrency(periodSavings)}
          </div>
          <p className="text-xs text-outline tabular-nums">
            {automations.filter((a) => a.enabled).length} active routines · ~
            {(periodSavings * 1.9).toFixed(1)} kg CO₂ avoided
          </p>
        </div>
      </section>

      {/* Main Chart Card */}
      <section className="p-6 md:p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/15 shadow-sm space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-headline text-xl font-bold text-on-surface">
              Consumption Timeline
            </h2>
            <p className="text-body-sm text-outline">
              {period === 'day'
                ? 'Two-hour intervals across today'
                : period === 'week'
                  ? 'Daily totals across the past 7 days'
                  : 'Weekly totals across the past 4 weeks'}
            </p>
          </div>
          {period === 'day' && (
            <span className="text-xs text-outline tabular-nums">
              Daily goal: {settings.dailyEnergyGoalKwh.toFixed(1)} kWh ·{' '}
              {formatWater(settings.dailyWaterGoalLiters, settings.units)}
            </span>
          )}
        </div>

        <UsageChart key={period} data={series} resource={resource} units={settings.units} />
      </section>

      {/* Breakdown + Tariff Schedule */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 md:p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/15 shadow-sm space-y-5">
          <div>
            <h2 className="font-headline text-xl font-bold text-on-surface">
              Appliance Breakdown
            </h2>
            <p className="text-body-sm text-outline">
              Ranked by estimated cost for this {period}
            </p>
          </div>

          <div className="divide-y divide-outline-variant/20">
            {breakdownItems.map(({ appliance, usage, cost }) => {
              const share = totalBreakdownCost > 0 ? Math.round((cost / totalBreakdownCost) * 100) : 0;
              const isWater = appliance.type === 'water';
              return (
                <button
                  key={appliance.id}
                  type="button"
                  onClick={() => onSelectAppliance(appliance)}
                  className="w-full py-4 first:pt-1 last:pb-1 flex items-center gap-4 text-left hover:bg-surface-container-low/60 -mx-3 px-3 rounded-xl transition-colors cursor-pointer"
                >
                  <div
                    className={`p-2.5 rounded-lg shrink-0 ${
                      isWater
                        ? 'bg-secondary-container/10 text-secondary'
                        : 'bg-primary-container/20 text-primary'
                    }`}
                  >
                    <Icon name={appliance.icon} className="text-[20px]" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-headline font-semibold text-on-surface truncate">
                        {appliance.name}
                      </span>
                      <span className="font-headline font-bold text-on-surface tabular-nums whitespace-nowrap">
                        {formatCurrency(cost)}
                      </span>
                    </div>
                    <ProgressBar
                      value={cost}
                      max={totalBreakdownCost || 1}
                      tone={isWater ? 'secondary' : 'primary'}
                      label={`${appliance.name} share of cost`}
                    />
                    <div className="flex items-center justify-between text-xs text-outline tabular-nums">
                      <span>
                        {isWater ? formatWater(usage, settings.units) : `${usage.toFixed(1)} kWh`} ·{' '}
                        {appliance.room}
                      </span>
                      <span>{share}% of total</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-6 md:p-8 rounded-2xl bg-surface-container-low flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h2 className="font-headline text-xl font-bold text-on-surface">Utility Tariff</h2>
            <p className="text-body-sm text-outline">
              Shift high-draw loads into off-peak hours to reduce your monthly bill.
            </p>

            <div className="space-y-4 pt-2">
              <div className="pb-4 border-b border-outline-variant/25">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-primary">Off-Peak</span>
                  <span className="font-headline text-xl font-bold text-on-surface tabular-nums">
                    ${settings.offPeakRatePerKwh.toFixed(2)}
                    <span className="text-xs font-normal text-outline">/kWh</span>
                  </span>
                </div>
                <p className="text-xs text-outline mt-1">
                  {formatTimeShort(settings.offPeakStart)} – {formatTimeShort(settings.offPeakEnd)} daily
                </p>
              </div>

              <div className="pb-4 border-b border-outline-variant/25">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-on-surface">Standard / Peak</span>
                  <span className="font-headline text-xl font-bold text-on-surface tabular-nums">
                    ${settings.peakRatePerKwh.toFixed(2)}
                    <span className="text-xs font-normal text-outline">/kWh</span>
                  </span>
                </div>
                <p className="text-xs text-outline mt-1">All other hours</p>
              </div>

              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-secondary">Water Supply</span>
                  <span className="font-headline text-xl font-bold text-on-surface tabular-nums">
                    ${settings.waterRatePer100L.toFixed(2)}
                    <span className="text-xs font-normal text-outline">/100L</span>
                  </span>
                </div>
                <p className="text-xs text-outline mt-1">Flat residential tier</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[11px] text-outline">
              <span>12a</span>
              <span>6a</span>
              <span>12p</span>
              <span>6p</span>
              <span>12a</span>
            </div>
            <div className="grid grid-cols-12 gap-0.5 h-2.5 rounded-full overflow-hidden" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => {
                const isOff = i <= 2 || i === 11;
                return (
                  <div
                    key={i}
                    className={isOff ? 'bg-primary-container' : 'bg-surface-container-highest'}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
