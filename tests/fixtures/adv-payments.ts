// Strict compile-only consumer. No API requests are executed.
import { expectTypeOf } from 'vitest';
import type {
  AdvPaymentItem,
  AdvPaymentsResponse,
  GetAdvPaymentsParams,
  PromotionModule,
} from '../../src';

declare const promotion: PromotionModule;
expectTypeOf<PromotionModule['getAdvPayments']>().toEqualTypeOf<
  (options?: GetAdvPaymentsParams) => Promise<AdvPaymentsResponse>
>();
expectTypeOf<AdvPaymentsResponse>().toEqualTypeOf<AdvPaymentItem[] | ''>();
const body = await promotion.getAdvPayments();
// @ts-expect-error A 7.x array-only consumer must handle the empty string in 8.x.
const legacy: AdvPaymentItem[] = body;
void legacy;
// @ts-expect-error A bodyless 204 has no array methods.
body.map((payment: AdvPaymentItem) => payment.id);
if (body === '') {
  expectTypeOf(body).toEqualTypeOf<''>();
} else {
  expectTypeOf(body).toEqualTypeOf<AdvPaymentItem[]>();
}
const payments = Array.isArray(body) ? body : [];
expectTypeOf(payments).toEqualTypeOf<AdvPaymentItem[]>();
expectTypeOf(payments.map((payment) => payment.id)).toEqualTypeOf<(number | undefined)[]>();
