export const AFFILIATE_COOKIE = "ref";

export const normalizeAffiliateCode = (value: unknown) =>
  typeof value === "string" ? value.trim().toUpperCase() : "";
