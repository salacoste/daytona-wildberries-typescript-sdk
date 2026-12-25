[Wildberries API TypeScript SDK](../modules.md) / V0GetNormQueryListWireResponse

# Interface: V0GetNormQueryListWireResponse

Defined in: [types/promotion.types.ts:1106](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1106)

Тело ответа HTTP 200 POST /adv/v0/normquery/list по схеме WB.
В 8.x его возвращает getNormqueryList. Поля items и active могут быть null.

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="items"></a> `items` | \| \{ `advertId`: `number`; `nmId`: `number`; `normQueries`: \{ `active`: `string`[] \| `null`; `excluded`: `string`[]; `archived`: `string`[]; \}; \}[] \| `null` | [types/promotion.types.ts:1107](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1107) |
