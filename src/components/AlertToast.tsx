import React, { useEffect } from 'react';
import { BellRing, X, ArrowRight, TrendingUp, TrendingDown } from 'lucide-react';
import { AlertNotification } from '../types';
import { CURRENCY_MAP } from '../data/currencies';
import { formatRate } from '../services/exchangeRateService';

interface AlertToastProps {
  notification: AlertNotification | null;
  onDismiss: () => void;
  onViewPair: (base: string, target: string) => void;
}

export const AlertToast: React.FC<AlertToastProps> = ({
  notification,
  onDismiss,
  onViewPair,
}) => {
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => {
      onDismiss();
    }, 8000);
    return () => clearTimeout(timer);
  }, [notification, onDismiss]);

  if (!notification) return null;

  const baseMeta = CURRENCY_MAP[notification.base] || { flag: '🌐', code: notification.base };
  const targetMeta = CURRENCY_MAP[notification.target] || { flag: '🌐', code: notification.target };
  const isAbove = notification.condition === 'above';

  return (
    <div className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm w-full animate-in slide-in-from-top-4 duration-300">
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-emerald-500/40 shadow-emerald-500/10 relative overflow-hidden backdrop-blur-md">
        {/* Subtle glow highlight */}
        <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
        
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 animate-bounce">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black text-white">
                  Rate Alert Triggered!
                </span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                  Live
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-300 mt-0.5">
                <span>{baseMeta.flag} {notification.base}</span>
                <span className="text-slate-500">→</span>
                <span>{targetMeta.flag} {notification.target}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onDismiss}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Dismiss alert"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Rate details banner */}
        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-mono">
            {isAbove ? (
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
            )}
            <span className="text-white font-bold">{formatRate(notification.currentRate)}</span>
            <span className="text-slate-400 text-[11px]">
              ({isAbove ? '≥' : '≤'} target {formatRate(notification.targetRate)})
            </span>
          </div>

          <button
            onClick={() => {
              onViewPair(notification.base, notification.target);
              onDismiss();
            }}
            className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold text-xs group"
          >
            <span>Convert</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {notification.note && (
          <p className="text-[11px] text-slate-400 italic mt-1.5 line-clamp-1">
            "{notification.note}"
          </p>
        )}
      </div>
    </div>
  );
};
