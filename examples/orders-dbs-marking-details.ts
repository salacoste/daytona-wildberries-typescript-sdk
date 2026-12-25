import type { DBSMarkingDetailsResponse, WildberriesSDK } from '../src';

/**
 * Unreleased 7.x after 7.0.0. Pass 1–1000 IDs. The historical checkMetaValidation
 * declaration cannot guarantee top-level metaDetails. In 8.x use the strict
 * checkMetaValidation method with the same nested response path.
 */
export async function readMarkingDecisions(
  sdk: WildberriesSDK,
  orderIds: number[]
): Promise<{ orderId: number; decisions: { key: string; decision: string }[] }[]> {
  const batch: DBSMarkingDetailsResponse = await sdk.ordersDBS.getMarkingDetails({
    orders: orderIds,
  });
  return orderIds.map((id) => {
    const order = batch.orders.find((item) => item.orderId === id);
    if (!order || order.isError || order.errors?.length) {
      throw new Error('Review missing or failed DBS orders before proceeding');
    }
    // Preserve repeated keys and unknown decisions. Keep marking values out of logs.
    return {
      orderId: id,
      decisions: order.metaDetails.map(({ key, decision }) => ({ key, decision })),
    };
  });
}
