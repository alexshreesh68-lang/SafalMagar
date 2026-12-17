export type TabId = 'dashboard' | 'usage' | 'automations' | 'settings';

export type ResourceType = 'energy' | 'water';

export type UsagePeriod = 'day' | 'week' | 'month';

export type ResourceFilter = 'both' | 'energy' | 'water';

export type ThemeMode = 'light' | 'dark' | 'system';

export type UnitSystem = 'metric' | 'imperial';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface Appliance {
  id: string;
  name: string;
  room: string;
  icon: string;
  type: ResourceType;
  isOn: boolean;
  /** Rated draw when active at 100% intensity (kW for energy, L/m for water). */
  currentDraw: number;
  /** Rated maximum draw used for progress bar calculation. */
  maxDraw: number;
  /** Cumulative usage so far today (kWh or L). */
  dailyUsage: number;
  /** Display order / whether shown in the featured dashboard carousel first. */
  featured?: boolean;
  /** Optional mode label (e.g., "Cool", "Eco", "Fast Charge", "Zone A & B"). */
  mode?: string;
  availableModes?: string[];
  /** Optional numeric setpoint (temperature in °C for HVAC/water heater, charge % for EV, minutes for sprinkler). */
  setpoint?: number;
  setpointMin?: number;
  setpointMax?: number;
  setpointKind?: 'temp' | 'percent' | 'minutes';
  /** Auto shut-off timer in minutes, null if none. */
  timerMinutes?: number | null;
  isCustom?: boolean;
}

export type AutomationAction = 'Turn On' | 'Turn Off' | 'Eco Mode' | 'Charge to 80%';

export interface Automation {
  id: string;
  name: string;
  applianceId: string;
  type: ResourceType;
  enabled: boolean;
  startTime: string; // HH:MM (24h)
  endTime: string; // HH:MM (24h)
  days: DayOfWeek[];
  action: AutomationAction;
  estimatedSavingsPerMonth: number;
  note?: string;
  lastRun?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'energy' | 'water' | 'info';
  read: boolean;
  actionLabel?: string;
  actionTarget?: 'schedule-ev' | 'water-diagnostics' | 'usage' | 'appliances';
}

export interface WaterZoneStatus {
  id: string;
  name: string;
  status: 'Clear' | 'Active Flow' | 'Valve Closed';
  pressurePsi: number;
}

export interface WaterDiagnostics {
  valveOpen: boolean;
  pressurePsi: number;
  lastChecked: string;
  zones: WaterZoneStatus[];
}

export interface UserSettings {
  displayName: string;
  email: string;
  homeName: string;
  location: string;
  dailyEnergyGoalKwh: number;
  dailyWaterGoalLiters: number;
  peakRatePerKwh: number;
  offPeakRatePerKwh: number;
  offPeakStart: string;
  offPeakEnd: string;
  waterRatePer100L: number;
  theme: ThemeMode;
  units: UnitSystem;
  notifyPeakWindow: boolean;
  notifyWaterLeaks: boolean;
  notifyWeeklySummary: boolean;
  liveSimulation: boolean;
}

export interface UsageDataPoint {
  label: string;
  energyKwh: number;
  waterLiters: number;
  isOffPeak?: boolean;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'default' | 'primary' | 'secondary' | 'error';
}
