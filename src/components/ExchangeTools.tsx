import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Bell, Calculator, CalendarDays, Clock3, Star, Plane, Plus, Trash2, ArrowLeft, ChevronDown } from 'lucide-react';
import { CURRENCIES, CURRENCY_MAP } from '../data/currencies';
import { formatRate, getHistoricalRateForDate, getPairRate } from '../services/exchangeRateService';
import { ConversionRecord, HistoricalPoint, RateAlert } from '../types';
import { CurrencyPickerModal } from './CurrencyPickerModal';

interface Pair {
  base: string;
  target: string;
  amount: number;
}
interface ToolsProps extends Pair {
  rates: Record<string, number>;
  isFallback: boolean;
  favorites: string[];
  onToggleFavorite: (code: string) => void;
  history: ConversionRecord[];
  onDeleteHistory: (id: string) => void;
  onClearHistory: () => void;
  alerts: RateAlert[];
  onAddAlert: (alert: Omit<RateAlert, 'id' | 'createdAt'>) => void;
  onRemoveAlert: (id: string) => void;
  onToggleAlert: (id: string) => void;
  onUseConversion: (base: string, target: string, amount: number) => void;
  selected: ToolId;
}

const TOOLS = [
  { id: 'fee', label: 'Fee calculator', icon: Calculator },
  { id: 'travel', label: 'Travel mode', icon: Plane },
  { id: 'alerts', label: 'Rate alerts', icon: Bell },
  { id: 'favorites', label: 'Favorites', icon: Star },
  { id: 'history', label: 'History', icon: Clock3 },
  { id: 'historical', label: 'Past rates', icon: CalendarDays },
] as const;
export type ToolId = typeof TOOLS[number]['id'];

export function toolFromHash(hash: string): ToolId | null {
  if (hash === '#/tools' || hash === '#/tools/') return 'fee';
  const id = hash.replace(/^#\/tools\//, '');
  return hash.startsWith('#/tools/') && TOOLS.some((tool) => tool.id === id)
    ? id as ToolId : null;
}

function CurrencySelect({ label, value, onChange, exclude, excludedCodes = [], favorites = [], onToggleFavorite, disabled = false }: {
  label: string;
  value: string;
  onChange: (code: string) => void;
  exclude?: string;
  excludedCodes?: string[];
  favorites?: string[];
  onToggleFavorite?: (code: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const currency = CURRENCY_MAP[value];
  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  };

  return (
    <div className="min-w-0">
      <label className="tool-label" htmlFor={id}>{label}</label>
      <button ref={trigger} id={id} type="button" className="tool-currency-select" disabled={disabled}
        aria-haspopup="dialog" aria-expanded={open} aria-label={currency ? `${label}: ${currency.code}, ${currency.name}` : label}
        onClick={() => setOpen(true)}>
        {currency && <img src={`/flags/${currency.code.toLowerCase()}.svg`} alt="" width="36" height="27" className="picker-flag shrink-0" />}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{currency?.code || 'Select currency'}</span>
          {currency && <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{currency.name}</span>}
        </span>
        <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />
      </button>
      {open && createPortal(
        <CurrencyPickerModal isOpen onClose={close} selectedCode={value} onSelect={onChange} title={label}
          excludedCodes={exclude ? [...excludedCodes, exclude] : excludedCodes}
          favorites={favorites} onToggleFavorite={onToggleFavorite} />,
        document.body
      )}
    </div>
  );
}

function FeeCalculator({ base, target, amount, rates, favorites, onToggleFavorite }: ToolsProps) {
  const [from, setFrom] = useState(base);
  const [to, setTo] = useState(target);
  const [amountInput, setAmountInput] = useState(String(amount));
  const amountValue = Number(amountInput);
  const validAmount = amountInput !== '' && Number.isFinite(amountValue) && amountValue >= 0;
  const rate = getPairRate(rates, from, to);
  const [percentage, setPercentage] = useState('2');
  const [fixed, setFixed] = useState('0');
  const percent = Number(percentage);
  const flatFee = Number(fixed);
  const valid = Number.isFinite(percent) && percent >= 0 && percent <= 100 && Number.isFinite(flatFee) && flatFee >= 0;
  const fee = amountValue * percent / 100 + flatFee;
  const affordable = validAmount && valid && fee <= amountValue;
  const result = affordable && rate !== null ? (amountValue - fee) * rate : null;

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500 dark:text-slate-400">Calculate how much you receive after exchange fees are deducted.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CurrencySelect label="From" value={from} onChange={setFrom} exclude={to} favorites={favorites} onToggleFavorite={onToggleFavorite} />
        <CurrencySelect label="To" value={to} onChange={setTo} exclude={from} favorites={favorites} onToggleFavorite={onToggleFavorite} />
      </div>
      <label className="tool-label">Amount ({from})
        <input className="tool-input" type="number" min="0" step="any" value={amountInput} onChange={(event) => setAmountInput(event.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="tool-label">Percentage fee (%)
          <input className="tool-input" type="number" min="0" max="100" step="0.01" value={percentage} onChange={(event) => setPercentage(event.target.value)} />
        </label>
        <label className="tool-label">Fixed fee ({from})
          <input className="tool-input" type="number" min="0" step="any" value={fixed} onChange={(event) => setFixed(event.target.value)} />
        </label>
      </div>
      <div className="tool-result space-y-3">
        <div className="flex justify-between gap-3 text-sm"><span>Total fees</span><strong>{valid && validAmount ? formatRate(fee, true) : '—'} {from}</strong></div>
        <div className="flex justify-between gap-3 text-sm"><span>Amount exchanged</span><strong>{affordable ? formatRate(amountValue - fee, true) : '—'} {from}</strong></div>
        <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
          <p className="field-label">You receive after fees</p>
          <p className="result-value">{result === null ? '—' : formatRate(result, true)} <span className="text-sm">{to}</span></p>
        </div>
      </div>
      {!affordable && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter valid fees that do not exceed the amount.</p>}
    </div>
  );
}

function TravelMode({ base, target, rates, onUseConversion, favorites, onToggleFavorite }: ToolsProps) {
  const [home, setHome] = useState(base);
  const [destination, setDestination] = useState(target);
  const rate = getPairRate(rates, home, destination);
  const [price, setPrice] = useState('100');
  const localPrice = Number(price);
  const cost = price !== '' && localPrice >= 0 && Number.isFinite(localPrice) && rate !== null && rate > 0 ? localPrice / rate : null;

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500 dark:text-slate-400">Check local prices abroad in your home currency.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CurrencySelect label="Home currency" value={home} onChange={setHome} exclude={destination} favorites={favorites} onToggleFavorite={onToggleFavorite} />
        <CurrencySelect label="Destination currency" value={destination} onChange={setDestination} exclude={home} favorites={favorites} onToggleFavorite={onToggleFavorite} />
      </div>
      <label className="tool-label">Price abroad ({destination})
        <input className="tool-input" type="number" min="0" step="any" value={price} onChange={(event) => setPrice(event.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        {[5, 10, 20, 50, 100, 500].map((preset) => <button key={preset} type="button" className={`preset-button ${price === String(preset) ? 'selected' : ''}`} onClick={() => setPrice(String(preset))}>{preset}</button>)}
      </div>
      <div className="tool-result">
        <p className="field-label">Costs at home</p>
        <p className="result-value">{cost === null ? '—' : formatRate(cost, true)} <span className="text-sm">{home}</span></p>
      </div>
      <button type="button" className="primary-button" disabled={cost === null} onClick={() => onUseConversion(destination, home, localPrice)}>
        Open in converter <ArrowUpRight className="w-4 h-4" />
      </button>
    </div>
  );
}

function RateAlerts({ base, target, rates, alerts, onAddAlert, onRemoveAlert, onToggleAlert, favorites, onToggleFavorite }: ToolsProps) {
  const [alertBase, setAlertBase] = useState(base);
  const [alertTarget, setAlertTarget] = useState(target);
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [threshold, setThreshold] = useState('');
  const [permission, setPermission] = useState(() => 'Notification' in window ? Notification.permission : 'unsupported');
  const current = getPairRate(rates, alertBase, alertTarget);
  const targetRate = Number(threshold);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500 dark:text-slate-400">Alerts check updated reference rates while this site is open. Each alert stops after its target is reached.</p>
      {permission === 'default' && <button type="button" className="quiet-button" onClick={async () => {
        try { setPermission(await Notification.requestPermission()); } catch { setPermission('unsupported'); }
      }}><Bell className="w-4 h-4" /> Enable browser notifications</button>}
      <form className="space-y-3" onSubmit={(event) => {
        event.preventDefault();
        if (targetRate > 0 && Number.isFinite(targetRate) && alertBase !== alertTarget) {
          onAddAlert({ base: alertBase, target: alertTarget, condition, targetRate, isActive: true });
          setThreshold('');
        }
      }}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CurrencySelect label="From" value={alertBase} onChange={setAlertBase} exclude={alertTarget} favorites={favorites} onToggleFavorite={onToggleFavorite} />
          <CurrencySelect label="To" value={alertTarget} onChange={setAlertTarget} exclude={alertBase} favorites={favorites} onToggleFavorite={onToggleFavorite} />
          <label className="tool-label">Notify when
            <select className="tool-input" value={condition} onChange={(event) => setCondition(event.target.value as 'above' | 'below')}>
              <option value="above">Rate is at or above</option><option value="below">Rate is at or below</option>
            </select>
          </label>
          <label className="tool-label">Target rate
            <input className="tool-input" type="number" step="any" min="0.00000001" required value={threshold} onChange={(event) => setThreshold(event.target.value)} placeholder={current !== null ? formatRate(current) : 'Enter a rate'} />
          </label>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">Current rate {current === null ? 'unavailable' : formatRate(current)} {alertTarget}</p>
        <button type="submit" className="primary-button"><Plus className="w-4 h-4" /> Create alert</button>
      </form>

      <div className="space-y-2">
        {alerts.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400 py-3">No saved alerts.</p>}
        {alerts.map((alert) => (
          <div key={alert.id} className="tool-list-row">
            <div className="flex flex-col gap-1 shrink-0">
              <img src={`/flags/${alert.base.toLowerCase()}.svg`} alt="" className="w-6 h-[18px] rounded-sm" />
              <img src={`/flags/${alert.target.toLowerCase()}.svg`} alt="" className="w-6 h-[18px] rounded-sm" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm">{alert.base} / {alert.target} {alert.condition === 'above' ? '≥' : '≤'} {formatRate(alert.targetRate)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{alert.triggeredAt ? `Target reached at ${formatRate(alert.lastTriggeredRate ?? alert.targetRate)}` : alert.isActive ? 'Watching' : 'Paused'}</p>
            </div>
            <button type="button" className="quiet-button" onClick={() => onToggleAlert(alert.id)}>{alert.isActive ? 'Pause' : 'Enable'}</button>
            <button type="button" className="quiet-button" aria-label={`Delete ${alert.base} ${alert.target} alert`} onClick={() => onRemoveAlert(alert.id)}><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Favorites({ favorites, onToggleFavorite, base, target, amount, onUseConversion }: ToolsProps) {
  const available = CURRENCIES.filter((currency) => !favorites.includes(currency.code));
  const [selected, setSelected] = useState('');
  const candidate = available.some((currency) => currency.code === selected) ? selected : available[0]?.code || '';

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-2">
        <div className="flex-1 min-w-0">
          <CurrencySelect label="Add favorite" value={candidate} onChange={setSelected} excludedCodes={favorites} disabled={!available.length} />
        </div>
        <button type="button" className="primary-button" disabled={!candidate} onClick={() => onToggleFavorite(candidate)}><Plus className="w-4 h-4" /> Add</button>
      </div>
      <div className="space-y-2">
        {favorites.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">No favorites yet.</p>}
        {favorites.map((code) => (
          <div className="tool-list-row" key={code}>
            <img className="picker-flag shrink-0" src={`/flags/${code.toLowerCase()}.svg`} alt="" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{code}</p>
              <p className="text-xs truncate text-slate-500 dark:text-slate-400">{CURRENCY_MAP[code].name}</p>
            </div>
            <button type="button" className="quiet-button" onClick={() => onUseConversion(code === base ? target : base, code, amount)}>Convert <ArrowUpRight className="w-3 h-3" /></button>
            <button type="button" className="quiet-button" aria-label={`Remove ${code} from favorites`} onClick={() => onToggleFavorite(code)}><Star className="w-4 h-4 fill-amber-400 text-amber-400" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConversionHistory({ history, onDeleteHistory, onClearHistory, onUseConversion }: ToolsProps) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">Your recent conversions on this device.</p>
        {history.length > 0 && <button type="button" className="quiet-button" onClick={onClearHistory}>Clear history</button>}
      </div>
      {history.length === 0 && <p className="text-center text-sm text-slate-500 py-6">No conversions recorded yet.</p>}
      {history.map((entry) => (
        <div className="tool-list-row" key={entry.id}>
          <div className="flex flex-col gap-1 shrink-0">
            <img src={`/flags/${entry.base.toLowerCase()}.svg`} alt="" className="w-6 h-[18px] rounded-sm" />
            <img src={`/flags/${entry.target.toLowerCase()}.svg`} alt="" className="w-6 h-[18px] rounded-sm" />
          </div>
          <button type="button" className="text-left flex-1 min-w-0" onClick={() => onUseConversion(entry.base, entry.target, entry.amount)}>
            <p className="font-semibold text-sm break-words">{formatRate(entry.amount, true)} {entry.base} → {formatRate(entry.amount * entry.rate, true)} {entry.target}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(entry.timestamp).toLocaleString()}{entry.isFallback ? ' · Estimated' : ''}</p>
          </button>
          <button type="button" className="quiet-button" aria-label="Remove conversion" onClick={() => onDeleteHistory(entry.id)}><Trash2 className="w-4 h-4" /></button>
        </div>
      ))}
    </div>
  );
}

function PastRates({ base, target, amount, favorites, onToggleFavorite }: ToolsProps) {
  const [from, setFrom] = useState(base);
  const [to, setTo] = useState(target);
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [pastAmount, setPastAmount] = useState(String(amount));
  const [result, setResult] = useState<HistoricalPoint | null>(null);
  const queryKey = [from, to, date].join("/");
  const [activeKey, setActiveKey] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');

  useEffect(() => {
    const controller = new AbortController();
    setActiveKey(queryKey);
    if (!date || date > today) {
      setStatus('idle');
      setResult(null);
      return;
    }
    setStatus('loading');
    setResult(null);
    getHistoricalRateForDate(from, to, date, controller.signal)
      .then((point) => { if (!controller.signal.aborted) { setResult(point); setStatus(point ? 'ready' : 'error'); } })
      .catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    return () => controller.abort();
  }, [from, to, date, today, queryKey]);

  const visibleStatus = activeKey === queryKey ? status : 'loading';
  const value = Number(pastAmount);
  const validAmount = pastAmount !== '' && Number.isFinite(value) && value >= 0;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <CurrencySelect label="From" value={from} onChange={setFrom} exclude={to} favorites={favorites} onToggleFavorite={onToggleFavorite} />
        <CurrencySelect label="To" value={to} onChange={setTo} exclude={from} favorites={favorites} onToggleFavorite={onToggleFavorite} />
        <label className="tool-label">Date
          <input className="tool-input" type="date" value={date} max={today} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label className="tool-label">Amount ({from})
          <input className="tool-input" type="number" min="0" step="any" value={pastAmount} onChange={(event) => setPastAmount(event.target.value)} />
        </label>
      </div>
      <div className="tool-result" aria-live="polite">
        {visibleStatus === 'loading' && <p className="text-sm">Loading historical rate…</p>}
        {visibleStatus === 'error' && <p className="text-sm">No historical rate available for this date and pair.</p>}
        {visibleStatus === 'idle' && <p className="text-sm">Choose a valid date.</p>}
        {visibleStatus === 'ready' && result && <>
          <p className="field-label">Converted amount</p>
          <p className="result-value">{validAmount ? formatRate(value * result.rate, true) : '—'} <span className="text-sm">{to}</span></p>
          <p className="text-sm mt-2">1 {from} = {formatRate(result.rate)} {to}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Reference rate from {result.date} · Frankfurter</p>
        </>}
      </div>
    </div>
  );
}

export function ExchangeTools(props: ToolsProps) {
  const selected = props.selected;
  const activeTool = TOOLS.find((tool) => tool.id === selected) || TOOLS[0];
  const ActiveIcon = activeTool.icon;

  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <a href="#/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-emerald-600 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to converter
          </a>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Exchange tools</h1>
        </div>
      </div>
      <div className="tools-layout">
        <nav aria-label="Exchange tools" className="tools-navigation">
          {TOOLS.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#/tools/${id}`} aria-current={selected === id ? 'page' : undefined}
              className={`tool-tab ${selected === id ? 'selected' : ''}`}>
              <Icon className="w-4 h-4 shrink-0" /> {label}
            </a>
          ))}
        </nav>
        <section className="premium-panel tools-page-content">
          <div className="flex items-center gap-3 mb-7 pb-5 border-b border-slate-200 dark:border-slate-700">
            <span className="tool-page-icon"><ActiveIcon className="w-5 h-5" /></span>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">{activeTool.label}</h2>
          </div>
          {props.isFallback && (selected === 'fee' || selected === 'travel') && <p className="text-xs text-amber-700 dark:text-amber-400 mb-3">Using estimated offline rates.</p>}
          {selected === 'fee' && <FeeCalculator {...props} />}
          {selected === 'travel' && <TravelMode {...props} />}
          {selected === 'alerts' && <RateAlerts {...props} />}
          {selected === 'favorites' && <Favorites {...props} />}
          {selected === 'history' && <ConversionHistory {...props} />}
          {selected === 'historical' && <PastRates {...props} />}
        </section>
      </div>
    </main>
  );
}
