import { useState } from 'react';
import type { ResourceFilter, UnitSystem, UsageDataPoint } from '../types';
import { formatWater } from '../data/initialData';

interface UsageChartProps {
  data: UsageDataPoint[];
  resource: ResourceFilter;
  units: UnitSystem;
}

const CHART_W = 680;
const CHART_H = 240;
const PAD_TOP = 16;
const PAD_BOTTOM = 32;
const PAD_LEFT = 40;
const PAD_RIGHT = 44;

export function UsageChart({ data, resource, units }: UsageChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const plotW = CHART_W - PAD_LEFT - PAD_RIGHT;
  const plotH = CHART_H - PAD_TOP - PAD_BOTTOM;

  const maxEnergy = Math.max(1, ...data.map((d) => d.energyKwh)) * 1.15;
  const maxWater = Math.max(10, ...data.map((d) => d.waterLiters)) * 1.15;

  const showEnergy = resource === 'both' || resource === 'energy';
  const showWater = resource === 'both' || resource === 'water';

  const slotW = data.length > 0 ? plotW / data.length : plotW;
  const singleBarW = Math.min(34, slotW * 0.56);
  const groupedBarW = Math.min(18, slotW * 0.34);
  const groupGap = 4;

  const gridLines = [0, 0.25, 0.5, 0.75, 1];
  const hasActive = activeIndex !== null && activeIndex >= 0 && activeIndex < data.length;
  const activePoint = hasActive ? data[activeIndex] : null;
  const hasOffPeak = data.some((d) => d.isOffPeak);

  const formatEnergyTick = (val: number) => (val >= 10 ? `${Math.round(val)}` : val.toFixed(1));
  const formatWaterTick = (val: number) => {
    const scaled = units === 'imperial' ? val * 0.264172 : val;
    if (scaled >= 1000) return `${(scaled / 1000).toFixed(1)}k`;
    return `${Math.round(scaled)}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 min-h-[28px]">
        <div className="flex flex-wrap items-center gap-4 text-xs text-outline">
          {showEnergy && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-primary-container inline-block" aria-hidden="true" />
              Energy (kWh)
            </span>
          )}
          {showWater && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-secondary inline-block" aria-hidden="true" />
              Water ({units === 'imperial' ? 'gal' : 'L'})
            </span>
          )}
          {hasOffPeak && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-primary/10 border border-primary/20 inline-block" aria-hidden="true" />
              Off-peak window
            </span>
          )}
        </div>

        <div className="text-xs font-medium text-on-surface tabular-nums">
          {activePoint ? (
            <span>
              <span className="font-headline font-bold">{activePoint.label}</span>
              {activePoint.isOffPeak ? <span className="text-primary"> · Off-peak</span> : null}
              {showEnergy ? (
                <span>
                  {' '}
                  · <span className="text-primary font-semibold">{activePoint.energyKwh.toFixed(1)} kWh</span>
                </span>
              ) : null}
              {showWater ? (
                <span>
                  {' '}
                  · <span className="text-secondary font-semibold">{formatWater(activePoint.waterLiters, units)}</span>
                </span>
              ) : null}
            </span>
          ) : (
            <span className="text-outline">Hover or tap a bar to inspect</span>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${CHART_W} ${CHART_H}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Energy and water consumption bar chart"
        onMouseLeave={() => setActiveIndex(null)}
      >
        {/* Horizontal grid lines */}
        {gridLines.map((ratio) => {
          const y = PAD_TOP + plotH * (1 - ratio);
          return (
            <g key={ratio}>
              <line
                x1={PAD_LEFT}
                y1={y}
                x2={CHART_W - PAD_RIGHT}
                y2={y}
                stroke="currentColor"
                strokeWidth="1"
                className={ratio === 0 ? 'text-outline-variant/60' : 'text-outline-variant/25'}
              />
              {showEnergy && (
                <text
                  x={PAD_LEFT - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fill="currentColor"
                  className="text-[10px] text-outline tabular-nums"
                >
                  {formatEnergyTick(maxEnergy * ratio)}
                </text>
              )}
              {!showEnergy && showWater && (
                <text
                  x={PAD_LEFT - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fill="currentColor"
                  className="text-[10px] text-outline tabular-nums"
                >
                  {formatWaterTick(maxWater * ratio)}
                </text>
              )}
              {showEnergy && showWater && (
                <text
                  x={CHART_W - PAD_RIGHT + 8}
                  y={y + 3.5}
                  textAnchor="start"
                  fill="currentColor"
                  className="text-[10px] text-outline tabular-nums"
                >
                  {formatWaterTick(maxWater * ratio)}
                </text>
              )}
            </g>
          );
        })}

        {/* Data columns */}
        {data.map((point, index) => {
          const xSlot = PAD_LEFT + index * slotW;
          const xCenter = xSlot + slotW / 2;
          const isActive = activeIndex === index;
          const isDimmed = hasActive && !isActive;

          const energyH = (point.energyKwh / maxEnergy) * plotH;
          const waterH = (point.waterLiters / maxWater) * plotH;
          const baselineY = PAD_TOP + plotH;

          return (
            <g key={point.label}>
              {point.isOffPeak && (
                <rect
                  x={xSlot}
                  y={PAD_TOP}
                  width={slotW}
                  height={plotH}
                  fill="currentColor"
                  className="text-primary/[0.06]"
                />
              )}

              {isActive && (
                <rect
                  x={xSlot + 2}
                  y={PAD_TOP}
                  width={Math.max(4, slotW - 4)}
                  height={plotH}
                  rx="6"
                  fill="currentColor"
                  className="text-surface-container-high/70"
                />
              )}

              {showEnergy && energyH > 0 && (
                <rect
                  x={
                    showWater
                      ? xCenter - groupedBarW - groupGap / 2
                      : xCenter - singleBarW / 2
                  }
                  y={baselineY - Math.max(3, energyH)}
                  width={showWater ? groupedBarW : singleBarW}
                  height={Math.max(3, energyH)}
                  rx="4"
                  fill="currentColor"
                  className={`transition-opacity duration-150 ${
                    isActive ? 'text-primary' : 'text-primary-container'
                  } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
                />
              )}

              {showWater && waterH > 0 && (
                <rect
                  x={showEnergy ? xCenter + groupGap / 2 : xCenter - singleBarW / 2}
                  y={baselineY - Math.max(3, waterH)}
                  width={showEnergy ? groupedBarW : singleBarW}
                  height={Math.max(3, waterH)}
                  rx="4"
                  fill="currentColor"
                  className={`transition-opacity duration-150 ${
                    isActive ? 'text-secondary-container' : 'text-secondary'
                  } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
                />
              )}

              <text
                x={xCenter}
                y={CHART_H - 10}
                textAnchor="middle"
                fill="currentColor"
                className={`text-[11px] transition-colors ${
                  isActive ? 'text-on-surface font-semibold' : 'text-outline'
                }`}
              >
                {point.label}
              </text>

              {/* Interactive hit area */}
              <rect
                x={xSlot}
                y={PAD_TOP}
                width={slotW}
                height={plotH + PAD_BOTTOM}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${point.label}: ${point.energyKwh.toFixed(1)} kWh, ${formatWater(point.waterLiters, units)}`}
                className="cursor-pointer focus-visible:outline-none"
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveIndex(index);
                  }
                }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
