[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / ModelsDraftAddItemsErrorResponse

# Interface: ModelsDraftAddItemsErrorResponse

Defined in: [types/orders-fbw.types.ts:819](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L819)

Ответ на добавление товаров в черновик поставки.

**Атомарность:** пустой `results` (`[]`) означает, что все SKU прошли
валидацию и товары добавлены в черновик. Непустой `results` содержит список
невалидных SKU — в этом случае **ни один** товар не добавлен.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="results"></a> `results` | [`ModelsDraftAddItemsResultItem`](ModelsDraftAddItemsResultItem.md)[] | Список невалидных SKU с ошибками. `[]` — все товары добавлены | [types/orders-fbw.types.ts:821](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L821) |
