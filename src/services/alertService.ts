import { RateAlert, AlertNotification } from '../types';

const ALERTS_STORAGE_KEY = 'currency_rate_alerts_v1';
const NOTIFICATIONS_STORAGE_KEY = 'currency_alert_notifications_v1';

// Default starter alert (USD to CAD threshold per user request!)
export const DEFAULT_ALERTS: RateAlert[] = [
  {
    id: 'alert-usd-cad-1',
    base: 'USD',
    target: 'CAD',
    condition: 'above',
    targetRate: 1.4000,
    createdAt: new Date().toISOString(),
    isActive: true,
    note: 'USD to CAD target watch',
  },
  {
    id: 'alert-cad-usd-1',
    base: 'CAD',
    target: 'USD',
    condition: 'above',
    targetRate: 0.7400,
    createdAt: new Date().toISOString(),
    isActive: true,
    note: 'CAD rebound watch',
  }
];

export function loadSavedAlerts(): RateAlert[] {
  try {
    const raw = localStorage.getItem(ALERTS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Failed to load saved alerts', e);
  }
  return DEFAULT_ALERTS;
}

export function saveAlerts(alerts: RateAlert[]): void {
  try {
    localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
  } catch (e) {
    console.warn('Failed to save alerts', e);
  }
}

export function loadSavedNotifications(): AlertNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Failed to load notifications', e);
  }
  return [];
}

export function saveNotifications(notifications: AlertNotification[]): void {
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
  } catch (e) {
    console.warn('Failed to save notifications', e);
  }
}

/**
 * Synthesize a soft notification chime using standard Web Audio API
 */
export function playAlertChime(): void {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // First tone (E5 ~ 659Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, ctx.currentTime);
    gain1.gain.setValueAtTime(0.12, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.35);

    // Second tone (B5 ~ 987Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(987.77, ctx.currentTime + 0.12);
    gain2.gain.setValueAtTime(0.15, ctx.currentTime + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(ctx.currentTime + 0.12);
    osc2.stop(ctx.currentTime + 0.55);
  } catch {
    // Audio autoplay restrictions or unsupported
  }
}

/**
 * Send browser system notification if permitted
 */
export function triggerSystemNotification(title: string, body: string): void {
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2310b981"><circle cx="12" cy="12" r="10"/></svg>',
      });
    } catch {
      // Background / service worker limitations
    }
  }
}
