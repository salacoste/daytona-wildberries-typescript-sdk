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
