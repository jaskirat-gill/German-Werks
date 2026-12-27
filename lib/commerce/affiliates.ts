import type { Affiliate } from "cms/payload-types";
import type Stripe from "stripe";
import { normalizeAffiliateCode } from "./affiliate-code";
import { getClient } from "./payload";

export class InvalidAffiliateCodeError extends Error {}

export async function findActiveAffiliate(value: unknown): Promise<Affiliate | undefined> {
  const code = normalizeAffiliateCode(value);
  if (!code) return undefined;
  const payload = await getClient();
  const { docs } = await payload.find({
    collection: "affiliates",
    where: { and: [{ code: { equals: code } }, { active: { equals: true } }] },
    limit: 1,
    depth: 0,
    joins: false,
  });
  return docs[0];
}

/** One shared Stripe coupon per percentage, created the first time it is needed. */
export async function findOrCreateCoupon(stripe: Pick<Stripe, "coupons">, percent: number) {
  const id = `gw-affiliate-${String(percent).replace(".", "_")}`;
  try {
    await stripe.coupons.create({ id, percent_off: percent, duration: "once", name: `${percent}% off` });
  } catch (error) {
    if ((error as { code?: string }).code !== "resource_already_exists") throw error;
  }
  return id;
}

/** Commission is owed on the parts total after the customer's discount, before tax and shipping. */
export const commissionCents = (subtotalCents: number, discountCents: number, percent: number) =>
  Math.round((Math.max(0, subtotalCents - discountCents) * percent) / 100);
