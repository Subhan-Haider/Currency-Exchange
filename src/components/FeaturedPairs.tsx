import React from 'react';
import { ArrowRight, ArrowLeftRight, Sparkles } from 'lucide-react';
import { CURRENCY_MAP } from '../data/currencies';
import { formatRate } from '../services/exchangeRateService';

interface FeaturedPairsProps {
  rates: Record<string, number>;
  baseRateCode: string; // The base of current loaded rates (usually USD or CAD)
  onSelectPair: (base: string, target: string) => void;
  activeBase: string;
  activeTarget: string;
}

interface PairDefinition {
  base: string;
  target: string;
  isPrimary?: boolean;
  tag?: string;
}

const FEATURED_LIST: PairDefinition[] = [
  { base: 'USD', target: 'CAD', isPrimary: true, tag: 'User Focus' },
  { base: 'CAD', target: 'USD', isPrimary: true, tag: 'Reverse Rate' },
  { base: 'USD', target: 'EUR', isPrimary: false },
  { base: 'USD', target: 'GBP', isPrimary: false },
  { base: 'USD', target: 'JPY', isPrimary: false },
  { base: 'USD', target: 'AUD', isPrimary: false },
  { base: 'USD', target: 'MXN', isPrimary: false },
  { base: 'USD', target: 'INR', isPrimary: false },
  { base: 'CAD', target: 'EUR', isPrimary: false },
  { base: 'CAD', target: 'GBP', isPrimary: false },
  { base: 'CAD', target: 'MXN', isPrimary: false },
  { base: 'CAD', target: 'JPY', isPrimary: false },
];

export const FeaturedPairs: React.FC<FeaturedPairsProps> = ({
  rates,
  baseRateCode,
  onSelectPair,
  activeBase,
  activeTarget,
}) => {
  // Helper to get cross rate between any base and target using current loaded rates
  const getPairRate = (base: string, target: string): number => {
    if (base === target) return 1.0;
    
    // If rates are based on `baseRateCode` (e.g. USD)
    const rateOfBaseAgainstLoaded = rates[base] || 1.0;
    const rateOfTargetAgainstLoaded = rates[target] || 1.0;

    if (base === baseRateCode) {
      return rateOfTargetAgainstLoaded;
    }
    if (target === baseRateCode) {
      return rateOfBaseAgainstLoaded > 0 ? 1 / rateOfBaseAgainstLoaded : 0;
    }

    // Cross-rate calculation: (target / base)
    return rateOfBaseAgainstLoaded > 0 ? rateOfTargetAgainstLoaded / rateOfBaseAgainstLoaded : 0;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>Popular Currency Pairs</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              Live Prices
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Quick-click any card to view in converter & detailed trend
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {FEATURED_LIST.map((pair) => {
          const pairRate = getPairRate(pair.base, pair.target);
          const baseMeta = CURRENCY_MAP[pair.base] || { flag: '🌐', symbol: '$', name: pair.base };
          const targetMeta = CURRENCY_MAP[pair.target] || { flag: '🌐', symbol: '$', name: pair.target };
          const isCurrentActive = activeBase === pair.base && activeTarget === pair.target;

          return (
            <div
              key={`${pair.base}-${pair.target}`}
              onClick={() => onSelectPair(pair.base, pair.target)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden ${
                isCurrentActive
                  ? 'bg-emerald-500/10 border-emerald-500 dark:border-emerald-400 ring-2 ring-emerald-500/20 shadow-md'
                  : pair.isPrimary
                  ? 'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-800/80 hover:border-emerald-400 dark:hover:border-emerald-600 shadow-sm hover:shadow-md'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm hover:shadow-md'
              }`}
            >
              {/* Primary tag */}
              {pair.tag && (
                <div className="absolute top-2.5 right-2.5">
                  <span className="text-[10px] font-extrabold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" />
                    {pair.tag}
                  </span>
                </div>
              )}

              {/* Pair Flags & Codes */}
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center -space-x-1">
                  <span className="text-xl select-none" role="img">{baseMeta.flag}</span>
                  <span className="text-xl select-none" role="img">{targetMeta.flag}</span>
                </div>
                <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                  {pair.base} / {pair.target}
                </div>
              </div>

              {/* Exchange Price */}
              <div className="flex items-baseline justify-between mt-1">
                <div>
                  <span className="text-xs text-slate-400 font-mono block">
                    1 {pair.base} =
                  </span>
                  <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight font-mono">
                    {formatRate(pairRate)}
                  </span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 ml-1">
                    {pair.target}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPair(pair.target, pair.base);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title={`Invert to ${pair.target}/${pair.base}`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Card Footer */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span className="truncate max-w-[120px]">
                  {targetMeta.name}
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                  Convert <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
