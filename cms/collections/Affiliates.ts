import type { CollectionConfig } from "payload";
import { normalizeAffiliateCode } from "../../lib/commerce/affiliate-code";

const authenticated = ({ req }: { req: { user?: unknown } }) => Boolean(req.user);

export const Affiliates: CollectionConfig = {
  slug: "affiliates",
  admin: {
    useAsTitle: "code",
    defaultColumns: ["code", "name", "discountPercent", "commissionPercent", "active"],
    description: "Sales affiliates. Each one shares their code, or the link https://germanwerks.ca/?ref=THEIRCODE.",
  },
  access: { create: authenticated, read: authenticated, update: authenticated, delete: authenticated },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "email", type: "email" },
    {
      name: "code",
      type: "text",
      required: true,
      unique: true,
      index: true,
      hooks: { beforeValidate: [({ value }) => normalizeAffiliateCode(value)] },
      validate: (value: string | null | undefined) =>
        /^[A-Z0-9_-]{3,30}$/.test(value ?? "") || "Use 3 to 30 letters, numbers, dashes or underscores.",
      admin: { description: "What customers type in the cart. Saved in capitals." },
    },
    {
      name: "discountPercent",
      label: "Customer discount (%)",
      type: "number",
      required: true,
      min: 0,
      max: 50,
      admin: { description: "Taken off the customer's parts. Use 0 to track sales without a discount." },
    },
    {
      name: "commissionPercent",
      label: "Commission (%)",
      type: "number",
      required: true,
      min: 0,
      max: 50,
      admin: { description: "The affiliate's share of the full parts total, before the customer discount, tax and shipping." },
    },
    { name: "active", type: "checkbox", defaultValue: true, admin: { description: "Untick to stop the code working." } },
    { name: "notes", type: "textarea" },
    {
      name: "orders",
      type: "join",
      collection: "orders",
      on: "affiliate",
      admin: { defaultColumns: ["createdAt", "total", "commission", "commissionPaid", "status"], allowCreate: false },
    },
  ],
};
