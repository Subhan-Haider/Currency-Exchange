import React, { useState } from 'react';
import {
  X,
  BellRing,
  Plus,
  Trash2,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Sparkles,
  ArrowRight,
  PlayCircle,
  SlidersHorizontal,
  Inbox
} from 'lucide-react';
import { RateAlert, AlertNotification } from '../types';
import { CURRENCIES, CURRENCY_MAP } from '../data/currencies';
import { formatRate } from '../services/exchangeRateService';

interface AlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: RateAlert[];
  notifications: AlertNotification[];
  onAddAlert: (newAlert: Omit<RateAlert, 'id' | 'createdAt'>) => void;
  onToggleAlertActive: (id: string) => void;
  onDeleteAlert: (id: string) => void;
  onTriggerTestAlert: (alertId: string) => void;
  onMarkNotificationsAsRead: () => void;
  onClearNotifications: () => void;
  onSelectPair: (base: string, target: string) => void;
  currentRates: Record<string, number>;
  baseRateCode: string;
  defaultBase?: string;
  defaultTarget?: string;
}

export const AlertsModal: React.FC<AlertsModalProps> = ({
  isOpen,
  onClose,
  alerts,
  notifications,
  onAddAlert,
  onToggleAlertActive,
  onDeleteAlert,
  onTriggerTestAlert,
  onMarkNotificationsAsRead,
  onClearNotifications,
  onSelectPair,
  currentRates,
  baseRateCode,
  defaultBase = 'USD',
  defaultTarget = 'CAD',
}) => {
  const [activeTab, setActiveTab] = useState<'alerts' | 'history' | 'create'>('alerts');

  // Form State
  const [formBase, setFormBase] = useState<string>(defaultBase);
  const [formTarget, setFormTarget] = useState<string>(defaultTarget);
  const [formCondition, setFormCondition] = useState<'above' | 'below'>('above');
  const [formTargetRateStr, setFormTargetRateStr] = useState<string>('');
  const [formNote, setFormNote] = useState<string>('');
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  // Calculate current spot rate for chosen pair in form
  const getPairRate = (base: string, target: string): number => {
    if (base === target) return 1.0;
    const baseVal = currentRates[base] || 1.0;
    const targetVal = currentRates[target] || 1.0;
    if (base === baseRateCode) return targetVal;
    if (target === baseRateCode) return baseVal > 0 ? 1 / baseVal : 1.0;
    return baseVal > 0 ? targetVal / baseVal : 1.0;
  };

  const currentPairRate = getPairRate(formBase, formTarget);

  // Auto initialize form rate if empty
  React.useEffect(() => {
    if (!formTargetRateStr && currentPairRate > 0) {
      const suggested = formCondition === 'above' ? currentPairRate * 1.02 : currentPairRate * 0.98;
      setFormTargetRateStr(suggested.toFixed(4));
    }
  }, [currentPairRate, formCondition, formTargetRateStr]);

  // Request browser notification permission
  const handleRequestPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const result = await Notification.requestPermission();
        setNotificationPermission(result);
      } catch (e) {
        console.warn('Error requesting notification permission', e);
      }
    }
  };

  const handleSaveAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const rateVal = parseFloat(formTargetRateStr);
    if (isNaN(rateVal) || rateVal <= 0) return;

    onAddAlert({
      base: formBase,
      target: formTarget,
      condition: formCondition,
      targetRate: rateVal,
      isActive: true,
      note: formNote.trim() || undefined,
    });

    setFormNote('');
    setActiveTab('alerts');
  };

  const handleQuickPercent = (multiplier: number) => {
    if (currentPairRate > 0) {
      const calculated = currentPairRate * multiplier;
      setFormTargetRateStr(calculated.toFixed(4));
    }
  };

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                Rate Alerts & Notifications
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Get notified when USD/CAD and other pairs reach your target price
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close alerts modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Browser Permission Prompt Banner */}
        {notificationPermission !== 'granted' && (
          <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200/80 dark:border-amber-900/60 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-300">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
              <span>Enable desktop notifications to receive alerts even in background tabs.</span>
            </div>
            <button
              onClick={handleRequestPermission}
              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] whitespace-nowrap shadow-sm transition-all"
            >
              Enable
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between px-4 sm:px-6 pt-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('alerts')}
              className={`flex items-center gap-1.5 pb-3 px-2 text-xs font-bold border-b-2 transition-all ${
                activeTab === 'alerts'
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>My Alerts</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {alerts.length}
              </span>
            </button>

            <button
              onClick={() => {
                setActiveTab('history');
                onMarkNotificationsAsRead();
              }}
              className={`flex items-center gap-1.5 pb-3 px-2 text-xs font-bold border-b-2 transition-all ${
                activeTab === 'history'
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Triggered History</span>
              {unreadCount > 0 ? (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-600 text-white font-extrabold animate-pulse">
                  {unreadCount}
                </span>
              ) : (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500">
                  {notifications.length}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={() => setActiveTab(activeTab === 'create' ? 'alerts' : 'create')}
            className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl transition-all mb-2 ${
              activeTab === 'create'
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{activeTab === 'create' ? 'View Alerts' : 'New Alert'}</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* TAB 1: Create Alert Form */}
          {activeTab === 'create' && (
            <form onSubmit={handleSaveAlert} className="space-y-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-500" />
                  <span>Configure Target Price Alert</span>
                </h4>

                {/* Currency Pair Picker */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      From (Base)
                    </label>
                    <select
                      value={formBase}
                      onChange={(e) => setFormBase(e.target.value)}
                      className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.flag} {c.code} - {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      To (Target)
                    </label>
                    <select
                      value={formTarget}
                      onChange={(e) => setFormTarget(e.target.value)}
                      className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.flag} {c.code} - {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Current Spot Rate Context */}
                <div className="flex items-center justify-between p-2.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800/60 text-xs">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    Current Market Spot Rate:
                  </span>
                  <span className="font-mono font-extrabold text-emerald-700 dark:text-emerald-300">
                    1 {formBase} = {formatRate(currentPairRate)} {formTarget}
                  </span>
                </div>

                {/* Condition: Rises Above vs Drops Below */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Notify Me When Rate
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormCondition('above')}
                      className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-xs font-bold border transition-all ${
                        formCondition === 'above'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>Rises Above (≥)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormCondition('below')}
                      className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-xs font-bold border transition-all ${
                        formCondition === 'below'
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <TrendingDown className="w-3.5 h-3.5" />
                      <span>Drops Below (≤)</span>
                    </button>
                  </div>
                </div>

                {/* Target Rate Input & Quick Preset Buttons */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Target Exchange Rate
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="any"
                      min="0.0001"
                      required
                      value={formTargetRateStr}
                      onChange={(e) => setFormTargetRateStr(e.target.value)}
                      placeholder="e.g. 1.4000"
                      className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      {formTarget}
                    </span>
                  </div>

                  {/* Preset offsets */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="text-[10px] text-slate-400 font-semibold mr-1">Quick presets:</span>
                    <button
                      type="button"
                      onClick={() => handleQuickPercent(1.01)}
                      className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                    >
                      +1%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickPercent(1.02)}
                      className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                    >
                      +2%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickPercent(1.05)}
                      className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                    >
                      +5%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickPercent(0.99)}
                      className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100"
                    >
                      -1%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickPercent(0.98)}
                      className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100"
                    >
                      -2%
                    </button>
                  </div>
                </div>

                {/* Optional Note */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Custom Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={formNote}
                    onChange={(e) => setFormNote(e.target.value)}
                    placeholder="e.g. Good exchange rate for upcoming trip"
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('alerts')}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/25 transition-all"
                >
                  Save & Activate Alert
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: Active Alerts List */}
          {activeTab === 'alerts' && (
            <div className="space-y-3">
              {alerts.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                    <BellRing className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white text-sm">No Active Rate Alerts</h5>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Create an alert to track USD to CAD or your preferred foreign currency targets.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Your First Alert</span>
                  </button>
                </div>
              ) : (
                alerts.map((alert) => {
                  const baseMeta = CURRENCY_MAP[alert.base] || { flag: '🌐', code: alert.base };
                  const targetMeta = CURRENCY_MAP[alert.target] || { flag: '🌐', code: alert.target };
                  const currentRate = getPairRate(alert.base, alert.target);
                  const isAbove = alert.condition === 'above';
                  
                  // Difference percentage
                  const diffPercent = currentRate > 0
                    ? ((alert.targetRate - currentRate) / currentRate) * 100
                    : 0;

                  return (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        alert.isActive
                          ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-800/80 shadow-sm'
                          : 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-60'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        {/* Pair & Condition */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xl select-none">{baseMeta.flag}</span>
                            <span className="text-xs font-bold text-slate-400">→</span>
                            <span className="text-xl select-none">{targetMeta.flag}</span>
                            <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                              {alert.base} / {alert.target}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                                isAbove
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {isAbove ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                              <span>{isAbove ? '≥ Rises Above' : '≤ Drops Below'}</span>
                            </span>
                          </div>

                          <div className="flex items-baseline gap-2 font-mono text-xs">
                            <span className="text-slate-400">Target:</span>
                            <span className="font-bold text-slate-900 dark:text-white text-sm">
                              {formatRate(alert.targetRate)}
                            </span>
                            <span className="text-slate-400">
                              (Current: {formatRate(currentRate)} • {diffPercent > 0 ? `+${diffPercent.toFixed(2)}%` : `${diffPercent.toFixed(2)}%`})
                            </span>
                          </div>

                          {alert.note && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                              "{alert.note}"
                            </p>
                          )}
                        </div>

                        {/* Actions: Toggle, Test, Delete */}
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {/* Test Trigger Button */}
                          <button
                            type="button"
                            onClick={() => onTriggerTestAlert(alert.id)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900 transition-colors"
                            title="Test alert notification trigger"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Test</span>
                          </button>

                          {/* Active Toggle Switch */}
                          <button
                            type="button"
                            onClick={() => onToggleAlertActive(alert.id)}
                            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                              alert.isActive
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {alert.isActive ? 'Active' : 'Paused'}
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => onDeleteAlert(alert.id)}
                            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title="Delete alert"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: Notifications History */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {notifications.length} notification event{notifications.length === 1 ? '' : 's'} recorded
                </span>
                {notifications.length > 0 && (
                  <button
                    onClick={onClearNotifications}
                    className="text-xs font-semibold text-rose-500 hover:text-rose-600 transition-colors"
                  >
                    Clear History
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  No alert triggers have fired yet. Test an alert from the "My Alerts" tab!
                </div>
              ) : (
                notifications.map((notif) => {
                  const baseMeta = CURRENCY_MAP[notif.base] || { flag: '🌐', code: notif.base };
                  const targetMeta = CURRENCY_MAP[notif.target] || { flag: '🌐', code: notif.target };
                  const formattedTime = new Date(notif.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  });

                  return (
                    <div
                      key={notif.id}
                      className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-800 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                          <CheckCircle className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm select-none">{baseMeta.flag}</span>
                            <span className="text-xs text-slate-400">→</span>
                            <span className="text-sm select-none">{targetMeta.flag}</span>
                            <span className="font-extrabold text-slate-900 dark:text-white text-xs">
                              {notif.base} to {notif.target}
                            </span>
                            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                              Hit {formatRate(notif.currentRate)}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Target was {notif.condition === 'above' ? '≥' : '≤'} {formatRate(notif.targetRate)} at {formattedTime}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          onSelectPair(notif.base, notif.target);
                          onClose();
                        }}
                        className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-xl transition-colors"
                      >
                        <span>Convert</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
