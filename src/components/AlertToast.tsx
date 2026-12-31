import React, { useEffect } from 'react';
import { Bell, X, ArrowUpRight } from 'lucide-react';
import { AlertNotification } from '../types';
import { formatRate } from '../services/exchangeRateService';

interface AlertToastProps {
  notification: AlertNotification | null;
  onDismiss: () => void;
  onViewPair: (base: string, target: string) => void;
}

export const AlertToast: React.FC<AlertToastProps> = ({ notification, onDismiss, onViewPair }) => {
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(onDismiss, 8000);
    return () => clearTimeout(timer);
  }, [notification, onDismiss]);

  if (!notification) return null;

  return (
    <div className="alert-notice" role="status">
      <div className="flex items-start gap-3">
        <span className="currency-symbol shrink-0"><Bell className="w-4 h-4" /></span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">Rate target reached</p>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
            <img src={`/flags/${notification.base.toLowerCase()}.svg`} alt="" className="w-5 h-[15px] rounded-sm" />
            {notification.base} → <img src={`/flags/${notification.target.toLowerCase()}.svg`} alt="" className="w-5 h-[15px] rounded-sm" /> {notification.target}
          </div>
        </div>
        <button type="button" className="quiet-button" onClick={onDismiss} aria-label="Dismiss alert"><X className="w-4 h-4" /></button>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-700 mt-3 pt-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-sm tabular-nums">{formatRate(notification.currentRate)} {notification.target}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Target {notification.condition === 'above' ? '≥' : '≤'} {formatRate(notification.targetRate)}</p>
        </div>
        <button type="button" className="quiet-button" onClick={() => { onViewPair(notification.base, notification.target); onDismiss(); }}>
          Convert <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
