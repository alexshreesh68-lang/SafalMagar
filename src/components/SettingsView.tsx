import { useState } from 'react';
import type { ThemeMode, UnitSystem, UserSettings } from '../types';
import { formatWater } from '../data/initialData';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { ToggleSwitch } from './ToggleSwitch';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onExportJson: () => void;
  onResetDefaults: () => void;
  onNotify: (message: string) => void;
}

const THEME_OPTIONS: { id: ThemeMode; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
];

const UNIT_OPTIONS: { id: UnitSystem; label: string }[] = [
  { id: 'metric', label: 'Metric (°C, L)' },
  { id: 'imperial', label: 'Imperial (°F, gal)' },
];

export function SettingsView({
  settings,
  onUpdateSettings,
  onExportJson,
  onResetDefaults,
  onNotify,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    onNotify('Home profile saved.');
  };

  return (
    <div className="max-w-5xl mx-auto px-6 pt-8 space-y-10">
      <section>
        <h1 className="font-headline text-3xl font-bold tracking-tight text-on-surface">
          Settings
        </h1>
        <p className="text-body-sm text-outline mt-1">
          Configure daily targets, utility rates, alerts, and display preferences.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile & Home */}
        <form
          onSubmit={handleProfileSave}
          className="p-6 md:p-8 rounded-2xl bg-surface-container-low space-y-6"
        >
          <div className="flex items-center gap-4">
            <Avatar name={settings.displayName} size="md" />
            <div className="min-w-0">
              <h2 className="font-headline text-lg font-bold text-on-surface truncate">
                {settings.displayName || 'Homeowner'}
              </h2>
              <p className="text-xs text-outline truncate">{settings.homeName}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-outline">Display Name</span>
              <input
                type="text"
                value={settings.displayName}
                onChange={(e) => onUpdateSettings({ displayName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-outline">Email</span>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => onUpdateSettings({ email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-outline">Home Name</span>
              <input
                type="text"
                value={settings.homeName}
                onChange={(e) => onUpdateSettings({ homeName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-outline">Location</span>
              <input
                type="text"
                value={settings.location}
                onChange={(e) => onUpdateSettings({ location: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </label>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Save Profile
          </button>
        </form>

        {/* Daily Targets */}
        <section className="p-6 md:p-8 rounded-2xl bg-surface-container-low space-y-6">
          <div>
            <h2 className="font-headline text-lg font-bold text-on-surface">Daily Targets</h2>
            <p className="text-xs text-outline mt-1">
              Adjusting these targets updates the rings on your main dashboard.
            </p>
          </div>

          <div className="space-y-6">
            <label className="block space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-on-surface">Energy Budget</span>
                <span className="font-headline text-lg font-bold text-primary tabular-nums">
                  {settings.dailyEnergyGoalKwh.toFixed(1)} kWh
                </span>
              </div>
              <input
                type="range"
                min={8}
                max={45}
                step={0.5}
                value={settings.dailyEnergyGoalKwh}
                onChange={(e) =>
                  onUpdateSettings({ dailyEnergyGoalKwh: parseFloat(e.target.value) })
                }
                className="w-full accent-primary cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-outline tabular-nums">
                <span>8 kWh</span>
                <span>45 kWh</span>
              </div>
            </label>

            <label className="block space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-on-surface">Water Budget</span>
                <span className="font-headline text-lg font-bold text-secondary tabular-nums">
                  {formatWater(settings.dailyWaterGoalLiters, settings.units)}
                </span>
              </div>
              <input
                type="range"
                min={150}
                max={900}
                step={10}
                value={settings.dailyWaterGoalLiters}
                onChange={(e) =>
                  onUpdateSettings({ dailyWaterGoalLiters: parseInt(e.target.value, 10) })
                }
                className="w-full accent-secondary cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-outline tabular-nums">
                <span>{formatWater(150, settings.units)}</span>
                <span>{formatWater(900, settings.units)}</span>
              </div>
            </label>
          </div>
        </section>

        {/* Utility Tariff Rates */}
        <section className="p-6 md:p-8 rounded-2xl bg-surface-container-low space-y-6">
          <div>
            <h2 className="font-headline text-lg font-bold text-on-surface">Utility Tariff Rates</h2>
            <p className="text-xs text-outline mt-1">
              Used to estimate bills and peak-saving routine payouts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-outline">Peak ($/kWh)</span>
              <input
                type="number"
                min={0.01}
                max={2}
                step={0.01}
                value={settings.peakRatePerKwh}
                onChange={(e) =>
                  onUpdateSettings({ peakRatePerKwh: Math.max(0.01, parseFloat(e.target.value) || 0) })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest text-sm text-on-surface tabular-nums border border-outline-variant/25 focus:border-primary"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-outline">Off-Peak ($/kWh)</span>
              <input
                type="number"
                min={0.01}
                max={2}
                step={0.01}
                value={settings.offPeakRatePerKwh}
                onChange={(e) =>
                  onUpdateSettings({
                    offPeakRatePerKwh: Math.max(0.01, parseFloat(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest text-sm text-on-surface tabular-nums border border-outline-variant/25 focus:border-primary"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-outline">Water ($/100L)</span>
              <input
                type="number"
                min={0.05}
                max={10}
                step={0.05}
                value={settings.waterRatePer100L}
                onChange={(e) =>
                  onUpdateSettings({
                    waterRatePer100L: Math.max(0.05, parseFloat(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest text-sm text-on-surface tabular-nums border border-outline-variant/25 focus:border-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-outline">Off-Peak Starts</span>
              <input
                type="time"
                value={settings.offPeakStart}
                onChange={(e) => onUpdateSettings({ offPeakStart: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:border-primary"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-outline">Off-Peak Ends</span>
              <input
                type="time"
                value={settings.offPeakEnd}
                onChange={(e) => onUpdateSettings({ offPeakEnd: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-lowest text-sm text-on-surface border border-outline-variant/25 focus:border-primary"
              />
            </label>
          </div>
        </section>

        {/* Display & Notifications */}
        <section className="p-6 md:p-8 rounded-2xl bg-surface-container-low space-y-6">
          <h2 className="font-headline text-lg font-bold text-on-surface">
            Appearance & Alerts
          </h2>

          <div className="space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-outline block">Theme</span>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-container">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: opt.id })}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      settings.theme === opt.id
                        ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                        : 'text-outline hover:text-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-outline block">Units</span>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-container">
                {UNIT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ units: opt.id })}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      settings.units === opt.id
                        ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                        : 'text-outline hover:text-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 divide-y divide-outline-variant/25">
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-on-surface">Peak window reminders</div>
                  <div className="text-xs text-outline">Alert before off-peak pricing begins</div>
                </div>
                <ToggleSwitch
                  checked={settings.notifyPeakWindow}
                  ariaLabel="Toggle peak window reminders"
                  onChange={(v) => onUpdateSettings({ notifyPeakWindow: v })}
                />
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-on-surface">Water leak alerts</div>
                  <div className="text-xs text-outline">Notify on sustained abnormal flow</div>
                </div>
                <ToggleSwitch
                  checked={settings.notifyWaterLeaks}
                  tone="secondary"
                  ariaLabel="Toggle water leak alerts"
                  onChange={(v) => onUpdateSettings({ notifyWaterLeaks: v })}
                />
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-on-surface">Weekly efficiency digest</div>
                  <div className="text-xs text-outline">Sunday summary of savings and usage</div>
                </div>
                <ToggleSwitch
                  checked={settings.notifyWeeklySummary}
                  ariaLabel="Toggle weekly efficiency digest"
                  onChange={(v) => onUpdateSettings({ notifyWeeklySummary: v })}
                />
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-on-surface">Live meter simulation</div>
                  <div className="text-xs text-outline">Continuously increment totals from active draw</div>
                </div>
                <ToggleSwitch
                  checked={settings.liveSimulation}
                  ariaLabel="Toggle live meter simulation"
                  onChange={(v) => onUpdateSettings({ liveSimulation: v })}
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Data Controls */}
      <section className="p-6 md:p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/15 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-lg font-bold text-on-surface">Local Data</h2>
          <p className="text-xs text-outline mt-0.5">
            Changes to devices, routines, and preferences are saved in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface text-sm font-semibold transition-colors cursor-pointer"
          >
            <Icon name="download" className="text-[18px]" />
            <span>Export JSON</span>
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-lg bg-error text-on-error text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-lg text-sm font-semibold text-outline hover:text-on-surface cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-error hover:bg-error-container/40 transition-colors cursor-pointer"
            >
              Reset Defaults
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
