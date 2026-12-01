import { WBAPIError } from './base-error';

/** Identity of a search cluster in a promotion request or response. */
export interface PromotionClusterKey {
  /** Wildberries campaign ID. */
  advertId: number;
  /** Wildberries product ID. */
  nmId: number;
  /** Exact search cluster phrase. */
  normQuery: string;
}

/** An application-level rejection reported by Wildberries. */
export interface PromotionMutationFailure {
  /** Search cluster identity, if reported by Wildberries. */
  cluster?: PromotionClusterKey;
  /** Reason reported by Wildberries or a description of the rejection payload. */
  reason: string;
  /** Original Wildberries error entry or envelope. */
  details: unknown;
}

/** A successful (2xx) promotion mutation response that explicitly reports rejected items. */
export class PromotionMutationError extends WBAPIError {
  /** Rejections explicitly reported by Wildberries. */
  public readonly failed: readonly PromotionMutationFailure[];

  /** Requested cluster keys absent from both `success` and `failed` (empty when WB sends no `success` list). */
  public readonly unknown: readonly PromotionClusterKey[];

  /**
   * @param message - Response validation failure
   * @param response - Body received from Wildberries
   * @param failed - Rejections reported by Wildberries
   * @param unknown - Requested clusters without a confirmed result
   */
  constructor(
    message: string,
    response: unknown,
    failed: readonly PromotionMutationFailure[],
    unknown: readonly PromotionClusterKey[]
  ) {
    super(message, undefined, response);
    this.failed = failed;
    this.unknown = unknown;
  }

  /** Serialize the reported failures and unconfirmed cluster keys with the SDK error. */
  override toJSON(): ReturnType<WBAPIError['toJSON']> &
    Pick<PromotionMutationError, 'failed' | 'unknown'> {
    return { ...super.toJSON(), failed: this.failed, unknown: this.unknown };
  }
}
