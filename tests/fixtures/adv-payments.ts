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
  (options?: GetAdvPaymentsParams) => Promise<AdvPaymentItem[]>
>();
const legacy: AdvPaymentItem[] = await promotion.getAdvPayments();
expectTypeOf(legacy.map((payment) => payment.id)).toEqualTypeOf<(number | undefined)[]>();

expectTypeOf<AdvPaymentsResponse>().toEqualTypeOf<AdvPaymentItem[] | ''>();
declare const body: AdvPaymentsResponse;
// @ts-expect-error The proposed next-major result requires narrowing before array operations.
body.map((payment: AdvPaymentItem) => payment.id);
if (body === '') {
  expectTypeOf(body).toEqualTypeOf<''>();
} else {
  expectTypeOf(body).toEqualTypeOf<AdvPaymentItem[]>();
}
const payments = Array.isArray(body) ? body : [];
expectTypeOf(payments).toEqualTypeOf<AdvPaymentItem[]>();
