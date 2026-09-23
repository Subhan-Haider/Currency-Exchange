import React, { useState } from 'react';
import { ArrowLeftRight, Copy, Check, TrendingUp, Sparkles, BellRing } from 'lucide-react';
import { CURRENCY_MAP } from '../data/currencies';
import { formatRate } from '../services/exchangeRateService';

interface CurrencyConverterProps {
  baseCurrency: string;
  targetCurrency: string;
  onBaseChange: (code: string) => void;
  onTargetChange: (code: string) => void;
  onSwap: () => void;
  onOpenPicker: (type: 'base' | 'target') => void;
  rate: number;
  lastUpdated: string;
  onSetAlert?: () => void;
}

const PRESET_AMOUNTS = [1, 10, 50, 100, 500, 1000];

export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({
  baseCurrency,
  targetCurrency,
  onSwap,
  onOpenPicker,
  rate,
  lastUpdated,
  onSetAlert,
}) => {
  const [amountStr, setAmountStr] = useState<string>('1');
  const [copied, setCopied] = useState(false);

  const baseMeta = CURRENCY_MAP[baseCurrency] || {
    code: baseCurrency,
    name: baseCurrency,
    symbol: '$',
    flag: '🌐',
  };

  const targetMeta = CURRENCY_MAP[targetCurrency] || {
    code: targetCurrency,
    name: targetCurrency,
    symbol: '$',
    flag: '🌐',
  };

  const amount = parseFloat(amountStr) || 0;
  const convertedAmount = amount * rate;
  const inverseRate = rate > 0 ? 1 / rate : 0;

  const handleCopy = () => {
    const text = `${formatRate(amount, true)} ${baseCurrency} = ${formatRate(convertedAmount, true)} ${targetCurrency}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-200/80 dark:border-slate-800 transition-all">
      {/* Top Title & USD/CAD Fast Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Real-Time Converter
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Convert {baseCurrency} to {targetCurrency}
          </h2>
        </div>

        {/* Quick pair button for USD <-> CAD */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              if (baseCurrency !== 'USD' || targetCurrency !== 'CAD') {
                // If already CAD/USD, swap, or set USD -> CAD
                onSwap();
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            USD ⇄ CAD Focus
          </button>
        </div>
      </div>

      {/* Inputs Layout: Amount + From + Swap + To */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
        {/* Amount Input */}
        <div className="md:col-span-4 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-transparent transition-all">
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            Amount ({baseCurrency})
          </label>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-slate-400 dark:text-slate-500 select-none">
              {baseMeta.symbol}
            </span>
            <input
              type="number"
              min="0"
              step="any"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              placeholder="1.00"
              className="w-full bg-transparent text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none"
            />
          </div>
        </div>

        {/* From Currency Selector */}
        <div className="md:col-span-3">
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 md:mb-1">
            From
          </label>
          <button
            type="button"
            onClick={() => onOpenPicker('base')}
            className="w-full flex items-center justify-between gap-2 p-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl transition-colors text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl select-none">{baseMeta.flag}</span>
              <div className="min-w-0">
                <div className="font-bold text-slate-900 dark:text-white text-base leading-tight">
                  {baseMeta.code}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {baseMeta.name}
                </div>
              </div>
            </div>
            <span className="text-xs text-slate-400">▼</span>
          </button>
        </div>

        {/* Swap Button */}
        <div className="md:col-span-2 flex justify-center py-1 md:py-0">
          <button
            type="button"
            onClick={onSwap}
            className="w-12 h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25 active:scale-95 transition-all transform hover:rotate-180 duration-300"
            title="Swap currencies"
            aria-label="Swap currencies"
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>
        </div>

        {/* To Currency Selector */}
        <div className="md:col-span-3">
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 md:mb-1">
            To
          </label>
          <button
            type="button"
            onClick={() => onOpenPicker('target')}
            className="w-full flex items-center justify-between gap-2 p-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl transition-colors text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl select-none">{targetMeta.flag}</span>
              <div className="min-w-0">
                <div className="font-bold text-slate-900 dark:text-white text-base leading-tight">
                  {targetMeta.code}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {targetMeta.name}
                </div>
              </div>
            </div>
            <span className="text-xs text-slate-400">▼</span>
          </button>
        </div>
      </div>

      {/* Quick Amount Chips */}
      <div className="flex flex-wrap items-center gap-2 mt-4 pt-2">
        <span className="text-xs font-semibold text-slate-400 mr-1">Quick presets:</span>
        {PRESET_AMOUNTS.map((amt) => (
          <button
            key={amt}
            type="button"
            onClick={() => setAmountStr(amt.toString())}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
              amountStr === amt.toString()
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {baseMeta.symbol}{amt}
          </button>
        ))}
      </div>

      {/* Result Display Box */}
      <div className="mt-6 p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl relative overflow-hidden">
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-36 h-36 bg-teal-500/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm font-medium text-slate-400 flex items-center gap-1.5 mb-1">
              <span>{formatRate(amount, true)} {baseMeta.code} =</span>
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                {formatRate(convertedAmount, true)}
              </span>
              <span className="text-lg sm:text-2xl font-bold text-emerald-400">
                {targetMeta.code}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {targetMeta.name}
            </p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 border-slate-700/60 pt-3 sm:pt-0">
            <div className="flex items-center gap-1.5">
              {onSetAlert && (
                <button
                  type="button"
                  onClick={onSetAlert}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 hover:text-white text-xs font-semibold border border-emerald-500/40 transition-all active:scale-95"
                  title={`Set price alert for ${baseCurrency} to ${targetCurrency}`}
                >
                  <BellRing className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Set Alert</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-all active:scale-95"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Result'}</span>
              </button>
            </div>

            <div className="text-right text-[11px] text-slate-400">
              <span className="text-emerald-400 font-mono font-medium">1 {baseCurrency} = {formatRate(rate)} {targetCurrency}</span>
            </div>
          </div>
        </div>

        {/* Dual Exchange Formula Footer */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>Inverse: <strong className="text-slate-200 font-mono">1 {targetCurrency} = {formatRate(inverseRate)} {baseCurrency}</strong></span>
          </div>
          <span className="text-[11px] text-slate-500">
            {lastUpdated ? `Market quote: ${lastUpdated.replace(' +0000', ' UTC')}` : 'Market rate based on latest interbank quotes'}
          </span>
        </div>
      </div>
    </div>
  );
};
