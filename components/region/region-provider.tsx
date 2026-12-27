'use client';

import { CURRENCIES, formatFromCad, guessRegion, isCurrencyCode, type CadRates, type CurrencyCode, type Region } from 'lib/currency';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'gw-currency';

const RegionContext = createContext({
  currency: 'CAD' as CurrencyCode,
  canada: false,
  rates: {} as CadRates,
  setCurrency: (_: CurrencyCode) => {},
});

export const useRegion = () => useContext(RegionContext);

export function RegionProvider({ rates, initial, children }: { rates: CadRates; initial: Region; children: ReactNode }) {
  const usable = (code: CurrencyCode) => code === 'CAD' || Boolean(rates[code]);
  const [region, setRegion] = useState(initial);

  // Refine the server's guess with the browser's time zone. A saved currency always wins.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    const guess = guessRegion(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages);
    setRegion({ canada: guess.canada, currency: isCurrencyCode(saved) ? saved : guess.currency });
  }, []);

  const setCurrency = (currency: CurrencyCode) => {
    setRegion((r) => ({ ...r, currency }));
    try {
      localStorage.setItem(STORAGE_KEY, currency);
    } catch {}
  };

  return (
    <RegionContext.Provider value={{ ...region, currency: usable(region.currency) ? region.currency : 'CAD', rates, setCurrency }}>
      {children}
    </RegionContext.Provider>
  );
}

/** Shows one thing to visitors in Canada and another (or nothing) to everyone else. */
export function ByRegion({ canada, elsewhere = null }: { canada: ReactNode; elsewhere?: ReactNode }) {
  return <>{useRegion().canada ? canada : elsewhere}</>;
}

/** A CAD price in the visitor's chosen currency. */
export function LocalPrice({ amount, className }: { amount: string; className?: string }) {
  const { currency, rates } = useRegion();
  return <p className={className}>{formatFromCad(Number(amount), currency, rates)}</p>;
}

export function ChargedInCad() {
  return useRegion().currency === 'CAD' ? null : (
    <p style={{ fontSize: 11, opacity: 0.65, letterSpacing: '0.04em', textTransform: 'none', marginTop: 6 }}>
      Approximate. You are charged in Canadian dollars at checkout.
    </p>
  );
}

export function CurrencySwitch({ className = '' }: { className?: string }) {
  const { currency, rates, setCurrency } = useRegion();
  const available = CURRENCIES.filter((c) => c.code === 'CAD' || rates[c.code]);
  if (available.length < 2) return null;
  return (
    <select
      aria-label="Currency"
      value={currency}
      onChange={(e) => isCurrencyCode(e.target.value) && setCurrency(e.target.value)}
      className={`cursor-pointer rounded-md border bg-transparent px-2 py-2 ${className}`}
      style={{ borderColor: 'rgba(239,234,226,0.3)', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'inherit' }}
    >
      {available.map((c) => (
        <option key={c.code} value={c.code} style={{ color: '#0a0a09', background: '#efeae2' }}>
          {c.code}
        </option>
      ))}
    </select>
  );
}
