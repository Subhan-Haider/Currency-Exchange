import React, { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, RefreshCw } from 'lucide-react';
import { getHistoricalRates, formatRate } from '../services/exchangeRateService';
import { HistoricalPoint } from '../types';

interface TrendPreviewProps {
  baseCurrency: string;
  targetCurrency: string;
}

const RANGES = [7, 30, 90];
const chartWidth = 460;
const chartHeight = 150;
const inset = 12;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export const TrendPreview: React.FC<TrendPreviewProps> = ({ baseCurrency, targetCurrency }) => {
  const [days, setDays] = useState(30);
  const [history, setHistory] = useState<HistoricalPoint[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [retry, setRetry] = useState(0);
  const requestKey = `${baseCurrency}/${targetCurrency}/${days}/${retry}`;
  const [activeRequestKey, setActiveRequestKey] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setActiveRequestKey(requestKey);
    setStatus('loading');
    setHistory([]);
    setHoveredIndex(null);

    getHistoricalRates(baseCurrency, targetCurrency, days, controller.signal)
      .then((points) => {
        if (!controller.signal.aborted) {
          setHistory(points);
          setStatus(points.length >= 2 ? 'ready' : 'error');
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });

    return () => controller.abort();
  }, [baseCurrency, targetCurrency, days, retry, requestKey]);

  const renderChart = () => {
    const chartStatus = activeRequestKey === requestKey ? status : 'loading';
    if (chartStatus !== 'ready') {
      return (
        <div className="h-[235px] flex flex-col items-center justify-center gap-3 text-center text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
          {chartStatus === 'loading' ? 'Loading rate history…' : 'Rate history is unavailable for this pair.'}
          {chartStatus === 'error' && (
            <button className="quiet-button" onClick={() => setRetry((value) => value + 1)}>
              <RefreshCw className="w-3.5 h-3.5" /> Try again
            </button>
          )}
        </div>
      );
    }

    const first = history[0];
    const latest = history[history.length - 1];
    const active = history[hoveredIndex ?? history.length - 1] || latest;
    const low = Math.min(...history.map((point) => point.rate));
    const high = Math.max(...history.map((point) => point.rate));
    const change = (latest.rate / first.rate - 1) * 100;
    const rising = change >= 0;
    const lineColor = rising ? '#0c9c72' : '#e34e70';
    const range = high - low;
    const timeSpan = Date.parse(latest.date) - Date.parse(first.date) || 1;

    const coordinates = history.map((point) => ({
      x: inset + ((Date.parse(point.date) - Date.parse(first.date)) / timeSpan) * (chartWidth - inset * 2),
      y: range ? chartHeight - inset - ((point.rate - low) / range) * (chartHeight - inset * 2) : chartHeight / 2,
    }));
    const path = coordinates.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
    const area = `${path} L ${coordinates[coordinates.length - 1].x} ${chartHeight} L ${coordinates[0].x} ${chartHeight} Z`;
    const marker = coordinates[hoveredIndex ?? coordinates.length - 1] || coordinates[coordinates.length - 1];
    const tickIndices = [...new Set([0, Math.round((history.length - 1) / 3), Math.round((history.length - 1) * 2 / 3), history.length - 1])];

    const trackPointer = (event: React.PointerEvent<SVGSVGElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = (event.clientX - rect.left) * chartWidth / rect.width;
      const closest = coordinates.reduce((best, point, index) =>
        Math.abs(point.x - x) < Math.abs(coordinates[best].x - x) ? index : best, 0);
      setHoveredIndex(closest);
    };

    return (
      <>
        <div className="flex items-start justify-between gap-3 mt-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{formatDate(active.date)}</p>
            <p className="text-3xl font-semibold tracking-tight tabular-nums mt-1">{formatRate(active.rate)} <span className="text-sm font-medium text-slate-500">{targetCurrency}</span></p>
          </div>
          <div className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold ${rising ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'}`}>
            {rising ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            {rising ? '+' : ''}{change.toFixed(2)}%
          </div>
        </div>

        <div className="mt-5">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none" role="img"
            aria-label={`${days}-day ${baseCurrency} to ${targetCurrency} reference rate chart`}
            className="w-full h-40 overflow-visible cursor-crosshair" onPointerMove={trackPointer} onPointerLeave={() => setHoveredIndex(null)}>
            <defs>
              <linearGradient id="rate-chart-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={lineColor} stopOpacity=".18" />
                <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
              </linearGradient>
            </defs>
            {[12, 54, 96, 138].map((y) => (
              <line key={y} x1={inset} x2={chartWidth - inset} y1={y} y2={y}
                stroke="currentColor" strokeDasharray="3 5" className="text-slate-200 dark:text-slate-700" />
            ))}
            <path d={area} fill="url(#rate-chart-fill)" />
            <path d={path} fill="none" stroke={lineColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {hoveredIndex !== null && <line x1={marker.x} x2={marker.x} y1={inset} y2={chartHeight} stroke={lineColor} strokeDasharray="3 4" opacity=".5" />}
            <circle cx={marker.x} cy={marker.y} r="4" fill="var(--surface)" stroke={lineColor} strokeWidth="2.5" />
          </svg>
          <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2 tabular-nums">
            {tickIndices.map((index) => <span key={index}>{formatDate(history[index].date)}</span>)}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-slate-200 dark:border-slate-700 mt-5 pt-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Period low</p>
            <p className="text-sm font-semibold tabular-nums mt-1">{formatRate(low)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Period high</p>
            <p className="text-sm font-semibold tabular-nums mt-1">{formatRate(high)}</p>
          </div>
        </div>
      </>
    );
  };

  return (
    <section className="premium-panel h-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="panel-title">Rate history</h2>
          <p className="panel-subtitle">{baseCurrency} / {targetCurrency}</p>
        </div>
        <div className="view-tabs flex items-center gap-1 p-1">
          {RANGES.map((range) => (
            <button key={range} type="button" aria-pressed={days === range} onClick={() => setDays(range)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${days === range ? 'bg-white dark:bg-slate-700 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
              {range}D
            </button>
          ))}
        </div>
      </div>
      {renderChart()}
      <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">Daily reference rates · Frankfurter</p>
    </section>
  );
};
