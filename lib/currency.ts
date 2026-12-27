/** Display currencies. Prices are kept and charged in CAD; the others are conversions for display. */
export const CURRENCIES = [
  { code: "CAD", symbol: "C$" },
  { code: "USD", symbol: "US$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "AUD", symbol: "A$" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];
/** CAD per one unit of each currency. */
export type CadRates = Partial<Record<CurrencyCode, number>>;
export type Region = { currency: CurrencyCode; canada: boolean };

export const isCurrencyCode = (value: unknown): value is CurrencyCode =>
  CURRENCIES.some((c) => c.code === value);

/** Conversions round up to the nearest 5 so they stay tidy. */
export function formatFromCad(cad: number, code: CurrencyCode, rates: CadRates) {
  const { symbol } = CURRENCIES.find((c) => c.code === code)!;
  const rate = rates[code];
  if (code === "CAD" || !rate) return `C$${cad.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CAD`;
  return `${symbol}${(Math.ceil(cad / rate / 5) * 5).toLocaleString("en-US")} ${code}`;
}

const CANADA = /^America\/(Vancouver|Edmonton|Calgary|Regina|Winnipeg|Toronto|Montreal|Halifax|St_Johns|Moncton|Whitehorse|Yellowknife|Iqaluit|Glace_Bay|Goose_Bay|Dawson_Creek|Fort_Nelson|Creston|Swift_Current|Rankin_Inlet|Cambridge_Bay|Inuvik|Atikokan|Dawson|Resolute|Blanc-Sablon)$/;

/** Time zone decides when we have it; the server only has languages for its first guess. */
export function guessRegion(timeZone: string | undefined, languages: readonly string[]): Region {
  const langs = languages.map((l) => l.toLowerCase());
  const canada = timeZone ? CANADA.test(timeZone) : langs.some((l) => l.endsWith("-ca"));
  if (canada) return { currency: "CAD", canada };
  if (timeZone === "Europe/London" || (!timeZone && langs[0] === "en-gb")) return { currency: "GBP", canada };
  if (timeZone?.startsWith("Australia/")) return { currency: "AUD", canada };
  if (timeZone?.startsWith("Europe/")) return { currency: "EUR", canada };
  return { currency: "USD", canada };
}

export const languagesFromHeader = (header: string | null) =>
  (header ?? "").split(",").map((part) => part.split(";")[0]!.trim()).filter(Boolean);

const RATES_URL =
  "https://www.bankofcanada.ca/valet/observations/FXUSDCAD,FXEURCAD,FXGBPCAD,FXAUDCAD/json?recent=1";

/** Bank of Canada daily rates, cached for an hour. Only CAD is offered if they can't be reached. */
export async function getCadRates(): Promise<CadRates> {
  try {
    const res = await fetch(RATES_URL, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(3000) });
    if (!res.ok) return {};
    const latest = (await res.json()).observations?.[0] ?? {};
    const rates: CadRates = {};
    for (const code of ["USD", "EUR", "GBP", "AUD"] as const) {
      const rate = Number(latest[`FX${code}CAD`]?.v);
      if (rate > 0) rates[code] = rate;
    }
    return rates;
  } catch {
    return {};
  }
}
