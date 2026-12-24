// Compile only with the strict project tsconfig. No requests are executed.
import type { InStorePickupModule, PickupMetaDetailsResponse } from '../../src';
import type {
  CheckMetaValidationResponse,
  GetOrderMetaBulkResponse,
} from '../../src/types/in-store-pickup.types';
import { expectTypeOf } from 'vitest';

declare const pickup: InStorePickupModule;
const bulk = await pickup.getMetaBulk({ ordersIds: [1] });
const checked = await pickup.checkMetaValidation([1]);
expectTypeOf(bulk).toEqualTypeOf<GetOrderMetaBulkResponse>();
expectTypeOf(checked).toEqualTypeOf<CheckMetaValidationResponse>();

// Keep existing 7.x callers compiling even where the flat declaration is misleading.
for (const order of bulk.orders) {
  expectTypeOf(order.error).toEqualTypeOf<string>();
  expectTypeOf(order.sgtin).toEqualTypeOf<string[] | null | undefined>();
  // @ts-expect-error The legacy bulk type does not expose nested details.
  void order.metaDetails;
}

for (const order of checked.orders) {
  if (order.isError) continue;
  for (const detail of order.metaDetails) {
    expectTypeOf(detail.value).toEqualTypeOf<string | null | undefined>();
    if (detail.value != null) expectTypeOf(detail.value).toEqualTypeOf<string>();
  }
}

// WB requires value even when null. 7.x checkMetaValidation also accepts omission.
type Detail = PickupMetaDetailsResponse['orders'][number]['metaDetails'][number];
expectTypeOf<Detail['value']>().toEqualTypeOf<string | null>();
// @ts-expect-error Missing required value in the documented response.
const omitted: Detail = { key: 'imei', decision: 'required' };
void omitted;
expectTypeOf(checked).not.toExtend<PickupMetaDetailsResponse>();
expectTypeOf(bulk).not.toExtend<PickupMetaDetailsResponse>();
expectTypeOf<PickupMetaDetailsResponse>().toExtend<CheckMetaValidationResponse>();
