[Wildberries API TypeScript SDK](../modules.md) / V0GetNormQueryListWireResponse

# Interface: V0GetNormQueryListWireResponse

Defined in: [types/promotion.types.ts:1105](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1105)

Тело ответа HTTP 200 POST /adv/v0/normquery/list по схеме WB.
Для фикстур и проверенных данных. В SDK 7.x метод возвращает V0GetNormQueryListResponse.

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="items"></a> `items` | \| \{ `advertId`: `number`; `nmId`: `number`; `normQueries`: \{ `active`: `string`[] \| `null`; `excluded`: `string`[]; `archived`: `string`[]; \}; \}[] \| `null` | [types/promotion.types.ts:1106](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1106) |
