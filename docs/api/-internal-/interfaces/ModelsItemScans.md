[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / ModelsItemScans

# Interface: ModelsItemScans

Defined in: [types/orders-fbw.types.ts:349](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L349)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="scanid"></a> `scanId` | `number` | Идентификатор скана | [types/orders-fbw.types.ts:351](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L351) |
| <a id="declaredsku"></a> `declaredSku` | `string` | Артикул WB, заявленный при создании поставки | [types/orders-fbw.types.ts:353](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L353) |
| <a id="scantime"></a> `scanTime` | `string` | Дата и время сканирования | [types/orders-fbw.types.ts:355](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L355) |
| <a id="discrepancylabel"></a> `discrepancyLabel` | `"surplus"` \| `"shortage"` \| `"re-sorting"` | Тип расхождения: - `surplus` — фактически доставлено больше товара, чем заявлено - `shortage` — фактически доставлено меньше товара, чем заявлено - `re-sorting` — артикул принятого товара не совпадает с заявленным при создании поставки | [types/orders-fbw.types.ts:362](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L362) |
| <a id="actualsku"></a> `actualSku` | `string` | Фактический артикул WB | [types/orders-fbw.types.ts:364](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L364) |
