import type { Appliance, Automation, UserSettings, WaterDiagnostics } from '../types';
import {
  computeEfficiency,
  formatDaysSummary,
  formatTimeShort,
  formatWater,
  formatWaterFlow,
  getResourceHealth,
} from '../data/initialData';
import { ApplianceCard } from './ApplianceCard';
import { Icon } from './Icon';

interface DashboardViewProps {
  energyToday: number;
  waterToday: number;
  appliances: Appliance[];
  automations: Automation[];
  settings: UserSettings;
  waterDiagnostics: WaterDiagnostics;
  onToggleAppliance: (id: string, nextState: boolean) => void;
  onSelectAppliance: (appliance: Appliance) => void;
  onViewAllAppliances: () => void;
  onOpenUsage: () => void;
  onScheduleEv: () => void;
  onOpenWaterDiagnostics: () => void;
}

const RING_RADIUS = 45;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS; // ~282.74

export function DashboardView({
  energyToday,
  waterToday,
  appliances,
  automations,
  settings,
  waterDiagnostics,
  onToggleAppliance,
  onSelectAppliance,
  onViewAllAppliances,
  onOpenUsage,
  onScheduleEv,
  onOpenWaterDiagnostics,
}: DashboardViewProps) {
  const energyRatio =
    settings.dailyEnergyGoalKwh > 0 ? Math.min(1, energyToday / settings.dailyEnergyGoalKwh) : 0;
  const waterRatio =
    settings.dailyWaterGoalLiters > 0 ? Math.min(1, waterToday / settings.dailyWaterGoalLiters) : 0;

  const energyOffset = RING_CIRCUMFERENCE * (1 - energyRatio);
  const waterOffset = RING_CIRCUMFERENCE * (1 - waterRatio);

  const efficiency = computeEfficiency(appliances, energyToday, settings.dailyEnergyGoalKwh);
  const health = getResourceHealth(efficiency, waterDiagnostics.valveOpen);

  const activePowerCount = appliances.filter(
    (a) => a.isOn && !(a.type === 'water' && !waterDiagnostics.valveOpen) && a.type === 'energy'
  ).length;
  const activeWaterCount = appliances.filter(
    (a) => a.isOn && waterDiagnostics.valveOpen && a.type === 'water'
  ).length;
  const activeWaterFlow = appliances
    .filter((a) => a.isOn && waterDiagnostics.valveOpen && a.type === 'water')
    .reduce((sum, a) => sum + a.currentDraw, 0);

  const activeSubtitle = (() => {
    const powerPart =
      activePowerCount === 0
        ? 'No systems drawing power'
        : `${activePowerCount} ${activePowerCount === 1 ? 'system' : 'systems'} drawing power`;
    if (activeWaterCount > 0) {
      return `${powerPart} · ${activeWaterCount} water line active`;
    }
    return powerPart;
  })();

  const orderedAppliances = [...appliances].sort((a, b) => {
    if (Boolean(a.featured) === Boolean(b.featured)) return 0;
    return a.featured ? -1 : 1;
  });

  const evSchedule = automations.find(
    (a) => a.applianceId === 'ev-charger' && a.enabled
  );

  const efficiencyTrendIcon =
    efficiency >= 82 ? 'trending_up' : efficiency >= 68 ? 'trending_flat' : 'trending_down';
  const efficiencyToneClass =
    efficiency >= 82 ? 'text-primary' : efficiency >= 68 ? 'text-warning' : 'text-error';
  const healthToneClass =
    health.tone === 'optimal'
      ? 'text-on-surface'
      : health.tone === 'moderate'
        ? 'text-warning'
        : 'text-error';

  return (
    <div className="max-w-5xl mx-auto px-6 pt-8 space-y-12">
      {/* Centerpiece: Luminous Engine Dial */}
      <section className="flex flex-col items-center">
        <button
          type="button"
          onClick={onOpenUsage}
          aria-label={`Today's usage: ${energyToday.toFixed(1)} kilowatt hours and ${formatWater(waterToday, settings.units)} of water. Open detailed usage analytics.`}
          className="relative w-72 h-72 md:w-80 md:h-80 flex items-center justify-center rounded-full cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          {/* Shadow Glow */}
          <div className="absolute inset-0 rounded-full bg-primary/5 blur-3xl transition-opacity group-hover:bg-primary/10" />

          {/* Outer Ring: Energy (primary) */}
          <svg className="absolute w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
            <circle
              className="text-surface-container"
              cx="50"
              cy="50"
              fill="transparent"
              r={RING_RADIUS}
              stroke="currentColor"
              strokeWidth="6"
            />
            <circle
              className="text-primary-container ring-progress"
              cx="50"
              cy="50"
              fill="transparent"
              r={RING_RADIUS}
              stroke="currentColor"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={energyOffset}
              strokeLinecap="round"
              strokeWidth="6"
            />
          </svg>

          {/* Inner Ring: Water (secondary) */}
          <svg className="absolute w-3/4 h-3/4 -rotate-90 transform" viewBox="0 0 100 100">
            <circle
              className="text-surface-container-high"
              cx="50"
              cy="50"
              fill="transparent"
              r={RING_RADIUS}
              stroke="currentColor"
              strokeWidth="8"
            />
            <circle
              className="text-secondary ring-progress"
              cx="50"
              cy="50"
              fill="transparent"
              r={RING_RADIUS}
              stroke="currentColor"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={waterOffset}
              strokeLinecap="round"
              strokeWidth="8"
            />
          </svg>

          {/* Central Content */}
          <div className="z-10 text-center">
            <div className="font-headline text-5xl md:text-6xl font-bold text-on-surface tabular-nums">
              {energyToday.toFixed(1)}
            </div>
            <div className="text-label-md font-medium text-outline uppercase tracking-widest mt-1">
              kWh Today
            </div>
            <div className="mt-4 flex items-center justify-center gap-2 text-secondary font-semibold">
              <Icon name="water_drop" className="text-[18px]" />
              <span className="font-headline text-xl tabular-nums">
                {formatWater(waterToday, settings.units)}
              </span>
            </div>
          </div>
        </button>

        {/* Stats Metadata Asymmetry */}
        <div className="grid grid-cols-2 gap-8 mt-10 w-full max-w-md">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-tighter text-outline">
              Energy Efficiency
            </span>
            <div className="flex items-baseline gap-1">
              <span className={`font-headline text-2xl font-bold tabular-nums ${efficiencyToneClass}`}>
                {efficiency}%
              </span>
              <Icon name={efficiencyTrendIcon} className={`text-[18px] ${efficiencyToneClass}`} />
            </div>
          </div>
          <div className="space-y-1 text-right">
            <span className="text-xs font-bold uppercase tracking-tighter text-outline">
              Resource Health
            </span>
            <div className="flex items-baseline justify-end gap-1">
              <span className={`font-headline text-2xl font-bold ${healthToneClass}`}>
                {health.label}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Active Appliances Section */}
      <section className="space-y-6">
        <div className="flex items-end justify-between px-2 gap-4">
          <div>
            <h2 className="font-headline text-2xl font-bold tracking-tight text-on-surface">
              Active Appliances
            </h2>
            <p className="text-body-sm text-outline">{activeSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onViewAllAppliances}
            className="text-primary font-semibold text-sm hover:underline whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            View All
          </button>
        </div>

        {/* Horizontal Scroll Cards */}
        <div className="flex gap-6 overflow-x-auto no-scrollbar pb-6 snap-x">
          {orderedAppliances.map((appliance) => (
            <ApplianceCard
              key={appliance.id}
              appliance={appliance}
              units={settings.units}
              variant="carousel"
              valveClosed={!waterDiagnostics.valveOpen}
              onToggle={onToggleAppliance}
              onSelect={onSelectAppliance}
            />
          ))}
        </div>
      </section>

      {/* Bento Grid Insights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/15 shadow-sm relative overflow-hidden group">
          <div className="relative z-10">
            <h4 className="font-headline text-xl font-bold text-on-surface">Peak Saving Window</h4>
            {evSchedule ? (
              <>
                <p className="text-body-sm text-outline mt-2 max-w-sm">
                  EV Charger scheduled for {formatDaysSummary(evSchedule.days).toLowerCase()} between{' '}
                  {formatTimeShort(evSchedule.startTime)} and {formatTimeShort(evSchedule.endTime)}.
                </p>
                <p className="text-xs font-semibold text-primary mt-2 flex items-center gap-1.5">
                  <Icon name="check_circle" className="text-[16px]" filled />
                  <span>
                    Active routine · Saves ~${evSchedule.estimatedSavingsPerMonth}/mo
                  </span>
                </p>
              </>
            ) : (
              <p className="text-body-sm text-outline mt-2 max-w-xs">
                Lower rates available between {formatTimeShort(settings.offPeakStart)} and{' '}
                {formatTimeShort(settings.offPeakEnd)}. Schedule your EV charge now.
              </p>
            )}
            <button
              type="button"
              onClick={onScheduleEv}
              className="mt-6 px-6 py-2.5 bg-primary text-on-primary font-semibold rounded-lg hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
            >
              {evSchedule ? 'Edit Schedule' : 'Schedule Now'}
            </button>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:scale-110 transition-transform pointer-events-none">
            <Icon name="bolt" className="text-[160px] translate-x-12 translate-y-12" />
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenWaterDiagnostics}
          className={`p-8 rounded-2xl ${
            waterDiagnostics.valveOpen ? 'water-alert-card' : 'water-alert-card-closed'
          } flex flex-col justify-between text-left cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary`}
        >
          <div>
            <Icon
              name={waterDiagnostics.valveOpen ? 'water_drop' : 'valve'}
              className="text-[30px]"
            />
            <h4 className="font-headline text-lg font-bold mt-4">Water Leak Alert</h4>
          </div>
          <p className="text-sm opacity-90 mt-2">
            {!waterDiagnostics.valveOpen
              ? 'Main water supply valve is manually closed.'
              : activeWaterFlow > 0
                ? `Active flow at ${formatWaterFlow(activeWaterFlow, settings.units)} within normal range.`
                : 'No abnormal flow detected in the main line today.'}
          </p>
          <div className="mt-6 font-headline text-2xl font-bold">
            {!waterDiagnostics.valveOpen
              ? 'Valve Closed'
              : activeWaterFlow > 0
                ? 'Active'
                : 'Secure'}
          </div>
        </button>
      </section>
    </div>
  );
}
