import { describe, expect, it } from "vitest";
import { formatFromCad, guessRegion } from "lib/currency";

describe("currency", () => {
  it("keeps CAD exact and rounds conversions up to the nearest 5", () => {
    expect(formatFromCad(1750, "CAD", { USD: 1.4 })).toBe("C$1,750.00 CAD");
    expect(formatFromCad(1751, "USD", { USD: 1.4 })).toBe("US$1,255 USD");
  });
  it("falls back to CAD when there is no rate", () => {
    expect(formatFromCad(100, "EUR", {})).toBe("C$100.00 CAD");
  });
  it("treats only visitors in Canada as Canadian", () => {
    expect(guessRegion("America/Vancouver", ["en-US"])).toEqual({ currency: "CAD", canada: true });
    expect(guessRegion("America/New_York", ["en-CA"])).toEqual({ currency: "USD", canada: false });
    expect(guessRegion("Europe/London", ["en-GB"])).toEqual({ currency: "GBP", canada: false });
    expect(guessRegion(undefined, ["en-CA", "en"])).toEqual({ currency: "CAD", canada: true });
  });
});
