import type {
  Appliance,
  AppNotification,
  Automation,
  DayOfWeek,
  UnitSystem,
  UsageDataPoint,
  UsagePeriod,
  UserSettings,
  WaterDiagnostics,
} from '../types';

export const AVATAR_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBjxMOnCACfRz2yL9-MeupUG2jc3soaE1lMMF0X1j54ZanW6JW8cLcHhOkSV5VKMrKgIN89XvBG1mbIAVyEHKl5Wzc1lZeXPWa9ddm3Chlk7EjZk176UR8AMqBqeS47TWRODGtA3rKIKL8j0_lCIS7I3pZb19a0A74fZ19qfRdj6nfY3Ho04BaPY7xxMz1SQzqqhgfPhIEPYn_UKl20kCOGv5iOOoJ11OpRmYeJHywfmWBO8lsRpo1XoVE9dM6S8E3BIsH520HkDOmH';

export const ALL_DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const INITIAL_ENERGY_TODAY = 12.4;
export const INITIAL_WATER_TODAY = 240;

export const INITIAL_APPLIANCES: Appliance[] = [
  {
    id: 'hvac',
    name: 'HVAC',
    room: 'Whole Home',
    icon: 'ac_unit',
    type: 'energy',
    isOn: true,
    currentDraw: 1.2,
    maxDraw: 1.8, // 66.7% matches w-2/3 from Stitch design
    dailyUsage: 4.8,
    featured: true,
    mode: 'Eco Cool',
    availableModes: ['Eco Cool', 'Cool', 'Heat', 'Fan Only'],
    setpoint: 22,
    setpointMin: 16,
    setpointMax: 28,
    setpointKind: 'temp',
    timerMinutes: null,
  },
  {
    id: 'ev-charger',
    name: 'EV Charger',
    room: 'Garage',
    icon: 'ev_station',
    type: 'energy',
    isOn: true,
    currentDraw: 7.4,
    maxDraw: 8.7, // ~85% matches w-[85%] from Stitch design
    dailyUsage: 5.2,
    featured: true,
    mode: 'Standard',
    availableModes: ['Standard', 'Eco Solar', 'Fast'],
    setpoint: 80,
    setpointMin: 50,
    setpointMax: 100,
    setpointKind: 'percent',
    timerMinutes: null,
  },
  {
    id: 'sprinkler',
    name: 'Smart Sprinkler',
    room: 'Backyard',
    icon: 'sprinkler',
    type: 'water',
    isOn: false,
    currentDraw: 12,
    maxDraw: 20,
    dailyUsage: 140,
    featured: true,
    mode: 'Zones 1 & 2',
    availableModes: ['Zones 1 & 2', 'Front Lawn', 'Garden Drip', 'All Zones'],
    setpoint: 20,
    setpointMin: 5,
    setpointMax: 60,
    setpointKind: 'minutes',
    timerMinutes: 20,
  },
  {
    id: 'fridge',
    name: 'Kitchen Fridge',
    room: 'Kitchen',
    icon: 'kitchen',
    type: 'energy',
    isOn: true,
    currentDraw: 0.2,
    maxDraw: 0.6,
    dailyUsage: 1.5,
    featured: false,
    mode: 'Normal',
    availableModes: ['Eco', 'Normal', 'Quick Chill'],
    setpoint: 4,
    setpointMin: 1,
    setpointMax: 7,
    setpointKind: 'temp',
    timerMinutes: null,
  },
  {
    id: 'water-heater',
    name: 'Heat Pump Heater',
    room: 'Utility Room',
    icon: 'water_heater',
    type: 'energy',
    isOn: false,
    currentDraw: 0.9,
    maxDraw: 2.0,
    dailyUsage: 0.9,
    featured: false,
    mode: 'Heat Pump',
    availableModes: ['Heat Pump', 'Hybrid', 'Vacation'],
    setpoint: 52,
    setpointMin: 40,
    setpointMax: 60,
    setpointKind: 'temp',
    timerMinutes: null,
  },
  {
    id: 'washer',
    name: 'Washer & Dryer',
    room: 'Laundry',
    icon: 'local_laundry_service',
    type: 'water',
    isOn: false,
    currentDraw: 8.5,
    maxDraw: 15,
    dailyUsage: 100,
    featured: false,
    mode: 'Cold Eco',
    availableModes: ['Cold Eco', 'Normal', 'Quick Wash'],
    setpoint: 45,
    setpointMin: 15,
    setpointMax: 120,
    setpointKind: 'minutes',
    timerMinutes: null,
  },
];

export const INITIAL_AUTOMATIONS: Automation[] = [
  {
    id: 'auto-ev-offpeak',
    name: 'Off-Peak EV Charging',
    applianceId: 'ev-charger',
    type: 'energy',
    enabled: false,
    startTime: '23:00',
    endTime: '05:00',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    action: 'Charge to 80%',
    estimatedSavingsPerMonth: 42,
    note: 'Shifts charging to the lower overnight utility rate.',
  },
  {
    id: 'auto-hvac-night',
    name: 'Night Eco Climate',
    applianceId: 'hvac',
    type: 'energy',
    enabled: true,
    startTime: '22:30',
    endTime: '06:30',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    action: 'Eco Mode',
    estimatedSavingsPerMonth: 24,
    note: 'Relaxes cabin temperature while everyone is asleep.',
    lastRun: 'Yesterday, 10:30 PM',
  },
  {
    id: 'auto-dawn-sprinkler',
    name: 'Dawn Lawn Irrigation',
    applianceId: 'sprinkler',
    type: 'water',
    enabled: true,
    startTime: '06:00',
    endTime: '06:20',
    days: ['Mon', 'Wed', 'Fri'],
    action: 'Turn On',
    estimatedSavingsPerMonth: 11,
    note: 'Waters early to minimize daytime evaporation.',
    lastRun: 'Today, 6:00 AM',
  },
  {
    id: 'auto-peak-heater',
    name: 'Peak Tariff Guard',
    applianceId: 'water-heater',
    type: 'energy',
    enabled: true,
    startTime: '16:00',
    endTime: '21:00',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    action: 'Turn Off',
    estimatedSavingsPerMonth: 16,
    note: 'Pauses reheating during peak evening electricity pricing.',
    lastRun: 'Yesterday, 4:00 PM',
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-peak',
    title: 'Peak rate window approaching',
    message: 'Electricity rates drop to $0.11/kWh at 11:00 PM. Schedule EV charging to save.',
    timestamp: '12m ago',
    type: 'energy',
    read: false,
    actionLabel: 'Schedule Now',
    actionTarget: 'schedule-ev',
  },
  {
    id: 'notif-water',
    title: 'Main line check passed',
    message: 'Pressure holds steady at 52 PSI with zero abnormal flow detected today.',
    timestamp: '2h ago',
    type: 'water',
    read: false,
    actionLabel: 'View Diagnostics',
    actionTarget: 'water-diagnostics',
  },
  {
    id: 'notif-report',
    title: 'Weekly efficiency reached 88%',
    message: 'Your home used 9% less energy than last week across 6 monitored devices.',
    timestamp: 'Yesterday',
    type: 'info',
    read: true,
    actionLabel: 'Open Usage',
    actionTarget: 'usage',
  },
];

export const INITIAL_WATER_DIAGNOSTICS: WaterDiagnostics = {
  valveOpen: true,
  pressurePsi: 52,
  lastChecked: 'Today, 6:30 AM',
  zones: [
    { id: 'z-main', name: 'Main Supply Line', status: 'Clear', pressurePsi: 52 },
    { id: 'z-kitchen', name: 'Kitchen & Appliances', status: 'Clear', pressurePsi: 51 },
    { id: 'z-irrigation', name: 'Backyard Irrigation', status: 'Clear', pressurePsi: 50 },
    { id: 'z-bath', name: 'Primary & Guest Bath', status: 'Clear', pressurePsi: 52 },
  ],
};

export const INITIAL_SETTINGS: UserSettings = {
  displayName: 'Alex Rivera',
  email: 'alex@ecosync.home',
  homeName: 'Maple Ridge Residence',
  location: 'Seattle, WA',
  // Chosen so initial 12.4 kWh -> dashoffset ~70 and 240 L -> dashoffset ~120 (exact Stitch dial arcs)
  dailyEnergyGoalKwh: 16.5,
  dailyWaterGoalLiters: 420,
  peakRatePerKwh: 0.34,
  offPeakRatePerKwh: 0.11,
  offPeakStart: '23:00',
  offPeakEnd: '05:00',
  waterRatePer100L: 0.4,
  theme: 'light',
  units: 'metric',
  notifyPeakWindow: true,
  notifyWaterLeaks: true,
  notifyWeeklySummary: true,
  liveSimulation: false,
};

export const USAGE_SERIES: Record<UsagePeriod, UsageDataPoint[]> = {
  day: [
    { label: '12a', energyKwh: 0.4, waterLiters: 0, isOffPeak: true },
    { label: '2a', energyKwh: 0.3, waterLiters: 0, isOffPeak: true },
    { label: '4a', energyKwh: 0.3, waterLiters: 5, isOffPeak: true },
    { label: '6a', energyKwh: 0.9, waterLiters: 120 },
    { label: '8a', energyKwh: 1.5, waterLiters: 45 },
    { label: '10a', energyKwh: 1.1, waterLiters: 18 },
    { label: '12p', energyKwh: 1.3, waterLiters: 22 },
    { label: '2p', energyKwh: 1.4, waterLiters: 12 },
    { label: '4p', energyKwh: 2.2, waterLiters: 10 },
    { label: '6p', energyKwh: 1.9, waterLiters: 8 },
    { label: '8p', energyKwh: 1.1, waterLiters: 0 },
    { label: '10p', energyKwh: 0.0, waterLiters: 0 },
  ],
  week: [
    { label: 'Mon', energyKwh: 15.8, waterLiters: 310 },
    { label: 'Tue', energyKwh: 14.2, waterLiters: 215 },
    { label: 'Wed', energyKwh: 16.4, waterLiters: 325 },
    { label: 'Thu', energyKwh: 13.9, waterLiters: 198 },
    { label: 'Fri', energyKwh: 17.6, waterLiters: 340 },
    { label: 'Sat', energyKwh: 18.3, waterLiters: 280 },
    { label: 'Sun', energyKwh: 12.4, waterLiters: 240 },
  ],
  month: [
    { label: 'Wk 1', energyKwh: 112.4, waterLiters: 1920 },
    { label: 'Wk 2', energyKwh: 104.8, waterLiters: 1780 },
    { label: 'Wk 3', energyKwh: 116.2, waterLiters: 2040 },
    { label: 'Wk 4', energyKwh: 108.6, waterLiters: 1908 },
  ],
};

export const DEVICE_ICON_OPTIONS = [
  { icon: 'ac_unit', label: 'Climate', type: 'energy' as const },
  { icon: 'ev_station', label: 'EV Charger', type: 'energy' as const },
  { icon: 'lightbulb', label: 'Lighting', type: 'energy' as const },
  { icon: 'kitchen', label: 'Kitchen', type: 'energy' as const },
  { icon: 'water_heater', label: 'Heater', type: 'energy' as const },
  { icon: 'tv', label: 'Media', type: 'energy' as const },
  { icon: 'solar_power', label: 'Solar / Inverter', type: 'energy' as const },
  { icon: 'sprinkler', label: 'Sprinkler', type: 'water' as const },
  { icon: 'local_laundry_service', label: 'Washer', type: 'water' as const },
  { icon: 'dishwasher', label: 'Dishwasher', type: 'water' as const },
  { icon: 'water_pump', label: 'Pump', type: 'water' as const },
];

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatTimeShort(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour12} ${period}` : `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatDaysSummary(days: DayOfWeek[]): string {
  if (days.length === 7) return 'Daily';
  const weekdays: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const weekends: DayOfWeek[] = ['Sat', 'Sun'];
  if (days.length === 5 && weekdays.every((d) => days.includes(d))) return 'Weekdays';
  if (days.length === 2 && weekends.every((d) => days.includes(d))) return 'Weekends';
  return days.join(', ');
}

export function formatWater(liters: number, units: UnitSystem, decimals = 0): string {
  if (units === 'imperial') {
    const gallons = liters * 0.264172;
    return `${gallons.toFixed(decimals === 0 && gallons < 10 ? 1 : decimals)} gal`;
  }
  return `${Math.round(liters * Math.pow(10, decimals)) / Math.pow(10, decimals)}L`;
}

export function formatWaterFlow(litersPerMin: number, units: UnitSystem): string {
  if (litersPerMin === 0) return units === 'imperial' ? '0 gpm' : '0 L/m';
  if (units === 'imperial') {
    return `${(litersPerMin * 0.264172).toFixed(1)} gpm`;
  }
  const rounded = Number.isInteger(litersPerMin) ? litersPerMin.toString() : litersPerMin.toFixed(1);
  return `${rounded} L/m`;
}

export function formatTemp(celsius: number, units: UnitSystem): string {
  if (units === 'imperial') {
    return `${Math.round((celsius * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ES';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function computeEfficiency(appliances: Appliance[], energyToday: number, goal: number): number {
  const activeEnergyDraw = appliances
    .filter((a) => a.isOn && a.type === 'energy')
    .reduce((sum, a) => sum + a.currentDraw, 0);
  const activeWaterFlow = appliances
    .filter((a) => a.isOn && a.type === 'water')
    .reduce((sum, a) => sum + a.currentDraw, 0);
  // Calibrated so default (8.8 kW draw, 0 L/m, 12.4/16.5) equals 88% (exact Stitch value)
  const loadDelta = activeEnergyDraw - 8.8;
  const waterPenalty = activeWaterFlow > 0 ? Math.min(6, Math.round(activeWaterFlow / 4)) : 0;
  const ratioDelta = goal > 0 ? energyToday / goal - 12.4 / 16.5 : 0;
  const raw = 88 - loadDelta * 1.35 - waterPenalty - ratioDelta * 22;
  return Math.max(42, Math.min(99, Math.round(raw)));
}

export function getResourceHealth(efficiency: number, valveOpen: boolean): {
  label: string;
  tone: 'optimal' | 'moderate' | 'high';
} {
  if (!valveOpen) return { label: 'Valve Shut', tone: 'moderate' };
  if (efficiency >= 82) return { label: 'Optimal', tone: 'optimal' };
  if (efficiency >= 68) return { label: 'Moderate', tone: 'moderate' };
  return { label: 'High Load', tone: 'high' };
}
