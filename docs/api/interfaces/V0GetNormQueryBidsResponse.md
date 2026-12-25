[Wildberries API TypeScript SDK](../modules.md) / V0GetNormQueryBidsResponse

# Interface: V0GetNormQueryBidsResponse

Defined in: [types/promotion.types.ts:1279](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1279)

Ответ со списком ставок поисковых кластеров

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="bids"></a> `bids` | [`V0GetNormQueryBidsItem`](../-internal-/interfaces/V0GetNormQueryBidsItem.md)[] | Массив ставок | [types/promotion.types.ts:1281](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1281) |
| <a id="items"></a> `items?` | [`V0GetNormQueryBidsItem`](../-internal-/interfaces/V0GetNormQueryBidsItem.md)[] | Те же строки, что и в `bids` (SDK заполняет оба поля, если WB вернул любое из них). | [types/promotion.types.ts:1285](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1285) |
