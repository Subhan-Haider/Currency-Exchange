import React, { useState, useMemo } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { generateHistory, formatRate, TimeRange } from '../services/exchangeRateService';
import { CURRENCY_MAP } from '../data/currencies';

interface TrendPreviewProps {
  baseCurrency: string;
  targetCurrency: string;
  currentRate: number;
}

const TIME_RANGES: { id: TimeRange; label: string; days: number; shortLabel: string }[] = [
  { id: '7d', label: '7 Days', days: 7, shortLabel: '7D' },
  { id: '30d', label: '30 Days', days: 30, shortLabel: '30D' },
  { id: '90d', label: '90 Days', days: 90, shortLabel: '90D' },
];

export const TrendPreview: React.FC<TrendPreviewProps> = ({
  baseCurrency,
  targetCurrency,
  currentRate,
}) => {
  const [selectedRange, setSelectedRange] = useState<TimeRange>('7d');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const activeRangeConfig = TIME_RANGES.find((r) => r.id === selectedRange) || TIME_RANGES[0];

  const history = useMemo(() => {
    return generateHistory(currentRate, baseCurrency, targetCurrency, activeRangeConfig.days);
  }, [currentRate, baseCurrency, targetCurrency, activeRangeConfig.days]);

  const baseMeta = CURRENCY_MAP[baseCurrency] || { flag: '', code: baseCurrency };
  const targetMeta = CURRENCY_MAP[targetCurrency] || { flag: '', code: targetCurrency };

  // Calculations
  const rates = history.map((h) => h.rate);
  const minRate = Math.min(...rates);
  const maxRate = Math.max(...rates);
  const range = maxRate - minRate || 0.0001;
  const avgRate = rates.reduce((sum, r) => sum + r, 0) / rates.length;

  const startRate = history[0]?.rate || currentRate;
  const changeVal = currentRate - startRate;
  const changePercent = startRate > 0 ? (changeVal / startRate) * 100 : 0;
  const isPositive = changePercent >= 0;

  // Active point for tooltip or display (hovered point or latest spot rate)
  const activePoint = hoveredIndex !== null && history[hoveredIndex]
    ? history[hoveredIndex]
    : history[history.length - 1];

  // SVG dimensions
  const width = 500;
  const height = 140;
  const paddingX = 16;
  const paddingY = 22;

  // Calculate coordinates for SVG
  const points = history.map((p, index) => {
    const x = paddingX + (index / (history.length - 1)) * (width - paddingX * 2);
    // Invert y: highest rate at top
    const normalizedY = (p.rate - minRate) / range;
    const y = height - paddingY - normalizedY * (height - paddingY * 2);
    return { x, y, ...p, index };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  // Filter display dates along X-axis so labels don't collide
  const axisIndices = useMemo(() => {
    if (activeRangeConfig.days <= 7) {
      return points.map((_, i) => i);
    }
    // For 30d and 90d, show 5 evenly spaced labels
    const step = (points.length - 1) / 4;
    return [0, Math.round(step), Math.round(step * 2), Math.round(step * 3), points.length - 1];
  }, [points, activeRangeConfig.days]);

  // Handle pointer tracking on SVG
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svgRect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - svgRect.left;
    const relativeX = (mouseX / svgRect.width) * width;

    // Find closest point by x coordinate
    let closestIdx = 0;
    let minDistance = Infinity;
    points.forEach((p, idx) => {
      const dist = Math.abs(p.x - relativeX);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });
    setHoveredIndex(closestIdx);
  };

  const activeCoord = hoveredIndex !== null && points[hoveredIndex]
    ? points[hoveredIndex]
    : points[points.length - 1];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-200/80 dark:border-slate-800 transition-all">
      {/* Top Header & Time-Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl select-none">{baseMeta.flag}</span>
            <span className="text-sm font-bold text-slate-400">→</span>
            <span className="text-xl select-none">{targetMeta.flag}</span>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {baseCurrency} to {targetCurrency} Trend
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {activeRangeConfig.label} historical performance & range
          </p>
        </div>

        {/* Time-Range Selector Buttons (7D / 30D / 90D) */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl self-start sm:self-auto border border-slate-200/60 dark:border-slate-700/60">
          {TIME_RANGES.map((rangeItem) => {
            const isSelected = selectedRange === rangeItem.id;
            return (
              <button
                key={rangeItem.id}
                type="button"
                onClick={() => {
                  setSelectedRange(rangeItem.id);
                  setHoveredIndex(null);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
                }`}
              >
                {rangeItem.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Value & Change Badge Bar */}
      <div className="flex items-center justify-between mb-3 bg-slate-50 dark:bg-slate-800/40 px-3.5 py-2.5 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
        <div>
          <span className="text-[11px] text-slate-400 font-semibold block">
            {hoveredIndex !== null ? `Rate on ${activePoint.date}` : `Latest Spot (${activePoint.date})`}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-black text-slate-900 dark:text-white font-mono">
              {formatRate(activePoint.rate)}
            </span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {targetCurrency}
            </span>
          </div>
        </div>

        <div
          className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold ${
            isPositive
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
          }`}
        >
          {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
          <span>
            {isPositive ? '+' : ''}{changePercent.toFixed(2)}% ({activeRangeConfig.shortLabel})
          </span>
        </div>
      </div>

      {/* Stats row: Range Low, Range Avg, Range High */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 p-2.5 sm:p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 text-center">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {activeRangeConfig.shortLabel} Low
          </span>
          <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 font-mono">
            {formatRate(minRate)}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {activeRangeConfig.shortLabel} Avg
          </span>
          <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 font-mono">
            {formatRate(avgRate)}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            {activeRangeConfig.shortLabel} High
          </span>
          <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 font-mono">
            {formatRate(maxRate)}
          </span>
        </div>
      </div>

      {/* SVG Chart with interactive cursor tracking */}
      <div className="w-full relative overflow-hidden select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-36 overflow-visible cursor-crosshair"
          preserveAspectRatio="none"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id={`chartGradient-${selectedRange}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isPositive ? '#10b981' : '#f43f5e'} stopOpacity="0.25" />
              <stop offset="100%" stopColor={isPositive ? '#10b981' : '#f43f5e'} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Area fill */}
          <path d={areaD} fill={`url(#chartGradient-${selectedRange})`} />

          {/* Baseline Stroke Line */}
          <path
            d={pathD}
            fill="none"
            stroke={isPositive ? '#10b981' : '#f43f5e'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Vertical dashed guide line on hover */}
          {hoveredIndex !== null && (
            <line
              x1={activeCoord.x}
              y1={paddingY - 5}
              x2={activeCoord.x}
              y2={height}
              stroke="currentColor"
              className="text-slate-400/60 dark:text-slate-500/60"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          )}

          {/* Individual Points (shown on 7D, or hovered on 30D/90D) */}
          {activeRangeConfig.days <= 7 ? (
            points.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={hoveredIndex === idx || idx === points.length - 1 ? 5 : 3}
                className={`${
                  hoveredIndex === idx || idx === points.length - 1
                    ? 'fill-white stroke-emerald-500 dark:stroke-emerald-400 stroke-[3]'
                    : 'fill-slate-100 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-500 stroke-2'
                }`}
              />
            ))
          ) : (
            // On 30D and 90D, highlight the active/hovered point or end point
            <circle
              cx={activeCoord.x}
              cy={activeCoord.y}
              r={5}
              className="fill-white stroke-emerald-500 dark:stroke-emerald-400 stroke-[3]"
            />
          )}
        </svg>

        {/* X-Axis dates */}
        <div className="flex justify-between text-[11px] text-slate-400 font-medium px-1 mt-1">
          {axisIndices.map((idx) => {
            const p = points[idx];
            if (!p) return null;
            const isLatest = idx === points.length - 1;
            return (
              <span
                key={idx}
                className={isLatest ? 'font-bold text-emerald-600 dark:text-emerald-400' : ''}
              >
                {p.date}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
