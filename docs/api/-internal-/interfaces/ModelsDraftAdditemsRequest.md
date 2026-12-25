[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / ModelsDraftAdditemsRequest

# Interface: ModelsDraftAdditemsRequest

Defined in: [types/orders-fbw.types.ts:784](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L784)

Тело запроса `addDraftItems()` — добавление товаров в черновик поставки.
Максимум 1000 элементов в массиве `items`.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="items"></a> `items` | [`ModelsItem`](ModelsItem.md)[] | Список товаров (максимум 1000) | [types/orders-fbw.types.ts:786](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L786) |
