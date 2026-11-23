import type { Channel } from "./catalog";
import { valuableShare, type SegmentMix } from "./rfm";

export type Campaign = {
  id: string;
  name: string;
  channel: Channel;
  adSet: string;
  /** Last 30 days, simulated. */
  leads: number;
  sales: number;
  /** Installed and active ("altas"). */
  activations: number;
  /** Media spend in soles, simulated. */
  spend: number;
  /** RFM mix of the customers this campaign brought (historical). */
  segmentMix: SegmentMix;
};

export function leadToSale(campaign: Campaign): number {
  return campaign.leads === 0 ? 0 : campaign.sales / campaign.leads;
}

export function saleToActivation(campaign: Campaign): number {
  return campaign.sales === 0 ? 0 : campaign.activations / campaign.sales;
}

export function valuableActivations(campaign: Campaign): number {
  return campaign.activations * valuableShare(campaign.segmentMix);
}

/** Spend per activation that lands in Platinum/Gold/Silver (S/). */
export function costPerValuableSale(campaign: Campaign): number {
  const valuable = valuableActivations(campaign);
  return valuable === 0 ? Number.POSITIVE_INFINITY : campaign.spend / valuable;
}

export function costPerLead(campaign: Campaign): number {
  return campaign.leads === 0 ? 0 : campaign.spend / campaign.leads;
}

/** Many leads but low-value customers: the pattern marketing has to see. */
export function isVolumeTrap(campaign: Campaign, medianLeads: number): boolean {
  return campaign.leads >= medianLeads && valuableShare(campaign.segmentMix) < 0.5;
}
