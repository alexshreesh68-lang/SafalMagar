import { useCallback, useEffect, useRef, useState } from 'react';
import { AddApplianceModal } from './components/AddApplianceModal';
import { ApplianceDetailModal } from './components/ApplianceDetailModal';
import { AppliancesView } from './components/AppliancesView';
import { AutomationsView } from './components/AutomationsView';
import { Avatar } from './components/Avatar';
import { DashboardView } from './components/DashboardView';
import { Icon } from './components/Icon';
import { NotificationsPanel } from './components/NotificationsPanel';
import { ScheduleModal } from './components/ScheduleModal';
import { SettingsView } from './components/SettingsView';
import { UsageView } from './components/UsageView';
import { WaterDiagnosticsModal } from './components/WaterDiagnosticsModal';
import {
  INITIAL_APPLIANCES,
  INITIAL_AUTOMATIONS,
  INITIAL_ENERGY_TODAY,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_WATER_DIAGNOSTICS,
  INITIAL_WATER_TODAY,
  USAGE_SERIES,
} from './data/initialData';
import type {
  Appliance,
  AppNotification,
  Automation,
  TabId,
  ToastMessage,
  UsagePeriod,
  UserSettings,
  WaterDiagnostics,
} from './types';

const STORAGE_KEY = 'ecosync_state_v1';

interface PersistedState {
  energyToday: number;
  waterToday: number;
  appliances: Appliance[];
  automations: Automation[];
  notifications: AppNotification[];
  settings: UserSettings;
  waterDiagnostics: WaterDiagnostics;
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        energyToday: INITIAL_ENERGY_TODAY,
        waterToday: INITIAL_WATER_TODAY,
        appliances: INITIAL_APPLIANCES,
        automations: INITIAL_AUTOMATIONS,
        notifications: INITIAL_NOTIFICATIONS,
        settings: INITIAL_SETTINGS,
        waterDiagnostics: INITIAL_WATER_DIAGNOSTICS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      energyToday:
        typeof parsed.energyToday === 'number' ? parsed.energyToday : INITIAL_ENERGY_TODAY,
      waterToday: typeof parsed.waterToday === 'number' ? parsed.waterToday : INITIAL_WATER_TODAY,
      appliances:
        Array.isArray(parsed.appliances) && parsed.appliances.length > 0
          ? parsed.appliances
          : INITIAL_APPLIANCES,
      automations: Array.isArray(parsed.automations) ? parsed.automations : INITIAL_AUTOMATIONS,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : INITIAL_NOTIFICATIONS,
      settings: { ...INITIAL_SETTINGS, ...(parsed.settings ?? {}) },
      waterDiagnostics: { ...INITIAL_WATER_DIAGNOSTICS, ...(parsed.waterDiagnostics ?? {}) },
    };
  } catch {
    return {
      energyToday: INITIAL_ENERGY_TODAY,
      waterToday: INITIAL_WATER_TODAY,
      appliances: INITIAL_APPLIANCES,
      automations: INITIAL_AUTOMATIONS,
      notifications: INITIAL_NOTIFICATIONS,
      settings: INITIAL_SETTINGS,
      waterDiagnostics: INITIAL_WATER_DIAGNOSTICS,
    };
  }
}

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const NAV_ITEMS: { id: TabId; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'usage', label: 'Usage', icon: 'bar_chart' },
  { id: 'automations', label: 'Automations', icon: 'settings_input_component' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export default function App() {
  const [initial] = useState<PersistedState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [showAllAppliances, setShowAllAppliances] = useState(false);

  const [energyToday, setEnergyToday] = useState(initial.energyToday);
  const [waterToday, setWaterToday] = useState(initial.waterToday);
  const [appliances, setAppliances] = useState<Appliance[]>(initial.appliances);
  const [automations, setAutomations] = useState<Automation[]>(initial.automations);
  const [notifications, setNotifications] = useState<AppNotification[]>(initial.notifications);
  const [settings, setSettings] = useState<UserSettings>(initial.settings);
  const [waterDiagnostics, setWaterDiagnostics] = useState<WaterDiagnostics>(
    initial.waterDiagnostics
  );

  // Overlays & modals
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedApplianceId, setSelectedApplianceId] = useState<string | null>(null);
  const [addApplianceOpen, setAddApplianceOpen] = useState(false);
  const [waterModalOpen, setWaterModalOpen] = useState(false);
  const [isCheckingWater, setIsCheckingWater] = useState(false);
  const [scheduleModal, setScheduleModal] = useState<{
    open: boolean;
    editing: Automation | null;
    presetApplianceId?: string;
  }>({ open: false, editing: null });

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const waterTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'default') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (waterTimerRef.current !== null) window.clearTimeout(waterTimerRef.current);
    };
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        energyToday,
        waterToday,
        appliances,
        automations,
        notifications,
        settings,
        waterDiagnostics,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors in restricted storage contexts
    }
  }, [energyToday, waterToday, appliances, automations, notifications, settings, waterDiagnostics]);

  // Sync light / dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const useDark = settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      root.classList.toggle('dark', useDark);
      root.classList.toggle('light', !useDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  // Optional live meter simulation (off by default so initial 12.4 kWh & 240L stay exact)
  useEffect(() => {
    if (!settings.liveSimulation) return;
    const interval = window.setInterval(() => {
      const activeKw = appliances
        .filter((a) => a.isOn && a.type === 'energy')
        .reduce((sum, a) => sum + a.currentDraw, 0);
      const activeLpm = waterDiagnostics.valveOpen
        ? appliances
            .filter((a) => a.isOn && a.type === 'water')
            .reduce((sum, a) => sum + a.currentDraw, 0)
        : 0;
      if (activeKw > 0) {
        setEnergyToday((prev) => +(prev + activeKw / 60).toFixed(2));
      }
      if (activeLpm > 0) {
        setWaterToday((prev) => Math.round(prev + activeLpm / 3));
      }
    }, 5000);
    return () => window.clearInterval(interval);
  }, [settings.liveSimulation, appliances, waterDiagnostics.valveOpen]);

  const selectedAppliance = selectedApplianceId
    ? appliances.find((a) => a.id === selectedApplianceId) ?? null
    : null;

  const activeWaterFlow = waterDiagnostics.valveOpen
    ? appliances
        .filter((a) => a.isOn && a.type === 'water')
        .reduce((sum, a) => sum + a.currentDraw, 0)
    : 0;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleNavigate = (tab: TabId) => {
    setActiveTab(tab);
    setShowAllAppliances(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleAppliance = (id: string, nextState: boolean) => {
    const target = appliances.find((a) => a.id === id);
    if (!target) return;
    if (target.type === 'water' && !waterDiagnostics.valveOpen && nextState) {
      showToast('Reopen the main water valve to turn on water devices.', 'error');
      return;
    }
    setAppliances((prev) => prev.map((a) => (a.id === id ? { ...a, isOn: nextState } : a)));
    if (target.type === 'water') {
      setWaterDiagnostics((prev) => ({
        ...prev,
        zones: prev.zones.map((z) => {
          if (id === 'sprinkler' && z.id === 'z-irrigation') {
            return { ...z, status: nextState ? 'Active Flow' : 'Clear' };
          }
          if (id === 'washer' && z.id === 'z-kitchen') {
            return { ...z, status: nextState ? 'Active Flow' : 'Clear' };
          }
          return z;
        }),
      }));
    }
    showToast(
      `${target.name} turned ${nextState ? 'on' : 'off'}.`,
      target.type === 'water' ? 'secondary' : 'primary'
    );
  };

  const handleUpdateAppliance = (id: string, patch: Partial<Appliance>) => {
    setAppliances((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const handleAddAppliance = (device: Omit<Appliance, 'id'>) => {
    const created: Appliance = {
      ...device,
      id: `custom-${Date.now()}`,
    };
    setAppliances((prev) => [...prev, created]);
    showToast(`${created.name} added to EcoSync.`, 'primary');
  };

  const handleDeleteAppliance = (id: string) => {
    const target = appliances.find((a) => a.id === id);
    setAppliances((prev) => prev.filter((a) => a.id !== id));
    if (target) showToast(`${target.name} removed.`);
  };

  const handleOpenEvSchedule = () => {
    const existing = automations.find((a) => a.applianceId === 'ev-charger') ?? null;
    setScheduleModal({
      open: true,
      editing: existing,
      presetApplianceId: 'ev-charger',
    });
  };

  const handleSaveAutomation = (draft: Omit<Automation, 'id'> & { id?: string }) => {
    if (draft.id) {
      setAutomations((prev) =>
        prev.map((a) => (a.id === draft.id ? { ...a, ...draft, id: a.id } : a))
      );
      showToast(`${draft.name} updated and active.`, 'primary');
    } else {
      const created: Automation = {
        ...draft,
        id: `auto-${Date.now()}`,
      };
      setAutomations((prev) => [created, ...prev]);
      showToast(`${created.name} scheduled.`, 'primary');
    }
  };

  const handleToggleAutomation = (id: string, enabled: boolean) => {
    const target = automations.find((a) => a.id === id);
    setAutomations((prev) => prev.map((a) => (a.id === id ? { ...a, enabled } : a)));
    if (target) {
      showToast(`${target.name} ${enabled ? 'enabled' : 'paused'}.`);
    }
  };

  const handleRunAutomation = (routine: Automation) => {
    const target = appliances.find((a) => a.id === routine.applianceId);
    if (
      target &&
      target.type === 'water' &&
      !waterDiagnostics.valveOpen &&
      routine.action !== 'Turn Off'
    ) {
      showToast('Reopen the main water valve to run this water routine.', 'error');
      return;
    }
    const nowLabel = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setAutomations((prev) =>
      prev.map((a) => (a.id === routine.id ? { ...a, lastRun: `Today, ${nowLabel}` } : a))
    );
    if (target) {
      if (routine.action === 'Turn Off') {
        setAppliances((prev) =>
          prev.map((a) => (a.id === target.id ? { ...a, isOn: false } : a))
        );
      } else if (routine.action === 'Turn On') {
        setAppliances((prev) =>
          prev.map((a) => (a.id === target.id ? { ...a, isOn: true } : a))
        );
      } else if (routine.action === 'Eco Mode') {
        setAppliances((prev) =>
          prev.map((a) =>
            a.id === target.id
              ? {
                  ...a,
                  isOn: true,
                  mode: a.availableModes?.find((m) => m.toLowerCase().includes('eco')) ?? a.mode,
                  currentDraw: +(a.currentDraw * 0.85).toFixed(1),
                }
              : a
          )
        );
      } else if (routine.action === 'Charge to 80%') {
        setAppliances((prev) =>
          prev.map((a) => (a.id === target.id ? { ...a, isOn: true, setpoint: 80 } : a))
        );
      }
    }
    showToast(`Ran "${routine.name}".`, routine.type === 'water' ? 'secondary' : 'primary');
  };

  const handleDeleteAutomation = (id: string) => {
    const target = automations.find((a) => a.id === id);
    setAutomations((prev) => prev.filter((a) => a.id !== id));
    if (target) showToast(`Deleted "${target.name}".`);
  };

  const handleRunWaterCheck = () => {
    if (isCheckingWater || !waterDiagnostics.valveOpen) return;
    setIsCheckingWater(true);
    waterTimerRef.current = window.setTimeout(() => {
      const nowLabel = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const sprinklerOn = appliances.some((a) => a.id === 'sprinkler' && a.isOn);
      const washerOn = appliances.some((a) => a.id === 'washer' && a.isOn);
      setWaterDiagnostics((prev) => ({
        ...prev,
        pressurePsi: 52,
        lastChecked: `Today, ${nowLabel}`,
        zones: prev.zones.map((z) => ({
          ...z,
          pressurePsi: z.id === 'z-irrigation' ? 50 : z.id === 'z-kitchen' ? 51 : 52,
          status:
            (z.id === 'z-irrigation' && sprinklerOn) || (z.id === 'z-kitchen' && washerOn)
              ? 'Active Flow'
              : 'Clear',
        })),
      }));
      setIsCheckingWater(false);
      showToast('Water line check complete. No leaks detected.', 'secondary');
      waterTimerRef.current = null;
    }, 900);
  };

  const handleToggleValve = (openNext: boolean) => {
    setWaterDiagnostics((prev) => ({
      ...prev,
      valveOpen: openNext,
      zones: prev.zones.map((z) => ({
        ...z,
        status: openNext ? 'Clear' : 'Valve Closed',
      })),
    }));
    if (!openNext) {
      setAppliances((prev) =>
        prev.map((a) => (a.type === 'water' ? { ...a, isOn: false } : a))
      );
      showToast('Main water valve closed.', 'error');
    } else {
      showToast('Main water valve reopened.', 'secondary');
    }
  };

  const handleNotificationAction = (item: AppNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
    setNotificationsOpen(false);
    if (item.actionTarget === 'schedule-ev') {
      handleOpenEvSchedule();
    } else if (item.actionTarget === 'water-diagnostics') {
      setWaterModalOpen(true);
    } else if (item.actionTarget === 'usage') {
      handleNavigate('usage');
    } else if (item.actionTarget === 'appliances') {
      setActiveTab('dashboard');
      setShowAllAppliances(true);
    }
  };

  const handleExportCsv = (period: UsagePeriod) => {
    const rows = USAGE_SERIES[period];
    const header = 'Label,Energy (kWh),Water (L),Off-Peak';
    const body = rows.map(
      (r) => `${r.label},${r.energyKwh.toFixed(2)},${r.waterLiters},${r.isOffPeak ? 'Yes' : 'No'}`
    );
    triggerDownload(`ecosync-usage-${period}.csv`, [header, ...body].join('\n'), 'text/csv');
    showToast(`Exported ${period} usage CSV.`, 'primary');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      energyToday,
      waterToday,
      appliances,
      automations,
      settings,
    };
    triggerDownload(
      'ecosync-backup.json',
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    showToast('Exported EcoSync backup JSON.');
  };

  const handleResetDefaults = () => {
    setEnergyToday(INITIAL_ENERGY_TODAY);
    setWaterToday(INITIAL_WATER_TODAY);
    setAppliances(INITIAL_APPLIANCES);
    setAutomations(INITIAL_AUTOMATIONS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(INITIAL_SETTINGS);
    setWaterDiagnostics(INITIAL_WATER_DIAGNOSTICS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    showToast('Restored default EcoSync data.');
  };

  return (
    <div className="min-h-screen bg-background text-on-background font-body pb-24">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 flex items-center justify-between px-6 py-3.5 bg-surface/80 backdrop-blur-md">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="flex items-center gap-3 cursor-pointer rounded-full pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          aria-label="EcoSync Home"
        >
          <Avatar name={settings.displayName} size="sm" />
          <span className="font-headline font-bold text-xl tracking-tight text-on-surface whitespace-nowrap">
            EcoSync
          </span>
        </button>

        <button
          type="button"
          onClick={() => setNotificationsOpen((prev) => !prev)}
          aria-label={
            unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'
          }
          aria-expanded={notificationsOpen}
          className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors cursor-pointer shrink-0"
        >
          <Icon name="notifications" className="text-[24px] text-on-surface" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-primary text-on-primary text-[10px] font-bold flex items-center justify-center tabular-nums">
              {unreadCount}
            </span>
          )}
        </button>
      </header>

      {/* Main Content */}
      <main>
        {activeTab === 'dashboard' && !showAllAppliances && (
          <DashboardView
            energyToday={energyToday}
            waterToday={waterToday}
            appliances={appliances}
            automations={automations}
            settings={settings}
            waterDiagnostics={waterDiagnostics}
            onToggleAppliance={handleToggleAppliance}
            onSelectAppliance={(a) => setSelectedApplianceId(a.id)}
            onViewAllAppliances={() => {
              setShowAllAppliances(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenUsage={() => handleNavigate('usage')}
            onScheduleEv={handleOpenEvSchedule}
            onOpenWaterDiagnostics={() => setWaterModalOpen(true)}
          />
        )}

        {activeTab === 'dashboard' && showAllAppliances && (
          <AppliancesView
            appliances={appliances}
            units={settings.units}
            valveClosed={!waterDiagnostics.valveOpen}
            onBack={() => setShowAllAppliances(false)}
            onToggleAppliance={handleToggleAppliance}
            onSelectAppliance={(a) => setSelectedApplianceId(a.id)}
            onOpenAddModal={() => setAddApplianceOpen(true)}
          />
        )}

        {activeTab === 'usage' && (
          <UsageView
            energyToday={energyToday}
            waterToday={waterToday}
            appliances={appliances}
            automations={automations}
            settings={settings}
            onSelectAppliance={(a) => setSelectedApplianceId(a.id)}
            onExportCsv={handleExportCsv}
          />
        )}

        {activeTab === 'automations' && (
          <AutomationsView
            automations={automations}
            appliances={appliances}
            onToggleAutomation={handleToggleAutomation}
            onRunAutomation={handleRunAutomation}
            onEditAutomation={(routine) =>
              setScheduleModal({ open: true, editing: routine })
            }
            onDeleteAutomation={handleDeleteAutomation}
            onCreateAutomation={() => setScheduleModal({ open: true, editing: null })}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onExportJson={handleExportJson}
            onResetDefaults={handleResetDefaults}
            onNotify={(msg) => showToast(msg, 'primary')}
          />
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-inverse-surface text-inverse-on-surface text-sm font-medium shadow-lg flex items-center gap-2 whitespace-nowrap max-w-[calc(100vw-2rem)] sheet-enter"
        >
          <Icon
            name={
              toast.tone === 'error'
                ? 'error'
                : toast.tone === 'secondary'
                  ? 'water_drop'
                  : 'check_circle'
            }
            className="text-[18px] shrink-0"
            filled
          />
          <span className="truncate">{toast.text}</span>
        </div>
      )}

      {/* BottomNavBar */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-surface/90 backdrop-blur-xl px-6 py-2.5 border-t border-outline-variant/15"
      >
        <div className="max-w-md mx-auto flex items-center justify-between">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavigate(item.id)}
                className={`flex flex-col items-center gap-1 min-w-[56px] py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                  isActive ? 'text-primary' : 'text-outline hover:text-on-surface'
                }`}
              >
                <Icon name={item.icon} filled={isActive} className="text-[24px]" />
                <span
                  className={`text-[10px] uppercase tracking-widest ${
                    isActive ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Panels */}
      <NotificationsPanel
        open={notificationsOpen}
        notifications={notifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkAllRead={() => {
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
          showToast('All notifications marked read.');
        }}
        onAction={handleNotificationAction}
      />

      <ApplianceDetailModal
        appliance={selectedAppliance}
        units={settings.units}
        ratePerKwh={settings.peakRatePerKwh}
        waterRatePer100L={settings.waterRatePer100L}
        valveClosed={!waterDiagnostics.valveOpen}
        onClose={() => setSelectedApplianceId(null)}
        onToggle={handleToggleAppliance}
        onUpdate={handleUpdateAppliance}
        onSchedule={(a) =>
          setScheduleModal({ open: true, editing: null, presetApplianceId: a.id })
        }
        onDelete={handleDeleteAppliance}
      />

      <ScheduleModal
        open={scheduleModal.open}
        appliances={appliances}
        settings={settings}
        editingAutomation={scheduleModal.editing}
        presetApplianceId={scheduleModal.presetApplianceId}
        onClose={() => setScheduleModal({ open: false, editing: null })}
        onSave={handleSaveAutomation}
      />

      <AddApplianceModal
        open={addApplianceOpen}
        onClose={() => setAddApplianceOpen(false)}
        onAdd={handleAddAppliance}
      />

      <WaterDiagnosticsModal
        open={waterModalOpen}
        diagnostics={waterDiagnostics}
        activeFlowLpm={activeWaterFlow}
        units={settings.units}
        isChecking={isCheckingWater}
        onClose={() => setWaterModalOpen(false)}
        onRunCheck={handleRunWaterCheck}
        onToggleValve={handleToggleValve}
      />
    </div>
  );
}
