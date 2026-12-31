export interface CurrencyMeta {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  country: string;
  region: 'Americas' | 'Europe' | 'Asia' | 'Oceania' | 'Africa' | 'Middle East' | 'Other';
  isMajor?: boolean;
}

export interface ExchangeRatesResponse {
  result: string;
  provider?: string;
  documentation?: string;
  terms_of_use?: string;
  time_last_update_unix: number;
  time_last_update_utc: string;
  time_next_update_unix?: number;
  time_next_update_utc?: string;
  base_code: string;
  rates: Record<string, number>;
}

export interface CurrencyPairRate {
  base: string;
  target: string;
  rate: number;
  inverseRate: number;
  change24h?: number;
  high24h?: number;
  low24h?: number;
}

export interface HistoricalPoint {
  date: string;
  rate: number;
}

export interface RateAlert {
  id: string;
  base: string;
  target: string;
  condition: 'above' | 'below';
  targetRate: number;
  createdAt: string;
  isActive: boolean;
  triggeredAt?: string;
  lastTriggeredRate?: number;
  note?: string;
}

export interface AlertNotification {
  id: string;
  alertId: string;
  base: string;
  target: string;
  condition: 'above' | 'below';
  targetRate: number;
  currentRate: number;
  timestamp: string;
  read: boolean;
  note?: string;
}
export interface ConversionRecord {
  id: string;
  base: string;
  target: string;
  amount: number;
  rate: number;
  isFallback: boolean;
  timestamp: string;
}
