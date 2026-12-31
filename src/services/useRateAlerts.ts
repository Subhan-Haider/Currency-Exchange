import { useCallback, useEffect, useRef, useState } from 'react';
import { RateAlert, AlertNotification } from '../types';
import { FetchRatesResult, formatRate, getPairRate } from './exchangeRateService';
import { loadSavedAlerts, saveAlerts, triggerSystemNotification } from './alertService';

export function useRateAlerts(quote: FetchRatesResult | null) {
  const [alerts, setAlerts] = useState(loadSavedAlerts);
  const [notification, setNotification] = useState<AlertNotification | null>(null);
  const fired = useRef(new Set<string>());

  useEffect(() => { saveAlerts(alerts); }, [alerts]);

  useEffect(() => {
    if (!quote || quote.isFallback) return;

    const triggered = new Map<string, { rate: number; timestamp: string }>();
    for (const alert of alerts) {
      if (!alert.isActive || fired.current.has(alert.id)) continue;
      const rate = getPairRate(quote.rates, alert.base, alert.target);
      if (rate === null) continue;
      const reached = alert.condition === 'above' ? rate >= alert.targetRate : rate <= alert.targetRate;
      if (!reached) continue;

      const timestamp = new Date().toISOString();
      fired.current.add(alert.id);
      triggered.set(alert.id, { rate, timestamp });
      setNotification({
        id: (crypto.randomUUID?.() ?? 'alert-' + Date.now() + '-' + Math.random().toString(36).slice(2)), alertId: alert.id, base: alert.base, target: alert.target,
        condition: alert.condition, targetRate: alert.targetRate, currentRate: rate,
        timestamp, read: false, note: alert.note,
      });
      triggerSystemNotification(`${alert.base} / ${alert.target} target reached`, `1 ${alert.base} = ${formatRate(rate)} ${alert.target}`);
    }
    if (triggered.size) {
      setAlerts((previous) => previous.map((alert) => {
        const hit = triggered.get(alert.id);
        return hit ? { ...alert, isActive: false, triggeredAt: hit.timestamp, lastTriggeredRate: hit.rate } : alert;
      }));
    }
  }, [alerts, quote]);

  const addAlert = (alert: Omit<RateAlert, 'id' | 'createdAt'>) => {
    setAlerts((previous) => [{ ...alert, id: (crypto.randomUUID?.() ?? 'alert-' + Date.now() + '-' + Math.random().toString(36).slice(2)), createdAt: new Date().toISOString() }, ...previous]);
  };
  const removeAlert = (id: string) => setAlerts((previous) => previous.filter((alert) => alert.id !== id));
  const toggleAlert = (id: string) => {
    fired.current.delete(id);
    setAlerts((previous) => previous.map((alert) => alert.id === id
      ? { ...alert, isActive: !alert.isActive, triggeredAt: undefined, lastTriggeredRate: undefined } : alert));
  };

  const dismissNotification = useCallback(() => setNotification(null), []);
  return { alerts, addAlert, removeAlert, toggleAlert, notification, dismissNotification };
}
