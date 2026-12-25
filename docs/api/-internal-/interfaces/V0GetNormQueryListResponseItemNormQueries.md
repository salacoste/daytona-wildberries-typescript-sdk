[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0GetNormQueryListResponseItemNormQueries

# Interface: V0GetNormQueryListResponseItemNormQueries

Defined in: [types/promotion.types.ts:1092](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1092)

Поисковые кластеры по статусу

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="active"></a> `active?` | `string`[] \| `null` | Активные поисковые кластеры (может быть null) | [types/promotion.types.ts:1094](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1094) |
| <a id="excluded"></a> `excluded?` | `string`[] \| `null` | Исключённые кластеры. SDK 7.x допускает null для обратной совместимости. | [types/promotion.types.ts:1096](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1096) |
| <a id="archived"></a> `archived?` | `string`[] | Архивные кластеры. WB возвращает массив, в старых данных поле может отсутствовать. | [types/promotion.types.ts:1098](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1098) |
