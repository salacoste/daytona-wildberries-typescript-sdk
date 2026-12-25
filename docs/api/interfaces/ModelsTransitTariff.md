[Wildberries API TypeScript SDK](../modules.md) / ModelsTransitTariff

# Interface: ModelsTransitTariff

Defined in: [types/orders-fbw.types.ts:10](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L10)

Hand-maintained TypeScript types for orders-fbw module
OpenAPI reference: wildberries_api_doc/07-orders-fbw.yaml

Protected from SDK generator writes.

Original generation: 2025-12-14T23:02:33.786Z

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="transitwarehousename"></a> `transitWarehouseName?` | `string` | Транзитный склад | [types/orders-fbw.types.ts:12](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L12) |
| <a id="destinationwarehousename"></a> `destinationWarehouseName?` | `string` | Склад назначения | [types/orders-fbw.types.ts:14](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L14) |
| <a id="activefrom"></a> `activeFrom?` | `string` | С какого числа доступно транзитное направление | [types/orders-fbw.types.ts:16](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L16) |
| <a id="boxtariff"></a> `boxTariff?` | [`ModelsVolumeTariff`](../-internal-/interfaces/ModelsVolumeTariff.md)[] | Тариф за транзит коробов. Если `null`, транзит для коробов недоступен | [types/orders-fbw.types.ts:18](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L18) |
| <a id="pallettariff"></a> `palletTariff?` | `number` | Тариф за паллету, ₽ | [types/orders-fbw.types.ts:20](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L20) |
