// Compile only with the strict project tsconfig. No requests are executed.
import type {
  InStorePickupModule,
  PickupMetaDetailsResponse,
  PickupPrepareResponse,
} from '../../src';
import type {
  BulkStatusChangeResponse,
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

const prepared = await pickup.prepareBulk([1, 2]);
expectTypeOf(prepared).toEqualTypeOf<PickupPrepareResponse>();
expectTypeOf(prepared).toExtend<BulkStatusChangeResponse>();
expectTypeOf<BulkStatusChangeResponse>().toExtend<PickupPrepareResponse>();

for (const result of prepared.results) {
  for (const error of result.errors ?? []) {
    expectTypeOf(error.code).toEqualTypeOf<number>();
    expectTypeOf(error.detail).toEqualTypeOf<string>();
    expectTypeOf(error.metaDetails).toEqualTypeOf<
      { key?: string; value?: string | null; decision?: string }[] | undefined
    >();
  }
}

const confirmed = await pickup.confirmBulk([1]);
// @ts-expect-error Only prepare errors document nested marking failures.
void confirmed.results[0].errors?.[0].metaDetails;
