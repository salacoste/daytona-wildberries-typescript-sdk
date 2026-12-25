[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GetV3AdvertsParams

# Interface: GetV3AdvertsParams

Defined in: [types/promotion.types.ts:1535](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1535)

Параметры метода getAdvertsV3 (GET /api/advert/v3/adverts).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertids"></a> `advertIds?` | `string` | ID кампаний через запятую. Не совмещать с другими параметрами — API вернёт 400 (`ConflictingModes`). | [types/promotion.types.ts:1540](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1540) |
| <a id="statuses"></a> `statuses?` | `string` | Статусы кампаний через запятую: `4`, `7`, `9`, `11`. Значения `-1` и `8` (были в V2) не поддерживаются. | [types/promotion.types.ts:1545](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1545) |
| <a id="paymenttype"></a> `paymentType?` | `"cpm"` \| `"cpc"` | Тип оплаты: `cpm` — за показы, `cpc` — за клик. В V2 параметр назывался `payment_type` | [types/promotion.types.ts:1547](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1547) |
| <a id="next"></a> `next?` | `string` | Курсор пагинации из поля `next` предыдущего ответа. Пустая строка (по умолчанию) — запрос с начала. | [types/promotion.types.ts:1552](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1552) |
| <a id="limit"></a> `limit?` | `number` | Количество кампаний в ответе, 1–50. По умолчанию 50 | [types/promotion.types.ts:1554](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1554) |
