import type { V0GetNormQueryBidsItem } from './promotion.types';

/** Search cluster key used to remove a v0 bid. */
export interface V0DeleteNormQueryBidsRequestItem {
  /** Wildberries campaign ID. */
  advert_id: number;
  /** Wildberries product ID. */
  nm_id: number;
  /** Search cluster phrase. */
  norm_query: string;
}

/** Request body for deleting v0 search cluster bids. */
export interface V0DeleteNormQueryBidsRequest {
  /** Clusters whose bids are removed (up to 100). */
  bids: V0DeleteNormQueryBidsRequestItem[];
}
/** Validated search cluster bid response from the v0 read endpoint. */
export interface V0GetNormQueryBidsResponse {
  /** Recorded cluster bids. An empty array means there are no bids in the response. */
  items: V0GetNormQueryBidsItem[];
  /** @deprecated Use `items`. This alias references the same array. */
  bids: V0GetNormQueryBidsItem[];
}
