// Compile only with the strict project tsconfig. No requests are executed.
import type {
  InStorePickupModule,
  PickupMetaDetailsResponse,
  PickupPrepareResponse,
} from '../../src';
import type {
  BulkStatusChangeResponse,
  CheckMetaValidationResponse,
  GetMetaBulkRequest,
  GetOrderMetaBulkResponse,
} from '../../src/types/in-store-pickup.types';
import { expectTypeOf } from 'vitest';

declare const pickup: InStorePickupModule;
expectTypeOf<InStorePickupModule['getMetaBulk']>().parameters.toEqualTypeOf<[GetMetaBulkRequest]>();
expectTypeOf<InStorePickupModule['checkMetaValidation']>().parameters.toEqualTypeOf<[number[]]>();
expectTypeOf<InStorePickupModule['getMetaBulk']>().returns.toEqualTypeOf<
  Promise<PickupMetaDetailsResponse>
>();
expectTypeOf<InStorePickupModule['checkMetaValidation']>().returns.toEqualTypeOf<
  Promise<PickupMetaDetailsResponse>
>();

const bulk = await pickup.getMetaBulk({ ordersIds: [1] });
const checked = await pickup.checkMetaValidation([1]);
for (const order of [...bulk.orders, ...checked.orders]) {
  // @ts-expect-error Flat 7.x error fields are absent from the WB body.
  void order.error;
  // @ts-expect-error A key can occur multiple times in metaDetails.
  void order.sgtin;
  expectTypeOf(order.errors).toEqualTypeOf<{ code: number; detail: string }[] | undefined>();
  if (order.isError) continue;
  for (const detail of order.metaDetails) {
    expectTypeOf(detail.value).toEqualTypeOf<string | null>();
    if (detail.value !== null) expectTypeOf(detail.value).toEqualTypeOf<string>();
  }
}

type Detail = (typeof checked.orders)[number]['metaDetails'][number];
// @ts-expect-error WB requires an explicit value even when null.
const omitted: Detail = { key: 'imei', decision: 'required' };
void omitted;

// Legacy exports retain their 7.x shapes for callers handling historical data.
expectTypeOf<GetOrderMetaBulkResponse['orders'][number]['error']>().toEqualTypeOf<string>();
expectTypeOf(bulk).not.toExtend<GetOrderMetaBulkResponse>();
expectTypeOf(checked).toExtend<CheckMetaValidationResponse>();
expectTypeOf<CheckMetaValidationResponse>().not.toExtend<PickupMetaDetailsResponse>();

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
