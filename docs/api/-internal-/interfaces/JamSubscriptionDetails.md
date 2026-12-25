[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / JamSubscriptionDetails

# Interface: JamSubscriptionDetails

Defined in: [types/general.types.ts:350](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L350)

Detailed Jam subscription information from GET /api/common/v1/subscriptions

- If seller never subscribed: empty 200 response (all fields undefined)
- If active: state='active', since/till populated
- If expired/cancelled then resubscribed: since = first activation, till = current period end
- If inactive: since = first activation, till = last paid period end

## Since

3.5.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="state"></a> `state?` | `"active"` \| `"inactive"` | Subscription state: 'active' when active, 'inactive' when expired or cancelled | [types/general.types.ts:352](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L352) |
| <a id="activationsource"></a> `activationSource?` | `"constructor"` \| `"jam"` | How the subscription was activated: 'constructor' (Plan Builder) or 'jam' (Jam Subscription) | [types/general.types.ts:354](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L354) |
| <a id="level"></a> `level?` | `"standard"` \| `"advanced"` \| `"premium"` | Subscription level | [types/general.types.ts:356](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L356) |
| <a id="since"></a> `since?` | `string` | Date of first subscription activation (ISO 8601) | [types/general.types.ts:358](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L358) |
| <a id="till"></a> `till?` | `string` | End date of current/last paid period (ISO 8601) | [types/general.types.ts:360](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L360) |
