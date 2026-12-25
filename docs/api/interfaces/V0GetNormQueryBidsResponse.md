[Wildberries API TypeScript SDK](../modules.md) / V0GetNormQueryBidsResponse

# Interface: V0GetNormQueryBidsResponse

Defined in: [types/promotion.types.ts:1277](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1277)

Ответ со списком ставок поисковых кластеров

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="bids"></a> `bids` | [`V0GetNormQueryBidsItem`](../-internal-/interfaces/V0GetNormQueryBidsItem.md)[] | Массив ставок | [types/promotion.types.ts:1279](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1279) |
| <a id="items"></a> `items?` | [`V0GetNormQueryBidsItem`](../-internal-/interfaces/V0GetNormQueryBidsItem.md)[] | Те же строки, что и в `bids` (SDK заполняет оба поля, если WB вернул любое из них). | [types/promotion.types.ts:1283](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1283) |
