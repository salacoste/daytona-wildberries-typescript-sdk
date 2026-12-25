[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / ModelsDiscrepancyResponseItem

# Interface: ModelsDiscrepancyResponseItem

Defined in: [types/orders-fbw.types.ts:327](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L327)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="declaredsku"></a> `declaredSku` | `string` | Артикул WB, заявленный при создании поставки | [types/orders-fbw.types.ts:329](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L329) |
| <a id="discrepancytype"></a> `discrepancyType` | `"surplus"` \| `"shortage"` \| `"re-sorting"` | Общий тип расхождения для короба: - `surplus` — фактически доставлено больше товара, чем заявлено - `shortage` — фактически доставлено меньше товара, чем заявлено - `re-sorting` — артикул принятого товара не совпадает с заявленным при создании поставки | [types/orders-fbw.types.ts:336](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L336) |
| <a id="declaredamount"></a> `declaredAmount` | `number` | Количество товара, заявленное при создании поставки, шт | [types/orders-fbw.types.ts:338](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L338) |
| <a id="actualamount"></a> `actualAmount` | `number` | Фактическое количество товара, шт | [types/orders-fbw.types.ts:340](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L340) |
| <a id="discrepancyquantity"></a> `discrepancyQuantity` | `number` | Разница между заявленным и фактическим количеством товара, шт | [types/orders-fbw.types.ts:342](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L342) |
| <a id="actualsku"></a> `actualSku` | `string` | Фактический артикул WB | [types/orders-fbw.types.ts:344](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L344) |
| <a id="skuscans"></a> `skuScans` | [`ModelsItemScans`](ModelsItemScans.md)[] \| `null` | Результаты сканирования товара. `null`, если сканов нет | [types/orders-fbw.types.ts:346](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L346) |
