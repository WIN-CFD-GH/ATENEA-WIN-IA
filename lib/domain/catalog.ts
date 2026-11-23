/** Reference vocabulary shared by every module: channels, coverage, plans, places. */

export type Channel =
  | "meta-lead-ads"
  | "click-to-whatsapp"
  | "tiktok"
  | "google-search"
  | "web-form"
  | "referral"
  | "outbound";

export const CHANNEL_LABELS: Record<Channel, string> = {
  "meta-lead-ads": "Meta Lead Ads",
  "click-to-whatsapp": "Click-to-WhatsApp",
  tiktok: "TikTok",
  "google-search": "Google Search",
  "web-form": "Formulario web",
  referral: "Referido",
  outbound: "Calling outbound",
};

export const CHANNELS: readonly Channel[] = [
  "meta-lead-ads",
  "click-to-whatsapp",
  "tiktok",
  "google-search",
  "web-form",
  "referral",
  "outbound",
];

/** What the coverage check said for the lead's address before calling. */
export type Coverage = "ftth" | "partial" | "none";

export const COVERAGE_LABELS: Record<Coverage, string> = {
  ftth: "FTTH disponible",
  partial: "Cobertura parcial",
  none: "Sin cobertura",
};

export type Competitor = "Movistar" | "Claro" | "Bitel" | "Entel";

export type ZoneValue = "alto" | "medio" | "emergente";

export type District = {
  id: string;
  name: string;
  city: "Lima" | "Callao" | "Arequipa" | "Trujillo";
  /** Historical value of WIN customers in the zone (from the RFM base). */
  zoneValue: ZoneValue;
  /** Strong fibre presence of a competitor in the zone. */
  competitionHigh: boolean;
};

export type Plan = {
  id: string;
  name: string;
  mbps: number;
  /** Simulated regular monthly price (S/). */
  price: number;
  /** Simulated promo price for the first months (S/). */
  promoPrice: number;
  promoMonths: number;
  extras: string;
};
