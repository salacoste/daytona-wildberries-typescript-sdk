[Wildberries API TypeScript SDK](../modules.md) / DBWOrdersRequestV2

# Interface: DBWOrdersRequestV2

Defined in: [types/orders-fbw.types.ts:615](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L615)

Request body for [OrdersFbwModule.confirmBulk](../classes/OrdersFbwModule.md#confirmbulk) and [OrdersFbwModule.cancelBulk](../classes/OrdersFbwModule.md#cancelbulk).
Mirrors WB schema `api.OrdersRequestV2` — the same envelope as the Pickup bulk status setters.
Note the difference from `deliverBulk()` / `checkMetaValidation()`, which send `{ orders }`.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="ordersids"></a> `ordersIds` | `number`[] | Assembly order IDs (1–1000 items). | [types/orders-fbw.types.ts:617](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L617) |
